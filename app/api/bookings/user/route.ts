// Importation de NextResponse pour construire les réponses HTTP de l'API
import { NextResponse } from 'next/server';
// Importation de getServerSession depuis next-auth/next pour récupérer la session côté serveur
import { getServerSession } from 'next-auth/next';
// Importation des options de configuration d'authentification NextAuth
import { authOptions } from '@/app/lib/utils/authOptions';
// Importation de la promesse de connexion MongoDB (client natif, pas Mongoose)
import clientPromise from '@/app/lib/mongodb/client';
// Importation du nom de la base de données depuis la configuration centralisée
import { DB_NAME } from '@/app/lib/config/database';

// GET /api/bookings/user - Récupérer toutes les réservations de l'utilisateur connecté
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
        // Code 401 = Unauthorized (authentification requise)
        { status: 401 }
      );
    }

    // Connexion au client MongoDB via la promesse partagée (réutilise la connexion existante)
    const client = await clientPromise;
    // Sélection de la base de données du projet par son nom
    const db = client.db(DB_NAME);
    // Obtention d'une référence à la collection 'bookings' pour les requêtes
    const bookingsCollection = db.collection('bookings');

    // Récupération de toutes les réservations de l'utilisateur connecté, triées par date de création
    const bookings = await bookingsCollection.find({
      // Filtre : correspondance de l'email de l'utilisateur avec le champ userEmail des réservations
      userEmail: session.user.email
    })
    // Tri par date de création décroissante (les plus récentes en premier)
    .sort({ createdAt: -1 })
    // Conversion du curseur MongoDB en tableau JavaScript
    .toArray();

    // Retour des réservations trouvées au format JSON, encapsulées dans un objet
    return NextResponse.json({ bookings });
  } catch (error) {
    // Log de l'erreur pour le debugging côté serveur
    console.error('Erreur lors de la récupération des réservations:', error);
    // Retour d'une erreur générique au client
    return NextResponse.json(
      // Message d'erreur générique
      { error: 'Une erreur est survenue lors de la récupération des réservations' },
      // Code 500 = Internal Server Error
      { status: 500 }
    );
  }
}
