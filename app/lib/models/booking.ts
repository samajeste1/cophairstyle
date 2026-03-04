// Importation de mongoose pour la définition du schéma et du modèle
import mongoose from 'mongoose';

// Définition du schéma de la collection "bookings" (réservations) dans MongoDB
const bookingSchema = new mongoose.Schema({
  // Référence à l'utilisateur qui a effectué la réservation
  user: {
    // Type ObjectId de MongoDB pour la référence relationnelle
    type: mongoose.Schema.Types.ObjectId,
    // Référence au modèle 'User' pour les jointures (populate)
    ref: 'User',
    // Champ obligatoire : chaque réservation doit être liée à un utilisateur
    required: true
  },
  // Adresse de départ de la prestation
  pickupAddress: {
    // Type chaîne de caractères
    type: String,
    // Champ obligatoire
    required: true
  },
  // Adresse de destination de la prestation
  dropoffAddress: {
    // Type chaîne de caractères
    type: String,
    // Champ obligatoire
    required: true
  },
  // Date de la réservation
  date: {
    // Type Date de JavaScript
    type: Date,
    // Champ obligatoire
    required: true
  },
  // Heure de la réservation (format chaîne, ex: "14:30")
  time: {
    // Type chaîne de caractères
    type: String,
    // Champ obligatoire
    required: true
  },
  // Nombre de passagers pour la prestation
  passengers: {
    // Type nombre
    type: Number,
    // Champ obligatoire
    required: true
  },
  // Prix de la prestation en euros
  price: {
    // Type nombre
    type: Number,
    // Champ obligatoire
    required: true
  },
  // Statut actuel de la réservation
  status: {
    // Type chaîne de caractères
    type: String,
    // Valeurs autorisées : en attente, confirmée, terminée ou annulée
    enum: ['pending', 'confirmed', 'completed', 'cancelled'],
    // Valeur par défaut : en attente
    default: 'pending'
  },
  // Indicateur de paiement de la réservation
  isPaid: {
    // Type booléen
    type: Boolean,
    // Par défaut, la réservation n'est pas payée
    default: false
  },
  // Identifiant du paiement Stripe associé
  stripePaymentId: {
    // Type chaîne de caractères (optionnel, présent uniquement après paiement)
    type: String
  },
  // Informations relatives à la facture
  invoice: {
    // URL de téléchargement de la facture
    url: {
      // Type chaîne de caractères
      type: String
    },
    // Numéro de la facture
    number: {
      // Type chaîne de caractères
      type: String
    },
    // Identifiant de la facture Stripe
    stripeInvoiceId: {
      // Type chaîne de caractères
      type: String
    },
    // Date d'émission de la facture
    issuedAt: {
      // Type Date de JavaScript
      type: Date
    },
    // Date de paiement de la facture
    paidAt: {
      // Type Date de JavaScript
      type: Date
    }
  },
  // Date de création de la réservation dans la base de données
  createdAt: {
    // Type Date de JavaScript
    type: Date,
    // Valeur par défaut : la date et l'heure actuelles au moment de la création
    default: Date.now
  },
  // Date de dernière mise à jour de la réservation
  updatedAt: {
    // Type Date de JavaScript
    type: Date,
    // Valeur par défaut : la date et l'heure actuelles au moment de la création
    default: Date.now
  }
});

// Exportation du modèle Booking : réutilise le modèle existant s'il est déjà compilé, sinon en crée un nouveau
export default mongoose.models.Booking || mongoose.model('Booking', bookingSchema);
