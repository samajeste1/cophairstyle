'use client';

import { useState } from 'react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { BookingWithUser } from '@/app/types/booking';
import { CheckCircleIcon, ClockIcon, MapPinIcon, UserIcon, XCircleIcon } from '@heroicons/react/24/outline';
import { ServiceInfo } from './Calendar';

interface BookingsListProps {
  bookings: BookingWithUser[];
  onComplete: (bookingId: string) => void;
  onConfirm: (bookingId: string) => void;
  onCancel: (bookingId: string) => void;
  loadingBookingIds: string[];
}

export default function BookingsList({ bookings, onComplete, onConfirm, onCancel, loadingBookingIds }: BookingsListProps) {
  const [activeFilter, setActiveFilter] = useState<'pending' | 'confirmed' | 'completed' | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [error, setError] = useState<string | null>(null);

  const filteredBookings = bookings
    .filter(booking => {
      // Si le filtre "completed" est actif, montrer uniquement les réservations terminées
      if (activeFilter === 'completed') return booking.status === 'completed';
      // Sinon, ne jamais montrer les réservations terminées
      if (booking.status === 'completed') return false;
      // Pour les autres filtres, appliquer normalement
      if (activeFilter) return booking.status === activeFilter;
      // Sans filtre, montrer tout sauf les terminées
      return true;
    })
    .filter(booking => {
      const searchLower = searchTerm.toLowerCase();
      return (
        (booking.user?.name?.toLowerCase() || '').includes(searchLower) ||
        (booking.serviceDetails?.name?.toLowerCase() || '').includes(searchLower)
      );
    })
    .sort((a, b) => {
      // D'abord trier par date
      try {
        const dateA = new Date(`${a.date}T${a.startTime || '00:00'}`);
        const dateB = new Date(`${b.date}T${b.startTime || '00:00'}`);
        if (!isNaN(dateA.getTime()) && !isNaN(dateB.getTime())) {
          if (dateA.getTime() !== dateB.getTime()) return dateA.getTime() - dateB.getTime();
        }
      } catch (error) {
        console.error('Erreur lors du tri des dates:', error);
      }

      // Ensuite trier par statut
      const statusOrder = {
        pending: 0,
        confirmed: 1,
        completed: 2,
        cancelled: 3
      };
      return statusOrder[a.status as keyof typeof statusOrder] - statusOrder[b.status as keyof typeof statusOrder];
    });

  const getStatusBadgeClasses = (status: string) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'confirmed':
        return 'bg-blue-100 text-blue-800';
      case 'completed':
        return 'bg-green-100 text-green-800';
      case 'cancelled':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'pending':
        return 'En attente';
      case 'confirmed':
        return 'Confirmée';
      case 'completed':
        return 'Terminée';
      case 'cancelled':
        return 'Annulée';
      default:
        return status;
    }
  };

  const formatDateTime = (date: string, time: string) => {
    try {
      if (!date || !time) return "Date/heure non disponible";
      if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !/^\d{2}:\d{2}$/.test(time)) {
        return `${date} ${time}`;
      }
      const dateTime = new Date(`${date}T${time}`);
      if (isNaN(dateTime.getTime())) {
        return `${date} ${time}`;
      }
      return format(dateTime, "d MMM yyyy 'à' HH:mm", { locale: fr });
    } catch (error) {
      console.error("Erreur de formatage date/heure:", error);
      return `${date} ${time}`;
    }
  };

  const handleFilterClick = (filter: 'pending' | 'confirmed' | 'completed') => {
    setActiveFilter(activeFilter === filter ? null : filter);
  };

  const handleConfirm = async (bookingId: string) => {
    if (loadingBookingIds.includes(bookingId)) return; // Empêcher les doubles soumissions
    
    // Vérifier si la réservation existe et n'est pas déjà confirmée
    const booking = bookings.find(b => b._id === bookingId);
    if (!booking || booking.status !== 'pending') {
      console.log('La réservation est déjà confirmée ou n\'existe pas');
      return;
    }
    
    try {
      setError(null);
      onConfirm(bookingId);
    } catch (error) {
      console.error('Erreur lors de la confirmation:', error);
      setError(error instanceof Error ? error.message : 'Une erreur est survenue');
    }
  };

  const handleCancel = async (bookingId: string) => {
    if (loadingBookingIds.includes(bookingId)) return; // Empêcher les doubles soumissions
    
    // Vérifier si la réservation existe et peut être annulée
    const booking = bookings.find(b => b._id === bookingId);
    if (!booking || booking.status === 'cancelled' || booking.status === 'completed') {
      console.log('La réservation ne peut pas être annulée');
      return;
    }
    
    try {
      setError(null);
      onCancel(bookingId);
    } catch (error) {
      console.error('Erreur lors de l\'annulation:', error);
      setError(error instanceof Error ? error.message : 'Une erreur est survenue');
    }
  };

  const handleComplete = async (bookingId: string) => {
    if (loadingBookingIds.includes(bookingId)) return; // Empêcher les doubles soumissions
    
    // Vérifier si la réservation existe et peut être marquée comme terminée
    const booking = bookings.find(b => b._id === bookingId);
    if (!booking || booking.status !== 'confirmed') {
      console.log('La réservation ne peut pas être marquée comme terminée');
      return;
    }
    
    try {
      setError(null);
      onComplete(bookingId);
    } catch (error) {
      console.error('Erreur lors de la finalisation:', error);
      setError(error instanceof Error ? error.message : 'Une erreur est survenue');
    }
  };

  return (
    <div className="space-y-4">
      {/* Filtres et recherche */}
      <div className="flex flex-col space-y-4 sm:flex-row sm:justify-between sm:space-y-0">
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => handleFilterClick('pending')}
            className={`flex-1 sm:flex-none px-3 py-2 rounded-md text-sm ${
              activeFilter === 'pending'
                ? 'bg-yellow-500 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            En attente
          </button>
          <button
            onClick={() => handleFilterClick('confirmed')}
            className={`flex-1 sm:flex-none px-3 py-2 rounded-md text-sm ${
              activeFilter === 'confirmed'
                ? 'bg-blue-500 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            Confirmés
          </button>
          <button
            onClick={() => handleFilterClick('completed')}
            className={`flex-1 sm:flex-none px-3 py-2 rounded-md text-sm ${
              activeFilter === 'completed'
                ? 'bg-green-500 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            Terminés
          </button>
        </div>
        <input
          type="text"
          placeholder="Rechercher un client ou un service..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full sm:w-64 px-3 py-2 border rounded-md text-sm"
        />
      </div>

      {/* Liste des réservations */}
      <div className="space-y-4">
        {filteredBookings.map((booking) => (
          <div
            key={booking._id}
            className={`bg-white rounded-lg shadow-sm border p-4 sm:p-6 ${
              booking.status === 'completed' 
                ? 'border-green-200'
                : booking.status === 'confirmed'
                ? 'border-blue-200'
                : booking.status === 'cancelled'
                ? 'border-red-200'
                : 'border-yellow-200'
            }`}
          >
            <div className="space-y-4">
              {/* En-tête avec date et statut */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center space-x-2">
                  <ClockIcon className="h-5 w-5 text-gray-400" />
                  <span className="text-sm sm:text-base font-medium">
                    {formatDateTime(booking.date, booking.startTime)}
                  </span>
                  <span className="text-sm text-gray-500">
                    ({booking.serviceDetails?.duration || 0} min)
                  </span>
                </div>
                <div>
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusBadgeClasses(booking.status)}`}>
                    {getStatusText(booking.status)}
                  </span>
                </div>
              </div>

              {/* Informations du client et du service */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex items-start space-x-2">
                  <UserIcon className="h-5 w-5 text-gray-400 mt-0.5" />
                  <div>
                    <div className="font-medium">{booking.user.name}</div>
                    <div className="text-sm text-gray-500">{booking.user.email}</div>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-400" viewBox="0 0 20 20" fill="currentColor">
                    <path d="M5.5 4a2.5 2.5 0 014.5-1.5 2.5 2.5 0 012.5 2.5V9h3a1 1 0 011 1v7a1 1 0 01-1 1H4a1 1 0 01-1-1v-7a1 1 0 011-1h3V5a2.5 2.5 0 012.5-2.5z" />
                  </svg>
                  <div>
                    <ServiceInfo booking={booking} />
                    {booking.paymentMethod && (
                      <div className="text-xs mt-1 text-gray-500">
                        Paiement : {booking.paymentMethod === 'card' ? 'Carte bancaire' : 
                                    booking.paymentMethod === 'cash' ? 'Espèces' : 
                                    booking.paymentMethod === 'transfer' ? 'Virement' : 
                                    'Non spécifié'}
                        {booking.paymentStatus && (
                          <span className={`ml-2 px-1.5 py-0.5 rounded-full text-xs ${
                            booking.paymentStatus === 'paid' ? 'bg-green-100 text-green-800' : 
                            booking.paymentStatus === 'pending' ? 'bg-yellow-100 text-yellow-800' : 
                            'bg-red-100 text-red-800'
                          }`}>
                            {booking.paymentStatus === 'paid' ? 'Payé' : 
                             booking.paymentStatus === 'pending' ? 'En attente' : 
                             'Échec'}
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>
              
              {/* Notes */}
              {booking.notes && (
                <div className="mt-2 text-sm text-gray-500">
                  <p className="font-medium">Notes :</p>
                  <p>{booking.notes}</p>
                </div>
              )}

              {/* Actions */}
              <div className="flex flex-wrap justify-end gap-2 mt-4">
                {booking.status === 'pending' && (
                  <>
                    <button
                      onClick={() => handleConfirm(booking._id)}
                      disabled={loadingBookingIds.includes(booking._id)}
                      className="inline-flex items-center px-3 py-2 border border-transparent text-sm leading-4 font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
                    >
                      Confirmer
                    </button>
                    <button
                      onClick={() => handleCancel(booking._id)}
                      disabled={loadingBookingIds.includes(booking._id)}
                      className="inline-flex items-center px-3 py-2 border border-transparent text-sm leading-4 font-medium rounded-md text-red-700 bg-red-100 hover:bg-red-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 disabled:opacity-50"
                    >
                      Annuler
                    </button>
                  </>
                )}
                {booking.status === 'confirmed' && (
                  <button
                    onClick={() => handleComplete(booking._id)}
                    disabled={loadingBookingIds.includes(booking._id)}
                    className="inline-flex items-center px-3 py-2 border border-transparent text-sm leading-4 font-medium rounded-md text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:opacity-50"
                  >
                    Terminer
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}

        {filteredBookings.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-500">Aucune réservation trouvée</p>
          </div>
        )}
      </div>

      {error && (
        <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-md">
          <p className="text-sm text-red-600">{error}</p>
        </div>
      )}
    </div>
  );
} 