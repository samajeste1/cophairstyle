import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/lib/utils/authOptions';
import Stripe from 'stripe';
import { connectToDatabase } from '@/app/lib/mongodb/index';
import { ObjectId } from 'mongodb';
import { sendEmail } from '@/app/lib/email/sendEmail';
import { render } from '@react-email/render';
import BookingConfirmationEmail from '@/app/components/emails/BookingConfirmation';
import StaffNotificationEmail from '@/app/components/emails/StaffNotification';
import { sendHairSalonBookingEmails } from '@/app/lib/email';

export async function GET(req: NextRequest) {
  try {
    // Vérifier l'authentification
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
    }

    // Récupérer l'ID de session Stripe depuis les paramètres de requête
    const sessionId = req.nextUrl.searchParams.get('session_id');
    if (!sessionId) {
      return NextResponse.json({ error: 'ID de session manquant' }, { status: 400 });
    }

    console.log('Vérification du paiement pour la session:', sessionId);

    // Initialiser Stripe
    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
      apiVersion: '2025-02-24.acacia',
    });

    // Récupérer la session Stripe
    const stripeSession = await stripe.checkout.sessions.retrieve(sessionId);
    console.log('Session Stripe:', stripeSession);

    if (!stripeSession || !stripeSession.metadata?.bookingId) {
      return NextResponse.json(
        { error: 'Session Stripe invalide ou ID de réservation manquant' },
        { status: 400 }
      );
    }

    // Vérifier si le paiement a été effectué
    const isPaid = stripeSession.payment_status === 'paid';

    // Mettre à jour la réservation dans la base de données
    const { db } = await connectToDatabase();
    const bookingId = stripeSession.metadata.bookingId;

    await db.collection('bookings').updateOne(
      { _id: new ObjectId(bookingId) },
      {
        $set: {
          paymentStatus: isPaid ? 'paid' : 'failed',
          stripeSessionId: sessionId,
          stripePaymentId: stripeSession.payment_intent as string,
          updatedAt: new Date(),
        },
      }
    );

    // Si le paiement est réussi, mettre à jour le statut de la réservation
    if (isPaid) {
      await db.collection('bookings').updateOne(
        { _id: new ObjectId(bookingId) },
        {
          $set: {
            status: 'confirmed',
            confirmedAt: new Date(),
            emailsSent: true // Marquer que les emails ont été envoyés
          },
        }
      );

      // Récupérer les détails de la réservation
      const booking = await db.collection('bookings').findOne({ _id: new ObjectId(bookingId) });
      
      if (booking) {
        // Envoyer les emails de confirmation
        console.log('Envoi des emails de confirmation après vérification du paiement');
        try {
          const emailResult = await sendHairSalonBookingEmails(booking);
          if (emailResult) {
            console.log('Emails de confirmation envoyés avec succès après vérification du paiement');
          } else {
            console.warn('Échec de l\'envoi des emails de confirmation après vérification du paiement');
          }
        } catch (emailError) {
          console.error('Erreur lors de l\'envoi des emails après vérification du paiement:', emailError);
        }
      }
    }

    return NextResponse.json({
      success: true,
      isPaid,
      bookingId,
    });
  } catch (error) {
    console.error('Erreur lors de la vérification du paiement:', error);
    return NextResponse.json(
      { error: 'Erreur lors de la vérification du paiement' },
      { status: 500 }
    );
  }
} 