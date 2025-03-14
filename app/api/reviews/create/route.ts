export const dynamic = 'force-dynamic';

import { getServerSession } from "next-auth/next";
import { NextResponse } from "next/server";
import clientPromise from "@/app/lib/mongodb/client";
import { authOptions } from "@/app/lib/utils/authOptions";
import { ObjectId } from "mongodb";
import { DB_NAME } from '@/app/lib/config/database';

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session || !session.user) {
      return new NextResponse(JSON.stringify({ error: "Non autorisé" }), {
        status: 401,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const { reservationId, rating, comment, userEmail, date } = await request.json();

    const client = await clientPromise;
    const db = client.db(DB_NAME);

    // Vérifier si un avis existe déjà pour cette réservation
    const existingReview = await db.collection("reviews").findOne({
      reservationId: new ObjectId(reservationId)
    });

    if (existingReview) {
      return new NextResponse(JSON.stringify({ 
        error: "Un avis existe déjà pour cette réservation" 
      }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    // Créer l'avis avec ObjectId pour reservationId
    const review = await db.collection("reviews").insertOne({
      reservationId: new ObjectId(reservationId),
      rating,
      comment,
      userEmail,
      date,
      createdAt: new Date(),
    });

    // Mettre à jour le statut de la réservation avec ObjectId
    await db.collection("bookings").updateOne(
      { _id: new ObjectId(reservationId) },
      { $set: { hasReview: true } }
    );

    return NextResponse.json({ success: true, reviewId: review.insertedId });

  } catch (error) {
    console.error('Erreur lors de la création de l\'avis:', error);
    return new NextResponse(JSON.stringify({ error: "Erreur serveur" }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
} 