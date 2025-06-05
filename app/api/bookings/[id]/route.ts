import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/lib/utils/authOptions';
import dbConnect from '@/app/lib/dbConnect';
import mongoose from 'mongoose';
import Booking from '@/app/models/Booking';
import Availability from '@/app/models/Availability';
import Service from '@/app/models/Service';
import { User } from '@/app/models/User';
import { releaseAvailabilityAfterCancellation } from '@/app/lib/email/index';

// Vérifier si l'utilisateur est autorisé à modifier la réservation
async function isAuthorized(booking: any) {
  const session = await getServerSession(authOptions);
  console.log("Session dans isAuthorized:", session);
  if (!session?.user) return false;
  
  // Les staff peuvent modifier toutes les réservations
  if (session.user.isStaff === true) return true;
  
  // Les utilisateurs ne peuvent modifier que leurs propres réservations
  return booking.userId.toString() === session.user.id;
}

// GET /api/bookings/[id]
export async function GET(request: Request, props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  try {
    await dbConnect();
    const BookingModel = mongoose.models.Booking;
    const booking = await BookingModel.findById(params.id).populate('serviceId');
    
    if (!booking) {
      return NextResponse.json(
        { error: 'Réservation non trouvée' },
        { status: 404 }
      );
    }

    return NextResponse.json(booking);
  } catch (error) {
    console.error('Erreur lors de la récupération de la réservation:', error);
    return NextResponse.json(
      { error: 'Erreur lors de la récupération de la réservation' },
      { status: 500 }
    );
  }
}

