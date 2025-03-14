import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/lib/utils/authOptions';
import dbConnect from '@/app/lib/dbConnect';
import Booking from '@/app/models/Booking';
import Availability from '@/app/models/Availability';
import { format, startOfDay, endOfDay } from 'date-fns';
import mongoose from 'mongoose';

// Vérifier si l'utilisateur est staff
async function isAuthorized() {
  const session = await getServerSession(authOptions);
  
  if (!session?.user) {
    return false;
  }
  
  // Vérifier si l'utilisateur est un administrateur ou un membre du staff
  const user = session.user as any;
  return user.isStaff === true || user.role === 'admin';
}

// POST /api/admin/fix-booking-conflicts - Corriger les conflits de réservation
export async function POST(req: Request) {
  try {
    // Vérifier l'autorisation
    if (!await isAuthorized()) {
      return NextResponse.json(
        { error: 'Non autorisé' },
        { status: 401 }
      );
    }

    await dbConnect();
    
    const { date } = await req.json();
    console.log('Correction des conflits de réservation pour la date:', date);
    
    if (!date) {
      return NextResponse.json(
        { error: 'Date requise' },
        { status: 400 }
      );
    }
    
    // Convertir la date en début et fin de journée
    const dayStart = startOfDay(new Date(date));
    const dayEnd = endOfDay(new Date(date));
    
    // Récupérer la disponibilité pour cette date
    const availability = await mongoose.models.Availability.findOne({
      date: {
        $gte: dayStart,
        $lt: dayEnd
      }
    });
    
    if (!availability) {
      return NextResponse.json(
        { error: 'Aucune disponibilité trouvée pour cette date' },
        { status: 404 }
      );
    }
    
    // Récupérer toutes les réservations pour cette date
    const bookings = await mongoose.models.Booking.find({
      date: format(new Date(date), 'yyyy-MM-dd'),
      status: { $in: ['pending', 'confirmed'] }
    }).sort({ createdAt: 1 }); // Trier par date de création pour traiter les plus anciennes en premier
    
    console.log(`${bookings.length} réservations trouvées pour la date ${date}`);
    
    // Réinitialiser tous les créneaux isBooked à false
    availability.timeSlots.forEach(slot => {
      slot.isBooked = false;
    });
    
    // Marquer les créneaux réservés et corriger les conflits
    const results = {
      updated: [],
      conflicts: [],
      noSlot: []
    };
    
    // Créer une carte des créneaux déjà réservés
    const bookedSlots = new Map();
    
    for (const booking of bookings) {
      // Vérifier si le créneau existe dans les disponibilités
      const slot = availability.timeSlots.find(
        slot => slot.startTime === booking.startTime && slot.endTime === booking.endTime
      );
      
      if (!slot) {
        // Le créneau n'existe pas dans les disponibilités
        results.noSlot.push({
          bookingId: booking._id,
          startTime: booking.startTime,
          endTime: booking.endTime
        });
        continue;
      }
      
      if (!slot.isAvailable) {
        // Le créneau existe mais n'est pas disponible
        results.conflicts.push({
          type: 'slot_not_available',
          bookingId: booking._id,
          startTime: booking.startTime,
          endTime: booking.endTime
        });
        continue;
      }
      
      // Vérifier si le créneau est déjà réservé
      const slotKey = `${booking.startTime}-${booking.endTime}`;
      if (bookedSlots.has(slotKey)) {
        // Conflit détecté, cette réservation chevauche une autre
        results.conflicts.push({
          type: 'slot_already_booked',
          bookingId: booking._id,
          conflictWith: bookedSlots.get(slotKey),
          startTime: booking.startTime,
          endTime: booking.endTime
        });
        continue;
      }
      
      // Marquer le créneau comme réservé
      slot.isBooked = true;
      bookedSlots.set(slotKey, booking._id);
      
      // Ajouter à la liste des réservations mises à jour
      results.updated.push({
        bookingId: booking._id,
        startTime: booking.startTime,
        endTime: booking.endTime
      });
    }
    
    // Sauvegarder les modifications de disponibilité
    await availability.save();
    
    return NextResponse.json({
      message: 'Correction des conflits terminée',
      results
    });
  } catch (error) {
    console.error('Erreur lors de la correction des conflits:', error);
    return NextResponse.json(
      { error: 'Erreur lors de la correction des conflits' },
      { status: 500 }
    );
  }
}

// GET /api/admin/fix-booking-conflicts - Obtenir les conflits de réservation
export async function GET(request: Request) {
  try {
    // Vérifier l'autorisation
    if (!await isAuthorized()) {
      return NextResponse.json(
        { error: 'Non autorisé' },
        { status: 401 }
      );
    }

    await dbConnect();
    
    const { searchParams } = new URL(request.url);
    const date = searchParams.get('date');
    
    if (!date) {
      return NextResponse.json(
        { error: 'Date requise' },
        { status: 400 }
      );
    }
    
    // Récupérer toutes les réservations pour cette date
    const bookings = await mongoose.models.Booking.find({
      date: format(new Date(date), 'yyyy-MM-dd'),
      status: { $in: ['pending', 'confirmed'] }
    }).sort({ createdAt: 1 });
    
    // Vérifier les chevauchements entre réservations
    const overlaps = [];
    
    for (let i = 0; i < bookings.length; i++) {
      for (let j = i + 1; j < bookings.length; j++) {
        const booking1 = bookings[i];
        const booking2 = bookings[j];
        
        // Convertir les heures en minutes
        const start1 = timeToMinutes(booking1.startTime);
        const end1 = timeToMinutes(booking1.endTime);
        const start2 = timeToMinutes(booking2.startTime);
        const end2 = timeToMinutes(booking2.endTime);
        
        // Vérifier le chevauchement
        if ((start1 < end2 && end1 > start2) || start1 === start2 || end1 === end2) {
          overlaps.push({
            booking1: {
              id: booking1._id,
              startTime: booking1.startTime,
              endTime: booking1.endTime,
              createdAt: booking1.createdAt
            },
            booking2: {
              id: booking2._id,
              startTime: booking2.startTime,
              endTime: booking2.endTime,
              createdAt: booking2.createdAt
            }
          });
        }
      }
    }
    
    return NextResponse.json({
      date,
      bookingsCount: bookings.length,
      overlaps
    });
  } catch (error) {
    console.error('Erreur lors de la récupération des conflits:', error);
    return NextResponse.json(
      { error: 'Erreur lors de la récupération des conflits' },
      { status: 500 }
    );
  }
}

// Fonction utilitaire pour convertir une heure au format HH:MM en minutes
function timeToMinutes(time: string): number {
  const [hours, minutes] = time.split(':').map(Number);
  return hours * 60 + minutes;
} 