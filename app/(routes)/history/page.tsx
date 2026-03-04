// Directive indiquant que ce composant s'exécute côté client (navigateur)
'use client';

// Importation du hook useEffect pour exécuter des effets de bord au montage
import { useEffect } from 'react';
// Importation du hook de navigation pour rediriger l'utilisateur
import { useRouter } from 'next/navigation';

// Définition et exportation par défaut du composant de la page Historique des réservations
export default function ReservationsPage() {
  // Initialisation du routeur pour la navigation programmatique
  const router = useRouter();

  // Effet exécuté au montage du composant
  useEffect(() => {
    // Rediriger vers le tableau de bord avec l'onglet 'reservations' actif
    router.push('/dashboard?tab=reservations');
  }, [router]);

  // Affichage d'un spinner de chargement pendant la redirection
  return (
    // Conteneur plein écran centré verticalement et horizontalement
    <div className="min-h-screen flex items-center justify-center">
      {/* Spinner animé (cercle tournant) avec bordure rouge pendant le chargement */}
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-500"></div>
    </div>
  );
}
