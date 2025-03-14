'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { 
  CheckCircleIcon, 
  ClockIcon, 
  CurrencyEuroIcon,
  MapIcon,
  SparklesIcon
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
  const [showPointsHistory, setShowPointsHistory] = useState(false);
  const [pointsHistory, setPointsHistory] = useState<any[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(false);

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

  const fetchPointsHistory = async () => {
    if (loadingHistory) return;
    
    setLoadingHistory(true);
    try {
      const response = await fetch('/api/user/points-history');
      if (response.ok) {
        const data = await response.json();
        setPointsHistory(data.history || []);
        setShowPointsHistory(true);
      } else {
        console.error('Erreur lors de la récupération de l\'historique des points');
      }
    } catch (error) {
      console.error('Erreur:', error);
    } finally {
      setLoadingHistory(false);
    }
  };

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
      icon: <CheckCircleIcon className="h-6 w-6 text-green-500" />,
      color: 'bg-green-50',
    },
    {
      name: 'En attente',
      value: stats.confirmedBookings,
      icon: <ClockIcon className="h-6 w-6 text-blue-500" />,
      color: 'bg-blue-50',
    },
    {
      name: 'Total dépensé',
      value: `${stats.totalSpent} €`,
      icon: <CurrencyEuroIcon className="h-6 w-6 text-red-500" />,
      color: 'bg-red-50',
    },
    {
      name: 'Points de fidélité',
      value: `${stats.loyaltyPoints} XP`,
      icon: <SparklesIcon className="h-6 w-6 text-purple-500" />,
      color: 'bg-purple-50',
      onClick: fetchPointsHistory,
      clickable: true
    },
  ];

  console.log('Rendu des statistiques:', stats);

  return (
    <div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {statItems.map((item, index) => (
          <div 
            key={index} 
            className={`${item.color} p-4 rounded-lg relative ${item.clickable ? 'cursor-pointer hover:shadow-md transition-shadow' : ''}`}
            onClick={item.onClick}
          >
            <div className="flex items-center">
              <div className="mr-4">{item.icon}</div>
              <div>
                <p className="text-sm font-medium text-gray-500">{item.name}</p>
                <p className="text-2xl font-semibold text-gray-900">{item.value}</p>
                {item.clickable && (
                  <p className="text-xs text-purple-600 mt-1">Cliquez pour voir l'historique</p>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Historique des points */}
      {showPointsHistory && (
        <div className="mt-6 bg-white p-4 rounded-lg shadow">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-medium text-gray-900">Historique des points de fidélité</h3>
            <button 
              onClick={() => setShowPointsHistory(false)}
              className="text-sm text-gray-500 hover:text-gray-700"
            >
              Fermer
            </button>
          </div>
          
          {loadingHistory ? (
            <div className="py-4 text-center text-gray-500">
              Chargement de l'historique...
            </div>
          ) : pointsHistory.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Service</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Points</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {pointsHistory.map((entry, index) => (
                    <tr key={index}>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {new Date(entry.date).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {entry.serviceName}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        +{entry.points} XP
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-center text-gray-500 py-4">
              Aucun historique de points disponible.
            </p>
          )}
        </div>
      )}
    </div>
  );
} 