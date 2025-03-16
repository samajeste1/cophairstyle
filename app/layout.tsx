import type { Metadata } from 'next';
import { Montserrat, Playfair_Display } from 'next/font/google';
import './globals.css';
import { Toaster } from 'sonner';
import AuthProvider from '@/app/components/providers/AuthProvider';
import Navbar from './components/Navbar';
import { Suspense } from 'react';
import LoadingScreen from '@/app/components/ui/LoadingScreen';
import ClientProvider from './components/providers/ClientProvider';
import AutoSync from './components/AutoSync';

const montserrat = Montserrat({ 
  subsets: ['latin'],
  variable: '--font-montserrat',
  display: 'swap',
});

const playfair = Playfair_Display({ 
  subsets: ['latin'],
  variable: '--font-playfair',
  display: 'swap',
});

// ce code correspond au texte de l'onglet du navigateur
export const metadata: Metadata = {
  title: 'CopHairstyle - Salon de coiffure de luxe',
  description: 'Service de coupes haut de gamme pour hommes et femmes',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="fr" className={`${montserrat.variable} ${playfair.variable}`}>
      <body className={`${montserrat.className} min-h-screen flex flex-col`}>
        <AuthProvider>
          <ClientProvider>
            <Suspense fallback={<LoadingScreen />}>
              <AutoSync />
              <Navbar />
              <main className="flex-grow">
                {children}
              </main>
              <footer className="bg-primary text-white py-6">
                <div className="container mx-auto px-4">
                  <div className="flex flex-col md:flex-row justify-between items-center">
                    <div className="mb-4 md:mb-0">
                      <h3 className="text-xl font-serif font-bold mb-2">CopHairstyle</h3> {/* ce code correspond au Footer */}
                      <p className="text-sm text-gray-300">Service de coiffure haut de gamme</p>
                    </div>
                    <div className="text-sm text-gray-300">
                      &copy; {new Date().getFullYear()} CopHairstyle. Tous droits réservés.
                    </div>
                  </div>
                </div>
              </footer>
              <Toaster position="top-center" richColors closeButton />
            </Suspense>
          </ClientProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
