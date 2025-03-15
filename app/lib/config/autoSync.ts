import { getEnhancedDbClient } from '../mongodb/enhancedClient';
import { syncUserData, recalculateUserPoints } from '../middleware/userDataSync';

// Variable pour suivre si la synchronisation a été effectuée
let hasSyncedData = false;

/**
 * Fonction pour synchroniser automatiquement les données au démarrage de l'application
 */
export async function autoSyncData() {
  if (hasSyncedData) {
    return;
  }
  
  try {
    console.log('Démarrage de la synchronisation automatique des données...');
    
    // Obtenir une connexion à la base de données
    const client = await getEnhancedDbClient();
    
    // Synchroniser les informations utilisateur
    await syncUserData(client);
    
    // Marquer la synchronisation comme effectuée
    hasSyncedData = true;
    
    console.log('Synchronisation automatique des données terminée avec succès');
  } catch (error) {
    console.error('Erreur lors de la synchronisation automatique des données:', error);
  }
}

/**
 * Fonction pour recalculer les points de fidélité pour tous les utilisateurs
 */
export async function recalculateAllPoints() {
  try {
    console.log('Démarrage du recalcul des points pour tous les utilisateurs...');
    
    // Obtenir une connexion à la base de données
    const client = await getEnhancedDbClient();
    const db = client.db();
    
    // Récupérer tous les utilisateurs
    const users = await db.collection('users').find({}).toArray();
    console.log(`${users.length} utilisateurs trouvés`);
    
    // Recalculer les points pour chaque utilisateur
    for (const user of users) {
      await recalculateUserPoints(client, user._id.toString());
    }
    
    console.log('Recalcul des points terminé avec succès');
  } catch (error) {
    console.error('Erreur lors du recalcul des points:', error);
  }
} 