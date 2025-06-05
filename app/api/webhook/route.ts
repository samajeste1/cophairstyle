import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";
import { connectToDatabase } from '@/app/lib/mongodb/index';
import { ObjectId } from 'mongodb';
import { render } from '@react-email/render';
import BookingConfirmationEmail from '@/app/components/emails/BookingConfirmation';
import StaffNotificationEmail from '@/app/components/emails/StaffNotification';
import { sendEmail, sendHairSalonBookingEmails, updateAvailabilityAfterBooking } from '@/app/lib/email/index';

export async function POST(req: NextRequest) {
  try {
    // Initialiser Stripe
    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
      apiVersion: '2025-02-24.acacia',
    });

    // Récupérer la signature de l'événement
    const signature = req.headers.get('stripe-signature');

    if (!signature || !process.env.STRIPE_WEBHOOK_SECRET) {
      console.error('Signature ou secret webhook manquant');
      return NextResponse.json(
        { error: 'Signature ou secret webhook manquant' },
        { status: 400 }
      );
    }

    // Récupérer le corps de la requête
    const body = await req.text();

    // Vérifier la signature et construire l'événement
    const event = stripe.webhooks.constructEvent(
      body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET
    );

    console.log('Événement Stripe reçu:', event.type);

    // Connexion à la base de données
    const { db } = await connectToDatabase();

    // Traiter l'événement
    switch (event.type) {
      // Gérer les sessions de paiement Checkout
      case 'checkout.session.completed': {
        console.log("Traitement d'un événement checkout.session.completed");
        const session = event.data.object as Stripe.Checkout.Session;

        // Vérifier que le paiement a été effectué
        if (session.payment_status !== 'paid') {
          console.log('Session non payée, statut:', session.payment_status);
          return NextResponse.json({ received: true });
        }

        // Récupérer l'ID de réservation depuis les métadonnées
        const bookingId = session.metadata?.bookingId;
        if (!bookingId) {
          console.error('ID de réservation manquant dans les métadonnées');
          return NextResponse.json({ received: true });
        }

        // Récupérer la réservation
        const booking = await db.collection('bookings').findOne({
          _id: new ObjectId(bookingId),
        });

        if (!booking) {
          console.error('Réservation non trouvée:', bookingId);
          return NextResponse.json({ received: true });
        }

        // Mettre à jour la réservation
        await db.collection('bookings').updateOne(
          { _id: new ObjectId(bookingId) },
          {
            $set: {
              status: 'confirmed',
              confirmedAt: new Date(),
              paymentStatus: 'paid',
              stripeSessionId: session.id,
              stripePaymentId: session.payment_intent as string,
              updatedAt: new Date(),
              emailsSent: true // Marquer que les emails ont été envoyés
            },
          }
        );

        // Envoyer les emails de confirmation
        console.log('Envoi des emails de confirmation après paiement réussi');
        try {
          // Mettre à jour les disponibilités
          await updateAvailabilityAfterBooking(booking);
          
          const emailResult = await sendHairSalonBookingEmails(booking);
          if (emailResult) {
            console.log('Emails de confirmation envoyés avec succès après paiement');
          } else {
            console.warn('Échec de l\'envoi des emails de confirmation après paiement');
          }
        } catch (emailError) {
          console.error('Erreur lors de l\'envoi des emails après paiement:', emailError);
        }

        break;
      }

      // Gérer les paiements réussis
      case 'payment_intent.succeeded': {
        console.log("Traitement d'un événement payment_intent.succeeded");
        const paymentIntent = event.data.object as Stripe.PaymentIntent;
        const bookingId = paymentIntent.metadata.bookingId;

        if (!bookingId) {
          console.error('Aucun ID de réservation trouvé dans les métadonnées du PaymentIntent');
          return NextResponse.json({ received: true });
        }

        // Mettre à jour la réservation
        await db.collection('bookings').updateOne(
          { _id: new ObjectId(bookingId) },
          {
            $set: {
              paymentStatus: 'paid',
              stripePaymentId: paymentIntent.id,
              updatedAt: new Date(),
            },
          }
        );

        break;
      }

      // Gérer les échecs de paiement
      case 'payment_intent.payment_failed': {
        const paymentIntent = event.data.object as Stripe.PaymentIntent;
        const bookingId = paymentIntent.metadata.bookingId;

        if (bookingId) {
          await db.collection('bookings').updateOne(
            { _id: new ObjectId(bookingId) },
            {
              $set: {
                paymentStatus: 'failed',
                updatedAt: new Date(),
              },
            }
          );
        }

        break;
      }

      // Gérer les annulations de paiement
      case 'payment_intent.canceled': {
        const paymentIntent = event.data.object as Stripe.PaymentIntent;
        const bookingId = paymentIntent.metadata.bookingId;

        if (bookingId) {
          await db.collection('bookings').updateOne(
            { _id: new ObjectId(bookingId) },
            {
              $set: {
                status: 'cancelled',
                cancelledAt: new Date(),
                paymentStatus: 'failed',
                updatedAt: new Date(),
              },
            }
          );
        }

        break;
      }
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error('Erreur lors du traitement du webhook:', error);
    return NextResponse.json(
      { error: 'Erreur lors du traitement du webhook' },
      { status: 500 }
    );
  }
}