// Importation de NextResponse pour construire les réponses HTTP de l'API
import { NextResponse } from 'next/server';
// Importation de getServerSession depuis next-auth/next pour récupérer la session côté serveur
import { getServerSession } from 'next-auth/next';
// Importation des options de configuration d'authentification NextAuth
import { authOptions } from '@/app/lib/utils/authOptions';
// Importation de la fonction de connexion à MongoDB via Mongoose
import dbConnect from '@/app/lib/dbConnect';
// Importation de Mongoose pour accéder aux modèles enregistrés dynamiquement
import mongoose from 'mongoose';
// Importation du modèle Mongoose pour les utilisateurs (points de fidélité, historique)
import { User } from '@/app/models/User';
// Importation du modèle Mongoose pour les réservations
import Booking from '@/app/models/Booking';

// GET /api/bookings/stats - Récupérer les statistiques de réservation de l'utilisateur connecté
export async function GET() {
  // Bloc try pour capturer toute erreur inattendue
  try {
    // Récupération de la session utilisateur avec les options d'authentification
    const session = await getServerSession(authOptions);

    // Vérification que l'utilisateur est connecté (session et données utilisateur présentes)
    if (!session || !session.user) {
      // Retour d'une erreur 401 si l'utilisateur n'est pas authentifié
      return NextResponse.json(
        // Message d'erreur d'authentification
        { error: 'Non autorisé' },
        // Code 401 = Unauthorized
        { status: 401 }
      );
    }

    // Connexion à la base de données MongoDB via Mongoose
    await dbConnect();

    // Récupération de l'utilisateur depuis la base pour obtenir ses points de fidélité
    const user = await (User as any).findOne({ email: session.user.email });
    // Extraction des points de fidélité de l'utilisateur (0 par défaut si non défini)
    const loyaltyPoints = user ? user.points || 0 : 0;

    // Vérification que le modèle Booking est bien disponible (chargé par Mongoose)
    if (!Booking) {
      // Log d'erreur si le modèle Booking n'est pas trouvé
      console.error('Modèle Booking non trouvé');
      // Retour de statistiques vides avec les points de fidélité (dégradation gracieuse)
      return NextResponse.json({
        // Nombre total de réservations : 0 (pas de données)
        totalBookings: 0,
        // Nombre de réservations terminées : 0
        completedBookings: 0,
        // Nombre de réservations en attente : 0
        pendingBookings: 0,
        // Nombre de réservations confirmées : 0
        confirmedBookings: 0,
        // Total dépensé en euros : 0
        totalSpent: 0,
        // Distance totale : 0 (champ hérité, non utilisé pour un salon de coiffure)
        totalDistance: 0,
        // Points de fidélité de l'utilisateur (seule donnée disponible)
        loyaltyPoints
      });
    }

    // Récupération de toutes les réservations de l'utilisateur avec une requête flexible
    const bookings = await (Booking as any).find({
      // Opérateur $or : recherche par email OU par identifiant utilisateur
      $or: [
        // Condition 1 : correspondance par l'email stocké dans l'objet user de la réservation
        { 'user.email': session.user.email },
        // Condition 2 : correspondance par l'identifiant MongoDB de l'utilisateur
        { userId: user?._id }
      ]
    });

    // Log du nombre de réservations trouvées pour le debugging
    console.log('Réservations trouvées pour', session.user.email, ':', bookings.length);

    // Calcul du nombre de réservations terminées (statut "completed")
    const completedBookings = bookings.filter(booking => booking.status === 'completed').length;
    // Calcul du nombre de réservations en attente (statut "pending")
    const pendingBookings = bookings.filter(booking => booking.status === 'pending').length;
    // Calcul du nombre de réservations confirmées (statut "confirmed")
    const confirmedBookings = bookings.filter(booking => booking.status === 'confirmed').length;
    // Calcul du nombre total de réservations (tous statuts confondus)
    const totalBookings = bookings.length;

    // Calcul du montant total dépensé (somme des prix des réservations payées ou confirmées)
    const totalSpent = bookings
      // Filtrage : ne garder que les réservations terminées ou confirmées (pas les annulées)
      .filter(booking => booking.status === 'completed' || booking.status === 'confirmed')
      // Réduction : accumulation du prix de chaque réservation
      .reduce((total, booking) => {
        // Récupération du prix du service depuis les détails dénormalisés (0 si non défini)
        const price = booking.serviceDetails?.price || 0;
        // Addition du prix au total cumulé
        return total + price;
      // Valeur initiale de l'accumulateur : 0
      }, 0);

    // Log des statistiques calculées pour le debugging
    console.log('Stats calculées:', {
      totalBookings,
      completedBookings,
      pendingBookings,
      confirmedBookings,
      totalSpent,
      loyaltyPoints,
      bookingsCount: bookings.length
    });

    // Retour des statistiques complètes au format JSON
    return NextResponse.json({
      // Nombre total de réservations de l'utilisateur
      totalBookings,
      // Nombre de réservations terminées avec succès
      completedBookings,
      // Nombre de réservations en attente de confirmation
      pendingBookings,
      // Nombre de réservations confirmées
      confirmedBookings,
      // Montant total dépensé en euros
      totalSpent,
      // Distance totale : toujours 0 (champ conservé pour compatibilité de l'interface)
      totalDistance: 0,
      // Points de fidélité cumulés de l'utilisateur
      loyaltyPoints
    });
  } catch (error) {
    // Log de l'erreur pour le debugging côté serveur
    console.error('Erreur lors de la récupération des statistiques:', error);
    // Retour d'une erreur générique au client
    return NextResponse.json(
      // Message d'erreur générique
      { error: 'Une erreur est survenue lors de la récupération des statistiques' },
      // Code 500 = Internal Server Error
      { status: 500 }
    );
  }
}
