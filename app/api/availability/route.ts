// Importation de NextResponse pour créer des réponses HTTP standardisées
import { NextResponse } from 'next/server';
// Importation de getServerSession pour récupérer la session utilisateur côté serveur
import { getServerSession } from 'next-auth';
// Importation des options d'authentification NextAuth configurées pour l'application
import { authOptions } from '@/app/lib/utils/authOptions';
// Importation de la fonction de connexion à la base de données MongoDB via Mongoose
import dbConnect from '@/app/lib/dbConnect';
// Importation de mongoose pour accéder aux modèles et fonctionnalités MongoDB
import mongoose from 'mongoose';
// Importation des fonctions utilitaires pour mettre à jour les créneaux avec les réservations et générer des créneaux par défaut
import { updateTimeSlotsWithBookings, generateDefaultTimeSlots } from '@/app/lib/utils/availability-utils';
// Importation du modèle Availability pour interagir avec la collection des disponibilités
import AvailabilityModel from '@/app/models/Availability';

// Fonction asynchrone pour vérifier si l'utilisateur connecté est membre du staff
async function isAuthorized() {
  // Récupération de la session utilisateur depuis le serveur
  const session = await getServerSession(authOptions);
  // Retourne true uniquement si l'utilisateur est membre du staff
  return session?.user?.isStaff === true;
}

