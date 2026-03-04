// Importation du type Metadata de Next.js pour les métadonnées SEO de la page
import { Metadata } from 'next';
// Importation du composant formulaire de réservation
import BookingForm from '@/app/components/BookingForm';

// Exportation des métadonnées SEO pour la page de réservation
export const metadata: Metadata = {
  // Titre de la page affiché dans l'onglet du navigateur
  title: 'Réservation | Cophairstyle',
  // Description de la page pour les moteurs de recherche
  description: 'Prenez rendez-vous chez Cophairstyle',
};

// Définition et exportation par défaut du composant de la page de réservation
export default function BookingPage() {
  // Rendu de la page de réservation
  return (
    // Conteneur principal avec espacement vertical (padding)
    <main className="flex-1 py-8">
      {/* Conteneur centré avec largeur maximale et padding horizontal */}
      <div className="container mx-auto px-4">
        {/* Affichage du formulaire de réservation */}
        <BookingForm />
      </div>
    </main>
  );
}
