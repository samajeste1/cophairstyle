// Importation de NextResponse pour construire les réponses HTTP de l'API
import { NextResponse } from 'next/server';
// Importation de getServerSession pour récupérer la session utilisateur côté serveur (authentification)
import { getServerSession } from 'next-auth';
// Importation de la fonction de connexion à MongoDB via Mongoose (ORM)
import dbConnect from '@/app/lib/dbConnect';
// Importation du modèle Mongoose pour les réservations
import Booking from '@/app/models/Booking';
// Importation du modèle Mongoose pour les disponibilités (créneaux horaires du salon)
import Availability from '@/app/models/Availability';
// Importation du modèle Mongoose pour les services proposés par le salon
import Service from '@/app/models/Service';
// Importation du modèle Mongoose pour les utilisateurs
import { User } from '@/app/models/User';
// Importation du type NextRequest pour typer les requêtes entrantes dans Next.js
import { NextRequest } from 'next/server';
// Importation des options de configuration d'authentification NextAuth
import { authOptions } from '@/app/lib/utils/authOptions';
// Importation des fonctions d'envoi d'emails et de mise à jour des disponibilités après réservation
import { sendEmail, sendHairSalonBookingEmails, updateAvailabilityAfterBooking } from '@/app/lib/email/index';

// GET /api/bookings - Récupérer les réservations (filtrées par date, userId, ou les propres réservations de l'utilisateur)
export async function GET(request: Request) {
  // Bloc try pour capturer toute erreur inattendue
  try {
    // Récupération de la session utilisateur côté serveur pour vérifier l'authentification
    const session = await getServerSession();
    // Vérification que l'utilisateur est bien connecté (session existante avec données utilisateur)
    if (!session?.user) {
      // Retour d'une erreur 401 si l'utilisateur n'est pas authentifié
      return NextResponse.json(
        // Message d'erreur indiquant que l'accès n'est pas autorisé
        { error: 'Non autorisé' },
        // Code 401 = Unauthorized (authentification requise)
        { status: 401 }
      );
    }

    // Extraction des paramètres de recherche depuis l'URL de la requête
    const { searchParams } = new URL(request.url);
    // Récupération du paramètre optionnel 'date' pour filtrer les réservations par date
    const date = searchParams.get('date');
    // Récupération du paramètre optionnel 'userId' pour filtrer les réservations par utilisateur
    const userId = searchParams.get('userId');

    // Connexion à la base de données MongoDB via Mongoose
    await dbConnect();

    // Construction dynamique de l'objet de requête MongoDB (filtre)
    let query: any = {};
    // Ajout du filtre par date si le paramètre est présent dans l'URL
    if (date) query.date = date;
    // Ajout du filtre par identifiant utilisateur si le paramètre est présent
    if (userId) query.userId = userId;

    // Si l'utilisateur n'est pas membre du staff, restreindre la requête à ses propres réservations
    if (!(session.user as any).isStaff) {
      // Forcer le filtre userId à l'ID de l'utilisateur connecté (sécurité : pas d'accès aux réservations des autres)
      query.userId = session.user.id;
    }

    // Exécution de la requête MongoDB pour récupérer les réservations correspondant aux filtres
    // Utilisation de 'any' pour contourner les erreurs de typage TypeScript sur le modèle Mongoose
    const bookings = await (Booking as any).find(query)
      // Population du champ serviceId avec les données complètes du service associé
      .populate('serviceId')
      // Tri des résultats par date croissante, puis par heure de début croissante
      .sort({ date: 1, startTime: 1 });

    // Retour des réservations trouvées au format JSON
    return NextResponse.json(bookings);
  } catch (error) {
    // Log de l'erreur dans la console serveur pour le debugging
    console.error('Erreur lors de la récupération des réservations:', error);
    // Retour d'une erreur générique au client
    return NextResponse.json(
      // Message d'erreur générique
      { error: 'Erreur lors de la récupération des réservations' },
      // Code 500 = Internal Server Error
      { status: 500 }
    );
  }
}

