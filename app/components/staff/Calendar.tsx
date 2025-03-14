'use client';

import { useState, useEffect } from 'react';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isToday, isSameDay, startOfWeek, endOfWeek, addWeeks, subWeeks, addDays, subDays, differenceInMinutes } from 'date-fns';
import { fr } from 'date-fns/locale';
import { BookingWithUser } from '@/app/types/booking';
import { Squares2X2Icon, ListBulletIcon, CalendarDaysIcon } from '@heroicons/react/24/outline';
import { useServices } from '@/app/hooks/useServices';

interface CalendarProps {
  bookings: BookingWithUser[];
  onComplete: (bookingId: string) => void;
  onConfirm: (bookingId: string) => void;
  onCancel: (bookingId: string) => void;
  loadingBookingIds: string[];
}

export const ServiceInfo = ({ booking }: { booking: BookingWithUser }) => {
  const { services, loading } = useServices();
  
  if (loading) {
    return <div className="text-sm text-gray-500">Chargement...</div>;
  }

  if (booking.service?.name) {
    return (
      <div className="text-sm">
        <div className="font-medium">{booking.service.name}</div>
        <div className="text-gray-500">{booking.service.price}€</div>
      </div>
    );
  }

  if (booking.serviceDetails?.name) {
    return (
      <div className="text-sm">
        <div className="font-medium">{booking.serviceDetails.name}</div>
        <div className="text-gray-500">{booking.serviceDetails.price}€</div>
      </div>
    );
  }

  if (booking.serviceId) {
    const service = services.find(s => s._id.toString() === booking.serviceId.toString());
    if (service) {
      return (
        <div className="text-sm">
          <div className="font-medium">{service.name}</div>
          <div className="text-gray-500">{service.price}€</div>
        </div>
      );
    }
  }

  return <div className="text-sm text-gray-500">Service non spécifié</div>;
};

