'use client';

import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { format, addDays, startOfWeek } from 'date-fns';
import { fr } from 'date-fns/locale';
import RecalculatePointsButton from './RecalculatePointsButton';

interface Service {
  _id: string;
  name: string;
  description: string;
  duration: number;
  price: number;
  points: number;
  isActive: boolean;
}

interface TimeSlot {
  startTime: string;
  endTime: string;
  isAvailable: boolean;
  isBooked: boolean;
  bookingStatus?: 'pending' | 'confirmed' | 'completed' | null;
}

interface Availability {
  date: string;
  timeSlots: TimeSlot[];
}

export default function ServicesManagement() {
  const [activeTab, setActiveTab] = useState<'services' | 'availability' | 'points'>('services');
  const [services, setServices] = useState<Service[]>([]);
  const [availability, setAvailability] = useState<Availability[]>([]);
  const [currentWeek, setCurrentWeek] = useState(startOfWeek(new Date(), { weekStartsOn: 1 }));
  const [loading, setLoading] = useState(true);
  const [editingService, setEditingService] = useState<Service | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    duration: 30,
    price: 0,
    points: 0,
    isActive: true
  });
  const [submitting, setSubmitting] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  // Charger les services
  useEffect(() => {
    fetchServices();
  }, []);

  // Charger les disponibilités pour la semaine en cours
  useEffect(() => {
    fetchAvailability();
  }, [currentWeek]);

  const fetchServices = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/services');
      if (!response.ok) throw new Error('Erreur lors du chargement des services');
      const data = await response.json();
      setServices(data);
    } catch (error) {
      toast.error('Impossible de charger les services');
    } finally {
      setLoading(false);
    }
  };

  const fetchAvailability = async () => {
    try {
      setLoading(true);
      const weekDates = Array.from({ length: 7 }, (_, i) => 
        format(addDays(currentWeek, i), 'yyyy-MM-dd')
      );

      console.log('Récupération des disponibilités pour les dates:', weekDates);
      const response = await fetch(`/api/availability?dates=${weekDates.join(',')}`);
      
      if (!response.ok) {
        console.error('Erreur de réponse:', response.status, response.statusText);
        throw new Error('Erreur lors du chargement des disponibilités');
      }
      
      const data = await response.json();
      console.log('Données reçues:', data);
      
      // Récupérer les réservations pour ces dates
      const bookingsResponse = await fetch(`/api/staff/bookings?dates=${weekDates.join(',')}`);
      let bookings = [];
      if (bookingsResponse.ok) {
        bookings = await bookingsResponse.json();
        console.log('Réservations récupérées:', bookings);
      }
      
      // S'assurer que les données sont dans le bon format et ajouter les statuts des réservations
      const formattedData = data.map(item => {
        // Convertir la date en format yyyy-MM-dd
        const dateStr = item.date instanceof Date 
          ? format(item.date, 'yyyy-MM-dd') 
          : typeof item.date === 'string' && item.date.includes('T') 
            ? format(new Date(item.date), 'yyyy-MM-dd')
            : item.date;
            
        const dateBookings = bookings.filter(b => b.date === dateStr);
        
        return {
          ...item,
          date: dateStr,
          timeSlots: item.timeSlots.map(slot => {
            // Trouver une réservation qui correspond à ce créneau
            const matchingBooking = dateBookings.find(b => 
              b.startTime === slot.startTime || 
              (timeToMinutes(b.startTime) < timeToMinutes(slot.endTime) && 
               timeToMinutes(b.startTime) + (b.serviceDetails?.duration || 30) > timeToMinutes(slot.startTime))
            );
            
            return {
              ...slot,
              isAvailable: Boolean(slot.isAvailable),
              isBooked: Boolean(slot.isBooked),
              bookingStatus: matchingBooking ? matchingBooking.status : null
            };
          })
        };
      });
      
      // Mettre à jour l'état avec les données formatées
      setAvailability(formattedData);
      console.log('Disponibilités mises à jour:', formattedData);
    } catch (error) {
      console.error('Erreur lors de la récupération des disponibilités:', error);
      toast.error('Impossible de charger les disponibilités');
    } finally {
      setLoading(false);
    }
  };

  // Fonction pour convertir une heure au format HH:MM en minutes
  const timeToMinutes = (time: string) => {
    const [hours, minutes] = time.split(':').map(Number);
    return hours * 60 + minutes;
  };

  const handleServiceSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const url = editingId ? `/api/services/${editingId}` : '/api/services';
      const method = editingId ? 'PUT' : 'POST';
      
      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      const data = await response.json();

      if (!response.ok) {
        if (data.details) {
          // Si nous avons des détails d'erreur, les afficher
          if (Array.isArray(data.details)) {
            data.details.forEach((error: string) => toast.error(error));
          } else {
            toast.error(data.details);
          }
        } else {
          toast.error(data.error || 'Erreur lors de l\'enregistrement');
        }
        return;
      }
      
      toast.success(editingId ? 'Service modifié avec succès' : 'Service créé avec succès');
      setFormData({
        name: '',
        description: '',
        duration: 30,
        price: 0,
        points: 0,
        isActive: true
      });
      setEditingId(null);
      fetchServices();
    } catch (error) {
      console.error('Erreur lors de l\'enregistrement du service:', error);
      toast.error('Erreur lors de l\'enregistrement du service');
    } finally {
      setSubmitting(false);
    }
  };

  const handleServiceDelete = async (id: string) => {
    if (!confirm('Êtes-vous sûr de vouloir supprimer ce service ?')) return;
    
    try {
      setLoading(true);
      const response = await fetch(`/api/services/${id}`, {
        method: 'DELETE'
      });

      if (!response.ok) throw new Error('Erreur lors de la suppression');
      
      toast.success('Service supprimé avec succès');
      fetchServices();
    } catch (error) {
      toast.error('Impossible de supprimer le service');
    } finally {
      setLoading(false);
    }
  };

  const handleTimeSlotToggle = async (date: string, startTime: string) => {
    try {
      // Copie profonde de l'état actuel
      const newAvailability = JSON.parse(JSON.stringify(availability));
      const dayIndex = newAvailability.findIndex(a => a.date === date);
      
      // Vérifier si le créneau existe et est disponible
      const timeSlot = dayIndex !== -1 
        ? newAvailability[dayIndex].timeSlots.find(slot => slot.startTime === startTime)
        : null;
      
      // Si le créneau est disponible et qu'on veut le rendre indisponible, demander confirmation
      if (timeSlot && timeSlot.isAvailable && !timeSlot.isBooked) {
        const confirmRemove = confirm(`Êtes-vous sûr de vouloir rendre ce créneau indisponible ? (${date} à ${startTime})`);
        if (!confirmRemove) {
          return; // Annuler l'opération si l'utilisateur n'a pas confirmé
        }
      }
      
      // Mise à jour optimiste de l'UI
      if (dayIndex === -1) {
        console.log('Création d\'une nouvelle disponibilité pour la date:', date);
        const newDay = {
          date,
          timeSlots: generateDefaultTimeSlots()
        };
        const targetSlot = newDay.timeSlots.find(slot => slot.startTime === startTime);
        if (targetSlot) {
          targetSlot.isAvailable = true;
        }
        newAvailability.push(newDay);
      } else {
        const timeSlot = newAvailability[dayIndex].timeSlots.find(
          slot => slot.startTime === startTime
        );
        if (timeSlot && !timeSlot.isBooked) {
          timeSlot.isAvailable = !timeSlot.isAvailable;
          console.log('Mise à jour du créneau:', { date, startTime, newStatus: timeSlot.isAvailable });
        }
      }
      
      setAvailability(newAvailability);

      console.log('Envoi de la mise à jour au serveur:', { date, startTime });
      const response = await fetch('/api/availability', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          // Ajouter un en-tête pour l'authentification si nécessaire
        },
        body: JSON.stringify({
          dateStr: date,
          startTime,
        })
      });

      if (!response.ok) {
        console.error('Erreur de réponse:', response.status, response.statusText);
        const errorData = await response.json();
        console.error('Détails de l\'erreur:', errorData);
        throw new Error(`Erreur lors de la mise à jour: ${errorData.error || response.statusText}`);
      }
      
      const updatedData = await response.json();
      console.log('Réponse du serveur:', updatedData);
      
      // Mettre à jour l'état avec les données du serveur
      setAvailability(prev => {
        const newState = [...prev];
        const formattedDate = format(new Date(updatedData.date), 'yyyy-MM-dd');
        const dayIndex = newState.findIndex(a => a.date === formattedDate);
        
        const formattedData = {
          ...updatedData,
          date: formattedDate,
          timeSlots: updatedData.timeSlots.map(slot => ({
            ...slot,
            isAvailable: Boolean(slot.isAvailable),
            isBooked: Boolean(slot.isBooked)
          }))
        };

        if (dayIndex === -1) {
          newState.push(formattedData);
        } else {
          newState[dayIndex] = formattedData;
        }
        
        return newState;
      });
      
      toast.success('Disponibilité mise à jour avec succès');
    } catch (error) {
      console.error('Erreur lors de la mise à jour:', error);
      // Restaurer l'état précédent en cas d'erreur
      await fetchAvailability();
      toast.error(`Erreur lors de la mise à jour de la disponibilité: ${error instanceof Error ? error.message : 'Erreur inconnue'}`);
    }
  };

  const generateDefaultTimeSlots = () => {
    return Array.from({ length: 20 }, (_, i) => {
      const hour = Math.floor(i / 2) + 9;
      const minute = (i % 2) * 30;
      const time = `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
      return {
        startTime: time,
        endTime: `${(minute === 30 ? hour + 1 : hour).toString().padStart(2, '0')}:${(minute === 30 ? '00' : '30')}`,
        isAvailable: false,
        isBooked: false,
        bookingStatus: null
      };
    });
  };

  const handleEditService = (service: Service) => {
    setEditingService(service);
    setFormData({
      name: service.name,
      description: service.description,
      duration: service.duration,
      price: service.price,
      points: service.points,
      isActive: service.isActive
    });
    setEditingId(service._id);
  };

  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      duration: 30,
      price: 0,
      points: 0,
      isActive: true
    });
    setEditingService(null);
  };

  const generateTimeSlots = () => {
    const slots = [];
    for (let hour = 9; hour < 19; hour++) {
      for (let minute of [0, 30]) {
        slots.push(
          `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`
        );
      }
    }
    return slots;
  };

  const getTimeSlotStyle = (timeSlot: TimeSlot | undefined, isLoading: boolean) => {
    if (isLoading) {
      return 'opacity-50 cursor-not-allowed bg-gray-100';
    }
    
    if (!timeSlot) {
      return 'bg-gray-300 cursor-not-allowed';
    }
    
    // Si le créneau est réservé, vérifier le statut de la réservation
    if (timeSlot.isBooked) {
      if (timeSlot.bookingStatus === 'completed') {
        return 'bg-green-300 cursor-not-allowed'; // Vert pour les réservations terminées (était bleu)
      } else if (timeSlot.bookingStatus === 'pending' || timeSlot.bookingStatus === 'confirmed') {
        return 'bg-orange-300 cursor-not-allowed'; // Orange pour les réservations en attente ou confirmées
      } else {
        return 'bg-gray-300 cursor-not-allowed'; // Gris par défaut pour les créneaux réservés
      }
    }
    
    // Si le créneau est disponible
    if (timeSlot.isAvailable) {
      return 'bg-blue-100 hover:bg-blue-200 cursor-pointer transform hover:scale-105 transition-all'; // Bleu pour les créneaux disponibles (était vert)
    }
    
    // Créneau non disponible
    return 'bg-gray-300 hover:bg-gray-400 cursor-pointer transform hover:scale-105 transition-all'; // Gris pour les créneaux non disponibles
  };

  const getTimeSlotTitle = (timeSlot: TimeSlot | undefined, isLoading: boolean) => {
    if (isLoading) return 'Chargement...';
    
    if (!timeSlot) return 'Créneau non disponible';
    
    if (timeSlot.isBooked) {
      if (timeSlot.bookingStatus === 'completed') {
        return 'Réservation terminée';
      } else if (timeSlot.bookingStatus === 'confirmed') {
        return 'Réservation confirmée';
      } else if (timeSlot.bookingStatus === 'pending') {
        return 'Réservation en attente';
      } else {
        return 'Créneau réservé';
      }
    }
    
    if (timeSlot.isAvailable) return 'Disponible - Cliquez pour rendre indisponible';
    
    return 'Non disponible - Cliquez pour rendre disponible';
  };

  return (
    <div className="space-y-6">
      <div className="mb-4 border-b border-gray-200">
        <ul className="flex flex-wrap -mb-px text-sm font-medium text-center">
          <li className="mr-2">
            <button
              className={`inline-block p-4 border-b-2 rounded-t-lg ${
                activeTab === 'services'
                  ? 'text-red-600 border-red-600'
                  : 'border-transparent hover:text-gray-600 hover:border-gray-300'
              }`}
              onClick={() => setActiveTab('services')}
            >
              Services
            </button>
          </li>
          <li className="mr-2">
            <button
              className={`inline-block p-4 border-b-2 rounded-t-lg ${
                activeTab === 'availability'
                  ? 'text-red-600 border-red-600'
                  : 'border-transparent hover:text-gray-600 hover:border-gray-300'
              }`}
              onClick={() => setActiveTab('availability')}
            >
              Disponibilités
            </button>
          </li>
          <li className="mr-2">
            <button
              className={`inline-block p-4 border-b-2 rounded-t-lg ${
                activeTab === 'points'
                  ? 'text-red-600 border-red-600'
                  : 'border-transparent hover:text-gray-600 hover:border-gray-300'
              }`}
              onClick={() => setActiveTab('points')}
            >
              Points de fidélité
            </button>
          </li>
        </ul>
      </div>

      {activeTab === 'services' ? (
        <div className="space-y-6">
          <form onSubmit={handleServiceSubmit} className="space-y-4 bg-white p-6 rounded-lg shadow-sm">
            <h2 className="text-xl font-semibold mb-4">
              {editingId ? 'Modifier le service' : 'Ajouter un service'}
            </h2>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Nom du service
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full p-2 border rounded-md"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Description
              </label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="w-full p-2 border rounded-md"
                rows={3}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Durée (minutes)
                </label>
                <input
                  type="number"
                  value={formData.duration}
                  onChange={(e) => setFormData({ ...formData, duration: parseInt(e.target.value) })}
                  className="w-full p-2 border rounded-md"
                  min="30"
                  step="30"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Prix (€)
                </label>
                <input
                  type="number"
                  value={formData.price}
                  onChange={(e) => setFormData({ ...formData, price: parseFloat(e.target.value) })}
                  className="w-full p-2 border rounded-md"
                  min="0"
                  step="0.01"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Points de fidélité
                </label>
                <input
                  type="number"
                  value={formData.points}
                  onChange={(e) => setFormData({ ...formData, points: parseInt(e.target.value) })}
                  className="w-full p-2 border rounded-md"
                  min="0"
                  required
                />
              </div>
            </div>

            <div>
              <label className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  checked={formData.isActive}
                  onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                  className="rounded text-red-600"
                />
                <span className="text-sm font-medium text-gray-700">Service actif</span>
              </label>
            </div>

            <div className="flex justify-end space-x-4">
              {editingId && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="px-4 py-2 text-gray-600 hover:text-gray-800"
                  disabled={submitting}
                >
                  Annuler
                </button>
              )}
              <button
                type="submit"
                disabled={submitting}
                className={`px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 disabled:opacity-50`}
              >
                {submitting ? 'Enregistrement...' : editingId ? 'Modifier' : 'Ajouter'}
              </button>
            </div>
          </form>

          <div className="bg-white rounded-lg shadow-sm overflow-hidden">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Service
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Durée
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Prix
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Points
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {services.map((service) => (
                  <tr key={service._id} className="hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <div className="text-sm font-medium text-gray-900">{service.name}</div>
                      <div className="text-sm text-gray-500">{service.description}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {service.duration} min
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {service.price} €
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {service.points}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <button
                        onClick={() => handleEditService(service)}
                        className="text-red-600 hover:text-red-900 mr-4"
                      >
                        Modifier
                      </button>
                      <button
                        onClick={() => handleServiceDelete(service._id)}
                        className="text-gray-600 hover:text-gray-900"
                      >
                        Supprimer
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : activeTab === 'availability' ? (
        <div className="space-y-6">
          {/* Gestion des disponibilités */}
          <div className="bg-white rounded-lg shadow overflow-hidden">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-lg font-semibold">Disponibilités de la semaine</h2>
                <div className="flex space-x-4">
                  <button
                    onClick={() => setCurrentWeek(prev => addDays(prev, -7))}
                    className="px-4 py-2 text-gray-600 hover:text-gray-800"
                    disabled={loading}
                  >
                    Semaine précédente
                  </button>
                  <button
                    onClick={() => setCurrentWeek(prev => addDays(prev, 7))}
                    className="px-4 py-2 text-gray-600 hover:text-gray-800"
                    disabled={loading}
                  >
                    Semaine suivante
                  </button>
                </div>
              </div>

              {/* Légende des couleurs */}
              <div className="mb-4 flex flex-wrap gap-4">
                <div className="flex items-center">
                  <div className="w-4 h-4 bg-blue-100 mr-2"></div>
                  <span className="text-sm">Disponible</span>
                </div>
                <div className="flex items-center">
                  <div className="w-4 h-4 bg-gray-300 mr-2"></div>
                  <span className="text-sm">Non disponible</span>
                </div>
                <div className="flex items-center">
                  <div className="w-4 h-4 bg-orange-300 mr-2"></div>
                  <span className="text-sm">Réservé (en attente/confirmé)</span>
                </div>
                <div className="flex items-center">
                  <div className="w-4 h-4 bg-green-300 mr-2"></div>
                  <span className="text-sm">Réservation terminée</span>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="min-w-full">
                  <thead>
                    <tr>
                      <th className="px-6 py-3 bg-gray-50 text-left text-xs font-medium text-gray-500 uppercase tracking-wider sticky left-0 z-10">
                        Horaire
                      </th>
                      {Array.from({ length: 7 }, (_, i) => (
                        <th
                          key={i}
                          className="px-6 py-3 bg-gray-50 text-center text-xs font-medium text-gray-500 uppercase tracking-wider"
                        >
                          {format(addDays(currentWeek, i), 'EEE d MMM', { locale: fr })}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {generateTimeSlots().map((time) => (
                      <tr key={time} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 sticky left-0 bg-white z-10">
                          {time}
                        </td>
                        {Array.from({ length: 7 }, (_, i) => {
                          const date = format(addDays(currentWeek, i), 'yyyy-MM-dd');
                          const dayAvailability = availability.find(a => a.date === date);
                          const timeSlot = dayAvailability?.timeSlots.find(
                            slot => slot.startTime === time
                          );
                          
                          return (
                            <td key={`${date}-${time}`} className="px-6 py-4 whitespace-nowrap text-center">
                              <button
                                onClick={() => !loading && !timeSlot?.isBooked && handleTimeSlotToggle(date, time)}
                                disabled={loading || timeSlot?.isBooked}
                                className={`w-full h-8 rounded-lg shadow-sm ${getTimeSlotStyle(timeSlot, loading)}`}
                                title={getTimeSlotTitle(timeSlot, loading)}
                              >
                                <span className="sr-only">{getTimeSlotTitle(timeSlot, loading)}</span>
                              </button>
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div>
          <h2 className="text-xl font-semibold mb-4">Gestion des points de fidélité</h2>
          <p className="mb-4">
            Cette section vous permet de recalculer les points de fidélité pour tous les utilisateurs en fonction de leurs réservations complétées.
            <br />
            <strong>Attention :</strong> Cette action réinitialisera les points actuels et les recalculera en fonction de l'historique des réservations.
          </p>
          <RecalculatePointsButton />
        </div>
      )}
    </div>
  );
} 