// Route GET /api/availability - Récupérer les disponibilités pour une ou plusieurs dates
export async function GET(request: Request) {
  try {
    // Extraire les paramètres de recherche depuis l'URL de la requête
    const { searchParams } = new URL(request.url);
    // Récupérer le paramètre 'date' pour une recherche sur une seule date
    const dateStr = searchParams.get('date');
    // Récupérer le paramètre 'dates' pour une recherche sur plusieurs dates (séparées par des virgules)
    const datesStr = searchParams.get('dates');

    // Vérifier qu'au moins un des deux paramètres (date ou dates) est fourni
    if (!dateStr && !datesStr) {
      // Retourner une erreur 400 si aucun paramètre de date n'est fourni
      return NextResponse.json(
        { error: 'Le paramètre date ou dates est requis' },
        { status: 400 }
      );
    }

    // Établir la connexion à la base de données MongoDB
    await dbConnect();

    // Traitement du cas où plusieurs dates sont demandées
    if (datesStr) {
      // Séparer la chaîne de dates en un tableau de dates individuelles
      const dates = datesStr.split(',');
      // Afficher les dates recherchées dans la console pour le suivi
      console.log('Recherche des disponibilités pour plusieurs dates:', dates);

      // Tableau pour stocker les disponibilités trouvées pour chaque date
      const availabilities = [];

      // Parcourir chaque date pour récupérer sa disponibilité
      for (const date of dates) {
        // Créer un objet Date pour le début de la journée (00:00:00)
        const dayStart = new Date(date);
        dayStart.setHours(0, 0, 0, 0);

        // Créer un objet Date pour la fin de la journée (23:59:59.999)
        const dayEnd = new Date(date);
        dayEnd.setHours(23, 59, 59, 999);

        // Rechercher une disponibilité existante dans la base pour cette date
        // Utiliser "as any" pour contourner une limitation TypeScript du modèle
        const availability = await (AvailabilityModel as any).findOne({
          // Filtrer par date comprise entre le début et la fin de la journée
          date: {
            $gte: dayStart,
            $lt: dayEnd
          }
        });

        // Si une disponibilité existe dans la base de données
        if (availability) {
          // Mettre à jour les créneaux en tenant compte des réservations existantes
          const updatedAvailability = await updateTimeSlotsWithBookings(availability, date);
          // Ajouter la disponibilité mise à jour au tableau des résultats
          availabilities.push(updatedAvailability);
        } else {
          // Si aucune disponibilité n'existe, créer une disponibilité par défaut
          const defaultTimeSlots = generateDefaultTimeSlots();
          // Construire un objet de disponibilité par défaut avec un ID préfixé
          const newAvailability = {
            _id: `default_${date}`,        // Identifiant temporaire indiquant une disponibilité par défaut
            date: dayStart,                 // Date de la disponibilité
            timeSlots: defaultTimeSlots,    // Créneaux horaires par défaut
            isDefault: true                 // Indicateur que c'est une disponibilité générée par défaut
          };
          // Ajouter la disponibilité par défaut au tableau des résultats
          availabilities.push(newAvailability);
        }
      }

      // Retourner le tableau de toutes les disponibilités trouvées
      return NextResponse.json(availabilities);
    }

    // Traitement du cas où une seule date est demandée (comportement standard)
    // Créer un objet Date pour le début de la journée
    const dayStart = new Date(dateStr);
    dayStart.setHours(0, 0, 0, 0);

    // Créer un objet Date pour la fin de la journée
    const dayEnd = new Date(dateStr);
    dayEnd.setHours(23, 59, 59, 999);

    // Afficher la date recherchée dans la console avec sa version ISO pour le débogage
    console.log('Recherche des disponibilités pour', dateStr, '(', dayStart.toISOString(), ')');

    // Rechercher une disponibilité existante dans la base pour cette date
    // Utiliser "as any" pour contourner une limitation TypeScript du modèle
    const availability = await (AvailabilityModel as any).findOne({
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

    // Mettre à jour les créneaux horaires en tenant compte des réservations existantes
    const updatedAvailability = await updateTimeSlotsWithBookings(availability, dateStr);

    // Retourner la disponibilité mise à jour en JSON
    return NextResponse.json(updatedAvailability);
  } catch (error) {
    // Afficher l'erreur dans la console en cas d'exception
    console.error('Erreur lors de la récupération des disponibilités:', error);
    // Retourner une erreur 500 en cas de problème serveur
    return NextResponse.json(
      { error: 'Erreur lors de la récupération des disponibilités' },
      { status: 500 }
    );
  }
}

// Route POST /api/availability - Créer ou mettre à jour les disponibilités pour une date
export async function POST(req: Request) {
  try {
    // Vérification de l'autorisation (seul le staff peut modifier les disponibilités)
    if (!await isAuthorized()) {
      // Retourner une erreur 401 si l'utilisateur n'est pas autorisé
      return NextResponse.json(
        { error: 'Non autorisé' },
        { status: 401 }
      );
    }

    // Établir la connexion à la base de données MongoDB
    await dbConnect();

    // Extraire les données du corps de la requête JSON
    const body = await req.json();
    // Déstructurer les propriétés attendues : date, créneaux horaires, chaîne de date et heure de début
    const { date, timeSlots, dateStr, startTime } = body;

    // Cas 1 : Mise à jour d'un créneau spécifique (quand dateStr et startTime sont fournis)
    if (dateStr && startTime) {
      // Afficher dans la console le créneau et la date en cours de mise à jour
      console.log(`Mise à jour du créneau ${startTime} pour la date ${dateStr}`);

      // Créer un objet Date pour le début de la journée
      const dayStart = new Date(dateStr);
      dayStart.setHours(0, 0, 0, 0);

      // Créer un objet Date pour la fin de la journée
      const dayEnd = new Date(dateStr);
      dayEnd.setHours(23, 59, 59, 999);

      // Rechercher une disponibilité existante pour cette date
      let availability = await (AvailabilityModel as any).findOne({
        // Filtrer par date comprise entre le début et la fin de la journée
        date: {
          $gte: dayStart,
          $lt: dayEnd
        }
      });

      // Si une disponibilité existe déjà pour cette date
      if (availability) {
        // Rechercher le créneau horaire spécifique par son heure de début
        const timeSlot = availability.timeSlots.find(
          (slot: any) => slot.startTime === startTime
        );

        // Si le créneau existe dans les disponibilités
        if (timeSlot) {
          // Inverser la disponibilité du créneau (toggle disponible/indisponible)
          timeSlot.isAvailable = !timeSlot.isAvailable;
          // Afficher le nouvel état du créneau dans la console
          console.log(`Créneau ${startTime} mis à jour: disponible = ${timeSlot.isAvailable}`);
        } else {
          // Si le créneau n'existe pas, afficher un message et le créer
          console.log(`Créneau ${startTime} non trouvé, création d'un nouveau créneau`);
          // Extraire les heures et les minutes de l'heure de début
          const [hours, minutes] = startTime.split(':').map(Number);
          // Calculer l'heure de fin (ajouter 30 minutes au créneau)
          const endHour = minutes === 30 ? hours + 1 : hours;
          // Calculer les minutes de fin
          const endMinutes = minutes === 30 ? '00' : '30';

          // Ajouter le nouveau créneau au tableau des créneaux horaires
          availability.timeSlots.push({
            startTime,                                                          // Heure de début du créneau
            endTime: `${endHour.toString().padStart(2, '0')}:${endMinutes}`,  // Heure de fin calculée
            isAvailable: true,                                                  // Marquer comme disponible
            isBooked: false                                                     // Marquer comme non réservé
          });
        }

        // Sauvegarder les modifications de la disponibilité dans MongoDB
        await availability.save();
      } else {
        // Si aucune disponibilité n'existe, créer une nouvelle avec des créneaux par défaut
        const defaultTimeSlots = generateDefaultTimeSlots();

        // Rechercher le créneau spécifique dans les créneaux par défaut pour le rendre disponible
        const timeSlot = defaultTimeSlots.find(slot => slot.startTime === startTime);
        // Si le créneau est trouvé, le marquer comme disponible
        if (timeSlot) {
          timeSlot.isAvailable = true;
        }

        // Créer un nouveau document de disponibilité dans la base de données
        availability = await (AvailabilityModel as any).create({
          date: dayStart,              // Date de la disponibilité
          timeSlots: defaultTimeSlots  // Créneaux horaires par défaut avec le créneau spécifique activé
        });
      }

      // Retourner la disponibilité créée ou mise à jour en JSON
      return NextResponse.json(availability);
    }

    // Cas 2 : Mise à jour complète des disponibilités (quand date et timeSlots sont fournis)
    // Vérifier que la date est bien fournie
    if (!date) {
      // Retourner une erreur 400 si la date est manquante
      return NextResponse.json(
        { error: 'Date requise' },
        { status: 400 }
      );
    }

    // Convertir la chaîne de date en objet Date
    const dateObj = new Date(date);
    // Créer un objet Date pour le début de la journée
    const dayStart = new Date(dateObj);
    dayStart.setHours(0, 0, 0, 0);

    // Créer un objet Date pour la fin de la journée
    const dayEnd = new Date(dateObj);
    dayEnd.setHours(23, 59, 59, 999);

    // Rechercher une disponibilité existante pour cette date
    // Utiliser "as any" pour contourner une limitation TypeScript du modèle
    let availability = await (AvailabilityModel as any).findOne({
      // Filtrer par date comprise entre le début et la fin de la journée
      date: {
        $gte: dayStart,
        $lt: dayEnd
      }
    });

    // Si une disponibilité existe déjà pour cette date
    if (availability) {
      // Mettre à jour les créneaux horaires avec ceux fournis ou conserver les existants
      availability.timeSlots = timeSlots || availability.timeSlots;
      // Sauvegarder les modifications dans MongoDB
      await availability.save();
    } else {
      // Si aucune disponibilité n'existe, utiliser les créneaux fournis ou générer des créneaux par défaut
      const newTimeSlots = timeSlots || generateDefaultTimeSlots();

      // Créer un nouveau document de disponibilité dans la base de données
      // Utiliser "as any" pour contourner une limitation TypeScript du modèle
      availability = await (AvailabilityModel as any).create({
        date: dayStart,          // Date de la disponibilité
        timeSlots: newTimeSlots  // Créneaux horaires fournis ou par défaut
      });
    }

    // Retourner la disponibilité créée ou mise à jour en JSON
    return NextResponse.json(availability);
  } catch (error) {
    // Afficher l'erreur dans la console en cas d'exception
    console.error('Erreur lors de la création/mise à jour des disponibilités:', error);
    // Retourner une erreur 500 en cas de problème serveur
    return NextResponse.json(
      { error: 'Erreur lors de la création/mise à jour des disponibilités' },
      { status: 500 }
    );
  }
}