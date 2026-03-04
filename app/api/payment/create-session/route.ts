// Importation des types NextRequest et NextResponse pour gérer les requêtes et réponses HTTP dans Next.js
import { NextRequest, NextResponse } from 'next/server';
// Importation de getServerSession pour récupérer la session utilisateur côté serveur
import { getServerSession } from 'next-auth';
// Importation des options de configuration d'authentification NextAuth
import { authOptions } from '@/app/lib/utils/authOptions';
// Importation de la bibliothèque Stripe pour gérer les paiements en ligne
import Stripe from 'stripe';
// Importation de la fonction de connexion à la base de données MongoDB
import { connectToDatabase } from '@/app/lib/mongodb/index';
// Importation de ObjectId pour manipuler les identifiants MongoDB
import { ObjectId } from 'mongodb';

// Définition de la fonction POST pour créer une session de paiement
export async function POST(req: NextRequest) {
  // Bloc try-catch pour gérer les erreurs potentielles
  try {
    // Vérifier l'authentification de l'utilisateur
    const session = await getServerSession(authOptions);
    // Si l'utilisateur n'est pas connecté, retourner une erreur 401 (non autorisé)
    if (!session?.user) {
      return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
    }

    // Récupérer les données envoyées dans le corps de la requête JSON
    const { bookingId, serviceId, serviceName, price, date, time, paymentMethod } = await req.json();

    // Vérifier que toutes les données obligatoires sont présentes
    if (!bookingId || !serviceId || !serviceName || !price || !date || !time) {
      // Retourner une erreur 400 si des données sont manquantes
      return NextResponse.json(
        { error: 'Données manquantes pour créer la session de paiement' },
        { status: 400 }
      );
    }

    // Établir la connexion à la base de données MongoDB
    const { db } = await connectToDatabase();

    // Si le mode de paiement choisi est en espèces
    if (paymentMethod === 'cash') {
      // Mettre à jour la réservation dans la base de données pour le paiement en espèces
      await db.collection('bookings').updateOne(
        // Filtrer par l'identifiant de la réservation
        { _id: new ObjectId(bookingId) },
        {
          $set: {
            // Définir le mode de paiement comme espèces
            paymentMethod: 'cash',
            // Le statut du paiement reste en attente car il sera effectué sur place
            paymentStatus: 'pending', // Le paiement sera effectué sur place
            // Le statut de la réservation est en attente de confirmation manuelle par le staff
            status: 'pending', // Nécessite une confirmation manuelle par le staff
            // Enregistrer la date de dernière mise à jour
            updatedAt: new Date()
          }
        }
      );

      // Afficher un message de confirmation dans la console du serveur
      console.log('Réservation mise à jour pour paiement en espèces:', bookingId);
      // Retourner une réponse de succès avec l'URL de redirection vers la page d'attente
      return NextResponse.json({
        success: true,
        message: 'Réservation enregistrée avec paiement en espèces',
        redirectUrl: '/booking/pending'
      });
    }

    // Pour les paiements par carte, créer une session Stripe
    // Initialiser le client Stripe avec la clé secrète depuis les variables d'environnement
    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
      // Spécifier la version de l'API Stripe à utiliser
      apiVersion: '2025-02-24.acacia',
    });

    // Récupérer le nom du salon depuis les variables d'environnement, avec une valeur par défaut
    const salonName = process.env.SALON_NAME || 'Co\'phairstyle';
    // Récupérer le nom du coiffeur depuis les variables d'environnement, avec une valeur par défaut
    const staffName = process.env.STAFF_NAME || 'Votre coiffeur';

    // Créer une session de paiement Stripe Checkout
    const stripeSession = await stripe.checkout.sessions.create({
      // Autoriser uniquement les paiements par carte bancaire
      payment_method_types: ['card'],
      // Définir les articles à payer (un seul article : le service de coiffure)
      line_items: [
        {
          // Données de tarification pour l'article
          price_data: {
            // Devise utilisée : euro
            currency: 'eur',
            // Informations sur le produit/service
            product_data: {
              // Nom du service affiché sur la page de paiement Stripe
              name: serviceName,
              // Description du rendez-vous avec la date, l'heure, le coiffeur et le salon
              description: `Rendez-vous le ${new Date(date).toLocaleDateString('fr-FR')} à ${time} avec ${staffName} - ${salonName}`,
            },
            // Montant en centimes (Stripe utilise les centimes, donc on multiplie par 100)
            unit_amount: Math.round(price * 100), // Stripe utilise les centimes
          },
          // Quantité de l'article (toujours 1 pour un service)
          quantity: 1,
        },
      ],
      // Mode de paiement unique (pas d'abonnement)
      mode: 'payment',
      // URL de redirection après un paiement réussi, avec l'ID de session Stripe en paramètre
      success_url: `${process.env.NEXT_PUBLIC_BASE_URL}/booking/success?session_id={CHECKOUT_SESSION_ID}`,
      // URL de redirection si le client annule le paiement
      cancel_url: `${process.env.NEXT_PUBLIC_BASE_URL}/booking`,
      // Pré-remplir l'email du client sur la page de paiement Stripe
      customer_email: session.user.email!,
      // Métadonnées personnalisées associées à la session (utilisées par le webhook)
      metadata: {
        // Identifiant de la réservation pour retrouver la réservation après paiement
        bookingId,
        // Identifiant du service réservé
        serviceId,
        // Identifiant de l'utilisateur qui effectue la réservation
        userId: session.user.id,
      },
    });

    // Mettre à jour la réservation dans la base de données avec l'ID de session Stripe
    await db.collection('bookings').updateOne(
      // Filtrer par l'identifiant de la réservation
      { _id: new ObjectId(bookingId) },
      {
        $set: {
          // Enregistrer l'identifiant de la session Stripe pour le suivi
          stripeSessionId: stripeSession.id,
          // Le statut du paiement est en attente jusqu'à confirmation par Stripe
          paymentStatus: 'pending',
          // Définir le mode de paiement comme carte bancaire
          paymentMethod: 'card',
          // Le statut sera mis à jour à 'confirmed' après paiement réussi via le webhook
          status: 'pending', // Sera mis à jour à 'confirmed' après paiement réussi
          // Enregistrer la date de dernière mise à jour
          updatedAt: new Date(),
          // Les emails seront envoyés uniquement après confirmation du paiement (via webhook)
          emailsSent: false
        }
      }
    );

    // Afficher l'ID de la session Stripe créée dans la console du serveur
    console.log('Session Stripe créée:', stripeSession.id);
    // Retourner l'URL de la page de paiement Stripe au client
    return NextResponse.json({ sessionUrl: stripeSession.url });
  } catch (error) {
    // En cas d'erreur, afficher les détails dans la console du serveur
    console.error('Erreur lors de la création de la session de paiement:', error);
    // Retourner une erreur 500 (erreur interne du serveur)
    return NextResponse.json(
      { error: 'Erreur lors de la création de la session de paiement' },
      { status: 500 }
    );
  }
}
