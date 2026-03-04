// Importation de NextResponse pour créer et modifier les réponses HTTP
import { NextResponse } from 'next/server'
// Importation du type NextRequest pour typer les requêtes entrantes
import type { NextRequest } from 'next/server'

// Fonction middleware exécutée à chaque requête correspondant au matcher défini ci-dessous
export function middleware(request: NextRequest) {
  // Créer une réponse qui laisse passer la requête vers la destination suivante
  const response = NextResponse.next()

  // Ajout des en-têtes de sécurité HTTP pour protéger contre les attaques courantes
  // X-Frame-Options: DENY empêche l'intégration du site dans une iframe (protection contre le clickjacking)
  response.headers.set('X-Frame-Options', 'DENY')
  // X-Content-Type-Options: nosniff empêche le navigateur de deviner le type MIME (protection contre le sniffing)
  response.headers.set('X-Content-Type-Options', 'nosniff')
  // Referrer-Policy contrôle les informations de référent envoyées lors de la navigation
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin')
  // Content-Security-Policy définit les sources autorisées pour les scripts et styles (protection contre les injections XSS)
  response.headers.set(
    'Content-Security-Policy',
    "default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval'; style-src 'self' 'unsafe-inline';"
  )

  // Définir les origines autorisées pour les requêtes CORS selon l'environnement
  const allowedOrigins = process.env.NODE_ENV === 'production'
    ? [process.env.NEXT_PUBLIC_BASE_URL] // En production : uniquement le domaine du site
    : ['http://localhost:3000'] // En développement : localhost sur le port 3000

  // Récupérer l'en-tête 'origin' de la requête entrante (indique d'où vient la requête)
  const origin = request.headers.get('origin')

  // Si la requête a une origine et qu'elle fait partie des origines autorisées
  if (origin && allowedOrigins.includes(origin)) {
    // Autoriser cette origine spécifique à accéder aux ressources
    response.headers.set('Access-Control-Allow-Origin', origin)
    // Définir les méthodes HTTP autorisées pour les requêtes CORS
    response.headers.set('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS')
    // Définir les en-têtes autorisés dans les requêtes CORS
    response.headers.set('Access-Control-Allow-Headers', 'Content-Type, Authorization')
  }

  // Retourner la réponse avec les en-têtes de sécurité et CORS ajoutés
  return response
}

// Configuration du matcher pour définir les routes sur lesquelles le middleware s'applique
export const config = {
  matcher: [
    '/api/:path*', // Appliquer le middleware à toutes les routes API
    '/((?!_next/static|favicon.ico|images).*)', // Appliquer à toutes les routes sauf les fichiers statiques, favicon et images
  ],
}
