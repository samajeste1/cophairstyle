import { NextResponse } from "next/server";
import clientPromise from "@/app/lib/mongodb/client";
import { DB_NAME } from '@/app/lib/config/database';

export async function GET() {
  try {
    const client = await clientPromise;
    const db = client.db(DB_NAME);

    const reviews = await db.collection("reviews")
      .find({})
      .sort({ createdAt: -1 })
      .toArray();

    return NextResponse.json({ reviews });

  } catch (error) {
    console.error('Erreur lors de la récupération des avis:', error);
    return new NextResponse(JSON.stringify({ error: "Erreur serveur" }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
} 