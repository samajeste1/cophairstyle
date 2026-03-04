// Forcer le rendu dynamique de cette route (désactiver le cache statique de Next.js)
export const dynamic = 'force-dynamic';

// Importation de NextResponse pour créer des réponses HTTP standardisées
import { NextResponse } from 'next/server';
// Importation de la bibliothèque Stripe pour interagir avec l'API de paiement
import Stripe from 'stripe';
// Importation de la promesse de connexion au client MongoDB natif
import clientPromise from '@/app/lib/mongodb/client';
// Importation de ObjectId pour manipuler les identifiants MongoDB
import { ObjectId } from 'mongodb';
// Importation de la fonction d'envoi d'email de confirmation de réservation
import { sendBookingConfirmation } from '@/app/lib/email/sendEmail';
// Importation du nom de la base de données depuis la configuration centralisée
import { DB_NAME } from '@/app/lib/config/database';

// Initialisation de l'instance Stripe avec la clé secrète depuis les variables d'environnement
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);

// Fonction pour nettoyer et formater les données de réservation avant l'envoi par email
function cleanBookingData(booking: any) {
  // Déstructurer les propriétés utiles de la réservation
  const {
    _id,              // Identifiant unique de la réservation
    pickupAddress,    // Adresse de prise en charge
    dropoffAddress,   // Adresse de destination
    date,             // Date de la réservation
    time,             // Heure de la réservation
    passengers,       // Nombre de passagers
    price,            // Prix de la réservation
    status,           // Statut de la réservation
    userEmail,        // Email de l'utilisateur
    userName          // Nom de l'utilisateur
  } = booking;

  // Retourner un objet nettoyé avec les données formatées
  return {
    _id: _id.toString(),                              // Convertir l'ObjectId en chaîne de caractères
    pickupAddress,                                     // Adresse de prise en charge
    dropoffAddress,                                    // Adresse de destination
    date: new Date(date).toISOString().split('T')[0], // Formater la date au format yyyy-MM-dd
    time,                                              // Heure de la réservation
    passengers,                                        // Nombre de passagers
    price,                                             // Prix de la réservation
    status,                                            // Statut de la réservation
    userEmail,                                         // Email de l'utilisateur
    userName                                           // Nom de l'utilisateur
  };
}

