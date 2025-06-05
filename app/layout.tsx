import type { Metadata } from 'next';
import { Inter, Playfair_Display } from 'next/font/google';
import './globals.css';
import { Providers } from './providers';
import { Toaster } from 'sonner';
import Navbar from './components/basics/Navbar';
import Footer from './components/basics/Footer';

const inter = Inter({ 
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap'
});

const playfair = Playfair_Display({ 
  subsets: ['latin'],
  variable: '--font-playfair',
  display: 'swap'
});

export const metadata: Metadata = {
  title: {
    default: 'CopHairStyle - Salon de Coiffure Premium',
    template: '%s | CopHairStyle'
  },
  description: 'Découvrez l\'excellence d\'un service de coiffure haut de gamme où tradition et modernité se rencontrent pour créer votre style unique.',
  keywords: ['coiffure', 'salon', 'premium', 'paris', 'coupe', 'coloration', 'styling'],
  authors: [{ name: 'CopHairStyle' }],
  creator: 'CopHairStyle',
  publisher: 'CopHairStyle',
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'),
  alternates: {
    canonical: '/',
  },
  openGraph: {
    type: 'website',
    locale: 'fr_FR',
    url: '/',
    title: 'CopHairStyle - Salon de Coiffure Premium',
    description: 'Découvrez l\'excellence d\'un service de coiffure haut de gamme où tradition et modernité se rencontrent pour créer votre style unique.',
    siteName: 'CopHairStyle',
    images: [
      {
        url: '/images/og-image.jpg',
        width: 1200,
        height: 630,
        alt: 'CopHairStyle - Salon de Coiffure Premium',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'CopHairStyle - Salon de Coiffure Premium',
    description: 'Découvrez l\'excellence d\'un service de coiffure haut de gamme où tradition et modernité se rencontrent pour créer votre style unique.',
    images: ['/images/og-image.jpg'],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  verification: {
    google: process.env.GOOGLE_SITE_VERIFICATION,
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="fr" className={`${inter.variable} ${playfair.variable}`}>
      <head>
        <link rel="icon" href="/favicon.ico" />
        <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png" />
        <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png" />
        <link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png" />
        <link rel="manifest" href="/site.webmanifest" />
        <meta name="theme-color" content="#FFD700" />
        <meta name="msapplication-TileColor" content="#000000" />
      </head>
      <body className="font-sans antialiased bg-gray-50 text-gray-900">
        <Providers>
          <div className="min-h-screen flex flex-col">
            <Navbar />
            <main className="flex-1 pt-20">
              {children}
            </main>
            <Footer />
          </div>
          <Toaster 
            position="top-right"
            toastOptions={{
              style: {
                background: '#ffffff',
                color: '#1a1a1a',
                border: '1px solid #d4af37',
              },
            }}
          />
        </Providers>
      </body>
    </html>
  );
}
