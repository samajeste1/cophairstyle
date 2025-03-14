import { NextResponse } from 'next/server';
import { getToken } from 'next-auth/jwt';
import { NextRequest } from 'next/server';

export async function middleware(request: NextRequest) {
  const token = await getToken({ req: request });
  const isStaffEmail = token?.email === process.env.STAFF_EMAIL;

  // Rediriger vers la page de connexion si non connecté
  if (!token) {
    const url = request.nextUrl.clone();
    url.pathname = '/auth/signin';
    url.searchParams.set('callbackUrl', request.nextUrl.pathname);
    return NextResponse.redirect(url);
  }

  // Rediriger le staff vers son tableau de bord
  if (isStaffEmail && request.nextUrl.pathname === '/dashboard') {
    const url = request.nextUrl.clone();
    url.pathname = '/staff/dashboard';
    return NextResponse.redirect(url);
  }

  // Empêcher l'accès au tableau de bord staff pour les non-staff
  if (!isStaffEmail && request.nextUrl.pathname.startsWith('/staff')) {
    const url = request.nextUrl.clone();
    url.pathname = '/dashboard';
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/dashboard/:path*', '/staff/:path*', '/booking/:path*']
}; 