// Importation du client MongoDB amélioré pour obtenir une connexion à la base de données
import { getEnhancedDbClient } from '../mongodb/enhancedClient';
// Importation des fonctions de synchronisation et de recalcul des points utilisateur
import { syncUserData, recalculateUserPoints } from '../middleware/userDataSync';

// Variable globale servant de drapeau pour savoir si la synchronisation a déjà été effectuée
// Évite de relancer la synchronisation à chaque appel (exécution unique)
let hasSyncedData = false;

/**
 * Fonction pour synchroniser automatiquement les données au démarrage de l'application
 */
// Fonction asynchrone exportée qui synchronise les données utilisateur au premier appel
export async function autoSyncData() {
  // Vérification : si la synchronisation a déjà été faite, on sort immédiatement
  if (hasSyncedData) {
    // Retour anticipé pour éviter une double synchronisation
    return;
  }

  // Bloc try pour capturer les erreurs éventuelles lors de la synchronisation
  try {
    // Affichage d'un message dans la console pour indiquer le début de la synchronisation
    console.log('Démarrage de la synchronisation automatique des données...');

    // Obtenir une connexion à la base de données MongoDB via le client amélioré
    const client = await getEnhancedDbClient();

    // Lancer la synchronisation des informations de tous les utilisateurs
    await syncUserData(client);

    // Mettre le drapeau à true pour indiquer que la synchronisation est terminée
    hasSyncedData = true;

    // Affichage d'un message de succès dans la console
    console.log('Synchronisation automatique des données terminée avec succès');
  // Bloc catch pour gérer les erreurs survenues pendant la synchronisation
  } catch (error) {
    // Affichage de l'erreur dans la console sans interrompre l'application
    console.error('Erreur lors de la synchronisation automatique des données:', error);
  }
}

/**
 * Fonction pour recalculer les points de fidélité pour tous les utilisateurs
 */
// Fonction asynchrone exportée qui recalcule les points de fidélité de chaque utilisateur
export async function recalculateAllPoints() {
  // Bloc try pour capturer les erreurs éventuelles
  try {
    // Affichage d'un message dans la console pour indiquer le début du recalcul
    console.log('Démarrage du recalcul des points pour tous les utilisateurs...');

    // Obtenir une connexion à la base de données MongoDB
    const client = await getEnhancedDbClient();
    // Récupérer l'instance de la base de données à partir du client
    const db = client.db();

    // Requête MongoDB pour récupérer tous les documents de la collection 'users'
    const users = await db.collection('users').find({}).toArray();
    // Affichage du nombre d'utilisateurs trouvés dans la console
    console.log(`${users.length} utilisateurs trouvés`);

    // Boucle sur chaque utilisateur pour recalculer ses points individuellement
    for (const user of users) {
      // Appel de la fonction de recalcul avec l'ID de l'utilisateur converti en chaîne
      await recalculateUserPoints(client, user._id.toString());
    }

    // Affichage d'un message de succès une fois tous les recalculs terminés
    console.log('Recalcul des points terminé avec succès');
  // Bloc catch pour gérer les erreurs survenues pendant le recalcul
  } catch (error) {
    // Affichage de l'erreur dans la console sans interrompre l'application
    console.error('Erreur lors du recalcul des points:', error);
  }
}
