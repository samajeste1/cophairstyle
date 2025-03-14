export const dynamic = 'force-dynamic';

import { NextResponse } from 'next/server';
import Stripe from 'stripe';
import clientPromise from '@/app/lib/mongodb/client';
import { ObjectId } from 'mongodb';
import { sendBookingConfirmation } from '@/app/lib/email/sendEmail';
import { DB_NAME } from '@/app/lib/config/database';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);

// Fonction pour nettoyer les données de réservation
function cleanBookingData(booking: any) {
  const { 
    _id,
    pickupAddress,
    dropoffAddress,
    date,
    time,
    passengers,
    price,
    status,
    userEmail,
    userName
  } = booking;

  return {
    _id: _id.toString(),
    pickupAddress,
    dropoffAddress,
    date: new Date(date).toISOString().split('T')[0],
    time,
    passengers,
    price,
    status,
    userEmail,
    userName
  };
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const sessionId = searchParams.get('session_id');

    if (!sessionId) {
      return NextResponse.json(
        { error: 'Session ID manquant' },
        { status: 400 }
      );
    }

    // Récupérer la session Stripe
    const session = await stripe.checkout.sessions.retrieve(sessionId);
    console.log('Session Stripe récupérée:', session);

    if (!session?.metadata?.bookingId) {
      return NextResponse.json(
        { error: 'ID de réservation manquant' },
        { status: 400 }
      );
    }

    const bookingId = session.metadata.bookingId;
    console.log('BookingId:', bookingId);

    // Connexion à MongoDB
    console.log('Connexion à MongoDB...');
    const client = await clientPromise;
    const db = client.db(DB_NAME);
    console.log('Connecté à la base de données', DB_NAME);

    try {
      console.log('Recherche de la réservation avec ID:', bookingId);
      
      // Récupérer la réservation avec les informations de l'utilisateur
      const booking = await db.collection('bookings').findOne({
        _id: new ObjectId(bookingId)
      });
      
      console.log('Réservation trouvée:', booking);

      if (!booking) {
        // Vérifier si la réservation existe avec une autre structure d'ID
        console.log('Réservation non trouvée, vérification de toutes les réservations...');
        const allBookings = await db.collection('bookings').find({}).toArray();
        console.log('Toutes les réservations:', allBookings);
        
        return NextResponse.json(
          { error: 'Réservation non trouvée' },
          { status: 404 }
        );
      }

      // Récupérer les informations de l'utilisateur
      console.log('Recherche de l\'utilisateur avec email:', session.customer_details?.email);
      const user = await db.collection('users').findOne({
        email: session.customer_details?.email
      });

      if (!user) {
        console.log('Utilisateur non trouvé, création d\'un nouvel utilisateur');
        // Créer un nouvel utilisateur si nécessaire
        const newUser = {
          email: session.customer_details?.email,
          name: session.customer_details?.name,
          createdAt: new Date()
        };
        const result = await db.collection('users').insertOne(newUser);
        console.log('Nouvel utilisateur créé:', result.insertedId);
      }

      // Mettre à jour le statut de la réservation
      console.log('Mise à jour du statut de la réservation...');
      const updateResult = await db.collection('bookings').updateOne(
        { _id: new ObjectId(bookingId) },
        {
          $set: {
            status: 'pending',
            paymentId: sessionId,
            updatedAt: new Date(),
            userEmail: session.customer_details?.email,
            userName: session.customer_details?.name
          }
        }
      );
      
      console.log('Résultat de la mise à jour:', updateResult);

      // Nettoyer les données de réservation pour l'email
      const cleanedBooking = cleanBookingData(booking);
      console.log('Données de réservation nettoyées pour l\'email:', cleanedBooking);

      // Envoyer l'email de confirmation
      console.log('Préparation de l\'envoi de l\'email...');
      await sendBookingConfirmation(
        session.customer_details?.email || '',
        session.customer_details?.name || '',
        cleanedBooking
      );
      console.log('Email envoyé avec succès');

      return NextResponse.json({ success: true });
    } catch (dbError) {
      console.error('Erreur détaillée lors de l\'accès à la base de données:', dbError);
      return NextResponse.json(
        { error: 'Erreur lors de l\'accès à la base de données' },
        { status: 500 }
      );
    }
  } catch (error) {
    console.error('Erreur lors de la confirmation de la réservation:', error);
    return NextResponse.json(
      { error: 'Une erreur est survenue lors de la confirmation' },
      { status: 500 }
    );
  }
} 
