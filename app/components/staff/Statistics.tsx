'use client';

import { useMemo } from 'react';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay } from 'date-fns';
import { fr } from 'date-fns/locale';
import { BookingWithUser } from '@/app/types/booking';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  LineElement,
  PointElement
} from 'chart.js';
import { Bar, Line } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  Title,
  Tooltip,
  Legend
);

interface StatisticsProps {
  bookings: BookingWithUser[];
  stats: {
    totalBookings: number;
    totalRevenue: number;
    averagePrice: number;
    completionRate: number;
  };
}

export default function Statistics({ bookings, stats }: StatisticsProps) {
  // Données pour le graphique des réservations par jour
  const dailyData = useMemo(() => {
    const today = new Date();
    const monthStart = startOfMonth(today);
    const monthEnd = endOfMonth(today);
    const days = eachDayOfInterval({ start: monthStart, end: monthEnd });

    const dailyBookings = days.map(day => ({
      date: format(day, 'd MMM', { locale: fr }),
      total: bookings.filter(booking => isSameDay(new Date(booking.date), day)).length
    }));

    return {
      labels: dailyBookings.map(d => d.date),
      datasets: [
        {
          label: 'Réservations',
          data: dailyBookings.map(d => d.total),
          backgroundColor: 'rgba(59, 130, 246, 0.5)',
          borderColor: 'rgb(59, 130, 246)',
          borderWidth: 1
        }
      ]
    };
  }, [bookings]);

  // Données pour le graphique des revenus
  const revenueData = useMemo(() => {
    const completedBookings = bookings.filter(b => b.status === 'completed');
    const days = Array.from(new Set(completedBookings.map(b => 
      format(new Date(b.date), 'd MMM', { locale: fr })
    ))).sort();

    const dailyRevenue = days.map(day => ({
      date: day,
      revenue: completedBookings
        .filter(b => format(new Date(b.date), 'd MMM', { locale: fr }) === day)
        .reduce((sum, b) => sum + (b.serviceDetails?.price || 0), 0)
    }));

    return {
      labels: dailyRevenue.map(d => d.date),
      datasets: [
        {
          label: 'Revenus (€)',
          data: dailyRevenue.map(d => d.revenue),
          borderColor: 'rgb(34, 197, 94)',
          backgroundColor: 'rgba(34, 197, 94, 0.5)',
          tension: 0.4,
          fill: true
        }
      ]
    };
  }, [bookings]);

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        ticks: {
          font: {
            size: 10
          }
        }
      },
      x: {
        ticks: {
          font: {
            size: 10
          },
          maxRotation: 45,
          minRotation: 45
        }
      }
    }
  };

  return (
    <div className="space-y-6">
      {/* Cartes de statistiques */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 sm:grid-cols-4">
        <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg shadow p-3 sm:p-4">
          <div className="text-white">
            <p className="text-xs sm:text-sm font-medium opacity-75 truncate">Total réservations</p>
            <p className="text-lg sm:text-2xl font-bold mt-1">{stats.totalBookings}</p>
          </div>
        </div>
        <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-lg shadow p-3 sm:p-4">
          <div className="text-white">
            <p className="text-xs sm:text-sm font-medium opacity-75 truncate">Revenu total</p>
            <p className="text-lg sm:text-2xl font-bold mt-1">{stats.totalRevenue}€</p>
          </div>
        </div>
        <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-lg shadow p-3 sm:p-4">
          <div className="text-white">
            <p className="text-xs sm:text-sm font-medium opacity-75 truncate">Prix moyen</p>
            <p className="text-lg sm:text-2xl font-bold mt-1">{stats.averagePrice.toFixed(0)}€</p>
          </div>
        </div>
        <div className="bg-gradient-to-br from-orange-500 to-orange-600 rounded-lg shadow p-3 sm:p-4">
          <div className="text-white">
            <p className="text-xs sm:text-sm font-medium opacity-75 truncate">Taux complétion</p>
            <p className="text-lg sm:text-2xl font-bold mt-1">{stats.completionRate.toFixed(0)}%</p>
          </div>
        </div>
      </div>

      {/* Graphiques */}
      <div className="grid gap-4 sm:gap-6 lg:grid-cols-2">
        <div className="bg-white rounded-lg shadow p-3 sm:p-4">
          <h3 className="text-base sm:text-lg font-medium text-gray-900 mb-3 sm:mb-4">Réservations par jour</h3>
          <div className="relative w-full" style={{ minHeight: '200px', maxHeight: '250px' }}>
            <Bar data={dailyData} options={chartOptions} />
          </div>
        </div>
        <div className="bg-white rounded-lg shadow p-3 sm:p-4">
          <h3 className="text-base sm:text-lg font-medium text-gray-900 mb-3 sm:mb-4">Revenus par jour</h3>
          <div className="relative w-full" style={{ minHeight: '200px', maxHeight: '250px' }}>
            <Line data={revenueData} options={chartOptions} />
          </div>
        </div>
      </div>

      {/* Tableau récapitulatif */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="px-3 py-4 sm:px-4 sm:py-5">
          <h3 className="text-base sm:text-lg font-medium text-gray-900">Dernières réservations</h3>
        </div>
        <div className="border-t border-gray-200">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-3 py-2 sm:px-4 sm:py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                  <th className="px-3 py-2 sm:px-4 sm:py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Client</th>
                  <th className="px-3 py-2 sm:px-4 sm:py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Prix</th>
                  <th className="px-3 py-2 sm:px-4 sm:py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Statut</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {bookings.slice(0, 5).map((booking) => (
                  <tr key={booking._id}>
                    <td className="px-3 py-2 sm:px-4 sm:py-3 whitespace-nowrap text-xs sm:text-sm text-gray-900">
                      {(() => {
                        try {
                          // Vérifier si date et startTime sont valides
                          if (!booking.date || !booking.startTime) {
                            return "Date non disponible";
                          }
                          
                          // Vérifier le format de la date et de l'heure
                          if (!/^\d{4}-\d{2}-\d{2}$/.test(booking.date) || !/^\d{2}:\d{2}$/.test(booking.startTime)) {
                            return `${booking.date || "?"} à ${booking.startTime || "?"}`;
                          }
                          
                          return format(
                            new Date(`${booking.date}T${booking.startTime}`), 
                            "d MMM yyyy 'à' HH:mm",
                            { locale: fr }
                          );
                        } catch (error) {
                          console.error("Erreur de formatage de date:", error, booking);
                          return `${booking.date || "?"} à ${booking.startTime || "?"}`;
                        }
                      })()}
                    </td>
                    <td className="px-3 py-2 sm:px-4 sm:py-3 whitespace-nowrap text-xs sm:text-sm text-gray-900">
                      {booking.user?.name || "Client inconnu"}
                    </td>
                    <td className="px-3 py-2 sm:px-4 sm:py-3 whitespace-nowrap text-xs sm:text-sm text-gray-900">
                      {(() => {
                        // Vérifier les différentes sources possibles du prix
                        if (booking.serviceDetails?.price) {
                          return `${booking.serviceDetails.price}€`;
                        } else if (booking.service?.price) {
                          return `${booking.service.price}€`;
                        } else {
                          return "Prix non disponible";
                        }
                      })()}
                    </td>
                    <td className="px-3 py-2 sm:px-4 sm:py-3 whitespace-nowrap">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
                        booking.status === 'completed'
                          ? 'bg-green-100 text-green-800'
                          : booking.status === 'confirmed'
                          ? 'bg-blue-100 text-blue-800'
                          : booking.status === 'cancelled'
                          ? 'bg-red-100 text-red-800'
                          : 'bg-yellow-100 text-yellow-800'
                      }`}>
                        {booking.status === 'completed' ? 'Terminée' :
                         booking.status === 'confirmed' ? 'Confirmée' :
                         booking.status === 'cancelled' ? 'Annulée' : 'En attente'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
} 