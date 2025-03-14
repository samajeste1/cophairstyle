export const dynamic = 'force-dynamic';

import { NextRequest, NextResponse } from 'next/server';
import Stripe from 'stripe';
import clientPromise from '@/app/lib/mongodb/client';
import { ObjectId } from 'mongodb';
import { DB_NAME } from '@/app/lib/config/database';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2025-01-27.acacia'
});

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const sessionId = searchParams.get('session_id');

    console.log('Verifying payment for session:', sessionId);

    if (!sessionId) {
      return NextResponse.json({ error: 'Session ID manquant' }, { status: 400 });
    }

    // Récupérer la session Stripe
    const session = await stripe.checkout.sessions.retrieve(sessionId);
    console.log('Stripe session:', session);

    const client = await clientPromise;
    const db = client.db(DB_NAME);

    // Convertir la chaîne en ObjectId
    const bookingId = session.metadata?.bookingId;
    if (!bookingId) {
      throw new Error('ID de réservation manquant');
    }

    const booking = await db.collection('bookings').findOne({
      _id: new ObjectId(bookingId)  // Conversion en ObjectId
    });

    console.log('Found booking:', booking);

    if (!booking) {
      return NextResponse.json({ error: 'Réservation non trouvée' }, { status: 404 });
    }

    // Mettre à jour le statut de paiement
    await db.collection('bookings').updateOne(
      { _id: new ObjectId(bookingId) },  // Ici aussi
      { $set: { 
        paymentStatus: 'paid',
        stripeSessionId: sessionId 
      }}
    );

    return NextResponse.json({ success: true });

  } catch (error) {
    console.error('Erreur lors de la vérification du paiement:', error);
    return NextResponse.json({ error: "Erreur serveur" }, { status: 500 });
  }
} 