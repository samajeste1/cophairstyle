import { autoSyncData, recalculateAllPoints } from './config/autoSync';

// Variable pour suivre si la synchronisation a été effectuée
let hasInitialized = false;

/**
 * Fonction pour initialiser l'application
 * Cette fonction est appelée une seule fois au démarrage de l'application
 */
export async function initializeApp() {
  if (hasInitialized) {
    return;
  }
  
  console.log('Initialisation de l\'application...');
  
  try {
    // Synchroniser les données utilisateur
    await autoSyncData();
    
    // Recalculer les points pour tous les utilisateurs
    await recalculateAllPoints();
    
    // Marquer l'initialisation comme effectuée
    hasInitialized = true;
    
    console.log('Initialisation de l\'application terminée avec succès');
  } catch (error) {
    console.error('Erreur lors de l\'initialisation de l\'application:', error);
  }
}

// Exécuter l'initialisation au chargement du module
if (typeof window === 'undefined') {
  // Exécuter uniquement côté serveur
  console.log('Démarrage de l\'initialisation côté serveur...');
  initializeApp().catch(console.error);
} 