import { NextResponse } from "next/server";
import clientPromise from "@/app/lib/mongodb/client";
import { DB_NAME } from '@/app/lib/config/database';

export async function GET() {
  try {
    const client = await clientPromise;
    const db = client.db(DB_NAME);

    // Récupérer les 3 derniers avis avec une note supérieure ou égale à 4
    const reviews = await db.collection("reviews")
      .find({ rating: { $gte: 4 } })
      .sort({ createdAt: -1 })
      .limit(3)
      .toArray();

    const formattedReviews = reviews.map(review => ({
      _id: review._id.toString(),
      rating: review.rating,
      comment: review.comment,
      userEmail: review.userEmail,
      date: review.date
    }));

    return NextResponse.json({ reviews: formattedReviews });

  } catch (error) {
    console.error('Erreur lors de la récupération des avis:', error);
    return new NextResponse(JSON.stringify({ error: "Erreur serveur" }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
} 