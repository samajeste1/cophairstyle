// Importation de la fonction redirect de Next.js pour les redirections côté serveur
import { redirect } from 'next/navigation';
// Importation de getServerSession pour récupérer la session d'authentification côté serveur
import { getServerSession } from 'next-auth';
// Importation des options d'authentification NextAuth configurées pour l'application
import { authOptions } from '@/app/lib/utils/authOptions';
// Importation du composant tableau de bord professionnel (staff)
import StaffDashboard from '@/app/components/staff/StaffDashboard';

// Définition et exportation par défaut du composant serveur asynchrone de la page staff
export default async function StaffDashboardPage() {
  // Récupération de la session d'authentification côté serveur via NextAuth
  const session = await getServerSession(authOptions);

  // Vérifier si l'utilisateur est connecté et est un membre du staff (vérification par email)
  if (!session?.user?.email || session.user.email !== process.env.STAFF_EMAIL) {
    // Rediriger vers la page de connexion avec un message d'erreur d'autorisation
    redirect('/auth/signin?error=unauthorized');
  }

  // Si l'utilisateur est autorisé, afficher le tableau de bord professionnel
  return (
    // Conteneur principal centré avec padding horizontal et vertical
    <div className="container mx-auto px-4 py-8">
      {/* Titre principal de la page du tableau de bord professionnel */}
      <h1 className="text-3xl font-bold mb-8">Tableau de bord professionnel</h1>
      {/* Composant du tableau de bord du staff avec toutes les fonctionnalités */}
      <StaffDashboard />
    </div>
  );
}
