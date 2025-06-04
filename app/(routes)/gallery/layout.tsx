import { Metadata } from 'next';

// Métadonnées SEO optimisées pour la page Galerie
export const metadata: Metadata = {
  title: 'Galerie - CopHairStyle | Réalisations Coiffure Premium Paris',
  description: 'Découvrez notre galerie de réalisations. Coupes homme et femme, colorations premium, balayages. CopHairStyle, salon de coiffure haut de gamme à Paris.',
  keywords: [
    'galerie coiffure Paris',
    'réalisations salon CopHairStyle',
    'photos coupes homme femme',
    'avant après coiffure',
    'colorations premium',
    'balayage professionnel',
    'portfolio coiffeur'
  ].join(', '),
  openGraph: {
    title: 'Galerie - CopHairStyle | Nos Plus Belles Réalisations',
    description: 'Découvrez notre savoir-faire à travers nos créations les plus remarquables en coiffure premium.',
    type: 'website',
    locale: 'fr_FR',
    siteName: 'CopHairStyle',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Galerie - CopHairStyle | Réalisations Premium',
    description: 'Explorez notre portfolio de créations coiffure haut de gamme.',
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
};

export default function GalleryLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
} 