// Route GET /api/confirm-booking - Confirmer une réservation après un paiement Stripe réussi
export async function GET(request: Request) {
  try {
    // Extraire les paramètres de recherche depuis l'URL de la requête
    const { searchParams } = new URL(request.url);
    // Récupérer l'identifiant de session Stripe depuis les paramètres de l'URL
    const sessionId = searchParams.get('session_id');

    // Vérifier que l'identifiant de session est bien fourni
    if (!sessionId) {
      // Retourner une erreur 400 si le session_id est manquant
      return NextResponse.json(
        { error: 'Session ID manquant' },
        { status: 400 }
      );
    }

    // Récupérer les détails de la session de paiement Stripe via l'API
    const session = await stripe.checkout.sessions.retrieve(sessionId);
    // Afficher les détails de la session Stripe dans la console pour le débogage
    console.log('Session Stripe récupérée:', session);

    // Vérifier que la session contient bien un ID de réservation dans ses métadonnées
    if (!session?.metadata?.bookingId) {
      // Retourner une erreur 400 si l'ID de réservation est manquant
      return NextResponse.json(
        { error: 'ID de réservation manquant' },
        { status: 400 }
      );
    }

    // Extraire l'ID de réservation des métadonnées de la session Stripe
    const bookingId = session.metadata.bookingId;
    // Afficher l'ID de réservation dans la console
    console.log('BookingId:', bookingId);

    // Afficher un message de connexion à la base de données
    console.log('Connexion à MongoDB...');
    // Obtenir une connexion au client MongoDB natif
    const client = await clientPromise;
    // Sélectionner la base de données par son nom
    const db = client.db(DB_NAME);
    // Confirmer la connexion réussie dans la console
    console.log('Connecté à la base de données', DB_NAME);

    try {
      // Afficher l'ID de réservation recherché dans la console
      console.log('Recherche de la réservation avec ID:', bookingId);

      // Rechercher la réservation dans la collection bookings par son ObjectId
      const booking = await db.collection('bookings').findOne({
        _id: new ObjectId(bookingId)
      });

      // Afficher la réservation trouvée dans la console
      console.log('Réservation trouvée:', booking);

      // Si la réservation n'est pas trouvée dans la base de données
      if (!booking) {
        // Afficher un message d'avertissement dans la console
        console.log('Réservation non trouvée, vérification de toutes les réservations...');
        // Récupérer toutes les réservations pour le débogage
        const allBookings = await db.collection('bookings').find({}).toArray();
        // Afficher toutes les réservations dans la console pour identifier le problème
        console.log('Toutes les réservations:', allBookings);

        // Retourner une erreur 404 indiquant que la réservation n'existe pas
        return NextResponse.json(
          { error: 'Réservation non trouvée' },
          { status: 404 }
        );
      }

      // Afficher l'email du client Stripe pour rechercher l'utilisateur
      console.log('Recherche de l\'utilisateur avec email:', session.customer_details?.email);
      // Rechercher l'utilisateur dans la collection users par son email
      const user = await db.collection('users').findOne({
        email: session.customer_details?.email
      });

      // Si l'utilisateur n'est pas trouvé dans la base de données
      if (!user) {
        // Afficher un message indiquant la création d'un nouvel utilisateur
        console.log('Utilisateur non trouvé, création d\'un nouvel utilisateur');
        // Préparer les données du nouvel utilisateur
        const newUser = {
          email: session.customer_details?.email,  // Email du client Stripe
          name: session.customer_details?.name,    // Nom du client Stripe
          createdAt: new Date()                    // Date de création
        };
        // Insérer le nouvel utilisateur dans la collection users
        const result = await db.collection('users').insertOne(newUser);
        // Afficher l'ID du nouvel utilisateur créé
        console.log('Nouvel utilisateur créé:', result.insertedId);
      }

      // Afficher un message de mise à jour du statut de la réservation
      console.log('Mise à jour du statut de la réservation...');
      // Mettre à jour le statut de la réservation en "pending" et ajouter les informations de paiement
      const updateResult = await db.collection('bookings').updateOne(
        { _id: new ObjectId(bookingId) },
        {
          $set: {
            status: 'pending',                            // Mettre le statut en attente de confirmation
            paymentId: sessionId,                         // Enregistrer l'identifiant de la session de paiement
            updatedAt: new Date(),                        // Mettre à jour la date de modification
            userEmail: session.customer_details?.email,   // Enregistrer l'email du client
            userName: session.customer_details?.name      // Enregistrer le nom du client
          }
        }
      );

      // Afficher le résultat de la mise à jour dans la console
      console.log('Résultat de la mise à jour:', updateResult);

      // Nettoyer les données de réservation pour préparer l'envoi de l'email
      const cleanedBooking = cleanBookingData(booking);
      // Afficher les données nettoyées dans la console
      console.log('Données de réservation nettoyées pour l\'email:', cleanedBooking);

      // Préparer l'envoi de l'email de confirmation
      console.log('Préparation de l\'envoi de l\'email...');
      // Envoyer l'email de confirmation de réservation au client
      await sendBookingConfirmation(
        session.customer_details?.email || '',   // Email du destinataire (ou chaîne vide si absent)
        session.customer_details?.name || '',    // Nom du destinataire (ou chaîne vide si absent)
        cleanedBooking                           // Données de réservation nettoyées
      );
      // Confirmer l'envoi réussi de l'email dans la console
      console.log('Email envoyé avec succès');

      // Retourner une réponse de succès
      return NextResponse.json({ success: true });
    } catch (dbError) {
      // Afficher l'erreur détaillée d'accès à la base de données dans la console
      console.error('Erreur détaillée lors de l\'accès à la base de données:', dbError);
      // Retourner une erreur 500 pour un problème d'accès à la base de données
      return NextResponse.json(
        { error: 'Erreur lors de l\'accès à la base de données' },
        { status: 500 }
      );
    }
  } catch (error) {
    // Afficher l'erreur globale dans la console
    console.error('Erreur lors de la confirmation de la réservation:', error);
    // Retourner une erreur 500 en cas de problème serveur général
    return NextResponse.json(
      { error: 'Une erreur est survenue lors de la confirmation' },
      { status: 500 }
    );
  }
}