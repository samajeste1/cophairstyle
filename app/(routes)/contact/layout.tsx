import { Metadata } from 'next';

// Métadonnées SEO optimisées pour la page Contact
export const metadata: Metadata = {
  title: 'Contact - CopHairStyle | Réservation Salon de Coiffure Paris',
  description: 'Contactez CopHairStyle pour prendre rendez-vous. Salon de coiffure premium à Paris. Réservation en ligne, horaires et coordonnées. Service personnalisé et expertise reconnue.',
  keywords: [
    'contact salon coiffure Paris',
    'réservation coiffeur',
    'rendez-vous coiffure',
    'horaires salon CopHairStyle',
    'téléphone coiffeur Paris',
    'adresse salon coiffure',
    'prise de rendez-vous'
  ].join(', '),
  openGraph: {
    title: 'Contact - CopHairStyle | Réservation & Informations',
    description: 'Contactez-nous pour votre rendez-vous coiffure. Salon premium à Paris avec service personnalisé.',
    type: 'website',
    locale: 'fr_FR',
    siteName: 'CopHairStyle',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Contact - CopHairStyle | Réservation Coiffure',
    description: 'Prenez rendez-vous dans notre salon de coiffure premium à Paris.',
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

export default function ContactLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
} 