// PUT /api/bookings/[id]
export async function PUT(request: Request, props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  try {
    await dbConnect();
    const BookingModel = mongoose.models.Booking;
    const booking = await BookingModel.findById(params.id);
    
    if (!(await isAuthorized(booking))) {
      return NextResponse.json(
        { error: 'Non autorisé' },
        { status: 401 }
      );
    }

    const data = await request.json();

    if (!booking) {
      return NextResponse.json(
        { error: 'Réservation non trouvée' },
        { status: 404 }
      );
    }

    // Si le statut passe à "cancelled", libérer les créneaux
    if (data.status === 'cancelled' && booking.status !== 'cancelled') {
      console.log('Annulation de la réservation, libération des créneaux...');
      
      // Utiliser la nouvelle fonction pour libérer tous les créneaux qui chevauchent la réservation
      const released = await releaseAvailabilityAfterCancellation(booking);
      console.log('Résultat de la libération des créneaux:', released ? 'Succès' : 'Échec ou aucun créneau à libérer');
    }

    // Si le statut passe à "confirmed" ou "pending", marquer le créneau comme réservé
    if ((data.status === 'confirmed' || data.status === 'pending') && booking.status === 'cancelled') {
      const AvailabilityModel = mongoose.models.Availability;
      const availability = await AvailabilityModel.findOne({ date: booking.date });
      if (availability) {
        const timeSlot = availability.timeSlots.find(slot => slot.startTime === booking.startTime);
        if (timeSlot) {
          timeSlot.isBooked = true;
          timeSlot.isAvailable = false;
          await availability.save();
          console.log(`Créneau réservé pour la date ${booking.date} à ${booking.startTime}`, {
            isBooked: timeSlot.isBooked,
            isAvailable: timeSlot.isAvailable
          });
        }
      }
    }

    // Si le statut passe à "completed", attribuer les points
    if (data.status === 'completed' && booking.status !== 'completed') {
      console.log('Passage du statut à completed, attribution des points...');
      console.log('Données de la réservation:', JSON.stringify({
        id: booking._id,
        userId: booking.userId,
        serviceId: booking.serviceId,
        serviceDetails: booking.serviceDetails
      }));
      
      const ServiceModel = mongoose.models.Service;
      const UserModel = mongoose.models.User;
      
      try {
        const service = await ServiceModel.findById(booking.serviceId);
        const user = await UserModel.findById(booking.userId);

        console.log('Service trouvé:', service ? 'Oui' : 'Non', service ? `(ID: ${service._id}, Points: ${service.points})` : '');
        console.log('Utilisateur trouvé:', user ? 'Oui' : 'Non', user ? `(ID: ${user._id}, Email: ${user.email})` : '');
        
        if (service && user) {
          // Récupérer les points du service
          const pointsToAdd = service.points || 0;
          console.log(`Points à attribuer: ${pointsToAdd}`);
          console.log(`Points actuels de l'utilisateur: ${user.points || 0}`);
          
          // Ajouter les points au total de l'utilisateur
          user.points = (user.points || 0) + pointsToAdd;
          console.log(`Nouveaux points de l'utilisateur: ${user.points}`);

          // Vérifier si l'historique des points existe, sinon le créer
          if (!user.pointsHistory) {
            user.pointsHistory = [];
            console.log('Création de l\'historique des points');
          }

          // Ajouter l'entrée dans l'historique des points
          const historyEntry = {
            date: new Date(),
            points: pointsToAdd,
            serviceId: service._id,
            serviceName: service.name,
            bookingId: booking._id
          };
          console.log('Ajout dans l\'historique:', historyEntry);
          
          user.pointsHistory.push(historyEntry);

          await user.save();
          console.log(`Points attribués: ${pointsToAdd} à l'utilisateur ${user.email}`);
          console.log(`Nouveaux points totaux: ${user.points}`);
        } else {
          console.log('Impossible d\'attribuer les points: service ou utilisateur non trouvé');
          if (!service) console.log('Service introuvable pour ID:', booking.serviceId);
          if (!user) console.log('Utilisateur introuvable pour ID:', booking.userId);
        }
      } catch (pointsError) {
        console.error('Erreur lors de l\'attribution des points:', pointsError);
      }
    }

    // Mettre à jour la réservation
    const updatedBooking = await BookingModel.findByIdAndUpdate(
      params.id,
      { 
        ...data,
        completedAt: data.status === 'completed' ? new Date() : booking.completedAt
      },
      { new: true, runValidators: true }
    ).populate('serviceId');

    return NextResponse.json(updatedBooking);
  } catch (error: any) {
    console.error('Erreur lors de la mise à jour de la réservation:', error);
    return NextResponse.json(
      { error: 'Erreur lors de la mise à jour de la réservation', details: error.message },
      { status: 500 }
    );
  }
}

// DELETE /api/bookings/[id]
export async function DELETE(request: Request, props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  try {
    await dbConnect();
    const BookingModel = mongoose.models.Booking;
    const booking = await BookingModel.findById(params.id);
    
    if (!(await isAuthorized(booking))) {
      return NextResponse.json(
        { error: 'Non autorisé' },
        { status: 401 }
      );
    }

    if (!booking) {
      return NextResponse.json(
        { error: 'Réservation non trouvée' },
        { status: 404 }
      );
    }

    // Libérer le créneau avant de supprimer la réservation
    const AvailabilityModel = mongoose.models.Availability;
    const availability = await AvailabilityModel.findOne({ date: booking.date });
    if (availability) {
      const timeSlot = availability.timeSlots.find(slot => slot.startTime === booking.startTime);
      if (timeSlot) {
        timeSlot.isBooked = false;
        timeSlot.isAvailable = true;
        await availability.save();
        console.log(`Créneau libéré pour la date ${booking.date} à ${booking.startTime}`);
      }
    }

    // Supprimer la réservation
    await BookingModel.findByIdAndDelete(params.id);

    return NextResponse.json({ message: 'Réservation supprimée avec succès' });
  } catch (error) {
    console.error('Erreur lors de la suppression de la réservation:', error);
    return NextResponse.json(
      { error: 'Erreur lors de la suppression de la réservation' },
      { status: 500 }
    );
  }
} 