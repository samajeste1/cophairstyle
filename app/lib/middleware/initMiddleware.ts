import { NextRequest, NextResponse } from 'next/server';
import { initializeApp } from '../startup';

// Variable pour suivre si l'initialisation a été effectuée
let hasInitialized = false;

/**
 * Middleware pour initialiser l'application
 */
export async function initMiddleware(req: NextRequest) {
  // Ignorer les requêtes pour les ressources statiques
  if (
    req.nextUrl.pathname.startsWith('/_next') ||
    req.nextUrl.pathname.startsWith('/static') ||
    req.nextUrl.pathname.startsWith('/api/auto-sync') ||
    req.nextUrl.pathname.includes('.') // Fichiers avec extension (images, etc.)
  ) {
    return NextResponse.next();
  }
  
  // Initialiser l'application si ce n'est pas déjà fait
  if (!hasInitialized) {
    try {
      await initializeApp();
      hasInitialized = true;
    } catch (error) {
      console.error('Erreur lors de l\'initialisation via middleware:', error);
    }
  }
  
  return NextResponse.next();
} 