export default function Calendar({ bookings, onComplete, onConfirm, onCancel, loadingBookingIds }: CalendarProps) {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [viewMode, setViewMode] = useState<'month' | 'week' | 'day'>('week');
  const [isMobile, setIsMobile] = useState(false);
  
  // Détecter si l'appareil est mobile
  useEffect(() => {
    const checkIfMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    
    // Vérifier au chargement initial
    checkIfMobile();
    
    // Ajouter un écouteur d'événement pour les changements de taille d'écran
    window.addEventListener('resize', checkIfMobile);
    
    // Nettoyer l'écouteur d'événement
    return () => window.removeEventListener('resize', checkIfMobile);
  }, []);
  
  // Définir le mode de vue en fonction de la taille de l'écran
  useEffect(() => {
    if (isMobile) {
      setViewMode('day');
    }
  }, [isMobile]);
  
  // Fonction pour trouver le premier jour avec une réservation
  const findFirstDayWithBooking = () => {
    const sortedBookings = [...bookings].sort((a, b) => {
      const dateA = new Date(a.date);
      const dateB = new Date(b.date);
      return dateA.getTime() - dateB.getTime();
    });

    if (sortedBookings.length > 0) {
      return new Date(sortedBookings[0].date);
    }
    return new Date();
  };

  // Mise à jour du gestionnaire de changement de vue
  const handleViewModeChange = (newMode: 'month' | 'week' | 'day') => {
    if (newMode === 'day') {
      // Si on passe en vue journalière, on cherche le premier jour avec une réservation
      setCurrentDate(findFirstDayWithBooking());
    }
    setViewMode(newMode);
  };
  
  useEffect(() => {
    console.log('Réservations:', bookings.map(b => ({
      id: b._id,
      serviceId: b.serviceId,
      serviceDetails: b.serviceDetails
    })));
  }, [bookings]);
  
  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(currentDate);
  const weekStart = startOfWeek(currentDate, { weekStartsOn: 1 });
  const weekEnd = endOfWeek(currentDate, { weekStartsOn: 1 });
  
  const days = viewMode === 'month' 
    ? eachDayOfInterval({ start: monthStart, end: monthEnd })
    : viewMode === 'week'
    ? eachDayOfInterval({ start: weekStart, end: weekEnd })
    : [currentDate];

  const previousPeriod = () => {
    if (viewMode === 'month') {
      setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1));
    } else if (viewMode === 'week') {
      setCurrentDate(subWeeks(currentDate, 1));
    } else {
      setCurrentDate(subDays(currentDate, 1));
    }
  };

  const nextPeriod = () => {
    if (viewMode === 'month') {
      setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1));
    } else if (viewMode === 'week') {
      setCurrentDate(addWeeks(currentDate, 1));
    } else {
      setCurrentDate(addDays(currentDate, 1));
    }
  };

  const getStatusColor = (status: string) => {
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

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-4 sm:space-y-0">
        <div className="flex items-center space-x-4">
          <h2 className="text-xl sm:text-2xl font-semibold">
            {viewMode === 'month' 
              ? format(currentDate, 'MMMM yyyy', { locale: fr })
              : viewMode === 'week'
              ? `Semaine du ${format(weekStart, 'd MMMM', { locale: fr })} au ${format(weekEnd, 'd MMMM yyyy', { locale: fr })}`
              : format(currentDate, 'EEEE d MMMM yyyy', { locale: fr })
            }
          </h2>
          <div className="flex space-x-2 bg-gray-100 p-1 rounded-lg">
            <button
              onClick={() => handleViewModeChange('day')}
              className={`p-2 rounded ${viewMode === 'day' ? 'bg-white shadow' : ''}`}
              title="Vue journalière"
            >
              <CalendarDaysIcon className="h-5 w-5" />
            </button>
            <button
              onClick={() => handleViewModeChange('week')}
              className={`p-2 rounded ${viewMode === 'week' ? 'bg-white shadow' : ''}`}
              title="Vue hebdomadaire"
            >
              <ListBulletIcon className="h-5 w-5" />
            </button>
            <button
              onClick={() => handleViewModeChange('month')}
              className={`p-2 rounded ${viewMode === 'month' ? 'bg-white shadow' : ''}`}
              title="Vue mensuelle"
            >
              <Squares2X2Icon className="h-5 w-5" />
            </button>
          </div>
        </div>
        <div className="flex space-x-2">
          <button
            onClick={previousPeriod}
            className="flex-1 sm:flex-none px-3 sm:px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50"
          >
            Précédent
          </button>
          <button
            onClick={nextPeriod}
            className="flex-1 sm:flex-none px-3 sm:px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50"
          >
            Suivant
          </button>
        </div>
      </div>

      <div className="bg-white rounded-lg overflow-hidden">
        <div className="grid grid-cols-7 gap-px bg-gray-200 border-b border-gray-200">
          {['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'].map((day) => (
            <div
              key={day}
              className="bg-gray-50 py-2 text-center text-xs sm:text-sm font-medium text-gray-500"
            >
              <span className="sm:hidden">{day.charAt(0)}</span>
              <span className="hidden sm:inline">{day}</span>
            </div>
          ))}
        </div>

        <div className={`grid ${viewMode === 'day' ? 'grid-cols-1' : 'grid-cols-7'} gap-px bg-gray-200 ${viewMode === 'week' || viewMode === 'day' ? 'min-h-[600px]' : ''}`}>
          {days.map((day) => {
            const dayBookings = bookings.filter((booking) =>
              isSameDay(new Date(booking.date), day)
            ).sort((a, b) => {
              const timeA = a.startTime || '00:00';
              const timeB = b.startTime || '00:00';
              return timeA.localeCompare(timeB);
            });

            return (
              <div
                key={day.toISOString()}
                className={`${
                  viewMode === 'week' || viewMode === 'day' ? 'min-h-full' : 'min-h-[80px] sm:min-h-[120px]'
                } bg-white p-1 sm:p-2 ${
                  isToday(day) ? 'bg-blue-50' : ''
                }`}
              >
                <div className="font-medium text-xs sm:text-sm text-gray-500">
                  {format(day, viewMode === 'day' ? 'EEEE d MMMM' : 'd MMMM', { locale: fr })}
                </div>
                <div className="mt-1 space-y-1">
                  {dayBookings.map((booking) => (
                    <div
                      key={booking._id}
                      className={`text-xs p-2 rounded ${getStatusColor(booking.status)}`}
                    >
                      <div className="font-medium flex justify-between items-center">
                        <span>
                          {(() => {
                            try {
                              if (!booking.date || !booking.startTime) return "Heure non disponible";
                              if (!/^\d{4}-\d{2}-\d{2}$/.test(booking.date) || !/^\d{2}:\d{2}$/.test(booking.startTime)) {
                                return booking.startTime || "?";
                              }
                              return format(new Date(`${booking.date}T${booking.startTime}`), 'HH:mm');
                            } catch (error) {
                              console.error("Erreur de formatage d'heure:", error, booking);
                              return booking.startTime || "?";
                            }
                          })()}
                        </span>
                        <span className="text-xs font-normal bg-white/30 backdrop-blur-sm px-1 py-0.5 rounded border border-gray-200 shadow-sm">
                          {(() => {
                            // Priorité à la durée du service
                            if (booking.serviceDetails?.duration) {
                              return `${booking.serviceDetails.duration}min`;
                            } else if (booking.service?.duration) {
                              return `${booking.service.duration}min`;
                            } else if (booking.startTime && booking.endTime) {
                              try {
                                const startDate = new Date(`${booking.date}T${booking.startTime}`);
                                const endDate = new Date(`${booking.date}T${booking.endTime}`);
                                const duration = differenceInMinutes(endDate, startDate);
                                return `${duration}min`;
                              } catch (error) {
                                console.error("Erreur de calcul de durée:", error, booking);
                                return "Durée inconnue";
                              }
                            } else {
                              return "Durée inconnue";
                            }
                          })()}
                        </span>
                      </div>
                      <div className="mt-1">
                        <div className="font-medium">{booking.user?.name || "Client inconnu"}</div>
                        <ServiceInfo booking={booking} />
                      </div>
                      {booking.notes && (
                        <div className="mt-1 text-xs bg-white/30 backdrop-blur-sm p-1.5 rounded border border-gray-200 shadow-sm">
                          {booking.notes}
                        </div>
                      )}
                      {booking.status === 'pending' && (
                        <div className="flex flex-col sm:flex-row gap-1 mt-2">
                          <button
                            onClick={() => onConfirm(booking._id)}
                            disabled={loadingBookingIds.includes(booking._id)}
                            className={`w-full text-xs ${
                              loadingBookingIds.includes(booking._id)
                                ? 'bg-blue-300 cursor-not-allowed'
                                : 'bg-blue-500 hover:bg-blue-600'
                            } text-white px-1 sm:px-2 py-1 rounded`}
                          >
                            {loadingBookingIds.includes(booking._id) ? 'En cours...' : 'Confirmer'}
                          </button>
                          <button
                            onClick={() => onCancel(booking._id)}
                            disabled={loadingBookingIds.includes(booking._id)}
                            className={`w-full text-xs ${
                              loadingBookingIds.includes(booking._id)
                                ? 'bg-red-300 cursor-not-allowed'
                                : 'bg-red-500 hover:bg-red-600'
                            } text-white px-1 sm:px-2 py-1 rounded`}
                          >
                            {loadingBookingIds.includes(booking._id) ? 'En cours...' : 'Refuser'}
                          </button>
                        </div>
                      )}
                      {booking.status === 'confirmed' && (
                        <button
                          onClick={() => onComplete(booking._id)}
                          disabled={loadingBookingIds.includes(booking._id)}
                          className={`mt-2 w-full text-xs ${
                            loadingBookingIds.includes(booking._id)
                              ? 'bg-green-300 cursor-not-allowed'
                              : 'bg-green-500 hover:bg-green-600'
                          } text-white px-1 sm:px-2 py-1 rounded`}
                        >
                          {loadingBookingIds.includes(booking._id) ? 'En cours...' : 'Terminer'}
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
} 