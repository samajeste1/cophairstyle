'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { 
  CheckCircleIcon, 
  ClockIcon, 
  CurrencyEuroIcon,
  MapIcon
} from '@heroicons/react/24/outline';
import Link from 'next/link';

interface Stats {
  totalBookings: number;
  completedBookings: number;
  pendingBookings: number;
  confirmedBookings: number;
  totalSpent: number;
  totalDistance: number;
  loyaltyPoints: number;
}

export default function DashboardStats() {
  const { data: session } = useSession();
  const [stats, setStats] = useState<Stats>({
    totalBookings: 0,
    completedBookings: 0,
    pendingBookings: 0,
    confirmedBookings: 0,
    totalSpent: 0,
    totalDistance: 0,
    loyaltyPoints: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        console.log('Récupération des statistiques...');
        const response = await fetch('/api/bookings/stats');
        console.log('Réponse reçue:', response.status);
        
        if (!response.ok) {
          const errorText = await response.text();
          console.error('Erreur API:', errorText);
          throw new Error('Erreur lors de la récupération des statistiques');
        }
        
        const data = await response.json();
        console.log('Données reçues:', data);
        setStats(data);
      } catch (error) {
        console.error('Erreur complète:', error);
        // Utiliser des données fictives en cas d'erreur
        setStats({
          totalBookings: 0,
          completedBookings: 0,
          pendingBookings: 0,
          confirmedBookings: 0,
          totalSpent: 0,
          totalDistance: 0,
          loyaltyPoints: 0
        });
      } finally {
        setLoading(false);
      }
    };

    if (session) {
      console.log('Session trouvée, démarrage de la récupération');
      fetchStats();
    } else {
      console.log('Pas de session trouvée');
    }
  }, [session]);

  if (loading) {
    return (
      <div className="py-4 text-center text-gray-500">
        Chargement des statistiques...
      </div>
    );
  }

  const statItems = [
    {
      name: 'Réservations terminées',
      value: stats.completedBookings,
      icon: <CheckCircleIcon className="h-6 w-6 text-success" />,
      color: 'bg-success/10',
      borderColor: 'border-success/20',
    },
    {
      name: 'En attente',
      value: stats.confirmedBookings,
      icon: <ClockIcon className="h-6 w-6 text-primary" />,
      color: 'bg-primary/5',
      borderColor: 'border-primary/20',
    },
    {
      name: 'Total dépensé',
      value: `${stats.totalSpent} €`,
      icon: <CurrencyEuroIcon className="h-6 w-6 text-secondary" />,
      color: 'bg-secondary/10',
      borderColor: 'border-secondary/20',
    },
  ];

  console.log('Rendu des statistiques:', stats);

  return (
    <div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        {statItems.map((item, index) => (
          <div 
            key={index} 
            className={`${item.color} p-6 rounded-xl border ${item.borderColor || 'border-transparent'} shadow-luxury relative`}
          >
            <div className="flex items-center">
              <div className="mr-4 p-3 rounded-full bg-white/10">{item.icon}</div>
              <div>
                <p className={`text-sm font-medium text-gray-600 opacity-80`}>{item.name}</p>
                <p className={`text-2xl font-bold text-primary`}>{item.value}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
} 