// Importation de NextResponse pour créer des réponses HTTP standardisées
import { NextResponse } from 'next/server';
// Importation de getServerSession pour récupérer la session utilisateur côté serveur
import { getServerSession } from 'next-auth';
// Importation des options d'authentification NextAuth configurées pour l'application
import { authOptions } from '@/app/lib/utils/authOptions';
// Importation de la fonction de connexion à la base de données MongoDB
import dbConnect from '@/app/lib/dbConnect';
// Importation du modèle Booking (réservation) pour interagir avec la collection MongoDB
import Booking from '@/app/models/Booking';
// Importation du modèle Availability (disponibilité) pour interagir avec la collection MongoDB
import Availability from '@/app/models/Availability';
// Importation des fonctions utilitaires de date-fns pour formater et manipuler les dates
import { format, startOfDay, endOfDay } from 'date-fns';
// Importation de mongoose pour accéder aux modèles enregistrés et interagir avec MongoDB
import mongoose from 'mongoose';

// Fonction asynchrone pour vérifier si l'utilisateur connecté est autorisé (staff ou admin)
async function isAuthorized() {
  // Récupération de la session utilisateur depuis le serveur via NextAuth
  const session = await getServerSession(authOptions);

  // Si aucun utilisateur n'est connecté, retourner false (non autorisé)
  if (!session?.user) {
    return false;
  }

  // Cast de l'utilisateur en type any pour accéder aux propriétés personnalisées
  const user = session.user as any;
  // Retourne true si l'utilisateur est membre du staff OU s'il a le rôle admin
  return user.isStaff === true || user.role === 'admin';
}

// Route POST /api/admin/fix-booking-conflicts - Corriger les conflits de réservation pour une date donnée
export async function POST(req: Request) {
  try {
    // Vérification de l'autorisation de l'utilisateur avant de traiter la requête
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
    // Afficher dans la console la date pour laquelle on corrige les conflits
    console.log('Correction des conflits de réservation pour la date:', date);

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
      // Retourner une erreur 404 indiquant qu'aucune disponibilité n'existe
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
    }).sort({ createdAt: 1 }); // Trier par date de création croissante pour traiter les plus anciennes en premier

    // Afficher le nombre de réservations trouvées dans la console
    console.log(`${bookings.length} réservations trouvées pour la date ${date}`);

    // Réinitialiser le statut isBooked de tous les créneaux horaires à false
    availability.timeSlots.forEach(slot => {
      // Marquer chaque créneau comme non réservé
      slot.isBooked = false;
    });

    // Objet pour stocker les résultats de la correction des conflits
    const results = {
      updated: [],      // Créneaux mis à jour avec succès
      conflicts: [],    // Conflits détectés (créneau déjà réservé ou indisponible)
      noSlot: []        // Réservations sans créneau correspondant dans les disponibilités
    };

    // Créer une Map pour suivre les créneaux déjà attribués à une réservation
    const bookedSlots = new Map();

    // Parcourir chaque réservation pour vérifier et corriger les conflits
    for (const booking of bookings) {
      // Chercher le créneau correspondant dans les disponibilités par heure de début et de fin
      const slot = availability.timeSlots.find(
        slot => slot.startTime === booking.startTime && slot.endTime === booking.endTime
      );

      // Si le créneau n'existe pas dans les disponibilités
      if (!slot) {
        // Ajouter cette réservation à la liste des créneaux introuvables
        results.noSlot.push({
          bookingId: booking._id,
          startTime: booking.startTime,
          endTime: booking.endTime
        });
        // Passer à la réservation suivante
        continue;
      }

      // Si le créneau existe mais n'est pas marqué comme disponible
      if (!slot.isAvailable) {
        // Ajouter un conflit de type "créneau non disponible"
        results.conflicts.push({
          type: 'slot_not_available',
          bookingId: booking._id,
          startTime: booking.startTime,
          endTime: booking.endTime
        });
        // Passer à la réservation suivante
        continue;
      }

      // Construire une clé unique pour identifier ce créneau horaire
      const slotKey = `${booking.startTime}-${booking.endTime}`;
      // Vérifier si ce créneau est déjà réservé par une autre réservation
      if (bookedSlots.has(slotKey)) {
        // Ajouter un conflit de type "créneau déjà réservé" avec l'ID de la réservation en conflit
        results.conflicts.push({
          type: 'slot_already_booked',
          bookingId: booking._id,
          conflictWith: bookedSlots.get(slotKey),
          startTime: booking.startTime,
          endTime: booking.endTime
        });
        // Passer à la réservation suivante
        continue;
      }

      // Marquer le créneau comme réservé dans le document de disponibilité
      slot.isBooked = true;
      // Enregistrer l'ID de la réservation dans la Map des créneaux réservés
      bookedSlots.set(slotKey, booking._id);

      // Ajouter cette réservation à la liste des mises à jour réussies
      results.updated.push({
        bookingId: booking._id,
        startTime: booking.startTime,
        endTime: booking.endTime
      });
    }

    // Sauvegarder les modifications du document de disponibilité dans MongoDB
    await availability.save();

    // Retourner la réponse JSON avec le message de succès et les résultats détaillés
    return NextResponse.json({
      message: 'Correction des conflits terminée',
      results
    });
  } catch (error) {
    // Afficher l'erreur dans la console en cas d'exception
    console.error('Erreur lors de la correction des conflits:', error);
    // Retourner une erreur 500 en cas de problème serveur
    return NextResponse.json(
      { error: 'Erreur lors de la correction des conflits' },
      { status: 500 }
    );
  }
}

// Route GET /api/admin/fix-booking-conflicts - Obtenir la liste des conflits de réservation pour une date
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

    // Rechercher toutes les réservations pour cette date avec un statut en attente ou confirmé
    const bookings = await mongoose.models.Booking.find({
      // Filtrer par la date formatée au format yyyy-MM-dd
      date: format(new Date(date), 'yyyy-MM-dd'),
      // Ne prendre que les réservations en attente ou confirmées
      status: { $in: ['pending', 'confirmed'] }
    }).sort({ createdAt: 1 }); // Trier par date de création croissante

    // Tableau pour stocker les chevauchements détectés entre réservations
    const overlaps = [];

    // Boucle imbriquée pour comparer chaque paire de réservations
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
              endTime: booking1.endTime,
              createdAt: booking1.createdAt
            },
            booking2: {
              id: booking2._id,
              startTime: booking2.startTime,
              endTime: booking2.endTime,
              createdAt: booking2.createdAt
            }
          });
        }
      }
    }

    // Retourner la réponse JSON avec la date, le nombre de réservations et les chevauchements
    return NextResponse.json({
      date,
      bookingsCount: bookings.length,
      overlaps
    });
  } catch (error) {
    // Afficher l'erreur dans la console en cas d'exception
    console.error('Erreur lors de la récupération des conflits:', error);
    // Retourner une erreur 500 en cas de problème serveur
    return NextResponse.json(
      { error: 'Erreur lors de la récupération des conflits' },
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