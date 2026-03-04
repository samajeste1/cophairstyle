// Importation des fonctions de synchronisation automatique et de recalcul des points
import { autoSyncData, recalculateAllPoints } from './config/autoSync';

// Variable pour suivre si la synchronisation a été effectuée (évite les initialisations multiples)
let hasInitialized = false;

/**
 * Fonction pour initialiser l'application
 * Cette fonction est appelée une seule fois au démarrage de l'application
 */
// Fonction asynchrone d'initialisation de l'application
export async function initializeApp() {
  // Si l'application a déjà été initialisée, sortir immédiatement
  if (hasInitialized) {
    // Retour anticipé pour éviter une double initialisation
    return;
  }

  // Affichage d'un message de log pour indiquer le début de l'initialisation
  console.log('Initialisation de l\'application...');

  // Bloc try-catch pour gérer les erreurs d'initialisation
  try {
    // Synchroniser les données utilisateur (mise à jour des infos dans les réservations)
    await autoSyncData();

    // Recalculer les points pour tous les utilisateurs (points de fidélité)
    await recalculateAllPoints();

    // Marquer l'initialisation comme effectuée pour éviter les doublons
    hasInitialized = true;

    // Affichage d'un message de succès dans la console
    console.log('Initialisation de l\'application terminée avec succès');
  } catch (error) {
    // Affichage de l'erreur dans la console en cas d'échec
    console.error('Erreur lors de l\'initialisation de l\'application:', error);
  }
}

// Exécuter l'initialisation au chargement du module
// Vérification que le code s'exécute côté serveur (pas dans le navigateur)
if (typeof window === 'undefined') {
  // Exécuter uniquement côté serveur
  // Affichage d'un message de log pour le démarrage de l'initialisation serveur
  console.log('Démarrage de l\'initialisation côté serveur...');
  // Appel de la fonction d'initialisation et capture des erreurs éventuelles
  initializeApp().catch(console.error);
}
