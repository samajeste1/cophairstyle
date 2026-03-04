// Importation de NextResponse pour construire les réponses HTTP de l'API
import { NextResponse } from 'next/server';
// Importation de getServerSession pour récupérer la session utilisateur côté serveur
import { getServerSession } from 'next-auth';
// Importation des options de configuration d'authentification NextAuth
import { authOptions } from '@/app/lib/utils/authOptions';
// Importation de la fonction de connexion à MongoDB via Mongoose
import dbConnect from '@/app/lib/dbConnect';
// Importation du modèle Mongoose pour les réservations
import Booking from '@/app/models/Booking';
// Importation du modèle Mongoose pour les services du salon
import Service from '@/app/models/Service';
// Importation de Mongoose pour accéder aux modèles enregistrés dynamiquement
import mongoose from 'mongoose';

// POST /api/bookings/migrate - Mettre à jour les réservations existantes qui n'ont pas de détails de service
// Cette route de migration est réservée au staff et permet de corriger les anciennes réservations
export async function POST(req: Request) {
  // Bloc try pour capturer toute erreur inattendue durant la migration
  try {
    // Récupération de la session utilisateur avec les options d'authentification
    const session = await getServerSession(authOptions);
    // Log de la session pour le debugging
    console.log('Session dans migrate:', session);

    // Vérification que l'utilisateur est connecté et possède un email dans sa session
    if (!session?.user?.email) {
      // Retour d'une erreur 401 si l'utilisateur n'est pas authentifié
      return NextResponse.json(
        // Message d'erreur d'authentification
        { error: 'Non autorisé' },
        // Code 401 = Unauthorized
        { status: 401 }
      );
    }

    // Vérification que l'utilisateur connecté est un membre du staff (accès restreint)
    // Liste des emails autorisés à effectuer la migration (variable d'environnement STAFF_EMAIL)
    const staffEmails = [process.env.STAFF_EMAIL || ''];
    // Vérification que l'email de l'utilisateur est dans la liste des emails du staff
    if (!staffEmails.includes(session.user.email)) {
      // Retour d'une erreur 403 si l'utilisateur n'est pas membre du staff
      return NextResponse.json(
        // Message d'erreur indiquant que l'accès est restreint au personnel
        { error: 'Accès restreint au personnel' },
        // Code 403 = Forbidden (authentifié mais pas autorisé)
        { status: 403 }
      );
    }

    // Connexion à la base de données MongoDB via Mongoose
    await dbConnect();

    // Récupération de toutes les réservations qui n'ont pas de champ serviceDetails ou qui sont incomplètes
    const bookings = await mongoose.models.Booking.find({
      // Opérateur $or : au moins une des conditions suivantes doit être vraie
      $or: [
        // Condition 1 : le champ serviceDetails n'existe pas du tout
        { serviceDetails: { $exists: false } },
        // Condition 2 : le champ serviceDetails est null
        { serviceDetails: null },
        // Condition 3 : le sous-champ name dans serviceDetails n'existe pas
        { 'serviceDetails.name': { $exists: false } }
      ]
    });

    // Log du nombre de réservations à migrer
    console.log(`${bookings.length} réservations à mettre à jour`);

    // Récupération de tous les services disponibles dans la base de données
    const services = await mongoose.models.Service.find();
    // Log du nombre de services disponibles
    console.log(`${services.length} services disponibles`);

    // Vérification qu'il y a au moins un service en base pour pouvoir effectuer la migration
    if (services.length === 0) {
      // Retour d'une erreur si aucun service n'est disponible
      return NextResponse.json({
        // Message d'erreur indiquant l'absence de services
        error: 'Aucun service disponible pour la migration'
      // Code 400 = Bad Request (prérequis non rempli)
      }, { status: 400 });
    }

    // Définition du service par défaut : le premier service de la liste (fallback)
    const defaultService = services[0];
    // Log du nom du service par défaut utilisé
    console.log('Service par défaut:', defaultService.name);

    // Compteur de réservations mises à jour avec succès
    let updated = 0;
    // Compteur de réservations en erreur lors de la mise à jour
    let errors = 0;

    // Boucle sur chaque réservation à migrer pour la mettre à jour individuellement
    for (const booking of bookings) {
      // Bloc try/catch individuel pour ne pas interrompre la migration si une réservation échoue
      try {
        // Initialisation du service à utiliser avec le service par défaut
        let service = defaultService;
        // Si la réservation a déjà un serviceId, tenter de trouver le service correspondant
        if (booking.serviceId) {
          // Recherche du service correspondant dans la liste des services chargés
          const matchingService = services.find(s => String(s._id) === String(booking.serviceId));
          // Si un service correspondant est trouvé, l'utiliser à la place du service par défaut
          if (matchingService) {
            service = matchingService;
          }
        }

        // Mise à jour de l'identifiant du service sur la réservation
        booking.serviceId = service._id;
        // Mise à jour des détails du service dénormalisés dans la réservation
        booking.serviceDetails = {
          // Nom du service (ex: "Coupe homme")
          name: service.name,
          // Durée du service en minutes
          duration: service.duration,
          // Prix du service en euros
          price: service.price,
          // Points de fidélité associés au service (0 par défaut)
          points: service.points || 0
        };

        // Sauvegarde de la réservation mise à jour en base de données
        await booking.save();
        // Log de confirmation de la mise à jour individuelle
        console.log(`Réservation ${booking._id} mise à jour avec le service ${service.name}`);
        // Incrémentation du compteur de succès
        updated++;
      } catch (error) {
        // Log de l'erreur pour cette réservation spécifique
        console.error(`Erreur lors de la mise à jour de la réservation ${booking._id}:`, error);
        // Incrémentation du compteur d'erreurs
        errors++;
      }
    }

    // Retour du résultat de la migration avec les statistiques complètes
    return NextResponse.json({
      // Message de confirmation de fin de migration
      message: 'Migration terminée',
      // Statistiques détaillées de la migration
      stats: {
        // Nombre total de réservations trouvées à migrer
        total: bookings.length,
        // Nombre de réservations mises à jour avec succès
        updated,
        // Nombre de réservations en erreur lors de la migration
        errors
      }
    });
  } catch (error) {
    // Log de l'erreur globale de la migration pour le debugging
    console.error('Erreur lors de la migration:', error);
    // Retour d'une erreur générique au client
    return NextResponse.json(
      // Message d'erreur générique
      { error: 'Erreur lors de la migration des réservations' },
      // Code 500 = Internal Server Error
      { status: 500 }
    );
  }
}
