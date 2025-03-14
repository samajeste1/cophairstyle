'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { BookingWithUser, BookingStatus } from '@/app/types/booking';
import { 
  CheckCircleIcon, 
  CalendarIcon, 
  ChartBarIcon, 
  ClockIcon,
  UserCircleIcon,
  CogIcon,
  WrenchScrewdriverIcon
} from '@heroicons/react/24/outline';
import Calendar from '@/app/components/staff/Calendar';
import Statistics from '@/app/components/staff/Statistics';
import BookingsList from '@/app/components/staff/BookingsList';
import RealTimeUpdates from '@/app/components/staff/RealTimeUpdates';
import Profile from '@/app/components/staff/Profile';
import ServicesManagement from '@/app/components/staff/ServicesManagement';

type DashboardTab = 'calendar' | 'bookings' | 'stats' | 'realtime' | 'profile' | 'settings';

export default function StaffDashboard() {
  const { data: session } = useSession();
  const [activeTab, setActiveTab] = useState<DashboardTab>('calendar');
  const [bookings, setBookings] = useState<BookingWithUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingBookingIds, setLoadingBookingIds] = useState<string[]>([]);
  const [stats, setStats] = useState({
    totalBookings: 0,
    totalRevenue: 0,
    averagePrice: 0,
    completionRate: 0
  });

  // Fonction pour calculer les statistiques
  const calculateStats = (bookingsData: BookingWithUser[]) => {
    console.log('Calcul des statistiques avec les données:', bookingsData);
    const completed = bookingsData.filter(b => b.status === 'completed');
    const confirmed = bookingsData.filter(b => b.status === 'confirmed');
    console.log('Réservations complétées:', completed.length);
    console.log('Réservations confirmées:', confirmed.length);
    return {
      totalBookings: bookingsData.length,
      totalRevenue: completed.reduce((sum, b) => sum + (b.serviceDetails?.price || 0), 0),
      averagePrice: completed.length ? completed.reduce((sum, b) => sum + (b.serviceDetails?.price || 0), 0) / completed.length : 0,
      completionRate: confirmed.length ? (completed.length / confirmed.length) * 100 : 0
    };
  };

  // Charger les réservations
  const fetchBookings = async () => {
    try {
      console.log('Début du chargement des réservations');
      const response = await fetch('/api/staff/bookings');
      console.log('Réponse reçue:', response.status);
      if (!response.ok) throw new Error('Erreur lors de la récupération des réservations');
      const data = await response.json();
      console.log('Données reçues:', data);
      setBookings(data);
      const newStats = calculateStats(data);
      console.log('Nouvelles statistiques calculées:', newStats);
      setStats(newStats);
    } catch (error) {
      console.error('Erreur:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (session) {
      fetchBookings();
    }
  }, [session]);

  // Confirmer une réservation
  const confirmBooking = async (bookingId: string) => {
    try {
      setLoadingBookingIds(prev => [...prev, bookingId]);
      const response = await fetch('/api/staff/confirm-booking', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ bookingId }),
      });

      if (!response.ok) throw new Error('Erreur lors de la confirmation');

      // Mettre à jour immédiatement l'UI
      const updatedBookings = bookings.map(booking => 
        booking._id === bookingId 
          ? { ...booking, status: 'confirmed' as BookingStatus } 
          : booking
      );
      setBookings(updatedBookings);
      setStats(calculateStats(updatedBookings));

      // Recharger les données pour être sûr
      await fetchBookings();
    } catch (error) {
      console.error('Erreur:', error);
    } finally {
      setLoadingBookingIds(prev => prev.filter(id => id !== bookingId));
    }
  };

  // Annuler une réservation
  const cancelBooking = async (bookingId: string) => {
    try {
      setLoadingBookingIds(prev => [...prev, bookingId]);
      const response = await fetch('/api/staff/cancel-booking', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ bookingId }),
      });

      if (!response.ok) throw new Error('Erreur lors de l\'annulation');

      // Mettre à jour immédiatement l'UI
      const updatedBookings = bookings.map(booking => 
        booking._id === bookingId 
          ? { ...booking, status: 'cancelled' as BookingStatus } 
          : booking
      );
      setBookings(updatedBookings);
      setStats(calculateStats(updatedBookings));

      // Recharger les données pour être sûr
      await fetchBookings();
    } catch (error) {
      console.error('Erreur:', error);
    } finally {
      setLoadingBookingIds(prev => prev.filter(id => id !== bookingId));
    }
  };

  // Marquer une réservation comme effectuée
  const markAsCompleted = async (bookingId: string) => {
    try {
      setLoadingBookingIds(prev => [...prev, bookingId]);
      // Vérifier si la réservation existe et peut être marquée comme terminée
      const booking = bookings.find(b => b._id === bookingId);
      if (!booking) {
        console.error('Réservation non trouvée');
        return;
      }
      
      if (booking.status === 'completed') {
        console.log('La réservation est déjà marquée comme terminée');
        return;
      }
      
      if (booking.status !== 'confirmed') {
        console.error('La réservation doit être confirmée avant d\'être marquée comme terminée');
        return;
      }

      const response = await fetch('/api/staff/complete-booking', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ bookingId }),
      });

      if (!response.ok) throw new Error('Erreur lors de la mise à jour');

      // Mettre à jour immédiatement l'UI
      const updatedBookings = bookings.map(booking => 
        booking._id === bookingId 
          ? { ...booking, status: 'completed' as BookingStatus } 
          : booking
      );
      setBookings(updatedBookings);
      setStats(calculateStats(updatedBookings));

      // Recharger les données pour être sûr
      await fetchBookings();
    } catch (error) {
      console.error('Erreur:', error);
    } finally {
      setLoadingBookingIds(prev => prev.filter(id => id !== bookingId));
    }
  };

  // Fonction pour migrer les réservations
  const migrateBookings = async () => {
    try {
      const response = await fetch('/api/bookings/migrate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        }
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Erreur lors de la migration');
      }

      const result = await response.json();
      alert(`Migration terminée !\nTotal: ${result.stats.total}\nMises à jour: ${result.stats.updated}\nErreurs: ${result.stats.errors}`);
      
      // Recharger les données
      await fetchBookings();
    } catch (error) {
      console.error('Erreur:', error);
      alert('Erreur lors de la migration. Consultez la console pour plus de détails.');
    }
  };

  if (loading) {
    return <div className="text-center py-8">Chargement...</div>;
  }

  const tabs = [
    { id: 'calendar', name: 'Calendrier', icon: CalendarIcon },
    { id: 'bookings', name: 'Réservations', icon: ClockIcon },
    { id: 'stats', name: 'Stats', icon: ChartBarIcon },
    { id: 'realtime', name: 'Live', icon: CheckCircleIcon },
    { id: 'profile', name: 'Profil', icon: UserCircleIcon },
    { id: 'settings', name: 'Services', icon: WrenchScrewdriverIcon },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navigation mobile */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 md:hidden z-10">
        <div className="flex justify-around">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as DashboardTab)}
              className={`flex flex-col items-center p-2 flex-1 ${
                activeTab === tab.id
                  ? 'text-indigo-600'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              <tab.icon className="h-6 w-6" />
              <span className="text-xs mt-1">{tab.name}</span>
            </button>
          ))}
        </div>
      </nav>

      {/* Navigation desktop */}
      <nav className="hidden md:block bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex justify-between h-16">
            <div className="flex space-x-8">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as DashboardTab)}
                  className={`inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium ${
                    activeTab === tab.id
                      ? 'border-indigo-500 text-indigo-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <tab.icon className="h-5 w-5 mr-2" />
                  <span className="hidden lg:inline">{tab.name}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </nav>

      {/* Contenu principal */}
      <main className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8 pb-20 md:pb-6">
        {/* Aperçu rapide */}
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-6">
          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-4 sm:p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <ClockIcon className="h-5 w-5 sm:h-6 sm:w-6 text-gray-400" />
                </div>
                <div className="ml-3 sm:ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-xs sm:text-sm font-medium text-gray-500 truncate">
                      Total
                    </dt>
                    <dd className="text-sm sm:text-lg font-medium text-gray-900">
                      {stats.totalBookings}
                    </dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>
          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-4 sm:p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <ChartBarIcon className="h-5 w-5 sm:h-6 sm:w-6 text-gray-400" />
                </div>
                <div className="ml-3 sm:ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-xs sm:text-sm font-medium text-gray-500 truncate">
                      Revenu
                    </dt>
                    <dd className="text-sm sm:text-lg font-medium text-gray-900">
                      {stats.totalRevenue}€
                    </dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>
          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-4 sm:p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <CheckCircleIcon className="h-5 w-5 sm:h-6 sm:w-6 text-gray-400" />
                </div>
                <div className="ml-3 sm:ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-xs sm:text-sm font-medium text-gray-500 truncate">
                      Moy.
                    </dt>
                    <dd className="text-sm sm:text-lg font-medium text-gray-900">
                      {stats.averagePrice.toFixed(0)}€
                    </dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>
          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-4 sm:p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <UserCircleIcon className="h-5 w-5 sm:h-6 sm:w-6 text-gray-400" />
                </div>
                <div className="ml-3 sm:ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-xs sm:text-sm font-medium text-gray-500 truncate">
                      Taux
                    </dt>
                    <dd className="text-sm sm:text-lg font-medium text-gray-900">
                      {stats.completionRate.toFixed(0)}%
                    </dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Contenu de l'onglet actif */}
        <div className="bg-white shadow rounded-lg p-4 sm:p-6">
          {activeTab === 'calendar' && (
            <Calendar 
              bookings={bookings} 
              onComplete={markAsCompleted}
              onConfirm={confirmBooking}
              onCancel={cancelBooking}
              loadingBookingIds={loadingBookingIds}
            />
          )}
          {activeTab === 'bookings' && (
            <BookingsList 
              bookings={bookings} 
              onComplete={markAsCompleted}
              onConfirm={confirmBooking}
              onCancel={cancelBooking}
              loadingBookingIds={loadingBookingIds}
            />
          )}
          {activeTab === 'stats' && (
            <Statistics bookings={bookings} stats={stats} />
          )}
          {activeTab === 'realtime' && (
            <RealTimeUpdates bookings={bookings} />
          )}
          {activeTab === 'profile' && (
            <Profile session={session} />
          )}
          {activeTab === 'settings' && (
            <div>
              <div className="mb-6 flex justify-between items-center">
                <h2 className="text-lg font-medium text-gray-900">Gestion des services</h2>
                <button
                  onClick={migrateBookings}
                  className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                >
                  Migrer les réservations
                </button>
              </div>
              <ServicesManagement />
            </div>
          )}
        </div>
      </main>
    </div>
  );
} 