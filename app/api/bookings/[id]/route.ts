// Importation de NextResponse pour construire les réponses HTTP de l'API
import { NextResponse } from 'next/server';
// Importation de getServerSession pour récupérer la session utilisateur côté serveur
import { getServerSession } from 'next-auth';
// Importation des options de configuration d'authentification NextAuth
import { authOptions } from '@/app/lib/utils/authOptions';
// Importation de la fonction de connexion à MongoDB via Mongoose
import dbConnect from '@/app/lib/dbConnect';
// Importation de Mongoose pour accéder aux modèles enregistrés dynamiquement
import mongoose from 'mongoose';
// Importation du modèle Mongoose pour les réservations
import Booking from '@/app/models/Booking';
// Importation du modèle Mongoose pour les disponibilités (créneaux horaires)
import Availability from '@/app/models/Availability';
// Importation du modèle Mongoose pour les services du salon
import Service from '@/app/models/Service';
// Importation du modèle Mongoose pour les utilisateurs
import { User } from '@/app/models/User';
// Importation de la fonction pour libérer les créneaux horaires après annulation d'une réservation
import { releaseAvailabilityAfterCancellation } from '@/app/lib/email/index';

// Fonction utilitaire pour vérifier si l'utilisateur est autorisé à modifier une réservation
async function isAuthorized(booking: any) {
  // Récupération de la session utilisateur avec les options d'authentification
  const session = await getServerSession(authOptions);
  // Log de la session pour le debugging des problèmes d'autorisation
  console.log("Session dans isAuthorized:", session);
  // Si aucune session ou aucun utilisateur connecté, refuser l'accès
  if (!session?.user) return false;

  // Les membres du staff ont accès à toutes les réservations (rôle administrateur)
  if (session.user.isStaff === true) return true;

  // Les utilisateurs normaux ne peuvent modifier que leurs propres réservations
  // Comparaison de l'ID utilisateur de la réservation avec l'ID de la session
  return booking.userId.toString() === session.user.id;
}

// GET /api/bookings/[id] - Récupérer une réservation spécifique par son identifiant
export async function GET(request: Request, props: { params: Promise<{ id: string }> }) {
  // Résolution asynchrone des paramètres de route (Next.js 15 - params est une Promise)
  const params = await props.params;
  // Bloc try pour capturer toute erreur inattendue
  try {
    // Connexion à la base de données MongoDB via Mongoose
    await dbConnect();
    // Récupération du modèle Booking depuis les modèles Mongoose enregistrés
    const BookingModel = mongoose.models.Booking;
    // Recherche de la réservation par son identifiant MongoDB, avec population du service associé
    const booking = await BookingModel.findById(params.id).populate('serviceId');

    // Vérification que la réservation existe en base de données
    if (!booking) {
      // Retour d'une erreur 404 si la réservation n'est pas trouvée
      return NextResponse.json(
        // Message d'erreur indiquant que la réservation n'existe pas
        { error: 'Réservation non trouvée' },
        // Code 404 = Not Found
        { status: 404 }
      );
    }

    // Retour de la réservation trouvée au format JSON
    return NextResponse.json(booking);
  } catch (error) {
    // Log de l'erreur pour le debugging côté serveur
    console.error('Erreur lors de la récupération de la réservation:', error);
    // Retour d'une erreur générique au client
    return NextResponse.json(
      // Message d'erreur générique
      { error: 'Erreur lors de la récupération de la réservation' },
      // Code 500 = Internal Server Error
      { status: 500 }
    );
  }
}