// POST /api/bookings - Créer une nouvelle réservation pour le salon de coiffure
export async function POST(req: NextRequest) {
  // Bloc try pour capturer toute erreur inattendue lors de la création
  try {
    // Récupération de la session utilisateur avec les options d'authentification complètes
    const session = await getServerSession(authOptions);

    // Log de la session complète pour le debugging (affichage formaté en JSON)
    console.log('Session complète:', JSON.stringify(session, null, 2));

    // Vérification que l'utilisateur est bien connecté
    if (!session?.user) {
      // Log d'avertissement si aucune session n'est trouvée
      console.log('Aucune session utilisateur trouvée');
      // Retour d'une erreur 401 (authentification requise pour réserver)
      return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
    }

    // Log des données de l'utilisateur de la session pour le debugging
    console.log('Utilisateur de la session:', JSON.stringify(session.user, null, 2));

    // Récupération de l'identifiant utilisateur depuis la session NextAuth
    const userId = session.user.id;

    // Log de l'ID utilisateur trouvé pour le suivi
    console.log('ID utilisateur trouvé:', userId);

    // Définition de l'ID utilisateur effectif : l'ID de la session ou null si non disponible
    // Le champ userId est optionnel dans le modèle Booking, donc null est accepté
    const effectiveUserId = userId || null;

    // Délégation de la création de la réservation à la fonction dédiée avec l'ID utilisateur résolu
    return await createBooking(req, session, effectiveUserId);
  } catch (error) {
    // Log de l'erreur dans la console serveur pour le debugging
    console.error('Erreur lors de la création de la réservation:', error);
    // Retour d'une erreur générique au client
    return NextResponse.json(
      // Message d'erreur générique
      { error: 'Erreur lors de la création de la réservation' },
      // Code 500 = Internal Server Error
      { status: 500 }
    );
  }
}

