// Importation du type Metadata de Next.js pour les métadonnées SEO
import { Metadata } from 'next';

// Métadonnées SEO optimisées pour la page Contact
export const metadata: Metadata = {
  // Titre de la page affiché dans l'onglet du navigateur et les résultats de recherche
  title: 'Contact - CopHairStyle | Réservation Salon de Coiffure Paris',
  // Description détaillée de la page pour les moteurs de recherche
  description: 'Contactez CopHairStyle pour prendre rendez-vous. Salon de coiffure premium à Paris. Réservation en ligne, horaires et coordonnées. Service personnalisé et expertise reconnue.',
  // Mots-clés SEO pour le référencement, joints en une seule chaîne séparée par des virgules
  keywords: [
    'contact salon coiffure Paris',
    'réservation coiffeur',
    'rendez-vous coiffure',
    'horaires salon CopHairStyle',
    'téléphone coiffeur Paris',
    'adresse salon coiffure',
    'prise de rendez-vous'
  ].join(', '),
  // Métadonnées Open Graph pour le partage sur les réseaux sociaux (Facebook, LinkedIn, etc.)
  openGraph: {
    // Titre affiché lors du partage sur les réseaux sociaux
    title: 'Contact - CopHairStyle | Réservation & Informations',
    // Description affichée lors du partage
    description: 'Contactez-nous pour votre rendez-vous coiffure. Salon premium à Paris avec service personnalisé.',
    // Type de contenu Open Graph (site web standard)
    type: 'website',
    // Langue et région du contenu
    locale: 'fr_FR',
    // Nom du site affiché sur les réseaux sociaux
    siteName: 'CopHairStyle',
  },
  // Métadonnées pour les cartes Twitter lors du partage
  twitter: {
    // Type de carte Twitter (grande image avec résumé)
    card: 'summary_large_image',
    // Titre affiché sur la carte Twitter
    title: 'Contact - CopHairStyle | Réservation Coiffure',
    // Description affichée sur la carte Twitter
    description: 'Prenez rendez-vous dans notre salon de coiffure premium à Paris.',
  },
  // Directives pour les robots d'indexation des moteurs de recherche
  robots: {
    // Autoriser l'indexation de cette page
    index: true,
    // Autoriser le suivi des liens sur cette page
    follow: true,
    // Configuration spécifique pour le robot Google
    googleBot: {
      // Autoriser l'indexation par Googlebot
      index: true,
      // Autoriser le suivi des liens par Googlebot
      follow: true,
      // Pas de limite sur la prévisualisation vidéo (-1 = illimité)
      'max-video-preview': -1,
      // Autoriser les grandes prévisualisations d'images
      'max-image-preview': 'large',
      // Pas de limite sur la longueur de l'extrait textuel (-1 = illimité)
      'max-snippet': -1,
    },
  },
};

// Composant layout de la page Contact qui enveloppe le contenu enfant
export default function ContactLayout({
  children,
}: {
  // Propriété children de type React.ReactNode représentant le contenu enfant
  children: React.ReactNode;
}) {
  // Retourne simplement les enfants sans ajout de mise en page supplémentaire
  return children;
}
