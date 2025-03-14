export const dynamic = 'force-dynamic';

import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/lib/utils/authOptions";
import { NextResponse } from "next/server";
import clientPromise from "@/app/lib/mongodb/client";
import { ObjectId } from "mongodb";
import { DB_NAME } from '@/app/lib/config/database';

export async function GET(request: Request) {
  try {
    // Vérifier la session
    const session = await getServerSession(authOptions);
    
    if (!session || !session.user) {
      return new NextResponse(JSON.stringify({ error: "Non autorisé" }), {
        status: 401,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    // Connexion à la bonne base de données
    const client = await clientPromise;
    const db = client.db(DB_NAME);  // Nom exact de votre base de données

    // Récupérer les paramètres de pagination
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const skip = (page - 1) * limit;

    console.log(`Récupération des réservations pour: ${session.user.email}, page: ${page}, limit: ${limit}`);

    // Récupérer l'ID utilisateur à partir de l'email
    const user = await db.collection("users").findOne({ email: session.user.email });
    const userId = user ? user._id : null;

    // Construire la requête pour trouver les réservations de l'utilisateur
    // Rechercher par userId ou par email dans user.email ou userEmail
    const query: { $or: Array<Record<string, any>> } = {
      $or: [
        { 'user.email': session.user.email },
        { userEmail: session.user.email }
      ]
    };

    // Si nous avons un userId, ajouter cette condition à la requête
    if (userId) {
      query.$or.push({ userId: userId });
      query.$or.push({ userId: userId.toString() });
    }

    // Récupérer les réservations
    const reservations = await db.collection("bookings")
      .find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .toArray();

    console.log(`Réservations trouvées pour ${session.user.email} : ${reservations.length}`);

    // Récupérer tous les avis pour ces réservations
    const reservationIds = reservations.map(res => new ObjectId(res._id));
    const reviews = await db.collection("reviews")
      .find({ 
        reservationId: { $in: reservationIds } 
      })
      .toArray();

    // Créer un Set des IDs de réservation qui ont des avis
    const reviewedReservationIds = new Set(
      reviews.map(review => review.reservationId.toString())
    );

    // Ajouter hasReview à chaque réservation
    const formattedReservations = reservations.map(reservation => ({
      ...reservation,
      _id: reservation._id.toString(),
      hasReview: reviewedReservationIds.has(reservation._id.toString())
    }));

    // Compter le total pour la pagination
    const total = await db.collection("bookings").countDocuments(query);

    return NextResponse.json({
      reservations: formattedReservations,
      pagination: {
        total,
        pages: Math.ceil(total / limit),
        current: page,
        limit
      }
    });

  } catch (error) {
    console.error('Erreur lors de la récupération des réservations:', error);
    return new NextResponse(JSON.stringify({ error: "Erreur serveur" }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
} 