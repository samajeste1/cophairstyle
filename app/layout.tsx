import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { Toaster } from 'sonner';
import AuthProvider from '@/app/components/providers/AuthProvider';
import Navbar from './components/Navbar';
import { Suspense } from 'react';
import LoadingScreen from '@/app/components/ui/LoadingScreen';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'CopHairstyle - Salon de coiffure',
  description: 'Service de coupes haut de gamme',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="fr">
      <body className={inter.className}>
        <AuthProvider>
          <Suspense fallback={<LoadingScreen />}>
            <Navbar />
            <main>
              {children}
            </main>
            <Toaster position="top-center" richColors closeButton />
          </Suspense>
        </AuthProvider>
      </body>
    </html>
  );
}
