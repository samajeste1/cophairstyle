import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/lib/utils/authOptions';
import clientPromise from '@/app/lib/mongodb/client';
import { ObjectId } from 'mongodb';
import { sendBookingStatusEmail } from '@/app/lib/email/sendEmail';
import { releaseAvailabilityAfterCancellation } from '@/app/lib/email/index';
import Stripe from 'stripe';
import { DB_NAME } from '@/app/lib/config/database';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);

export async function POST(request: Request) {
  try {
    // Vérifier l'authentification
    const session = await getServerSession(authOptions);
    if (!session || !session.user.isStaff) {
      return NextResponse.json(
        { error: 'Non autorisé' },
        { status: 401 }
      );
    }

    // Récupérer l'ID de la réservation
    const { bookingId } = await request.json();
    if (!bookingId) {
      return NextResponse.json(
        { error: 'ID de réservation manquant' },
        { status: 400 }
      );
    }

    // Connexion à MongoDB
    const client = await clientPromise;
    const db = client.db(DB_NAME);

    // Récupérer la réservation
    const booking = await db.collection('bookings').findOne({
      _id: new ObjectId(bookingId)
    });

    if (!booking) {
      return NextResponse.json(
        { error: 'Réservation non trouvée' },
        { status: 404 }
      );
    }

    // Vérifier que la réservation est en attente
    if (booking.status !== 'pending') {
      return NextResponse.json(
        { error: 'La réservation n\'est pas en attente de confirmation' },
        { status: 400 }
      );
    }

    // Si un paiement a été effectué, procéder au remboursement
    if (booking.paymentId) {
      try {
        const refund = await stripe.refunds.create({
          payment_intent: booking.paymentId,
          reason: 'requested_by_customer'
        });
        console.log('Remboursement effectué:', refund);
      } catch (stripeError) {
        console.error('Erreur lors du remboursement:', stripeError);
        // On continue le processus même si le remboursement échoue
        // Le staff devra gérer manuellement le remboursement dans ce cas
      }
    }

    // Mettre à jour le statut de la réservation
    const updateResult = await db.collection('bookings').updateOne(
      { _id: new ObjectId(bookingId) },
      {
        $set: {
          status: 'cancelled',
          cancelledAt: new Date(),
          cancelledBy: session.user.email,
          cancellationReason: 'Refusée par le chauffeur'
        }
      }
    );

    if (updateResult.modifiedCount === 0) {
      return NextResponse.json(
        { error: 'Erreur lors de l\'annulation de la réservation' },
        { status: 500 }
      );
    }

    // Libérer les créneaux horaires
    console.log('Annulation de la réservation, libération des créneaux...');
    const released = await releaseAvailabilityAfterCancellation(booking);
    console.log('Résultat de la libération des créneaux:', released ? 'Succès' : 'Échec ou aucun créneau à libérer');

    // Envoyer l'email d'annulation au client
    await sendBookingStatusEmail(booking, 'cancelled');

    return NextResponse.json({
      success: true,
      message: 'Réservation annulée avec succès'
    });
  } catch (error) {
    console.error('Erreur lors de l\'annulation de la réservation:', error);
    return NextResponse.json(
      { error: 'Une erreur est survenue lors de l\'annulation' },
      { status: 500 }
    );
  }
} 