// PUT /api/bookings/[id] - Mettre à jour une réservation existante (statut, détails, etc.)
export async function PUT(request: Request, props: { params: Promise<{ id: string }> }) {
  // Résolution asynchrone des paramètres de route (Next.js 15)
  const params = await props.params;
  // Bloc try pour capturer toute erreur inattendue
  try {
    // Connexion à la base de données MongoDB via Mongoose
    await dbConnect();
    // Récupération du modèle Booking depuis les modèles Mongoose enregistrés
    const BookingModel = mongoose.models.Booking;
    // Recherche de la réservation par son identifiant pour vérifier l'autorisation
    const booking = await BookingModel.findById(params.id);

    // Vérification que l'utilisateur est autorisé à modifier cette réservation (staff ou propriétaire)
    if (!(await isAuthorized(booking))) {
      // Retour d'une erreur 401 si l'utilisateur n'est pas autorisé
      return NextResponse.json(
        // Message d'erreur d'autorisation
        { error: 'Non autorisé' },
        // Code 401 = Unauthorized
        { status: 401 }
      );
    }

    // Extraction des nouvelles données depuis le corps de la requête JSON
    const data = await request.json();

    // Vérification que la réservation existe (double vérification après isAuthorized)
    if (!booking) {
      // Retour d'une erreur 404 si la réservation n'existe pas
      return NextResponse.json(
        // Message d'erreur
        { error: 'Réservation non trouvée' },
        // Code 404 = Not Found
        { status: 404 }
      );
    }

    // Gestion de l'annulation : si le statut passe à "cancelled", libérer les créneaux horaires
    if (data.status === 'cancelled' && booking.status !== 'cancelled') {
      // Log pour tracer l'annulation dans les logs serveur
      console.log('Annulation de la réservation, libération des créneaux...');

      // Appel de la fonction pour libérer tous les créneaux qui chevauchent la réservation annulée
      const released = await releaseAvailabilityAfterCancellation(booking);
      // Log du résultat de la libération des créneaux
      console.log('Résultat de la libération des créneaux:', released ? 'Succès' : 'Échec ou aucun créneau à libérer');
    }

    // Gestion de la réactivation : si une réservation annulée passe à "confirmed" ou "pending"
    if ((data.status === 'confirmed' || data.status === 'pending') && booking.status === 'cancelled') {
      // Récupération du modèle Availability depuis Mongoose
      const AvailabilityModel = mongoose.models.Availability;
      // Recherche de la disponibilité pour la date de la réservation
      const availability = await AvailabilityModel.findOne({ date: booking.date });
      // Vérification qu'une disponibilité existe pour cette date
      if (availability) {
        // Recherche du créneau horaire correspondant à l'heure de début de la réservation
        const timeSlot = availability.timeSlots.find(slot => slot.startTime === booking.startTime);
        // Si le créneau est trouvé, le marquer comme réservé à nouveau
        if (timeSlot) {
          // Marquer le créneau comme réservé
          timeSlot.isBooked = true;
          // Marquer le créneau comme non disponible
          timeSlot.isAvailable = false;
          // Sauvegarder les modifications de disponibilité en base
          await availability.save();
          // Log de confirmation de la re-réservation du créneau
          console.log(`Créneau réservé pour la date ${booking.date} à ${booking.startTime}`, {
            isBooked: timeSlot.isBooked,
            isAvailable: timeSlot.isAvailable
          });
        }
      }
    }

    // Gestion de la complétion : si le statut passe à "completed", attribuer les points de fidélité
    if (data.status === 'completed' && booking.status !== 'completed') {
      // Log pour tracer l'attribution des points
      console.log('Passage du statut à completed, attribution des points...');
      // Log des données de la réservation pour le debugging
      console.log('Données de la réservation:', JSON.stringify({
        id: booking._id,
        userId: booking.userId,
        serviceId: booking.serviceId,
        serviceDetails: booking.serviceDetails
      }));

      // Récupération des modèles Mongoose pour les services et les utilisateurs
      const ServiceModel = mongoose.models.Service;
      const UserModel = mongoose.models.User;

      // Bloc try/catch séparé pour que l'échec d'attribution des points ne bloque pas la mise à jour
      try {
        // Recherche du service associé à la réservation par son identifiant
        const service = await ServiceModel.findById(booking.serviceId);
        // Recherche de l'utilisateur ayant fait la réservation par son identifiant
        const user = await UserModel.findById(booking.userId);

        // Log pour vérifier si le service a été trouvé, avec ses détails
        console.log('Service trouvé:', service ? 'Oui' : 'Non', service ? `(ID: ${service._id}, Points: ${service.points})` : '');
        // Log pour vérifier si l'utilisateur a été trouvé, avec ses détails
        console.log('Utilisateur trouvé:', user ? 'Oui' : 'Non', user ? `(ID: ${user._id}, Email: ${user.email})` : '');

        // Si le service et l'utilisateur existent, procéder à l'attribution des points
        if (service && user) {
          // Récupération du nombre de points associés au service (0 par défaut)
          const pointsToAdd = service.points || 0;
          // Log du nombre de points à attribuer
          console.log(`Points à attribuer: ${pointsToAdd}`);
          // Log des points actuels de l'utilisateur
          console.log(`Points actuels de l'utilisateur: ${user.points || 0}`);

          // Ajout des points du service au total de points de l'utilisateur
          user.points = (user.points || 0) + pointsToAdd;
          // Log des nouveaux points après addition
          console.log(`Nouveaux points de l'utilisateur: ${user.points}`);

          // Vérification de l'existence de l'historique des points, création si nécessaire
          if (!user.pointsHistory) {
            // Initialisation de l'historique des points comme un tableau vide
            user.pointsHistory = [];
            // Log de la création de l'historique
            console.log('Création de l\'historique des points');
          }

          // Construction de l'entrée d'historique pour cette attribution de points
          const historyEntry = {
            // Date de l'attribution des points
            date: new Date(),
            // Nombre de points attribués
            points: pointsToAdd,
            // Identifiant du service associé
            serviceId: service._id,
            // Nom du service pour référence lisible
            serviceName: service.name,
            // Identifiant de la réservation associée
            bookingId: booking._id
          };
          // Log de l'entrée ajoutée à l'historique
          console.log('Ajout dans l\'historique:', historyEntry);

          // Ajout de l'entrée dans le tableau d'historique des points de l'utilisateur
          user.pointsHistory.push(historyEntry);

          // Sauvegarde des modifications de l'utilisateur (points + historique) en base
          await user.save();
          // Log de confirmation de l'attribution des points
          console.log(`Points attribués: ${pointsToAdd} à l'utilisateur ${user.email}`);
          // Log du nouveau total de points
          console.log(`Nouveaux points totaux: ${user.points}`);
        } else {
          // Log d'avertissement si le service ou l'utilisateur n'a pas été trouvé
          console.log('Impossible d\'attribuer les points: service ou utilisateur non trouvé');
          // Log spécifique si le service est introuvable
          if (!service) console.log('Service introuvable pour ID:', booking.serviceId);
          // Log spécifique si l'utilisateur est introuvable
          if (!user) console.log('Utilisateur introuvable pour ID:', booking.userId);
        }
      } catch (pointsError) {
        // Log de l'erreur d'attribution des points (ne bloque pas la mise à jour de la réservation)
        console.error('Erreur lors de l\'attribution des points:', pointsError);
      }
    }

    // Mise à jour de la réservation en base avec les nouvelles données
    const updatedBooking = await BookingModel.findByIdAndUpdate(
      // Identifiant de la réservation à mettre à jour
      params.id,
      {
        // Fusion des nouvelles données avec les données existantes (spread operator)
        ...data,
        // Si le statut passe à "completed", enregistrer la date de complétion, sinon conserver l'existante
        completedAt: data.status === 'completed' ? new Date() : booking.completedAt
      },
      // Options : retourner le document mis à jour (new: true) et exécuter les validateurs Mongoose
      { new: true, runValidators: true }
    // Population du champ serviceId avec les données complètes du service
    ).populate('serviceId');

    // Retour de la réservation mise à jour au format JSON
    return NextResponse.json(updatedBooking);
  } catch (error: any) {
    // Log de l'erreur pour le debugging côté serveur
    console.error('Erreur lors de la mise à jour de la réservation:', error);
    // Retour d'une erreur avec les détails du message d'erreur
    return NextResponse.json(
      // Message d'erreur avec les détails techniques pour le debugging côté client
      { error: 'Erreur lors de la mise à jour de la réservation', details: error.message },
      // Code 500 = Internal Server Error
      { status: 500 }
    );
  }
}

