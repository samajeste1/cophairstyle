// Importation du type Metadata de Next.js pour les métadonnées SEO
import { Metadata } from 'next';

// Métadonnées SEO optimisées pour la page Galerie
export const metadata: Metadata = {
  // Titre de la page affiché dans l'onglet du navigateur et les résultats de recherche
  title: 'Galerie - CopHairStyle | Réalisations Coiffure Premium Paris',
  // Description détaillée de la page pour les moteurs de recherche
  description: 'Découvrez notre galerie de réalisations. Coupes homme et femme, colorations premium, balayages. CopHairStyle, salon de coiffure haut de gamme à Paris.',
  // Mots-clés SEO pour le référencement, joints en une seule chaîne séparée par des virgules
  keywords: [
    'galerie coiffure Paris',
    'réalisations salon CopHairStyle',
    'photos coupes homme femme',
    'avant après coiffure',
    'colorations premium',
    'balayage professionnel',
    'portfolio coiffeur'
  ].join(', '),
  // Métadonnées Open Graph pour le partage sur les réseaux sociaux (Facebook, LinkedIn, etc.)
  openGraph: {
    // Titre affiché lors du partage sur les réseaux sociaux
    title: 'Galerie - CopHairStyle | Nos Plus Belles Réalisations',
    // Description affichée lors du partage
    description: 'Découvrez notre savoir-faire à travers nos créations les plus remarquables en coiffure premium.',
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
    title: 'Galerie - CopHairStyle | Réalisations Premium',
    // Description affichée sur la carte Twitter
    description: 'Explorez notre portfolio de créations coiffure haut de gamme.',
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

// Composant layout de la page Galerie qui enveloppe le contenu enfant
export default function GalleryLayout({
  children,
}: {
  // Propriété children de type React.ReactNode représentant le contenu enfant
  children: React.ReactNode;
}) {
  // Retourne simplement les enfants sans ajout de mise en page supplémentaire
  return children;
}
