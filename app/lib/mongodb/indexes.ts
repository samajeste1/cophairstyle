// Importation de la promesse de connexion MongoDB depuis le module client local
import clientPromise from './client';
// Importation du nom de la base de données depuis la configuration
import { DB_NAME } from '@/app/lib/config/database';

// Fonction asynchrone pour créer les index MongoDB nécessaires à l'application
export async function createIndexes() {
  // Bloc try-catch pour gérer les erreurs lors de la création des index
  try {
    // Attente de la résolution de la promesse de connexion MongoDB
    const client = await clientPromise;
    // Récupération de la base de données spécifique via le nom configuré
    const db = client.db(DB_NAME);

    // Index pour les recherches de réservations
    // Création d'un index composé sur userId (croissant) et createdAt (décroissant) pour les requêtes de réservations par utilisateur triées par date
    await db.collection('bookings').createIndex({ userId: 1, createdAt: -1 });
    // Création d'un index sur le champ status pour filtrer les réservations par statut (pending, confirmed, etc.)
    await db.collection('bookings').createIndex({ status: 1 });
    // Création d'un index sur le champ date pour rechercher les réservations par date
    await db.collection('bookings').createIndex({ date: 1 });

    // Affichage d'un message de succès dans la console
    console.log('Index MongoDB créés avec succès');
  } catch (error) {
    // Affichage de l'erreur dans la console en cas d'échec de création des index
    console.error('Erreur lors de la création des index:', error);
  }
}
