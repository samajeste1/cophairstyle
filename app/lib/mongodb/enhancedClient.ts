import { MongoClient } from 'mongodb';
import clientPromise from './client';
import { syncUserData } from '../middleware/userDataSync';
import { DB_NAME } from '../config/database';

// Variable pour suivre si la synchronisation a été effectuée
let hasSyncedData = false;

/**
 * Obtient une connexion à la base de données avec synchronisation automatique des données
 */
export async function getEnhancedDbClient() {
  try {
    const client = await clientPromise;
    
    // Synchroniser les données utilisateur une fois par session d'application
    if (!hasSyncedData) {
      console.log('Première connexion, synchronisation des données utilisateur...');
      await syncUserData(client);
      hasSyncedData = true;
    }
    
    return client;
  } catch (error) {
    console.error('Erreur lors de la connexion à la base de données:', error);
    throw error;
  }
}

/**
 * Obtient une connexion à la base de données spécifique
 */
export async function getEnhancedDb() {
  const client = await getEnhancedDbClient();
  return client.db(DB_NAME);
}