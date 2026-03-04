// Importation des types NextRequest et NextResponse pour gérer les requêtes et réponses HTTP
import { NextRequest, NextResponse } from "next/server";
// Importation de la bibliothèque Stripe pour traiter les événements de paiement
import Stripe from "stripe";
// Importation de la fonction de connexion à la base de données MongoDB
import { connectToDatabase } from '@/app/lib/mongodb/index';
// Importation de ObjectId pour manipuler les identifiants MongoDB
import { ObjectId } from 'mongodb';
// Importation de la fonction de rendu des composants React Email en HTML
import { render } from '@react-email/render';
// Importation du template d'email de confirmation de réservation pour le client
import BookingConfirmationEmail from '@/app/components/emails/BookingConfirmation';
// Importation du template d'email de notification pour le staff
import StaffNotificationEmail from '@/app/components/emails/StaffNotification';
// Importation des fonctions d'envoi d'emails et de mise à jour des disponibilités
import { sendEmail, sendHairSalonBookingEmails, updateAvailabilityAfterBooking } from '@/app/lib/email/index';

// Définition de la fonction POST pour recevoir les webhooks Stripe
export async function POST(req: NextRequest) {
  // Bloc try-catch pour gérer les erreurs potentielles
  try {
    // Initialiser le client Stripe avec la clé secrète depuis les variables d'environnement
    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
      // Spécifier la version de l'API Stripe à utiliser
      apiVersion: '2025-02-24.acacia',
    });

    // Récupérer la signature de l'événement depuis les en-têtes de la requête
    const signature = req.headers.get('stripe-signature');

    // Vérifier que la signature et le secret du webhook sont présents
    if (!signature || !process.env.STRIPE_WEBHOOK_SECRET) {
      // Afficher une erreur dans la console si la signature ou le secret manque
      console.error('Signature ou secret webhook manquant');
      // Retourner une erreur 400 (requête invalide)
      return NextResponse.json(
        { error: 'Signature ou secret webhook manquant' },
        { status: 400 }
      );
    }

    // Récupérer le corps brut de la requête (nécessaire pour la vérification de la signature)
    const body = await req.text();

    // Vérifier la signature du webhook et reconstruire l'événement Stripe
    const event = stripe.webhooks.constructEvent(
      body,         // Corps brut de la requête
      signature,    // Signature envoyée par Stripe dans les en-têtes
      process.env.STRIPE_WEBHOOK_SECRET  // Secret du webhook configuré dans Stripe
    );

    // Afficher le type d'événement reçu dans la console
    console.log('Événement Stripe reçu:', event.type);

    // Établir la connexion à la base de données MongoDB
    const { db } = await connectToDatabase();

    // Traiter l'événement selon son type avec un switch
    switch (event.type) {
      // Cas : la session de paiement Checkout est complétée
      case 'checkout.session.completed': {
        // Afficher un message de traitement dans la console
        console.log("Traitement d'un événement checkout.session.completed");
        // Extraire l'objet session depuis les données de l'événement
        const session = event.data.object as Stripe.Checkout.Session;

        // Vérifier que le paiement a bien été effectué (statut "paid")
        if (session.payment_status !== 'paid') {
          // Si le paiement n'est pas encore effectué, afficher le statut et continuer
          console.log('Session non payée, statut:', session.payment_status);
          // Retourner un accusé de réception sans traitement supplémentaire
          return NextResponse.json({ received: true });
        }

        // Extraire l'ID de réservation depuis les métadonnées de la session
        const bookingId = session.metadata?.bookingId;
        // Si l'ID de réservation est absent, signaler l'erreur et continuer
        if (!bookingId) {
          console.error('ID de réservation manquant dans les métadonnées');
          return NextResponse.json({ received: true });
        }

        // Rechercher la réservation dans la base de données par son identifiant
        const booking = await db.collection('bookings').findOne({
          _id: new ObjectId(bookingId),
        });

        // Si la réservation n'est pas trouvée, signaler l'erreur et continuer
        if (!booking) {
          console.error('Réservation non trouvée:', bookingId);
          return NextResponse.json({ received: true });
        }

        // Mettre à jour la réservation avec le statut confirmé et les détails du paiement
        await db.collection('bookings').updateOne(
          // Filtrer par l'identifiant de la réservation
          { _id: new ObjectId(bookingId) },
          {
            $set: {
              // Passer le statut de la réservation à "confirmed"
              status: 'confirmed',
              // Enregistrer la date de confirmation
              confirmedAt: new Date(),
              // Marquer le paiement comme effectué
              paymentStatus: 'paid',
              // Enregistrer l'ID de la session Stripe
              stripeSessionId: session.id,
              // Enregistrer l'ID de l'intention de paiement
              stripePaymentId: session.payment_intent as string,
              // Enregistrer la date de dernière mise à jour
              updatedAt: new Date(),
              // Marquer que les emails de confirmation ont été envoyés
              emailsSent: true // Marquer que les emails ont été envoyés
            },
          }
        );

        // Envoyer les emails de confirmation au client et au staff
        console.log('Envoi des emails de confirmation après paiement réussi');
        // Bloc try-catch pour ne pas bloquer le webhook si l'envoi d'emails échoue
        try {
          // Mettre à jour les créneaux de disponibilité après la réservation confirmée
          await updateAvailabilityAfterBooking(booking);

          // Envoyer les emails de confirmation (client + staff) via la fonction dédiée
          const emailResult = await sendHairSalonBookingEmails(booking);
          // Vérifier si l'envoi a réussi
          if (emailResult) {
            console.log('Emails de confirmation envoyés avec succès après paiement');
          } else {
            // Avertir si l'envoi a échoué sans lever d'exception
            console.warn('Échec de l\'envoi des emails de confirmation après paiement');
          }
        } catch (emailError) {
          // Capturer et afficher l'erreur d'envoi d'email sans interrompre le webhook
          console.error('Erreur lors de l\'envoi des emails après paiement:', emailError);
        }

        // Sortir du case checkout.session.completed
        break;
      }

      // Cas : l'intention de paiement a réussi
      case 'payment_intent.succeeded': {
        // Afficher un message de traitement dans la console
        console.log("Traitement d'un événement payment_intent.succeeded");
        // Extraire l'objet PaymentIntent depuis les données de l'événement
        const paymentIntent = event.data.object as Stripe.PaymentIntent;
        // Récupérer l'ID de réservation depuis les métadonnées du PaymentIntent
        const bookingId = paymentIntent.metadata.bookingId;

        // Vérifier que l'ID de réservation est présent dans les métadonnées
        if (!bookingId) {
          console.error('Aucun ID de réservation trouvé dans les métadonnées du PaymentIntent');
          return NextResponse.json({ received: true });
        }

        // Mettre à jour le statut du paiement de la réservation dans la base de données
        await db.collection('bookings').updateOne(
          // Filtrer par l'identifiant de la réservation
          { _id: new ObjectId(bookingId) },
          {
            $set: {
              // Marquer le paiement comme effectué
              paymentStatus: 'paid',
              // Enregistrer l'ID du PaymentIntent Stripe
              stripePaymentId: paymentIntent.id,
              // Enregistrer la date de dernière mise à jour
              updatedAt: new Date(),
            },
          }
        );

        // Sortir du case payment_intent.succeeded
        break;
      }

      // Cas : le paiement a échoué
      case 'payment_intent.payment_failed': {
        // Extraire l'objet PaymentIntent depuis les données de l'événement
        const paymentIntent = event.data.object as Stripe.PaymentIntent;
        // Récupérer l'ID de réservation depuis les métadonnées
        const bookingId = paymentIntent.metadata.bookingId;

        // Vérifier que l'ID de réservation existe avant de mettre à jour
        if (bookingId) {
          // Mettre à jour le statut du paiement à "failed" dans la base de données
          await db.collection('bookings').updateOne(
            // Filtrer par l'identifiant de la réservation
            { _id: new ObjectId(bookingId) },
            {
              $set: {
                // Marquer le paiement comme échoué
                paymentStatus: 'failed',
                // Enregistrer la date de dernière mise à jour
                updatedAt: new Date(),
              },
            }
          );
        }

        // Sortir du case payment_intent.payment_failed
        break;
      }

      // Cas : le paiement a été annulé
      case 'payment_intent.canceled': {
        // Extraire l'objet PaymentIntent depuis les données de l'événement
        const paymentIntent = event.data.object as Stripe.PaymentIntent;
        // Récupérer l'ID de réservation depuis les métadonnées
        const bookingId = paymentIntent.metadata.bookingId;

        // Vérifier que l'ID de réservation existe avant de mettre à jour
        if (bookingId) {
          // Mettre à jour la réservation avec le statut annulé et le paiement échoué
          await db.collection('bookings').updateOne(
            // Filtrer par l'identifiant de la réservation
            { _id: new ObjectId(bookingId) },
            {
              $set: {
                // Passer le statut de la réservation à "cancelled"
                status: 'cancelled',
                // Enregistrer la date d'annulation
                cancelledAt: new Date(),
                // Marquer le paiement comme échoué suite à l'annulation
                paymentStatus: 'failed',
                // Enregistrer la date de dernière mise à jour
                updatedAt: new Date(),
              },
            }
          );
        }

        // Sortir du case payment_intent.canceled
        break;
      }
    }

    // Retourner un accusé de réception à Stripe pour confirmer la bonne réception du webhook
    return NextResponse.json({ received: true });
  } catch (error) {
    // En cas d'erreur, afficher les détails dans la console du serveur
    console.error('Erreur lors du traitement du webhook:', error);
    // Retourner une erreur 500 (erreur interne du serveur)
    return NextResponse.json(
      { error: 'Erreur lors du traitement du webhook' },
      { status: 500 }
    );
  }
}
