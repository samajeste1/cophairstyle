import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/app/lib/utils/authOptions';
import clientPromise from '@/app/lib/mongodb/client';
import { DB_NAME } from '@/app/lib/config/database';

export async function GET() {
  try {
    const session = await getServerSession(authOptions);

    if (!session || !session.user) {
      return NextResponse.json(
        { error: 'Non autorisé' },
        { status: 401 }
      );
    }

    const client = await clientPromise;
    const db = client.db(DB_NAME);
    const bookingsCollection = db.collection('bookings');

    // Récupérer toutes les réservations de l'utilisateur, triées par date de création (les plus récentes d'abord)
    const bookings = await bookingsCollection.find({
      userEmail: session.user.email
    })
    .sort({ createdAt: -1 })
    .toArray();

    return NextResponse.json({ bookings });
  } catch (error) {
    console.error('Erreur lors de la récupération des réservations:', error);
    return NextResponse.json(
      { error: 'Une erreur est survenue lors de la récupération des réservations' },
      { status: 500 }
    );
  }
} 