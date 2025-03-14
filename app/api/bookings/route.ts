import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import dbConnect from '@/app/lib/dbConnect';
import Booking from '@/app/models/Booking';
import Availability from '@/app/models/Availability';
import Service from '@/app/models/Service';
import { User } from '@/app/models/User';
import { NextRequest } from 'next/server';
import { authOptions } from '@/app/lib/utils/authOptions';
import { sendEmail, sendHairSalonBookingEmails, updateAvailabilityAfterBooking } from '@/app/lib/email/index';

// GET /api/bookings - Récupérer les réservations
export async function GET(request: Request) {
  try {
    const session = await getServerSession();
    if (!session?.user) {
      return NextResponse.json(
        { error: 'Non autorisé' },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const date = searchParams.get('date');
    const userId = searchParams.get('userId');

    await dbConnect();
    
    let query: any = {};
    if (date) query.date = date;
    if (userId) query.userId = userId;
    
    // Si l'utilisateur n'est pas staff, il ne peut voir que ses réservations
    if (!(session.user as any).isStaff) {
      query.userId = session.user.id;
    }

    // Utiliser any pour éviter les erreurs de type
    const bookings = await (Booking as any).find(query)
      .populate('serviceId')
      .sort({ date: 1, startTime: 1 });

    return NextResponse.json(bookings);
  } catch (error) {
    console.error('Erreur lors de la récupération des réservations:', error);
    return NextResponse.json(
      { error: 'Erreur lors de la récupération des réservations' },
      { status: 500 }
    );
  }
}

// POST /api/bookings - Créer une nouvelle réservation
export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    console.log('Session complète:', JSON.stringify(session, null, 2));
    
    if (!session?.user) {
      console.log('Aucune session utilisateur trouvée');
      return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
    }
    
    console.log('Utilisateur de la session:', JSON.stringify(session.user, null, 2));
    
    // Récupérer l'ID utilisateur de la session
    const userId = session.user.id;
    
    console.log('ID utilisateur trouvé:', userId);
    
    // Même si l'ID n'est pas disponible, continuer avec un ID par défaut ou null
    // Cela fonctionne car nous avons rendu le champ userId optionnel dans le modèle
    const effectiveUserId = userId || null;
    
    // Continuer avec l'ID récupéré ou null
    return await createBooking(req, session, effectiveUserId);
  } catch (error) {
    console.error('Erreur lors de la création de la réservation:', error);
    return NextResponse.json(
      { error: 'Erreur lors de la création de la réservation' },
      { status: 500 }
    );
  }
}

