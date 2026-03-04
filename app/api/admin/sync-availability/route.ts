// Importation de NextResponse pour créer des réponses HTTP standardisées
import { NextResponse } from 'next/server';
// Importation de getServerSession pour récupérer la session utilisateur côté serveur
import { getServerSession } from 'next-auth';
// Importation des options d'authentification NextAuth configurées pour l'application
import { authOptions } from '@/app/lib/utils/authOptions';
// Importation de la fonction de connexion à la base de données MongoDB
import dbConnect from '@/app/lib/dbConnect';
// Importation du modèle Availability pour interagir avec la collection des disponibilités
import Availability from '@/app/models/Availability';
// Importation du modèle Booking pour interagir avec la collection des réservations
import Booking from '@/app/models/Booking';
// Importation des fonctions utilitaires de date-fns pour manipuler les dates
import { startOfDay, endOfDay, format } from 'date-fns';
// Importation de mongoose pour accéder aux modèles enregistrés
import mongoose from 'mongoose';

// Fonction asynchrone pour vérifier si l'utilisateur connecté est autorisé (staff ou admin)
async function isAuthorized() {
  // Récupération de la session utilisateur depuis le serveur
  const session = await getServerSession(authOptions);

  // Si aucun utilisateur n'est connecté, retourner false
  if (!session?.user) {
    return false;
  }

  // Cast de l'utilisateur en type any pour accéder aux propriétés personnalisées
  const user = session.user as any;
  // Retourne true si l'utilisateur est staff OU admin
  return user.isStaff === true || user.role === 'admin';
}

// Route POST /api/admin/sync-availability - Synchroniser les disponibilités avec les réservations existantes
export async function POST(req: Request) {
  try {
    // Vérification de l'autorisation avant de traiter la requête
    if (!await isAuthorized()) {
      // Retourner une erreur 401 si l'utilisateur n'est pas autorisé
      return NextResponse.json(
        { error: 'Non autorisé' },
        { status: 401 }
      );
    }

    // Établir la connexion à la base de données MongoDB
    await dbConnect();

    // Extraire la date du corps de la requête JSON
    const { date } = await req.json();
    // Afficher la date dans la console pour le suivi
    console.log('Synchronisation des disponibilités pour la date:', date);

    // Vérifier que la date est bien fournie dans la requête
    if (!date) {
      // Retourner une erreur 400 si la date est manquante
      return NextResponse.json(
        { error: 'Date requise' },
        { status: 400 }
      );
    }

    // Calculer le début de la journée (00:00:00) pour la date fournie
    const dayStart = startOfDay(new Date(date));
    // Calculer la fin de la journée (23:59:59) pour la date fournie
    const dayEnd = endOfDay(new Date(date));

    // Rechercher le document de disponibilité dans MongoDB pour la date spécifiée
    const availability = await mongoose.models.Availability.findOne({
      // Filtrer par date comprise entre le début et la fin de la journée
      date: {
        $gte: dayStart,
        $lt: dayEnd
      }
    });

    // Si aucune disponibilité n'est trouvée pour cette date
    if (!availability) {
      // Retourner une erreur 404
      return NextResponse.json(
        { error: 'Aucune disponibilité trouvée pour cette date' },
        { status: 404 }
      );
    }

    // Rechercher toutes les réservations pour cette date avec un statut en attente ou confirmé
    const bookings = await mongoose.models.Booking.find({
      // Filtrer par la date formatée au format yyyy-MM-dd
      date: format(new Date(date), 'yyyy-MM-dd'),
      // Ne prendre que les réservations en attente ou confirmées
      status: { $in: ['pending', 'confirmed'] }
    });

    // Afficher le nombre de réservations trouvées dans la console
    console.log(`${bookings.length} réservations trouvées pour la date ${date}`);

    // Réinitialiser le statut isBooked de tous les créneaux horaires à false
    availability.timeSlots.forEach(slot => {
      // Marquer chaque créneau comme non réservé avant la resynchronisation
      slot.isBooked = false;
    });

    // Tableau pour stocker les conflits détectés lors de la synchronisation
    const conflicts = [];

    // Parcourir chaque réservation pour mettre à jour les créneaux correspondants
    for (const booking of bookings) {
      // Chercher le créneau exact correspondant à la réservation par heure de début et de fin
      const slot = availability.timeSlots.find(
        slot => slot.startTime === booking.startTime && slot.endTime === booking.endTime
      );

      // Si le créneau correspondant est trouvé dans les disponibilités
      if (slot) {
        // Marquer le créneau comme réservé
        slot.isBooked = true;
      } else {
        // Si le créneau n'existe pas, enregistrer un conflit avec les détails de la réservation
        conflicts.push({
          bookingId: booking._id,
          startTime: booking.startTime,
          endTime: booking.endTime
        });
      }
    }

    // Sauvegarder les modifications du document de disponibilité dans MongoDB
    await availability.save();

    // Retourner la réponse JSON avec le message de succès et les éventuels conflits
    return NextResponse.json({
      message: 'Disponibilités synchronisées avec succès',
      conflicts: conflicts.length > 0 ? conflicts : null
    });
  } catch (error) {
    // Afficher l'erreur dans la console en cas d'exception
    console.error('Erreur lors de la synchronisation des disponibilités:', error);
    // Retourner une erreur 500 en cas de problème serveur
    return NextResponse.json(
      { error: 'Erreur lors de la synchronisation des disponibilités' },
      { status: 500 }
    );
  }
}

