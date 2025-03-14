import { redirect } from 'next/navigation';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/lib/utils/authOptions';
import StaffDashboard from '@/app/components/staff/StaffDashboard';

export default async function StaffDashboardPage() {
  const session = await getServerSession(authOptions);

  // Vérifier si l'utilisateur est connecté et est un membre du staff
  if (!session?.user?.email || session.user.email !== process.env.STAFF_EMAIL) {
    redirect('/auth/signin?error=unauthorized');
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8">Tableau de bord professionnel</h1>
      <StaffDashboard />
    </div>
  );
} 