// Fonction pour créer une réservation
async function createBooking(req: NextRequest, session: any, userId: string | null) {
  const { serviceId, date, startTime, endTime, notes, paymentMethod, paymentStatus } = await req.json();
  console.log('Données de réservation reçues:', { serviceId, date, startTime, endTime, paymentMethod });
  console.log('Création de réservation avec userId:', userId || 'non défini (utilisateur anonyme)');

  if (!serviceId || !date || !startTime || !endTime) {
    return NextResponse.json(
      { error: 'Données manquantes pour la réservation' },
      { status: 400 }
    );
  }

  await dbConnect();

  // Récupérer les détails du service
  const service = await (Service as any).findById(serviceId);
  if (!service) {
    return NextResponse.json({ error: 'Service non trouvé' }, { status: 404 });
  }

  // Vérifier si le créneau est disponible
  console.log(`Vérification de la disponibilité pour la date ${date} de ${startTime} à ${endTime}`);
  
  // Convertir la date en objet Date pour la comparaison
  const bookingDate = new Date(date);
  console.log('Date de réservation (objet Date):', bookingDate);
  console.log('Date de réservation (ISO):', bookingDate.toISOString());
  console.log('Date de réservation (format chaîne):', date);
  
  // Vérifier d'abord si la date est disponible dans la collection "availabilities"
  const dayStart = new Date(date);
  dayStart.setHours(0, 0, 0, 0);
  
  const dayEnd = new Date(date);
  dayEnd.setHours(23, 59, 59, 999);
  
  console.log('Recherche de disponibilité entre:', dayStart.toISOString(), 'et', dayEnd.toISOString());
  
  const availability = await (Availability as any).findOne({
    date: {
      $gte: dayStart,
      $lt: dayEnd
    }
  });
  
  console.log('Disponibilité trouvée pour cette date:', availability ? 'Oui' : 'Non');
  
  if (!availability) {
    console.log('Aucune disponibilité trouvée pour cette date');
    return NextResponse.json(
      { error: 'Désolé, le salon n\'est pas ouvert à cette date. Veuillez choisir une autre date.' },
      { status: 409 }
    );
  }
  
  // Rechercher toutes les réservations pour cette date
  console.log(`Recherche des réservations existantes pour la date ${date}`);
  const allBookingsForDate = await (Booking as any).find({
    date: date, // Utiliser la chaîne de caractères directement
    status: { $in: ['pending', 'confirmed'] }
  });
  
  console.log(`Nombre de réservations trouvées pour le ${date}: ${allBookingsForDate.length}`);
  
  if (allBookingsForDate.length > 0) {
    console.log('Réservations existantes pour cette date:', 
      allBookingsForDate.map(b => ({
        id: b._id,
        startTime: b.startTime,
        endTime: b.endTime,
        status: b.status
      }))
    );
  }
  
  // Vérifier si le créneau demandé est disponible dans les plages horaires
  const requestedStartMinutes = timeToMinutes(startTime);
  const requestedEndMinutes = timeToMinutes(endTime);
  
  // 1. Vérifier si le créneau exact existe et est disponible
  let exactSlotAvailable = false;
  
  if (availability.timeSlots && availability.timeSlots.length > 0) {
    console.log('Plages horaires disponibles:', availability.timeSlots.map(slot => ({
      startTime: slot.startTime,
      endTime: slot.endTime,
      isAvailable: slot.isAvailable,
      isBooked: slot.isBooked
    })));
    
    // Trouver le créneau exact correspondant à la demande
    const exactSlot = availability.timeSlots.find(
      slot => slot.startTime === startTime && slot.endTime === endTime
    );
    
    if (exactSlot) {
      // Vérifier d'abord s'il y a des chevauchements avec les réservations existantes
      let hasConflict = false;
      for (const booking of allBookingsForDate) {
        const existingStart = timeToMinutes(booking.startTime);
        const existingEnd = timeToMinutes(booking.endTime);
        
        const overlap = (
          (requestedStartMinutes < existingEnd && requestedEndMinutes > existingStart) || // Chevauchement général
          (requestedStartMinutes === existingStart) || // Même heure de début
          (requestedEndMinutes === existingEnd) // Même heure de fin
        );
        
        if (overlap) {
          hasConflict = true;
          break;
        }
      }
      
      if (!hasConflict && exactSlot.isAvailable) {
        exactSlotAvailable = true;
      } else {
        console.log('Le créneau exact existe mais n\'est pas disponible ou est déjà réservé');
      }
    } else {
      console.log('Aucun créneau exact trouvé pour', startTime, '-', endTime);
    }
  }
  
  if (!exactSlotAvailable) {
    console.log('Créneau non disponible dans les plages horaires');
    return NextResponse.json(
      { error: 'Désolé, ce créneau horaire n\'est pas disponible. Veuillez choisir un autre horaire.' },
      { status: 409 }
    );
  }
  
  console.log('Aucun conflit détecté, création de la réservation...');

  // Créer la réservation avec l'ID utilisateur (qui peut être null)
  const bookingData: any = {
    serviceId,
    date,
    startTime,
    endTime,
    notes,
    status: 'pending',
    paymentMethod,
    paymentStatus: paymentStatus || 'pending',
    serviceDetails: {
      name: service.name,
      duration: service.duration,
      price: service.price,
      points: service.points || 0
    },
    user: {
      name: session.user.name,
      email: session.user.email,
      image: session.user.image
    }
  };

  // Ajouter l'ID utilisateur seulement s'il est défini
  if (userId) {
    bookingData.userId = userId;
  }

  const booking = new Booking(bookingData);

  console.log('Tentative de création de réservation avec données:', bookingData);
  await booking.save();
  console.log('Réservation créée avec succès:', booking._id);
  
  // Mettre à jour les disponibilités après la réservation
  await updateAvailabilityAfterBooking(booking);
  
  // Envoyer des emails de confirmation
  console.log('Tentative d\'envoi des emails de confirmation...');
  try {
    // Pour les paiements par carte, les emails seront envoyés après confirmation du paiement
    if (paymentMethod === 'card') {
      console.log('Paiement par carte - les emails seront envoyés après confirmation du paiement');
    } else {
      // Pour les autres modes de paiement, envoyer les emails immédiatement
      const emailResult = await sendHairSalonBookingEmails(booking);
      if (emailResult) {
        console.log('Emails de confirmation envoyés avec succès');
      } else {
        console.warn('Échec de l\'envoi des emails de confirmation');
      }
    }
  } catch (emailError) {
    console.error('Erreur lors de l\'envoi des emails:', emailError);
  }

  return NextResponse.json({
    _id: booking._id,
    message: 'Réservation créée avec succès'
  });
}

// Fonction utilitaire pour calculer l'heure de fin
function calculateEndTime(startTime: string, duration: number): string {
  const [hours, minutes] = startTime.split(':').map(Number);
  const totalMinutes = hours * 60 + minutes + duration;
  const endHours = Math.floor(totalMinutes / 60);
  const endMinutes = totalMinutes % 60;
  return `${endHours.toString().padStart(2, '0')}:${endMinutes.toString().padStart(2, '0')}`;
}

// Fonction utilitaire pour convertir une heure au format HH:MM en minutes
function timeToMinutes(time: string): number {
  const [hours, minutes] = time.split(':').map(Number);
  return hours * 60 + minutes;
} 