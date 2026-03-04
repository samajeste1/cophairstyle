// Importation de NextResponse pour gérer les réponses HTTP dans Next.js
import { NextResponse } from 'next/server';
// Importation de getServerSession pour récupérer la session utilisateur côté serveur
import { getServerSession } from 'next-auth';
// Importation des options de configuration d'authentification NextAuth
import { authOptions } from '@/app/lib/utils/authOptions';
// Importation de la promesse de connexion au client MongoDB
import clientPromise from '@/app/lib/mongodb/client';
// Importation de ObjectId pour manipuler les identifiants MongoDB
import { ObjectId } from 'mongodb';
// Importation de la fonction d'envoi d'emails de changement de statut de réservation
import { sendBookingStatusEmail } from '@/app/lib/email/sendEmail';
// Importation de la fonction de libération des créneaux horaires après annulation
import { releaseAvailabilityAfterCancellation } from '@/app/lib/email/index';
// Importation de la bibliothèque Stripe pour gérer les remboursements
import Stripe from 'stripe';
// Importation du nom de la base de données depuis la configuration centralisée
import { DB_NAME } from '@/app/lib/config/database';

// Initialisation du client Stripe avec la clé secrète depuis les variables d'environnement
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);

// Définition de la fonction POST pour annuler une réservation par le staff
export async function POST(request: Request) {
  // Bloc try-catch pour gérer les erreurs potentielles
  try {
    // Vérifier l'authentification de l'utilisateur
    const session = await getServerSession(authOptions);
    // Vérifier que l'utilisateur est connecté et qu'il est membre du staff
    if (!session || !session.user.isStaff) {
      // Retourner une erreur 401 si l'utilisateur n'est pas autorisé
      return NextResponse.json(
        { error: 'Non autorisé' },
        { status: 401 }
      );
    }

    // Extraire l'ID de la réservation depuis le corps de la requête JSON
    const { bookingId } = await request.json();
    // Vérifier que l'ID de réservation est présent
    if (!bookingId) {
      // Retourner une erreur 400 si l'ID est manquant
      return NextResponse.json(
        { error: 'ID de réservation manquant' },
        { status: 400 }
      );
    }

    // Établir la connexion au client MongoDB
    const client = await clientPromise;
    // Sélectionner la base de données du projet
    const db = client.db(DB_NAME);

    // Rechercher la réservation dans la collection 'bookings' par son identifiant
    const booking = await db.collection('bookings').findOne({
      _id: new ObjectId(bookingId)
    });

    // Si la réservation n'est pas trouvée, retourner une erreur 404
    if (!booking) {
      return NextResponse.json(
        { error: 'Réservation non trouvée' },
        { status: 404 }
      );
    }

    // Vérifier que la réservation est bien en attente de confirmation
    if (booking.status !== 'pending') {
      // Retourner une erreur 400 si la réservation n'est pas en statut "pending"
      return NextResponse.json(
        { error: 'La réservation n\'est pas en attente de confirmation' },
        { status: 400 }
      );
    }

    // Si un paiement par carte a été effectué, tenter un remboursement via Stripe
    if (booking.paymentId) {
      // Bloc try-catch spécifique pour gérer les erreurs de remboursement Stripe
      try {
        // Créer un remboursement Stripe pour l'intention de paiement associée
        const refund = await stripe.refunds.create({
          // Identifiant de l'intention de paiement à rembourser
          payment_intent: booking.paymentId,
          // Raison du remboursement : demandé par le client
          reason: 'requested_by_customer'
        });
        // Afficher le résultat du remboursement dans la console
        console.log('Remboursement effectué:', refund);
      } catch (stripeError) {
        // En cas d'erreur de remboursement, l'afficher dans la console
        console.error('Erreur lors du remboursement:', stripeError);
        // On continue le processus d'annulation même si le remboursement échoue
        // Le staff devra gérer manuellement le remboursement dans ce cas
      }
    }

    // Mettre à jour le statut de la réservation à "cancelled" dans la base de données
    const updateResult = await db.collection('bookings').updateOne(
      // Filtrer par l'identifiant de la réservation
      { _id: new ObjectId(bookingId) },
      {
        $set: {
          // Passer le statut de la réservation à "cancelled"
          status: 'cancelled',
          // Enregistrer la date d'annulation
          cancelledAt: new Date(),
          // Enregistrer l'email du staff qui a annulé la réservation
          cancelledBy: session.user.email,
          // Enregistrer la raison de l'annulation
          cancellationReason: 'Refusée par le chauffeur'
        }
      }
    );

    // Vérifier que la mise à jour a bien été effectuée
    if (updateResult.modifiedCount === 0) {
      // Retourner une erreur 500 si aucun document n'a été modifié
      return NextResponse.json(
        { error: 'Erreur lors de l\'annulation de la réservation' },
        { status: 500 }
      );
    }

    // Libérer les créneaux horaires qui étaient réservés pour rendre les disponibilités à nouveau accessibles
    console.log('Annulation de la réservation, libération des créneaux...');
    // Appeler la fonction de libération des disponibilités
    const released = await releaseAvailabilityAfterCancellation(booking);
    // Afficher le résultat de la libération des créneaux
    console.log('Résultat de la libération des créneaux:', released ? 'Succès' : 'Échec ou aucun créneau à libérer');

    // Envoyer un email de notification d'annulation au client
    await sendBookingStatusEmail(booking, 'cancelled');

    // Retourner une réponse de succès
    return NextResponse.json({
      success: true,
      message: 'Réservation annulée avec succès'
    });
  } catch (error) {
    // En cas d'erreur, afficher les détails dans la console du serveur
    console.error('Erreur lors de l\'annulation de la réservation:', error);
    // Retourner une erreur 500 (erreur interne du serveur)
    return NextResponse.json(
      { error: 'Une erreur est survenue lors de l\'annulation' },
      { status: 500 }
    );
  }
}
