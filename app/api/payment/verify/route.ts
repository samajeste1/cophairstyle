// Importation des types NextRequest et NextResponse pour gérer les requêtes et réponses HTTP
import { NextRequest, NextResponse } from 'next/server';
// Importation de getServerSession pour récupérer la session utilisateur côté serveur
import { getServerSession } from 'next-auth';
// Importation des options de configuration d'authentification NextAuth
import { authOptions } from '@/app/lib/utils/authOptions';
// Importation de la bibliothèque Stripe pour vérifier le statut du paiement
import Stripe from 'stripe';
// Importation de la fonction de connexion à la base de données MongoDB
import { connectToDatabase } from '@/app/lib/mongodb/index';
// Importation de ObjectId pour manipuler les identifiants MongoDB
import { ObjectId } from 'mongodb';
// Importation de la fonction d'envoi d'emails générique
import { sendEmail } from '@/app/lib/email/sendEmail';
// Importation de la fonction de rendu des composants React Email en HTML
import { render } from '@react-email/render';
// Importation du template d'email de confirmation de réservation pour le client
import BookingConfirmationEmail from '@/app/components/emails/BookingConfirmation';
// Importation du template d'email de notification pour le staff
import StaffNotificationEmail from '@/app/components/emails/StaffNotification';
// Importation de la fonction d'envoi groupé d'emails de réservation (client + staff)
import { sendHairSalonBookingEmails } from '@/app/lib/email';

// Définition de la fonction GET pour vérifier le statut d'un paiement Stripe
export async function GET(req: NextRequest) {
  // Bloc try-catch pour gérer les erreurs potentielles
  try {
    // Vérifier l'authentification de l'utilisateur
    const session = await getServerSession(authOptions);
    // Si l'utilisateur n'est pas connecté, retourner une erreur 401 (non autorisé)
    if (!session?.user) {
      return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
    }

    // Récupérer l'ID de session Stripe depuis les paramètres de l'URL (query string)
    const sessionId = req.nextUrl.searchParams.get('session_id');
    // Si l'ID de session est absent, retourner une erreur 400 (requête invalide)
    if (!sessionId) {
      return NextResponse.json({ error: 'ID de session manquant' }, { status: 400 });
    }

    // Afficher dans la console l'ID de session en cours de vérification
    console.log('Vérification du paiement pour la session:', sessionId);

    // Initialiser le client Stripe avec la clé secrète
    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
      // Spécifier la version de l'API Stripe à utiliser
      apiVersion: '2025-02-24.acacia',
    });

    // Récupérer les détails de la session de paiement depuis l'API Stripe
    const stripeSession = await stripe.checkout.sessions.retrieve(sessionId);
    // Afficher les détails complets de la session dans la console
    console.log('Session Stripe:', stripeSession);

    // Vérifier que la session existe et contient un ID de réservation dans les métadonnées
    if (!stripeSession || !stripeSession.metadata?.bookingId) {
      // Retourner une erreur 400 si la session est invalide ou les métadonnées sont manquantes
      return NextResponse.json(
        { error: 'Session Stripe invalide ou ID de réservation manquant' },
        { status: 400 }
      );
    }

    // Vérifier si le paiement a été effectué avec succès (statut "paid")
    const isPaid = stripeSession.payment_status === 'paid';

    // Établir la connexion à la base de données MongoDB
    const { db } = await connectToDatabase();
    // Extraire l'ID de réservation depuis les métadonnées de la session Stripe
    const bookingId = stripeSession.metadata.bookingId;

    // Mettre à jour le statut du paiement dans la réservation en base de données
    await db.collection('bookings').updateOne(
      // Filtrer par l'identifiant de la réservation
      { _id: new ObjectId(bookingId) },
      {
        $set: {
          // Définir le statut du paiement selon le résultat (payé ou échoué)
          paymentStatus: isPaid ? 'paid' : 'failed',
          // Enregistrer l'ID de la session Stripe
          stripeSessionId: sessionId,
          // Enregistrer l'ID de l'intention de paiement Stripe (payment_intent)
          stripePaymentId: stripeSession.payment_intent as string,
          // Enregistrer la date de dernière mise à jour
          updatedAt: new Date(),
        },
      }
    );

    // Si le paiement est réussi, mettre à jour le statut de la réservation
    if (isPaid) {
      // Passer le statut de la réservation à "confirmed" et marquer les emails comme envoyés
      await db.collection('bookings').updateOne(
        // Filtrer par l'identifiant de la réservation
        { _id: new ObjectId(bookingId) },
        {
          $set: {
            // Confirmer la réservation suite au paiement réussi
            status: 'confirmed',
            // Enregistrer la date de confirmation
            confirmedAt: new Date(),
            // Marquer que les emails de confirmation ont été envoyés
            emailsSent: true // Marquer que les emails ont été envoyés
          },
        }
      );

      // Récupérer les détails complets de la réservation pour l'envoi des emails
      const booking = await db.collection('bookings').findOne({ _id: new ObjectId(bookingId) });

      // Vérifier que la réservation existe avant d'envoyer les emails
      if (booking) {
        // Envoyer les emails de confirmation au client et au staff
        console.log('Envoi des emails de confirmation après vérification du paiement');
        // Bloc try-catch spécifique pour ne pas bloquer le processus si l'envoi d'emails échoue
        try {
          // Appeler la fonction d'envoi groupé d'emails de réservation
          const emailResult = await sendHairSalonBookingEmails(booking);
          // Vérifier si l'envoi a réussi
          if (emailResult) {
            // Afficher un message de succès dans la console
            console.log('Emails de confirmation envoyés avec succès après vérification du paiement');
          } else {
            // Avertir si l'envoi a échoué sans lever d'exception
            console.warn('Échec de l\'envoi des emails de confirmation après vérification du paiement');
          }
        } catch (emailError) {
          // Capturer et afficher l'erreur d'envoi d'email sans interrompre le flux
          console.error('Erreur lors de l\'envoi des emails après vérification du paiement:', emailError);
        }
      }
    }

    // Retourner la réponse JSON avec le statut du paiement et l'ID de réservation
    return NextResponse.json({
      // Indiquer que la vérification s'est bien déroulée
      success: true,
      // Indiquer si le paiement a été effectué avec succès
      isPaid,
      // Retourner l'identifiant de la réservation
      bookingId,
    });
  } catch (error) {
    // En cas d'erreur, afficher les détails dans la console du serveur
    console.error('Erreur lors de la vérification du paiement:', error);
    // Retourner une erreur 500 (erreur interne du serveur)
    return NextResponse.json(
      { error: 'Erreur lors de la vérification du paiement' },
      { status: 500 }
    );
  }
}
