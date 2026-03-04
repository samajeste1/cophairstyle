// Importation de mongoose pour la gestion de la base de données MongoDB
import mongoose from 'mongoose';

// Définition du schéma de réservation (Booking) avec tous les champs nécessaires
const bookingSchema = new mongoose.Schema({
  // Référence vers l'utilisateur qui a effectué la réservation (clé étrangère vers la collection User)
  userId: {
    type: mongoose.Schema.Types.ObjectId, // Type ObjectId de MongoDB pour référencer un document
    ref: 'User', // Référence au modèle User pour les opérations de populate
    required: false // Temporairement optionnel pour déboguer
  },
  // Référence vers le service réservé (clé étrangère vers la collection Service)
  serviceId: {
    type: mongoose.Schema.Types.ObjectId, // Type ObjectId pour référencer le service choisi
    ref: 'Service', // Référence au modèle Service pour les opérations de populate
    required: true // Le service est obligatoire pour chaque réservation
  },
  // Snapshot des détails du service au moment de la réservation
  // Permet de conserver les informations même si le service est modifié ou supprimé plus tard
  serviceDetails: {
    // Nom du service au moment de la réservation (ex: "Coupe homme", "Coloration")
    name: {
      type: String,
      required: true // Le nom du service est obligatoire
    },
    // Durée du service en minutes (ex: 30, 60, 90)
    duration: {
      type: Number,
      required: true // La durée est obligatoire pour calculer le créneau de fin
    },
    // Prix du service en euros au moment de la réservation
    price: {
      type: Number,
      required: true // Le prix est obligatoire pour le paiement
    },
    // Nombre de points de fidélité attribués pour ce service
    points: {
      type: Number,
      required: true // Les points sont obligatoires pour le programme de fidélité
    }
  },
  // Date de la réservation au format string (ex: "2026-03-15")
  date: {
    type: String,
    required: true // La date est obligatoire pour planifier le rendez-vous
  },
  // Heure de début du rendez-vous (ex: "14:00")
  startTime: {
    type: String,
    required: true // L'heure de début est obligatoire
  },
  // Heure de fin du rendez-vous, calculée à partir de startTime + durée du service (ex: "15:00")
  endTime: {
    type: String,
    required: true // L'heure de fin est obligatoire pour gérer les créneaux
  },
  // Statut actuel de la réservation, suit un cycle de vie : pending -> confirmed -> completed/cancelled
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'cancelled', 'completed'], // Valeurs autorisées pour le statut
    default: 'pending' // Par défaut, une nouvelle réservation est en attente
  },
  // Notes optionnelles ajoutées par le client ou le staff (ex: "Allergie à certains produits")
  notes: {
    type: String,
    default: '' // Chaîne vide par défaut si aucune note n'est ajoutée
  },
  // Date à laquelle la réservation a été marquée comme terminée
  completedAt: {
    type: Date // Rempli automatiquement quand le staff marque la réservation comme "completed"
  },
  // Identifiant du membre du staff qui a complété la réservation
  completedBy: {
    type: String // Nom ou ID du staff ayant terminé le service
  },
  // Méthode de paiement choisie par le client
  paymentMethod: {
    type: String,
    enum: ['card', 'cash', 'transfer'], // Carte bancaire, espèces ou virement
    default: 'card' // Par défaut, le paiement se fait par carte via Stripe
  },
  // Statut du paiement, suit le cycle : pending -> paid/failed, paid -> refunded
  paymentStatus: {
    type: String,
    enum: ['pending', 'paid', 'failed', 'refunded'], // Valeurs autorisées pour le statut de paiement
    default: 'pending' // Par défaut, le paiement est en attente
  },
  // Identifiant du PaymentIntent Stripe (utilisé pour suivre le paiement côté Stripe)
  paymentIntentId: {
    type: String // Rempli après la création du PaymentIntent par Stripe
  },
  // Identifiant de la session Stripe Checkout (utilisé pour rediriger le client vers la page de paiement)
  stripeSessionId: {
    type: String // Rempli lors de la création de la session Checkout
  },
  // Identifiant du paiement Stripe confirmé (reçu via le webhook après paiement réussi)
  stripePaymentId: {
    type: String // Rempli par le webhook Stripe après confirmation du paiement
  },
  // Date à laquelle la réservation a été confirmée par le staff
  confirmedAt: {
    type: Date // Rempli quand le staff confirme la réservation
  },
  // Indicateur pour savoir si les emails de confirmation ont été envoyés au client et au salon
  emailsSent: {
    type: Boolean,
    default: false // Par défaut, les emails n'ont pas encore été envoyés
  },
  // Snapshot des informations de l'utilisateur au moment de la réservation
  // Permet d'afficher les infos client même si le compte est modifié ou supprimé
  user: {
    name: String,  // Nom complet de l'utilisateur
    email: String, // Adresse email de l'utilisateur
    image: String  // Photo de profil de l'utilisateur (URL)
  }
}, {
  // Option timestamps : ajoute automatiquement les champs createdAt et updatedAt à chaque document
  timestamps: true
});

// Index composé sur date + startTime pour optimiser la recherche de créneaux disponibles
bookingSchema.index({ date: 1, startTime: 1 });
// Index composé sur userId + date pour optimiser la récupération des réservations d'un utilisateur
bookingSchema.index({ userId: 1, date: 1 });
// Index sur paymentStatus pour optimiser le filtrage par statut de paiement (ex: trouver les paiements en attente)
bookingSchema.index({ paymentStatus: 1 });

// Export du modèle Booking : réutilise le modèle existant s'il est déjà compilé (hot-reload en dev), sinon le crée
export default mongoose.models.Booking || mongoose.model('Booking', bookingSchema);