// Route GET /api/admin/sync-availability - Vérifier les conflits entre disponibilités et réservations
export async function GET(request: Request) {
  try {
    // Vérification de l'autorisation de l'utilisateur
    if (!await isAuthorized()) {
      // Retourner une erreur 401 si l'utilisateur n'est pas autorisé
      return NextResponse.json(
        { error: 'Non autorisé' },
        { status: 401 }
      );
    }

    // Établir la connexion à la base de données MongoDB
    await dbConnect();

    // Extraire les paramètres de recherche depuis l'URL de la requête
    const { searchParams } = new URL(request.url);
    // Récupérer le paramètre 'date' depuis les paramètres de l'URL
    const date = searchParams.get('date');

    // Vérifier que la date est bien fournie
    if (!date) {
      // Retourner une erreur 400 si la date est manquante
      return NextResponse.json(
        { error: 'Date requise' },
        { status: 400 }
      );
    }

    // Calculer le début de la journée (00:00:00) pour la date fournie
    const dayStart = startOfDay(new Date(date));
    // Calculer la fin de la journée (23:59:59) pour la date fournie
    const dayEnd = endOfDay(new Date(date));

    // Rechercher le document de disponibilité dans MongoDB pour la date spécifiée
    const availability = await mongoose.models.Availability.findOne({
      // Filtrer par date comprise entre le début et la fin de la journée
      date: {
        $gte: dayStart,
        $lt: dayEnd
      }
    });

    // Si aucune disponibilité n'est trouvée pour cette date
    if (!availability) {
      // Retourner une erreur 404
      return NextResponse.json(
        { error: 'Aucune disponibilité trouvée pour cette date' },
        { status: 404 }
      );
    }

    // Rechercher toutes les réservations pour cette date avec un statut en attente ou confirmé
    const bookings = await mongoose.models.Booking.find({
      // Filtrer par la date formatée au format yyyy-MM-dd
      date: format(new Date(date), 'yyyy-MM-dd'),
      // Ne prendre que les réservations en attente ou confirmées
      status: { $in: ['pending', 'confirmed'] }
    });

    // Tableau pour stocker les conflits détectés
    const conflicts = [];

    // Parcourir chaque réservation pour vérifier la cohérence avec les disponibilités
    for (const booking of bookings) {
      // Chercher le créneau correspondant dans les disponibilités
      const slot = availability.timeSlots.find(
        slot => slot.startTime === booking.startTime && slot.endTime === booking.endTime
      );

      // Si le créneau n'existe pas dans les disponibilités
      if (!slot) {
        // Ajouter un conflit de type "créneau manquant"
        conflicts.push({
          type: 'missing_slot',
          bookingId: booking._id,
          startTime: booking.startTime,
          endTime: booking.endTime
        });
      } else if (!slot.isAvailable) {
        // Si le créneau existe mais est marqué comme indisponible, ajouter un conflit
        conflicts.push({
          type: 'slot_not_available',
          bookingId: booking._id,
          startTime: booking.startTime,
          endTime: booking.endTime
        });
      }
    }

    // Tableau pour stocker les chevauchements détectés entre réservations
    const overlaps = [];

    // Boucle imbriquée pour comparer chaque paire de réservations entre elles
    for (let i = 0; i < bookings.length; i++) {
      for (let j = i + 1; j < bookings.length; j++) {
        // Récupérer les deux réservations à comparer
        const booking1 = bookings[i];
        const booking2 = bookings[j];

        // Convertir les heures de début et de fin en minutes pour faciliter la comparaison
        const start1 = timeToMinutes(booking1.startTime);
        const end1 = timeToMinutes(booking1.endTime);
        const start2 = timeToMinutes(booking2.startTime);
        const end2 = timeToMinutes(booking2.endTime);

        // Vérifier si les deux réservations se chevauchent dans le temps
        if ((start1 < end2 && end1 > start2) || start1 === start2 || end1 === end2) {
          // Ajouter le chevauchement détecté avec les détails des deux réservations
          overlaps.push({
            booking1: {
              id: booking1._id,
              startTime: booking1.startTime,
              endTime: booking1.endTime
            },
            booking2: {
              id: booking2._id,
              startTime: booking2.startTime,
              endTime: booking2.endTime
            }
          });
        }
      }
    }

    // Retourner la réponse JSON avec la date, l'ID de disponibilité, le nombre de réservations, les conflits et les chevauchements
    return NextResponse.json({
      date,
      availabilityId: availability._id,
      bookingsCount: bookings.length,
      conflicts,
      overlaps
    });
  } catch (error) {
    // Afficher l'erreur dans la console en cas d'exception
    console.error('Erreur lors de la vérification des conflits:', error);
    // Retourner une erreur 500 en cas de problème serveur
    return NextResponse.json(
      { error: 'Erreur lors de la vérification des conflits' },
      { status: 500 }
    );
  }
}

// Fonction utilitaire pour convertir une heure au format "HH:MM" en nombre total de minutes
function timeToMinutes(time: string): number {
  // Séparer les heures et les minutes puis les convertir en nombres
  const [hours, minutes] = time.split(':').map(Number);
  // Retourner le nombre total de minutes (heures * 60 + minutes)
  return hours * 60 + minutes;
}