'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { toast } from 'sonner';

export default function AdminPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (status === 'authenticated') {
      // Vérifier si l'utilisateur est un administrateur
      const user = session.user as any;
      if (user.isStaff || user.role === 'admin') {
        setIsAdmin(true);
      } else {
        router.push('/');
      }
    } else if (status === 'unauthenticated') {
      router.push('/login');
    }
  }, [status, session, router]);

  const makeAdmin = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/admin/make-admin');
      
      if (!response.ok) {
        throw new Error('Erreur lors de l\'attribution des droits d\'administrateur');
      }
      
      const data = await response.json();
      toast.success('Droits d\'administrateur accordés avec succès');
      
      // Rafraîchir la session
      router.refresh();
    } catch (error) {
      toast.error('Erreur lors de l\'attribution des droits d\'administrateur');
    } finally {
      setLoading(false);
    }
  };

  if (status === 'loading') {
    return <div className="flex justify-center items-center min-h-screen">Chargement...</div>;
  }

  if (!isAdmin) {
    return (
      <div className="container mx-auto p-4">
        <h1 className="text-2xl font-bold mb-4">Accès non autorisé</h1>
        <p>Vous n'avez pas les droits d'accès à cette page.</p>
        <button
          onClick={makeAdmin}
          disabled={loading}
          className="mt-4 bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 disabled:opacity-50"
        >
          {loading ? 'Chargement...' : 'Devenir administrateur'}
        </button>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-2xl font-bold mb-6">Panneau d'administration</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h2 className="text-xl font-semibold mb-4">Gestion des réservations</h2>
          <ul className="space-y-2">
            <li>
              <Link href="/admin/bookings" className="text-blue-500 hover:underline">
                Toutes les réservations
              </Link>
            </li>
            <li>
              <Link href="/admin/bookings/conflicts" className="text-blue-500 hover:underline">
                Gérer les conflits de réservation
              </Link>
            </li>
          </ul>
        </div>
        
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h2 className="text-xl font-semibold mb-4">Gestion des disponibilités</h2>
          <ul className="space-y-2">
            <li>
              <Link href="/admin/availability" className="text-blue-500 hover:underline">
                Gérer les disponibilités
              </Link>
            </li>
          </ul>
        </div>
        
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h2 className="text-xl font-semibold mb-4">Gestion des services</h2>
          <ul className="space-y-2">
            <li>
              <Link href="/admin/services" className="text-blue-500 hover:underline">
                Gérer les services
              </Link>
            </li>
          </ul>
        </div>
      </div>
      
      <div className="mt-8">
        <p className="text-sm text-gray-600">
          Connecté en tant que: {session?.user?.name} ({session?.user?.email})
        </p>
        <p className="text-sm text-gray-600">
          Rôle: {(session?.user as any)?.role || 'Utilisateur'}
        </p>
      </div>
    </div>
  );
} 