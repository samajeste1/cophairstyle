// Importation du type Metadata de Next.js pour définir les métadonnées SEO de la page
import type { Metadata } from 'next';
// Importation des polices Google Inter et Playfair Display via le système de polices de Next.js
import { Inter, Playfair_Display } from 'next/font/google';
// Importation de la feuille de styles globale CSS de l'application
import './globals.css';
// Importation du composant Providers qui encapsule les contextes React (NextAuth, etc.)
import { Providers } from './providers';
// Importation du composant Toaster de la bibliothèque sonner pour afficher des notifications toast
import { Toaster } from 'sonner';
// Importation du composant de barre de navigation du site
import Navbar from './components/basics/Navbar';
// Importation du composant de pied de page du site
import Footer from './components/basics/Footer';

// Configuration de la police Inter avec le sous-ensemble latin, une variable CSS personnalisée et un affichage swap
const inter = Inter({
  subsets: ['latin'], // Sous-ensemble de caractères latins pour optimiser le chargement
  variable: '--font-inter', // Variable CSS pour utiliser cette police dans Tailwind
  display: 'swap' // Stratégie d'affichage : afficher le texte immédiatement avec une police de secours puis permuter
});

// Configuration de la police Playfair Display avec le sous-ensemble latin, une variable CSS personnalisée et un affichage swap
const playfair = Playfair_Display({
  subsets: ['latin'], // Sous-ensemble de caractères latins
  variable: '--font-playfair', // Variable CSS pour utiliser cette police décorative dans Tailwind
  display: 'swap' // Même stratégie d'affichage swap pour éviter le FOIT (Flash of Invisible Text)
});

// Exportation de l'objet metadata pour configurer les métadonnées SEO globales de l'application
export const metadata: Metadata = {
  // Configuration du titre avec un titre par défaut et un template pour les sous-pages
  title: {
    default: 'CopHairStyle - Salon de Coiffure Premium', // Titre affiché si aucune page enfant ne définit de titre
    template: '%s | CopHairStyle' // Template pour les pages enfants : leur titre remplace %s
  },
  // Description du site pour le SEO et les moteurs de recherche
  description: 'Découvrez l\'excellence d\'un service de coiffure haut de gamme où tradition et modernité se rencontrent pour créer votre style unique.',
  // Mots-clés pour le référencement du site
  keywords: ['coiffure', 'salon', 'premium', 'paris', 'coupe', 'coloration', 'styling'],
  // Auteur du site
  authors: [{ name: 'CopHairStyle' }],
  // Créateur du contenu
  creator: 'CopHairStyle',
  // Éditeur du site
  publisher: 'CopHairStyle',
  // Désactivation de la détection automatique des emails, adresses et numéros de téléphone par le navigateur
  formatDetection: {
    email: false, // Ne pas transformer automatiquement les emails en liens cliquables
    address: false, // Ne pas transformer les adresses en liens vers des cartes
    telephone: false, // Ne pas transformer les numéros en liens d'appel
  },
  // URL de base pour les métadonnées, utilise la variable d'environnement ou localhost en développement
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'),
  // URL canonique pour éviter le contenu dupliqué
  alternates: {
    canonical: '/', // L'URL canonique pointe vers la racine du site
  },
  // Configuration Open Graph pour le partage sur les réseaux sociaux (Facebook, LinkedIn, etc.)
  openGraph: {
    type: 'website', // Type de contenu : site web
    locale: 'fr_FR', // Langue et région : français de France
    url: '/', // URL de la page
    title: 'CopHairStyle - Salon de Coiffure Premium', // Titre affiché lors du partage
    description: 'Découvrez l\'excellence d\'un service de coiffure haut de gamme où tradition et modernité se rencontrent pour créer votre style unique.', // Description affichée lors du partage
    siteName: 'CopHairStyle', // Nom du site
    images: [
      {
        url: '/images/og-image.jpg', // Image affichée lors du partage sur les réseaux sociaux
        width: 1200, // Largeur recommandée pour Open Graph
        height: 630, // Hauteur recommandée pour Open Graph
        alt: 'CopHairStyle - Salon de Coiffure Premium', // Texte alternatif de l'image
      },
    ],
  },
  // Configuration des métadonnées Twitter Card pour le partage sur Twitter/X
  twitter: {
    card: 'summary_large_image', // Type de carte : grande image avec résumé
    title: 'CopHairStyle - Salon de Coiffure Premium', // Titre de la carte Twitter
    description: 'Découvrez l\'excellence d\'un service de coiffure haut de gamme où tradition et modernité se rencontrent pour créer votre style unique.', // Description de la carte Twitter
    images: ['/images/og-image.jpg'], // Image de la carte Twitter
  },
  // Configuration des directives pour les robots d'indexation (crawlers)
  robots: {
    index: true, // Autoriser l'indexation de la page
    follow: true, // Autoriser le suivi des liens de la page
    googleBot: {
      index: true, // Autoriser l'indexation par Google
      follow: true, // Autoriser le suivi des liens par Google
      'max-video-preview': -1, // Pas de limite sur la durée de l'aperçu vidéo
      'max-image-preview': 'large', // Autoriser les grands aperçus d'images
      'max-snippet': -1, // Pas de limite sur la longueur des extraits textuels
    },
  },
  // Vérification de propriété du site pour Google Search Console
  verification: {
    google: process.env.GOOGLE_SITE_VERIFICATION, // Code de vérification Google depuis les variables d'environnement
  },
};