// DELETE /api/bookings/[id] - Supprimer définitivement une réservation
export async function DELETE(request: Request, props: { params: Promise<{ id: string }> }) {
  // Résolution asynchrone des paramètres de route (Next.js 15)
  const params = await props.params;
  // Bloc try pour capturer toute erreur inattendue
  try {
    // Connexion à la base de données MongoDB via Mongoose
    await dbConnect();
    // Récupération du modèle Booking depuis les modèles Mongoose enregistrés
    const BookingModel = mongoose.models.Booking;
    // Recherche de la réservation par son identifiant pour vérifier l'autorisation
    const booking = await BookingModel.findById(params.id);

    // Vérification que l'utilisateur est autorisé à supprimer cette réservation
    if (!(await isAuthorized(booking))) {
      // Retour d'une erreur 401 si l'utilisateur n'est pas autorisé
      return NextResponse.json(
        // Message d'erreur d'autorisation
        { error: 'Non autorisé' },
        // Code 401 = Unauthorized
        { status: 401 }
      );
    }

    // Vérification que la réservation existe en base de données
    if (!booking) {
      // Retour d'une erreur 404 si la réservation n'existe pas
      return NextResponse.json(
        // Message d'erreur
        { error: 'Réservation non trouvée' },
        // Code 404 = Not Found
        { status: 404 }
      );
    }

    // Libération du créneau horaire avant de supprimer la réservation
    const AvailabilityModel = mongoose.models.Availability;
    // Recherche de la disponibilité correspondant à la date de la réservation
    const availability = await AvailabilityModel.findOne({ date: booking.date });
    // Si une disponibilité existe pour cette date, libérer le créneau
    if (availability) {
      // Recherche du créneau horaire correspondant à l'heure de début de la réservation
      const timeSlot = availability.timeSlots.find(slot => slot.startTime === booking.startTime);
      // Si le créneau est trouvé, le remettre en disponible
      if (timeSlot) {
        // Marquer le créneau comme non réservé
        timeSlot.isBooked = false;
        // Marquer le créneau comme disponible pour de nouvelles réservations
        timeSlot.isAvailable = true;
        // Sauvegarder les modifications de disponibilité en base
        await availability.save();
        // Log de confirmation de la libération du créneau
        console.log(`Créneau libéré pour la date ${booking.date} à ${booking.startTime}`);
      }
    }

    // Suppression définitive de la réservation de la base de données
    await BookingModel.findByIdAndDelete(params.id);

    // Retour d'un message de confirmation de suppression
    return NextResponse.json({ message: 'Réservation supprimée avec succès' });
  } catch (error) {
    // Log de l'erreur pour le debugging côté serveur
    console.error('Erreur lors de la suppression de la réservation:', error);
    // Retour d'une erreur générique au client
    return NextResponse.json(
      // Message d'erreur générique
      { error: 'Erreur lors de la suppression de la réservation' },
      // Code 500 = Internal Server Error
      { status: 500 }
    );
  }
}
