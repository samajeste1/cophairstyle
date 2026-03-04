// Importation de mongoose pour l'interaction avec MongoDB via des modèles
import mongoose from 'mongoose';
// Importation du modèle Booking pour accéder aux réservations dans la base de données
import BookingModel from '@/app/models/Booking';

// Fonction pour mettre à jour les créneaux horaires en fonction des réservations existantes
// Prend en paramètre la disponibilité actuelle et la date sous forme de chaîne
export async function updateTimeSlotsWithBookings(availability: any, dateStr: string) {
  // Bloc try-catch pour gérer les erreurs potentielles
  try {
    // Utiliser le modèle Booking importé directement
    // Assignation du modèle Booking à une variable locale pour une utilisation simplifiée
    const Booking = BookingModel;

    // Convertir la date en début et fin de journée
    // Création d'un objet Date à partir de la chaîne de date
    const date = new Date(dateStr);
    // Création de la date de début de journée (minuit)
    const dayStart = new Date(date);
    // Réglage de l'heure de début à 00:00:00.000
    dayStart.setHours(0, 0, 0, 0);

    // Création de la date de fin de journée
    const dayEnd = new Date(date);
    // Réglage de l'heure de fin à 23:59:59.999
    dayEnd.setHours(23, 59, 59, 999);

    // Récupérer toutes les réservations actives pour cette date
    // Utiliser as any pour contourner l'erreur TypeScript liée au typage du modèle
    const bookings = await (Booking as any).find({
      // Filtre par date sous forme de chaîne
      date: dateStr,
      // Filtre par statut : uniquement les réservations en attente ou confirmées
      status: { $in: ['pending', 'confirmed'] }
    });

    // Affichage du nombre de réservations actives trouvées pour cette date
    console.log(`Réservations actives pour ${dateStr}: ${bookings.length}`);

    // Si aucune réservation, retourner la disponibilité telle quelle
    if (bookings.length === 0) {
      // Retourne la disponibilité sans modification
      return availability;
    }

    // Fonction pour convertir une heure au format HH:MM en minutes depuis minuit
    const timeToMinutes = (time: string) => {
      // Séparation de l'heure et des minutes, conversion en nombres
      const [hours, minutes] = time.split(':').map(Number);
      // Calcul du nombre total de minutes depuis minuit
      return hours * 60 + minutes;
    };

    // Réinitialiser tous les créneaux comme non réservés
    // Parcours de chaque créneau horaire dans la disponibilité
    availability.timeSlots.forEach((slot: any) => {
      // Ne pas modifier isAvailable, seulement isBooked
      // Réinitialisation du statut de réservation à false
      slot.isBooked = false;
    });

    // Pour chaque réservation, marquer les créneaux correspondants comme réservés
    // Parcours de toutes les réservations actives
    bookings.forEach((booking: any) => {
      // Conversion de l'heure de début de la réservation en minutes
      const bookingStartMinutes = timeToMinutes(booking.startTime);

      // Utiliser la durée du service pour calculer l'heure de fin réelle
      // Variable pour stocker l'heure de fin en minutes
      let bookingEndMinutes;
      // Vérification si les détails du service et la durée sont disponibles
      if (booking.serviceDetails && booking.serviceDetails.duration) {
        // Calcul de l'heure de fin en ajoutant la durée du service à l'heure de début
        bookingEndMinutes = bookingStartMinutes + booking.serviceDetails.duration;
      } else {
        // Sinon, utilisation de l'heure de fin définie dans la réservation
        bookingEndMinutes = timeToMinutes(booking.endTime);
      }

      // Affichage des détails de la réservation pour le débogage
      console.log(`Réservation: ${booking.startTime} à ${booking.endTime} (durée: ${booking.serviceDetails?.duration || 'non spécifiée'} minutes)`);
      // Affichage de la plage horaire à bloquer en minutes
      console.log(`Plage horaire à bloquer: ${bookingStartMinutes} à ${bookingEndMinutes} minutes`);

      // Marquer tous les créneaux qui chevauchent cette réservation comme réservés
      // Parcours de chaque créneau horaire pour vérifier les chevauchements
      availability.timeSlots.forEach((slot: any) => {
        // Conversion de l'heure de début du créneau en minutes
        const slotStartMinutes = timeToMinutes(slot.startTime);
        // Conversion de l'heure de fin du créneau en minutes
        const slotEndMinutes = timeToMinutes(slot.endTime);

        // Vérifier si ce créneau chevauche la réservation
        const overlaps = (
          // Chevauchement général : le créneau commence avant la fin de la réservation ET finit après le début
          (slotStartMinutes < bookingEndMinutes && slotEndMinutes > bookingStartMinutes) || // Chevauchement général
          // Cas où le créneau commence exactement à la même heure que la réservation
          (slotStartMinutes === bookingStartMinutes) || // Même heure de début
          // Cas où le créneau finit exactement à la même heure que la réservation
          (slotEndMinutes === bookingEndMinutes) // Même heure de fin
        );

        // Si un chevauchement est détecté
        if (overlaps) {
          // Affichage d'un message indiquant que le créneau est marqué comme indisponible
          console.log(`Créneau ${slot.startTime}-${slot.endTime} chevauche la réservation - marqué comme indisponible`);
          // Marquage du créneau comme réservé
          slot.isBooked = true;
        }
      });
    });

    // Retourne la disponibilité mise à jour avec les créneaux marqués
    return availability;
  } catch (error) {
    // Affichage de l'erreur dans la console en cas de problème
    console.error('Erreur lors de la mise à jour des créneaux horaires:', error);
    // Retourne la disponibilité sans modification en cas d'erreur
    return availability;
  }
}

// Générer les créneaux horaires par défaut
// Fonction qui crée un tableau de 20 créneaux de 30 minutes de 9h00 à 18h30
export function generateDefaultTimeSlots() {
  // Création d'un tableau de 20 éléments (20 créneaux de 30 minutes couvrant 9h-19h)
  return Array.from({ length: 20 }, (_, i) => {
    // Calcul de l'heure : chaque 2 créneaux = 1 heure, en commençant à 9h
    const hour = Math.floor(i / 2) + 9;
    // Calcul des minutes : alternance entre 0 et 30 minutes
    const minute = (i % 2) * 30;
    // Formatage de l'heure de début au format HH:MM avec des zéros de remplissage
    const time = `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
    // Retourne un objet représentant le créneau horaire
    return {
      // Heure de début du créneau
      startTime: time,
      // Heure de fin du créneau : si les minutes sont 30, on passe à l'heure suivante à 00, sinon à 30
      endTime: `${(minute === 30 ? hour + 1 : hour).toString().padStart(2, '0')}:${(minute === 30 ? '00' : '30')}`,
      // Le créneau est disponible par défaut
      isAvailable: true,
      // Le créneau n'est pas réservé par défaut
      isBooked: false
    };
  });
}
