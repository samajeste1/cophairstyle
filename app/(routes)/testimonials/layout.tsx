// Importation du type Metadata de Next.js pour les métadonnées SEO
import { Metadata } from 'next';

// Métadonnées SEO optimisées pour la page Témoignages
export const metadata: Metadata = {
  // Titre de la page affiché dans l'onglet du navigateur et les résultats de recherche
  title: 'Avis Clients - CopHairStyle | Témoignages Salon Coiffure Paris',
  // Description détaillée avec statistiques pour les moteurs de recherche
  description: 'Découvrez les avis de nos clients satisfaits. CopHairStyle, salon de coiffure premium à Paris avec 4.9/5 de satisfaction, 500+ clients satisfaits et 98% de recommandations.',
  // Mots-clés SEO pour le référencement, joints en une seule chaîne séparée par des virgules
  keywords: [
    'avis salon coiffure Paris',
    'témoignages clients CopHairStyle',
    'avis coiffeur professionnel',
    'satisfaction client coiffure',
    'recommandations salon',
    'expérience client premium',
    'note salon coiffure'
  ].join(', '),
  // Métadonnées Open Graph pour le partage sur les réseaux sociaux (Facebook, LinkedIn, etc.)
  openGraph: {
    // Titre avec la note de satisfaction pour le partage social
    title: 'Avis Clients - CopHairStyle | 4.9/5 de Satisfaction',
    // Description engageante pour le partage
    description: '500+ clients satisfaits nous font confiance. Découvrez leurs témoignages sur notre service de coiffure premium.',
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
    title: 'Avis Clients - CopHairStyle | Témoignages',
    // Description affichée sur la carte Twitter
    description: 'Découvrez les avis authentiques de nos clients satisfaits.',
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

// Composant layout de la page Témoignages qui enveloppe le contenu enfant
export default function TestimonialsLayout({
  children,
}: {
  // Propriété children de type React.ReactNode représentant le contenu enfant
  children: React.ReactNode;
}) {
  // Retourne simplement les enfants sans ajout de mise en page supplémentaire
  return children;
}
