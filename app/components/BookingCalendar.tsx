'use client';

import { useState, useEffect } from 'react';
import { format, addDays, startOfWeek } from 'date-fns';
import { fr } from 'date-fns/locale';
import { toast } from 'sonner';

interface TimeSlot {
  startTime: string;
  endTime: string;
  isAvailable: boolean;
  isBooked: boolean;
}

interface Availability {
  date: string;
  timeSlots: TimeSlot[];
}

interface Service {
  _id: string;
  name: string;
  description: string;
  duration: number;
  price: number;
  category: string;
}

interface BookingCalendarProps {
  onTimeSlotSelect: (date: string, startTime: string, endTime: string) => void;
  selectedService?: Service;
}

export default function BookingCalendar({ onTimeSlotSelect, selectedService }: BookingCalendarProps) {
  const [currentWeek, setCurrentWeek] = useState(startOfWeek(new Date(), { weekStartsOn: 1 }));
  const [availability, setAvailability] = useState<Availability[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedSlot, setSelectedSlot] = useState<{ date: string; startTime: string; endTime: string } | null>(null);

  useEffect(() => {
    fetchAvailability();
  }, [currentWeek]);

  const fetchAvailability = async () => {
    try {
      setLoading(true);
      const weekDates = Array.from({ length: 7 }, (_, i) => 
        format(addDays(currentWeek, i), 'yyyy-MM-dd')
      );

      const response = await fetch(`/api/availability?dates=${weekDates.join(',')}`);
      
      if (!response.ok) {
        throw new Error('Erreur lors du chargement des disponibilités');
      }
      
      const data = await response.json();
      
      // Formater les données
      const formattedData = data.map(item => ({
        ...item,
        date: format(new Date(item.date), 'yyyy-MM-dd'),
        timeSlots: item.timeSlots.map(slot => ({
          ...slot,
          isAvailable: Boolean(slot.isAvailable),
          isBooked: Boolean(slot.isBooked)
        }))
      }));
      
      setAvailability(formattedData);
    } catch (error) {
      toast.error('Impossible de charger les disponibilités');
    } finally {
      setLoading(false);
    }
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

  const handleTimeSlotClick = (date: string, startTime: string, endTime: string) => {
    // Ne pas permettre la désélection, toujours mettre à jour la sélection
    setSelectedSlot({ date, startTime, endTime });
    onTimeSlotSelect(date, startTime, endTime);
  };

  const getTimeSlotStyle = (timeSlot: TimeSlot | undefined, isSelected: boolean) => {
    if (loading) {
      return 'opacity-50 cursor-not-allowed bg-gray-100';
    }
    if (!timeSlot || !timeSlot.isAvailable || timeSlot.isBooked) {
      return 'bg-gray-100 cursor-not-allowed opacity-50';
    }
    if (isSelected) {
      return 'bg-red-500 text-white cursor-pointer transform scale-105 transition-all';
    }
    return 'bg-green-100 hover:bg-green-200 cursor-pointer transform hover:scale-105 transition-all';
  };

  const getTimeSlotTitle = (timeSlot: TimeSlot | undefined) => {
    if (loading) return 'Chargement...';
    if (!timeSlot || !timeSlot.isAvailable) return 'Créneau non disponible';
    if (timeSlot.isBooked) return 'Créneau déjà réservé';
    return 'Cliquez pour sélectionner ce créneau';
  };

  const isSlotSelectable = (timeSlot: TimeSlot | undefined) => {
    return timeSlot && timeSlot.isAvailable && !timeSlot.isBooked;
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-lg font-semibold">Choisissez un créneau</h2>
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
                      const isSelected = selectedSlot?.date === date && selectedSlot?.startTime === time;
                      
                      return (
                        <td key={`${date}-${time}`} className="px-6 py-4 whitespace-nowrap text-center">
                          <button
                            type="button" // Ajout de type="button" pour éviter la soumission du formulaire
                            onClick={() => isSlotSelectable(timeSlot) && handleTimeSlotClick(date, time, timeSlot!.endTime)}
                            disabled={!isSlotSelectable(timeSlot)}
                            className={`w-full h-8 rounded-lg shadow-sm ${getTimeSlotStyle(timeSlot, isSelected)}`}
                            title={getTimeSlotTitle(timeSlot)}
                          >
                            <span className="sr-only">{getTimeSlotTitle(timeSlot)}</span>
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
  );
} 