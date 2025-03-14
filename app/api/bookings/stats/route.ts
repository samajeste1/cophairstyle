import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/app/lib/utils/authOptions';
import dbConnect from '@/app/lib/dbConnect';
import mongoose from 'mongoose';
// Importer les modèles directement
import { User } from '@/app/models/User';
import Booking from '@/app/models/Booking';

export async function GET() {
  try {
    const session = await getServerSession(authOptions);

    if (!session || !session.user) {
      return NextResponse.json(
        { error: 'Non autorisé' },
        { status: 401 }
      );
    }

    await dbConnect();

    // Récupérer l'utilisateur pour obtenir les points de fidélité
    const user = await (User as any).findOne({ email: session.user.email });
    const loyaltyPoints = user ? user.points || 0 : 0;

    // Récupérer toutes les réservations de l'utilisateur
    if (!Booking) {
      console.error('Modèle Booking non trouvé');
      return NextResponse.json({
        totalBookings: 0,
        completedBookings: 0,
        pendingBookings: 0,
        confirmedBookings: 0,
        totalSpent: 0,
        totalDistance: 0,
        loyaltyPoints
      });
    }
    
    // Utiliser une requête plus robuste pour trouver les réservations
    const bookings = await (Booking as any).find({
      $or: [
        { 'user.email': session.user.email },
        { userId: user?._id }
      ]
    });

    console.log('Réservations trouvées pour', session.user.email, ':', bookings.length);

    // Calculer les statistiques
    const completedBookings = bookings.filter(booking => booking.status === 'completed').length;
    const pendingBookings = bookings.filter(booking => booking.status === 'pending').length;
    const confirmedBookings = bookings.filter(booking => booking.status === 'confirmed').length;
    const totalBookings = bookings.length;
    
    // Calculer le total dépensé (somme de toutes les réservations payées)
    const totalSpent = bookings
      .filter(booking => booking.status === 'completed' || booking.status === 'confirmed')
      .reduce((total, booking) => {
        const price = booking.serviceDetails?.price || 0;
        return total + price;
      }, 0);

    console.log('Stats calculées:', {
      totalBookings,
      completedBookings,
      pendingBookings,
      confirmedBookings,
      totalSpent,
      loyaltyPoints,
      bookingsCount: bookings.length
    });

    return NextResponse.json({
      totalBookings,
      completedBookings,
      pendingBookings,
      confirmedBookings,
      totalSpent,
      totalDistance: 0,
      loyaltyPoints
    });
  } catch (error) {
    console.error('Erreur lors de la récupération des statistiques:', error);
    return NextResponse.json(
      { error: 'Une erreur est survenue lors de la récupération des statistiques' },
      { status: 500 }
    );
  }
} 