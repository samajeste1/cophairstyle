// Importation de NextResponse pour créer des redirections et des réponses HTTP
import { NextResponse } from 'next/server';
// Importation de getToken pour récupérer le token JWT de la session NextAuth
import { getToken } from 'next-auth/jwt';
// Importation du type NextRequest pour typer les requêtes entrantes
import { NextRequest } from 'next/server';

// Définition des routes qui nécessitent une authentification (l'utilisateur doit être connecté)
const protectedRoutes = ['/dashboard', '/profile', '/booking', '/history'];
// Définition des routes publiques accessibles sans authentification
const publicRoutes = ['/', '/about', '/services', '/contact'];

// Fonction middleware d'authentification exécutée à chaque requête correspondant au matcher
export async function middleware(request: NextRequest) {
  // Récupérer le token JWT de la session de l'utilisateur (null si non connecté)
  const token = await getToken({ req: request });
  // Vérifier si l'email de l'utilisateur correspond à l'email du staff/employé
  const isStaffEmail = token?.email === process.env.STAFF_EMAIL;
  // Extraire le chemin de l'URL de la requête
  const path = request.nextUrl.pathname;

  // Autoriser toutes les routes commençant par /auth/ (connexion, inscription, etc.) sans vérification
  if (path.startsWith('/auth/')) {
    return NextResponse.next();
  }

  // Autoriser toutes les routes publiques sans vérification d'authentification
  if (publicRoutes.some(route => path === route)) {
    return NextResponse.next();
  }

  // Autoriser toutes les requêtes API sans vérification (elles ont leur propre sécurité)
  if (path.startsWith('/api/')) {
    return NextResponse.next();
  }

  // Vérifier si la route actuelle fait partie des routes protégées
  const isProtectedRoute = protectedRoutes.some(route => path.startsWith(route));

  // Si c'est une route protégée et que l'utilisateur n'est pas connecté (pas de token)
  if (isProtectedRoute && !token) {
    // Cloner l'URL actuelle pour la modifier
    const url = request.nextUrl.clone();
    // Rediriger vers la page de connexion
    url.pathname = '/auth/signin';
    // Ajouter l'URL de callback pour rediriger l'utilisateur après connexion
    url.searchParams.set('callbackUrl', path);
    // Effectuer la redirection vers la page de connexion
    return NextResponse.redirect(url);
  }

  // Si l'utilisateur est un membre du staff et tente d'accéder au dashboard client
  if (isStaffEmail && path === '/dashboard') {
    // Cloner l'URL pour la modifier
    const url = request.nextUrl.clone();
    // Rediriger vers le tableau de bord du staff
    url.pathname = '/staff/dashboard';
    // Effectuer la redirection vers le dashboard staff
    return NextResponse.redirect(url);
  }

  // Empêcher l'accès aux pages staff pour les utilisateurs qui ne sont pas du staff
  if (!isStaffEmail && path.startsWith('/staff')) {
    // Cloner l'URL pour la modifier
    const url = request.nextUrl.clone();
    // Rediriger vers le tableau de bord client standard
    url.pathname = '/dashboard';
    // Effectuer la redirection
    return NextResponse.redirect(url);
  }

  // Si aucune condition de redirection n'est remplie, laisser passer la requête
  return NextResponse.next();
}

// Configuration du matcher pour définir les routes sur lesquelles le middleware s'applique
export const config = {
  matcher: [
    '/api/:path*', // Appliquer à toutes les routes API
    '/((?!api|_next/static|_next/image|favicon.ico).*)', // Appliquer à toutes les routes sauf les fichiers statiques et images de Next.js
  ],
};
