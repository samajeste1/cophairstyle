// Forcer le rendu dynamique de cette route (désactiver le cache statique de Next.js)
export const dynamic = 'force-dynamic';

// Importation des types NextRequest et NextResponse pour gérer les requêtes et réponses HTTP
import { NextRequest, NextResponse } from 'next/server';
// Importation de la bibliothèque Stripe pour vérifier le statut du paiement
import Stripe from 'stripe';
// Importation de la promesse de connexion au client MongoDB
import clientPromise from '@/app/lib/mongodb/client';
// Importation de ObjectId pour manipuler les identifiants MongoDB
import { ObjectId } from 'mongodb';
// Importation du nom de la base de données depuis la configuration centralisée
import { DB_NAME } from '@/app/lib/config/database';

// Initialisation du client Stripe avec la clé secrète depuis les variables d'environnement
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  // Spécifier la version de l'API Stripe à utiliser
  apiVersion: '2025-02-24.acacia'
});

// Définition de la fonction GET pour vérifier un paiement Stripe (route alternative)
export async function GET(request: NextRequest) {
  // Bloc try-catch pour gérer les erreurs potentielles
  try {
    // Extraire les paramètres de recherche depuis l'URL de la requête
    const { searchParams } = new URL(request.url);
    // Récupérer l'ID de session Stripe depuis les paramètres de l'URL
    const sessionId = searchParams.get('session_id');

    // Afficher dans la console l'ID de session en cours de vérification
    console.log('Verifying payment for session:', sessionId);

    // Si l'ID de session est absent, retourner une erreur 400 (requête invalide)
    if (!sessionId) {
      return NextResponse.json({ error: 'Session ID manquant' }, { status: 400 });
    }

    // Récupérer les détails de la session de paiement depuis l'API Stripe
    const session = await stripe.checkout.sessions.retrieve(sessionId);
    // Afficher les détails complets de la session dans la console
    console.log('Stripe session:', session);

    // Établir la connexion au client MongoDB
    const client = await clientPromise;
    // Sélectionner la base de données du projet
    const db = client.db(DB_NAME);

    // Extraire l'ID de réservation depuis les métadonnées de la session Stripe
    const bookingId = session.metadata?.bookingId;
    // Si l'ID de réservation est absent des métadonnées, lever une erreur
    if (!bookingId) {
      throw new Error('ID de réservation manquant');
    }

    // Rechercher la réservation dans la collection 'bookings' par son identifiant
    const booking = await db.collection('bookings').findOne({
      _id: new ObjectId(bookingId)  // Conversion de la chaîne en ObjectId MongoDB
    });

    // Afficher la réservation trouvée dans la console
    console.log('Found booking:', booking);

    // Si la réservation n'existe pas, retourner une erreur 404 (non trouvée)
    if (!booking) {
      return NextResponse.json({ error: 'Réservation non trouvée' }, { status: 404 });
    }

    // Mettre à jour le statut de paiement de la réservation dans la base de données
    await db.collection('bookings').updateOne(
      // Filtrer par l'identifiant de la réservation (conversion en ObjectId)
      { _id: new ObjectId(bookingId) },  // Ici aussi
      // Définir les champs à mettre à jour
      { $set: {
        // Marquer le paiement comme effectué
        paymentStatus: 'paid',
        // Enregistrer l'ID de la session Stripe pour le suivi
        stripeSessionId: sessionId
      }}
    );

    // Retourner une réponse de succès
    return NextResponse.json({ success: true });

  } catch (error) {
    // En cas d'erreur, afficher les détails dans la console du serveur
    console.error('Erreur lors de la vérification du paiement:', error);
    // Retourner une erreur 500 (erreur interne du serveur)
    return NextResponse.json({ error: "Erreur serveur" }, { status: 500 });
  }
}
