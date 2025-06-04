import { Metadata } from 'next';

// Métadonnées SEO optimisées pour la page Témoignages
export const metadata: Metadata = {
  title: 'Avis Clients - CopHairStyle | Témoignages Salon Coiffure Paris',
  description: 'Découvrez les avis de nos clients satisfaits. CopHairStyle, salon de coiffure premium à Paris avec 4.9/5 de satisfaction, 500+ clients satisfaits et 98% de recommandations.',
  keywords: [
    'avis salon coiffure Paris',
    'témoignages clients CopHairStyle',
    'avis coiffeur professionnel',
    'satisfaction client coiffure',
    'recommandations salon',
    'expérience client premium',
    'note salon coiffure'
  ].join(', '),
  openGraph: {
    title: 'Avis Clients - CopHairStyle | 4.9/5 de Satisfaction',
    description: '500+ clients satisfaits nous font confiance. Découvrez leurs témoignages sur notre service de coiffure premium.',
    type: 'website',
    locale: 'fr_FR',
    siteName: 'CopHairStyle',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Avis Clients - CopHairStyle | Témoignages',
    description: 'Découvrez les avis authentiques de nos clients satisfaits.',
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

export default function TestimonialsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
} 