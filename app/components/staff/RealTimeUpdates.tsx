'use client';

import { useState, useEffect } from 'react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { BookingWithUser } from '@/app/types/booking';
import { BellIcon, CheckCircleIcon, ExclamationCircleIcon } from '@heroicons/react/24/outline';

interface RealTimeUpdatesProps {
  bookings: BookingWithUser[];
}

interface Notification {
  id: string;
  type: 'new' | 'update' | 'alert';
  message: string;
  timestamp: Date;
}

export default function RealTimeUpdates({ bookings }: RealTimeUpdatesProps) {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [todayBookings, setTodayBookings] = useState<BookingWithUser[]>([]);

  // Simuler des notifications en temps réel
  useEffect(() => {
    // Filtrer les réservations d'aujourd'hui
    const today = new Date();
    const filtered = bookings.filter(booking => {
      const bookingDate = new Date(booking.date);
      return (
        bookingDate.getDate() === today.getDate() &&
        bookingDate.getMonth() === today.getMonth() &&
        bookingDate.getFullYear() === today.getFullYear()
      );
    });
    setTodayBookings(filtered);

    // Créer des notifications pour les réservations d'aujourd'hui
    const newNotifications = filtered.map(booking => {
      // Créer une date valide pour le timestamp
      let timestamp;
      try {
        if (booking.date && booking.startTime) {
          timestamp = new Date(`${booking.date}T${booking.startTime}`);
          // Vérifier si la date est valide
          if (isNaN(timestamp.getTime())) {
            timestamp = new Date(); // Utiliser la date actuelle comme fallback
          }
        } else {
          timestamp = new Date();
        }
      } catch (error) {
        console.error("Erreur lors de la création du timestamp:", error);
        timestamp = new Date();
      }

      return {
        id: booking._id,
        type: 'new' as const,
        message: `Nouvelle réservation de ${booking.user?.name || 'Client'} à ${booking.startTime || '?'}`,
        timestamp
      };
    });

    setNotifications(newNotifications);
  }, [bookings]);

  return (
    <div className="space-y-8">
      {/* En-tête */}
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-semibold">Mises à jour en temps réel</h2>
        <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800">
          <div className="w-2 h-2 bg-green-500 rounded-full mr-2 animate-pulse" />
          Connecté
        </span>
      </div>

      {/* Réservations d'aujourd'hui */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <h3 className="text-lg font-medium mb-4">Réservations d'aujourd'hui</h3>
        <div className="space-y-4">
          {todayBookings.map((booking) => (
            <div
              key={booking._id}
              className="flex items-center justify-between p-4 bg-gray-50 rounded-lg"
            >
              <div className="flex items-center space-x-4">
                <div className={`w-2 h-2 rounded-full ${
                  booking.status === 'completed' ? 'bg-green-500' : 'bg-blue-500'
                }`} />
                <div>
                  <p className="font-medium">{booking.user.name}</p>
                  <p className="text-sm text-gray-500">
                    {(() => {
                      try {
                        // Vérifier si date et startTime sont valides
                        if (!booking.date || !booking.startTime) {
                          return "Heure non disponible";
                        }
                        
                        // Vérifier le format de la date et de l'heure
                        if (!/^\d{4}-\d{2}-\d{2}$/.test(booking.date) || !/^\d{2}:\d{2}$/.test(booking.startTime)) {
                          return booking.startTime || "?";
                        }
                        
                        return format(new Date(`${booking.date}T${booking.startTime}`), 'HH:mm');
                      } catch (error) {
                        console.error("Erreur de formatage d'heure:", error, booking);
                        return booking.startTime || "?";
                      }
                    })()}
                  </p>
                </div>
              </div>
              <div className="text-sm text-gray-500">
                {booking.status === 'completed' ? 'Terminée' : 'En attente'}
              </div>
            </div>
          ))}
          {todayBookings.length === 0 && (
            <p className="text-center text-gray-500 py-4">
              Aucune réservation aujourd'hui
            </p>
          )}
        </div>
      </div>

      {/* Notifications */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <h3 className="text-lg font-medium mb-4">Notifications récentes</h3>
        <div className="space-y-4">
          {notifications.map((notification) => (
            <div
              key={notification.id}
              className="flex items-start space-x-4 p-4 bg-gray-50 rounded-lg"
            >
              {notification.type === 'new' && (
                <BellIcon className="h-6 w-6 text-blue-500" />
              )}
              {notification.type === 'update' && (
                <CheckCircleIcon className="h-6 w-6 text-green-500" />
              )}
              {notification.type === 'alert' && (
                <ExclamationCircleIcon className="h-6 w-6 text-yellow-500" />
              )}
              <div className="flex-1">
                <p className="font-medium">{notification.message}</p>
                <p className="text-sm text-gray-500">
                  {notification.timestamp && !isNaN(notification.timestamp.getTime()) 
                    ? format(notification.timestamp, "d MMMM 'à' HH:mm", { locale: fr })
                    : 'Date inconnue'}
                </p>
              </div>
            </div>
          ))}
          {notifications.length === 0 && (
            <p className="text-center text-gray-500 py-4">
              Aucune notification
            </p>
          )}
        </div>
      </div>
    </div>
  );
} 