// Composant racine RootLayout qui enveloppe toute l'application Next.js
export default function RootLayout({
  children, // Contenu des pages enfants qui sera injecté dans ce layout
}: {
  children: React.ReactNode; // Type des enfants : tout noeud React valide
}) {
  return (
    // Balise HTML racine avec la langue française et les classes CSS des deux polices
    <html lang="fr" className={`${inter.variable} ${playfair.variable}`}>
      {/* Section head pour les métadonnées supplémentaires non gérées par le composant Metadata */}
      <head>
        {/* Favicon principal du site */}
        <link rel="icon" href="/favicon.ico" />
        {/* Icône pour les appareils Apple (iPhone, iPad) */}
        <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png" />
        {/* Favicon en format PNG 32x32 pixels */}
        <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png" />
        {/* Favicon en format PNG 16x16 pixels */}
        <link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png" />
        {/* Manifeste du site pour les PWA (Progressive Web App) */}
        <link rel="manifest" href="/site.webmanifest" />
        {/* Couleur du thème pour la barre d'adresse du navigateur mobile (doré) */}
        <meta name="theme-color" content="#FFD700" />
        {/* Couleur de la tuile pour les applications Microsoft (noir) */}
        <meta name="msapplication-TileColor" content="#000000" />
      </head>
      {/* Corps de la page avec la police sans-serif, l'anti-aliasing et un fond gris clair */}
      <body className="font-sans antialiased bg-gray-50 text-gray-900">
        {/* Providers encapsule l'application avec les contextes nécessaires (SessionProvider de NextAuth) */}
        <Providers>
          {/* Conteneur principal avec hauteur minimale plein écran et disposition en colonne */}
          <div className="min-h-screen flex flex-col">
            {/* Barre de navigation affichée en haut de chaque page */}
            <Navbar />
            {/* Contenu principal de la page avec flex-grow et un padding-top pour la navbar fixe */}
            <main className="flex-1 pt-20">
              {/* Injection du contenu de la page courante */}
              {children}
            </main>
            {/* Pied de page affiché en bas de chaque page */}
            <Footer />
          </div>
          {/* Composant Toaster pour afficher les notifications toast en haut à droite */}
          <Toaster
            position="top-right" // Position des notifications en haut à droite de l'écran
            toastOptions={{
              style: {
                background: '#ffffff', // Fond blanc pour les notifications
                color: '#1a1a1a', // Texte en noir foncé
                border: '1px solid #d4af37', // Bordure dorée pour le style premium
              },
            }}
          />
        </Providers>
      </body>
    </html>
  );
}
