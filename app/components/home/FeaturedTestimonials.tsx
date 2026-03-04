// Directive Next.js indiquant que ce composant s'exécute côté client (navigateur)
'use client';

// Importation des hooks useState et useEffect pour gérer l'état et les effets de bord
import { useState, useEffect } from 'react';
// Importation de l'icône d'étoile pleine pour les notes
import { StarIcon } from '@heroicons/react/24/solid';
// Importation du hook useRouter pour la navigation programmatique
import { useRouter } from 'next/navigation';
// Importation du composant PremiumButton pour le bouton stylisé "Voir tous les avis"
import { PremiumButton } from '@/components/ui/premium-button';

// Définition de l'interface TypeScript pour un avis client
interface Review {
  // Identifiant unique MongoDB de l'avis
  _id: string;
  // Note de l'avis (de 1 à 5 étoiles)
  rating: number;
  // Commentaire textuel laissé par le client
  comment: string;
  // Adresse email du client ayant laissé l'avis
  userEmail: string;
  // Date de publication de l'avis au format ISO
  date: string;
}

// Exportation par défaut du composant FeaturedTestimonials (témoignages mis en avant)
export default function FeaturedTestimonials() {
  // État contenant la liste des avis récupérés depuis l'API
  const [reviews, setReviews] = useState<Review[]>([]);
  // État indiquant si les avis sont en cours de chargement
  const [loading, setLoading] = useState(true);
  // Initialisation du routeur pour la navigation
  const router = useRouter();

  // Effet de bord exécuté au montage du composant pour récupérer les avis
  useEffect(() => {
    // Fonction asynchrone pour récupérer les avis mis en avant
    const fetchReviews = async () => {
      try {
        // Appel à l'API pour récupérer les avis en vedette
        const response = await fetch('/api/reviews/featured');
        // Conversion de la réponse en JSON
        const data = await response.json();
        // Mise à jour de l'état avec les avis récupérés
        setReviews(data.reviews);
      } catch (error) {
        // Affichage de l'erreur dans la console en cas d'échec
        console.error('Erreur:', error);
      } finally {
        // Désactivation de l'état de chargement (exécuté dans tous les cas)
        setLoading(false);
      }
    };

    // Appel de la fonction de récupération des avis
    fetchReviews();
  }, []); // Tableau de dépendances vide : exécuté une seule fois au montage

  // Affichage du spinner de chargement pendant la récupération des avis
  if (loading) {
    return <div className="animate-pulse flex justify-center py-8">
      {/* Spinner animé : cercle tournant avec bordure primaire */}
      <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-primary border-t-transparent"></div>
    </div>;
  }

  // Rendu principal du composant avec les avis
  return (
    // Section avec padding vertical et fond clair avec motif de luxe
    <section className="py-16 bg-background-light luxury-bg">
      {/* Conteneur centré avec largeur maximale et paddings responsifs */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Grille responsive d'avis : 1 colonne mobile, 2 tablette, 3 desktop */}
        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {/* Affichage des 3 premiers avis uniquement */}
          {reviews.slice(0, 3).map((review) => (
            // Carte individuelle d'avis avec ombre et effets de survol
            <div
              key={review._id}
              className="bg-white rounded-xl shadow-luxury p-6 hover:shadow-luxury-hover transition-all duration-300 border border-gray-100 hover:border-secondary/20"
            >
              {/* Conteneur des étoiles de notation */}
              <div className="flex items-center mb-4">
                <div className="flex text-secondary">
                  {/* Génération de 5 étoiles */}
                  {[...Array(5)].map((_, i) => (
                    // Chaque étoile est colorée ou grisée selon la note
                    <StarIcon
                      key={i}
                      className={`h-5 w-5 ${
                        // Étoile dorée si l'index est inférieur à la note, sinon grise
                        i < review.rating ? 'text-secondary' : 'text-gray-200'
                      }`}
                    />
                  ))}
                </div>
              </div>
              {/* Commentaire de l'avis avec limitation à 3 lignes */}
              <p className="text-gray-600 line-clamp-3">{review.comment}</p>
              {/* Date de publication formatée en français */}
              <p className="mt-4 text-sm text-gray-500">
                {new Date(review.date).toLocaleDateString('fr-FR')}
              </p>
            </div>
          ))}
        </div>

        {/* Bouton "Voir tous les avis" centré sous les cartes */}
        <div className="mt-16 mb-8 text-center">
          <PremiumButton
            // Au clic : navigation vers la page des témoignages
            onClick={() => router.push('/testimonials')}
          >
            Voir tous les avis
          </PremiumButton>
        </div>
      </div>
    </section>
  );
}
