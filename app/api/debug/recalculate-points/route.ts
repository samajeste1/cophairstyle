import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/app/lib/utils/authOptions';
import dbConnect from '@/app/lib/dbConnect';
import mongoose from 'mongoose';

export async function POST() {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user) {
      return NextResponse.json(
        { error: 'Non autorisé' },
        { status: 401 }
      );
    }

    // Vérifier si l'utilisateur est un administrateur
    if (!(session.user as any).isStaff) {
      return NextResponse.json(
        { error: 'Accès restreint aux administrateurs' },
        { status: 403 }
      );
    }

    await dbConnect();

    // Récupérer tous les modèles
    const UserModel = mongoose.models.User;
    const BookingModel = mongoose.models.Booking;

    // Récupérer toutes les réservations complétées
    const completedBookings = await BookingModel.find({ status: 'completed' });
    console.log(`Nombre de réservations complétées trouvées: ${completedBookings.length}`);

    // Réinitialiser les points de tous les utilisateurs
    await UserModel.updateMany({}, { $set: { points: 0, pointsHistory: [] } });
    console.log('Points de fidélité réinitialisés pour tous les utilisateurs');

    // Recalculer les points pour chaque réservation complétée
    const results = {
      success: 0,
      errors: 0,
      userPoints: {}
    };

    for (const booking of completedBookings) {
      try {
        if (!booking.userId || !booking.serviceDetails?.points) {
          console.log(`Réservation ${booking._id} ignorée: userId ou points manquants`);
          continue;
        }

        const userId = booking.userId.toString();
        const points = booking.serviceDetails.points;
        const serviceName = booking.serviceDetails.name;

        // Mettre à jour l'utilisateur
        const updateResult = await UserModel.findByIdAndUpdate(
          userId,
          {
            $inc: { points: points },
            $push: {
              pointsHistory: {
                date: booking.completedAt || booking.updatedAt || new Date(),
                points: points,
                serviceId: booking.serviceId,
                serviceName: serviceName,
                bookingId: booking._id
              }
            }
          },
          { new: true }
        );

        if (updateResult) {
          results.success++;
          results.userPoints[userId] = (results.userPoints[userId] || 0) + points;
          console.log(`Points attribués: ${points} à l'utilisateur ${userId} pour le service ${serviceName}`);
        } else {
          results.errors++;
          console.log(`Utilisateur ${userId} non trouvé`);
        }
      } catch (error) {
        results.errors++;
        console.error(`Erreur lors du traitement de la réservation ${booking._id}:`, error);
      }
    }

    // Récupérer les utilisateurs avec leurs points mis à jour
    const users = await UserModel.find({}, 'name email points');

    return NextResponse.json({
      message: 'Recalcul des points terminé',
      stats: {
        totalBookings: completedBookings.length,
        success: results.success,
        errors: results.errors
      },
      users: users.map(user => ({
        id: user._id,
        name: user.name,
        email: user.email,
        points: user.points || 0
      }))
    });
  } catch (error) {
    console.error('Erreur lors du recalcul des points:', error);
    return NextResponse.json(
      { error: 'Une erreur est survenue lors du recalcul des points' },
      { status: 500 }
    );
  }
} 