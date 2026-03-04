// Directive indiquant que ce composant s'exécute côté client (navigateur)
'use client';

// Importation du hook useSession de NextAuth pour accéder à la session d'authentification
import { useSession } from 'next-auth/react';
// Importation du hook de navigation pour rediriger l'utilisateur
import { useRouter } from 'next/navigation';
// Importation du hook useEffect pour exécuter des effets de bord
import { useEffect } from 'react';
// Importation du composant Dashboard principal qui affiche le tableau de bord
import Dashboard from '@/app/components/dashboard/Dashboard';
// Importation du composant d'écran de chargement
import LoadingScreen from '@/app/components/ui/LoadingScreen';

// Définition et exportation par défaut du composant de la page tableau de bord
export default function DashboardPage() {
  // Récupération des données de session et du statut d'authentification
  const { data: session, status } = useSession();
  // Initialisation du routeur pour la navigation programmatique
  const router = useRouter();

  // Effet exécuté quand le statut d'authentification ou le routeur changent
  useEffect(() => {
    // Si l'utilisateur n'est pas authentifié, le rediriger vers la page de connexion
    if (status === 'unauthenticated') {
      router.push('/auth/signin');
    }
  }, [status, router]);

  // Affichage de l'écran de chargement pendant la vérification de la session
  if (status === 'loading') {
    return <LoadingScreen />;
  }

  // Si aucune session n'existe (utilisateur non connecté), ne rien afficher
  if (!session) {
    return null;
  }

  // Si l'utilisateur est authentifié, afficher le tableau de bord avec les informations utilisateur
  return <Dashboard user={session.user} />;
}
