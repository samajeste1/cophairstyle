// Importation du client MongoDB depuis le package officiel
import { MongoClient } from 'mongodb';
// Importation de la promesse de connexion MongoDB depuis le module client local
import clientPromise from './client';
// Importation de la fonction de synchronisation des données utilisateur
import { syncUserData } from '../middleware/userDataSync';
// Importation du nom de la base de données depuis la configuration
import { DB_NAME } from '../config/database';

// Variable pour suivre si la synchronisation des données a déjà été effectuée
let hasSyncedData = false;

/**
 * Obtient une connexion à la base de données avec synchronisation automatique des données
 */
// Fonction asynchrone qui retourne le client MongoDB avec synchronisation automatique
export async function getEnhancedDbClient() {
  // Bloc try-catch pour gérer les erreurs de connexion
  try {
    // Attente de la résolution de la promesse de connexion MongoDB
    const client = await clientPromise;

    // Synchroniser les données utilisateur une fois par session d'application
    // Vérification si la synchronisation n'a pas encore été effectuée
    if (!hasSyncedData) {
      // Affichage d'un message de log pour indiquer le début de la synchronisation
      console.log('Première connexion, synchronisation des données utilisateur...');
      // Appel de la fonction de synchronisation des données utilisateur avec le client MongoDB
      await syncUserData(client);
      // Marquage de la synchronisation comme effectuée pour éviter les doublons
      hasSyncedData = true;
    }

    // Retourne le client MongoDB connecté et synchronisé
    return client;
  } catch (error) {
    // Affichage de l'erreur dans la console en cas d'échec de connexion
    console.error('Erreur lors de la connexion à la base de données:', error);
    // Propagation de l'erreur pour que l'appelant puisse la gérer
    throw error;
  }
}

/**
 * Obtient une connexion à la base de données spécifique
 */
// Fonction asynchrone qui retourne directement l'objet base de données (Db)
export async function getEnhancedDb() {
  // Récupération du client MongoDB via la fonction enrichie
  const client = await getEnhancedDbClient();
  // Retourne l'objet base de données correspondant au nom configuré (DB_NAME)
  return client.db(DB_NAME);
}
