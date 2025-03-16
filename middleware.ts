import { NextResponse } from 'next/server';
import { getToken } from 'next-auth/jwt';
import { NextRequest } from 'next/server';

// Routes qui nécessitent une authentification
const protectedRoutes = ['/dashboard', '/profile', '/booking', '/history'];
// Routes publiques (pas besoin d'authentification)
const publicRoutes = ['/', '/about', '/services', '/contact'];

export async function middleware(request: NextRequest) {
  const token = await getToken({ req: request });
  const isStaffEmail = token?.email === process.env.STAFF_EMAIL;
  const path = request.nextUrl.pathname;

  // Autoriser toutes les routes d'authentification
  if (path.startsWith('/auth/')) {
    return NextResponse.next();
  }

  // Autoriser toutes les routes publiques
  if (publicRoutes.some(route => path === route)) {
    return NextResponse.next();
  }

  // Autoriser les requêtes API
  if (path.startsWith('/api/')) {
    return NextResponse.next();
  }

  // Vérifier si la route actuelle nécessite une authentification
  const isProtectedRoute = protectedRoutes.some(route => path.startsWith(route));

  // Si c'est une route protégée et que l'utilisateur n'est pas connecté
  if (isProtectedRoute && !token) {
    const url = request.nextUrl.clone();
    url.pathname = '/auth/signin';
    url.searchParams.set('callbackUrl', path);
    return NextResponse.redirect(url);
  }

  // Rediriger le staff vers son tableau de bord
  if (isStaffEmail && path === '/dashboard') {
    const url = request.nextUrl.clone();
    url.pathname = '/staff/dashboard';
    return NextResponse.redirect(url);
  }

  // Empêcher l'accès au tableau de bord staff pour les non-staff
  if (!isStaffEmail && path.startsWith('/staff')) {
    const url = request.nextUrl.clone();
    url.pathname = '/dashboard';
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/api/:path*',
    '/((?!api|_next/static|_next/image|favicon.ico).*)',
  ],
}; 