// Fonction interne pour créer une réservation (séparée du handler POST pour la lisibilité)
async function createBooking(req: NextRequest, session: any, userId: string | null) {
  // Extraction des données de réservation depuis le corps de la requête JSON
  const { serviceId, date, startTime, endTime, notes, paymentMethod, paymentStatus } = await req.json();
  // Log des données de réservation reçues pour le debugging
  console.log('Données de réservation reçues:', { serviceId, date, startTime, endTime, paymentMethod });
  // Log de l'ID utilisateur utilisé pour la réservation
  console.log('Création de réservation avec userId:', userId || 'non défini (utilisateur anonyme)');

  // Vérification que tous les champs obligatoires sont présents (service, date, heures)
  if (!serviceId || !date || !startTime || !endTime) {
    // Retour d'une erreur si des données obligatoires sont manquantes
    return NextResponse.json(
      // Message indiquant les données manquantes
      { error: 'Données manquantes pour la réservation' },
      // Code 400 = Bad Request
      { status: 400 }
    );
  }

  // Connexion à la base de données MongoDB via Mongoose
  await dbConnect();

  // Récupération des détails du service demandé par son identifiant MongoDB
  const service = await (Service as any).findById(serviceId);
  // Vérification que le service existe en base de données
  if (!service) {
    // Retour d'une erreur 404 si le service n'existe pas
    return NextResponse.json({ error: 'Service non trouvé' }, { status: 404 });
  }

  // Vérification de la disponibilité du créneau demandé
  console.log(`Vérification de la disponibilité pour la date ${date} de ${startTime} à ${endTime}`);

  // Conversion de la chaîne de date en objet Date JavaScript pour les comparaisons
  const bookingDate = new Date(date);
  // Logs de debugging pour la date sous différents formats
  console.log('Date de réservation (objet Date):', bookingDate);
  console.log('Date de réservation (ISO):', bookingDate.toISOString());
  console.log('Date de réservation (format chaîne):', date);

  // Création d'une date représentant le début du jour (00:00:00.000) pour la recherche de disponibilité
  const dayStart = new Date(date);
  // Mise à zéro des heures, minutes, secondes et millisecondes
  dayStart.setHours(0, 0, 0, 0);

  // Création d'une date représentant la fin du jour (23:59:59.999) pour la recherche de disponibilité
  const dayEnd = new Date(date);
  // Mise aux valeurs maximales des heures, minutes, secondes et millisecondes
  dayEnd.setHours(23, 59, 59, 999);

  // Log des bornes de recherche de disponibilité pour le debugging
  console.log('Recherche de disponibilité entre:', dayStart.toISOString(), 'et', dayEnd.toISOString());

  // Recherche de la disponibilité pour cette date dans la collection 'availabilities'
  const availability = await (Availability as any).findOne({
    // Filtre : la date doit être comprise entre le début et la fin du jour demandé
    date: {
      // $gte = supérieur ou égal au début du jour
      $gte: dayStart,
      // $lt = strictement inférieur à la fin du jour
      $lt: dayEnd
    }
  });

  // Log indiquant si une disponibilité a été trouvée pour cette date
  console.log('Disponibilité trouvée pour cette date:', availability ? 'Oui' : 'Non');

  // Si aucune disponibilité n'existe pour cette date, le salon est fermé
  if (!availability) {
    // Log d'information pour le debugging
    console.log('Aucune disponibilité trouvée pour cette date');
    // Retour d'une erreur indiquant que le salon n'est pas ouvert ce jour
    return NextResponse.json(
      // Message d'erreur invitant à choisir une autre date
      { error: 'Désolé, le salon n\'est pas ouvert à cette date. Veuillez choisir une autre date.' },
      // Code 409 = Conflict (conflit avec l'état actuel de la ressource)
      { status: 409 }
    );
  }

  // Recherche de toutes les réservations existantes pour cette date (en attente ou confirmées)
  console.log(`Recherche des réservations existantes pour la date ${date}`);
  const allBookingsForDate = await (Booking as any).find({
    // Filtre par date (utilisation de la chaîne de caractères directement pour correspondre au format stocké)
    date: date,
    // Filtre par statut : seules les réservations actives (en attente ou confirmées) comptent
    status: { $in: ['pending', 'confirmed'] }
  });

  // Log du nombre de réservations existantes pour cette date
  console.log(`Nombre de réservations trouvées pour le ${date}: ${allBookingsForDate.length}`);

  // Si des réservations existent déjà, afficher leurs détails pour le debugging
  if (allBookingsForDate.length > 0) {
    // Log des détails de chaque réservation existante (ID, horaires, statut)
    console.log('Réservations existantes pour cette date:',
      allBookingsForDate.map(b => ({
        id: b._id,
        startTime: b.startTime,
        endTime: b.endTime,
        status: b.status
      }))
    );
  }

  // Conversion des heures de début et de fin demandées en minutes pour faciliter la comparaison
  const requestedStartMinutes = timeToMinutes(startTime);
  const requestedEndMinutes = timeToMinutes(endTime);

  // Variable pour suivre si le créneau exact demandé est disponible
  let exactSlotAvailable = false;

  // Vérification de la disponibilité dans les créneaux horaires définis
  if (availability.timeSlots && availability.timeSlots.length > 0) {
    // Log de toutes les plages horaires disponibles avec leur statut
    console.log('Plages horaires disponibles:', availability.timeSlots.map(slot => ({
      startTime: slot.startTime,
      endTime: slot.endTime,
      isAvailable: slot.isAvailable,
      isBooked: slot.isBooked
    })));

    // Recherche du créneau exact correspondant aux horaires demandés (même début et même fin)
    const exactSlot = availability.timeSlots.find(
      // Comparaison exacte des heures de début et de fin
      slot => slot.startTime === startTime && slot.endTime === endTime
    );

    // Si un créneau exact a été trouvé, vérifier qu'il n'y a pas de conflit avec les réservations existantes
    if (exactSlot) {
      // Variable pour suivre s'il y a un conflit de chevauchement avec une réservation existante
      let hasConflict = false;
      // Parcours de toutes les réservations existantes pour cette date
      for (const booking of allBookingsForDate) {
        // Conversion des horaires de la réservation existante en minutes
        const existingStart = timeToMinutes(booking.startTime);
        const existingEnd = timeToMinutes(booking.endTime);

        // Vérification de chevauchement entre le créneau demandé et la réservation existante
        const overlap = (
          // Cas 1 : Chevauchement général (le début demandé est avant la fin existante ET la fin demandée est après le début existant)
          (requestedStartMinutes < existingEnd && requestedEndMinutes > existingStart) ||
          // Cas 2 : Même heure de début exactement
          (requestedStartMinutes === existingStart) ||
          // Cas 3 : Même heure de fin exactement
          (requestedEndMinutes === existingEnd)
        );

        // Si un chevauchement est détecté, marquer le conflit et arrêter la boucle
        if (overlap) {
          hasConflict = true;
          break;
        }
      }

      // Le créneau est disponible s'il n'y a pas de conflit ET qu'il est marqué comme disponible
      if (!hasConflict && exactSlot.isAvailable) {
        exactSlotAvailable = true;
      } else {
        // Log si le créneau existe mais n'est pas disponible ou est en conflit
        console.log('Le créneau exact existe mais n\'est pas disponible ou est déjà réservé');
      }
    } else {
      // Log si aucun créneau correspondant exactement n'a été trouvé
      console.log('Aucun créneau exact trouvé pour', startTime, '-', endTime);
    }
  }

  // Si le créneau n'est pas disponible, retourner une erreur
  if (!exactSlotAvailable) {
    // Log d'information pour le debugging
    console.log('Créneau non disponible dans les plages horaires');
    // Retour d'une erreur invitant à choisir un autre horaire
    return NextResponse.json(
      // Message d'erreur convivial pour l'utilisateur
      { error: 'Désolé, ce créneau horaire n\'est pas disponible. Veuillez choisir un autre horaire.' },
      // Code 409 = Conflict (le créneau est déjà pris ou indisponible)
      { status: 409 }
    );
  }

  // Log de confirmation qu'aucun conflit n'a été détecté
  console.log('Aucun conflit détecté, création de la réservation...');

  // Construction de l'objet de données de la réservation à insérer en base
  const bookingData: any = {
    // Identifiant du service réservé (référence au modèle Service)
    serviceId,
    // Date de la réservation (format chaîne YYYY-MM-DD)
    date,
    // Heure de début du créneau réservé (format HH:MM)
    startTime,
    // Heure de fin du créneau réservé (format HH:MM)
    endTime,
    // Notes optionnelles ajoutées par le client lors de la réservation
    notes,
    // Statut initial de la réservation : en attente de confirmation
    status: 'pending',
    // Méthode de paiement choisie par le client (carte, espèces, etc.)
    paymentMethod,
    // Statut du paiement : celui fourni ou 'pending' par défaut
    paymentStatus: paymentStatus || 'pending',
    // Détails du service dupliqués dans la réservation (dénormalisation pour l'historique)
    serviceDetails: {
      // Nom du service (ex: "Coupe homme", "Coloration")
      name: service.name,
      // Durée du service en minutes
      duration: service.duration,
      // Prix du service en euros
      price: service.price,
      // Points de fidélité attribués pour ce service
      points: service.points || 0
    },
    // Données de l'utilisateur dupliquées dans la réservation (pour affichage sans jointure)
    user: {
      // Nom de l'utilisateur qui a fait la réservation
      name: session.user.name,
      // Email de l'utilisateur
      email: session.user.email,
      // Photo de profil de l'utilisateur (si disponible)
      image: session.user.image
    }
  };

  // Ajout conditionnel de l'ID utilisateur : seulement s'il est défini (non null)
  if (userId) {
    // Association de la réservation à l'utilisateur par son identifiant MongoDB
    bookingData.userId = userId;
  }

  // Création d'une nouvelle instance du modèle Booking avec les données préparées
  const booking = new Booking(bookingData);

  // Log des données de la réservation avant la sauvegarde
  console.log('Tentative de création de réservation avec données:', bookingData);
  // Sauvegarde de la réservation en base de données MongoDB
  await booking.save();
  // Log de confirmation avec l'identifiant de la réservation créée
  console.log('Réservation créée avec succès:', booking._id);

  // Mise à jour des disponibilités : marquer le créneau comme réservé dans la collection 'availabilities'
  await updateAvailabilityAfterBooking(booking);

  // Envoi des emails de confirmation (au client et au salon)
  console.log('Tentative d\'envoi des emails de confirmation...');
  // Bloc try/catch séparé pour que l'échec d'envoi d'email ne bloque pas la réservation
  try {
    // Pour les paiements par carte, les emails sont envoyés après la confirmation Stripe
    if (paymentMethod === 'card') {
      // Log indiquant que les emails seront différés pour les paiements carte
      console.log('Paiement par carte - les emails seront envoyés après confirmation du paiement');
    } else {
      // Pour les autres modes de paiement (espèces, etc.), envoi immédiat des emails
      const emailResult = await sendHairSalonBookingEmails(booking);
      // Vérification du résultat de l'envoi d'emails
      if (emailResult) {
        // Log de succès si les emails ont été envoyés
        console.log('Emails de confirmation envoyés avec succès');
      } else {
        // Log d'avertissement si l'envoi a échoué (la réservation reste valide)
        console.warn('Échec de l\'envoi des emails de confirmation');
      }
    }
  } catch (emailError) {
    // Log de l'erreur d'envoi d'email (ne bloque pas la réservation)
    console.error('Erreur lors de l\'envoi des emails:', emailError);
  }

  // Retour de la réponse de succès avec l'identifiant de la réservation créée
  return NextResponse.json({
    // Identifiant MongoDB de la réservation nouvellement créée
    _id: booking._id,
    // Message de confirmation pour le client
    message: 'Réservation créée avec succès'
  });
}

// Fonction utilitaire pour calculer l'heure de fin à partir de l'heure de début et de la durée
function calculateEndTime(startTime: string, duration: number): string {
  // Séparation de l'heure et des minutes, puis conversion en nombres
  const [hours, minutes] = startTime.split(':').map(Number);
  // Calcul du total en minutes en ajoutant la durée du service
  const totalMinutes = hours * 60 + minutes + duration;
  // Calcul des heures à partir du total en minutes (division entière)
  const endHours = Math.floor(totalMinutes / 60);
  // Calcul des minutes restantes (modulo 60)
  const endMinutes = totalMinutes % 60;
  // Retour de l'heure formatée en HH:MM avec zéros de padding
  return `${endHours.toString().padStart(2, '0')}:${endMinutes.toString().padStart(2, '0')}`;
}

// Fonction utilitaire pour convertir une heure au format "HH:MM" en nombre total de minutes
function timeToMinutes(time: string): number {
  // Séparation de l'heure et des minutes par le séparateur ':', puis conversion en nombres
  const [hours, minutes] = time.split(':').map(Number);
  // Retour du nombre total de minutes (heures * 60 + minutes)
  return hours * 60 + minutes;
}
