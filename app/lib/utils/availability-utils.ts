import mongoose from 'mongoose';
import BookingModel from '@/app/models/Booking';

// Fonction pour mettre à jour les créneaux horaires en fonction des réservations existantes
export async function updateTimeSlotsWithBookings(availability: any, dateStr: string) {
  try {
    // Utiliser le modèle Booking importé directement
    const Booking = BookingModel;
    
    // Convertir la date en début et fin de journée
    const date = new Date(dateStr);
    const dayStart = new Date(date);
    dayStart.setHours(0, 0, 0, 0);
    
    const dayEnd = new Date(date);
    dayEnd.setHours(23, 59, 59, 999);
    
    // Récupérer toutes les réservations actives pour cette date
    // Utiliser as any pour contourner l'erreur TypeScript
    const bookings = await (Booking as any).find({
      date: dateStr,
      status: { $in: ['pending', 'confirmed'] }
    });
    
    console.log(`Réservations actives pour ${dateStr}: ${bookings.length}`);
    
    // Si aucune réservation, retourner la disponibilité telle quelle
    if (bookings.length === 0) {
      return availability;
    }
    
    // Fonction pour convertir une heure au format HH:MM en minutes
    const timeToMinutes = (time: string) => {
      const [hours, minutes] = time.split(':').map(Number);
      return hours * 60 + minutes;
    };
    
    // Réinitialiser tous les créneaux comme non réservés
    availability.timeSlots.forEach((slot: any) => {
      // Ne pas modifier isAvailable, seulement isBooked
      slot.isBooked = false;
    });
    
    // Pour chaque réservation, marquer les créneaux correspondants comme réservés
    bookings.forEach((booking: any) => {
      const bookingStartMinutes = timeToMinutes(booking.startTime);
      
      // Utiliser la durée du service pour calculer l'heure de fin réelle
      let bookingEndMinutes;
      if (booking.serviceDetails && booking.serviceDetails.duration) {
        bookingEndMinutes = bookingStartMinutes + booking.serviceDetails.duration;
      } else {
        bookingEndMinutes = timeToMinutes(booking.endTime);
      }
      
      console.log(`Réservation: ${booking.startTime} à ${booking.endTime} (durée: ${booking.serviceDetails?.duration || 'non spécifiée'} minutes)`);
      console.log(`Plage horaire à bloquer: ${bookingStartMinutes} à ${bookingEndMinutes} minutes`);
      
      // Marquer tous les créneaux qui chevauchent cette réservation comme réservés
      availability.timeSlots.forEach((slot: any) => {
        const slotStartMinutes = timeToMinutes(slot.startTime);
        const slotEndMinutes = timeToMinutes(slot.endTime);
        
        // Vérifier si ce créneau chevauche la réservation
        const overlaps = (
          (slotStartMinutes < bookingEndMinutes && slotEndMinutes > bookingStartMinutes) || // Chevauchement général
          (slotStartMinutes === bookingStartMinutes) || // Même heure de début
          (slotEndMinutes === bookingEndMinutes) // Même heure de fin
        );
        
        if (overlaps) {
          console.log(`Créneau ${slot.startTime}-${slot.endTime} chevauche la réservation - marqué comme indisponible`);
          slot.isBooked = true;
        }
      });
    });
    
    return availability;
  } catch (error) {
    console.error('Erreur lors de la mise à jour des créneaux horaires:', error);
    return availability;
  }
}

// Générer les créneaux horaires par défaut
export function generateDefaultTimeSlots() {
  return Array.from({ length: 20 }, (_, i) => {
    const hour = Math.floor(i / 2) + 9;
    const minute = (i % 2) * 30;
    const time = `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
    return {
      startTime: time,
      endTime: `${(minute === 30 ? hour + 1 : hour).toString().padStart(2, '0')}:${(minute === 30 ? '00' : '30')}`,
      isAvailable: true,
      isBooked: false
    };
  });
} 