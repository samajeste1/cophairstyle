// Importation des types NextRequest et NextResponse depuis le serveur Next.js
import { NextRequest, NextResponse } from 'next/server';
// Importation de la fonction d'initialisation de l'application
import { initializeApp } from '../startup';

// Variable pour suivre si l'initialisation a été effectuée (évite les initialisations multiples)
let hasInitialized = false;

/**
 * Middleware pour initialiser l'application
 */
// Fonction asynchrone du middleware qui s'exécute avant chaque requête
export async function initMiddleware(req: NextRequest) {
  // Ignorer les requêtes pour les ressources statiques
  // Vérification si la requête concerne des ressources qui ne nécessitent pas d'initialisation
  if (
    // Ignorer les requêtes vers les fichiers internes de Next.js (bundles JS, CSS, etc.)
    req.nextUrl.pathname.startsWith('/_next') ||
    // Ignorer les requêtes vers le dossier des fichiers statiques
    req.nextUrl.pathname.startsWith('/static') ||
    // Ignorer les requêtes vers l'API de synchronisation automatique (éviter les boucles)
    req.nextUrl.pathname.startsWith('/api/auto-sync') ||
    // Ignorer les fichiers avec extension (images, polices, etc.)
    req.nextUrl.pathname.includes('.') // Fichiers avec extension (images, etc.)
  ) {
    // Laisser passer la requête sans initialisation
    return NextResponse.next();
  }

  // Initialiser l'application si ce n'est pas déjà fait
  // Vérification si l'initialisation n'a pas encore été effectuée
  if (!hasInitialized) {
    // Bloc try-catch pour gérer les erreurs d'initialisation
    try {
      // Appel de la fonction d'initialisation de l'application
      await initializeApp();
      // Marquage de l'initialisation comme effectuée
      hasInitialized = true;
    } catch (error) {
      // Affichage de l'erreur dans la console en cas d'échec d'initialisation
      console.error('Erreur lors de l\'initialisation via middleware:', error);
    }
  }

  // Laisser passer la requête vers le handler suivant
  return NextResponse.next();
}
