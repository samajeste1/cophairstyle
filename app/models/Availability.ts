// Importation de mongoose pour la gestion de la base de données MongoDB
import mongoose from 'mongoose';

// Création du schéma de disponibilité pour définir la structure des documents dans la collection
const availabilitySchema = new mongoose.Schema({
  // Champ "date" : la date du jour de disponibilité
  date: {
    // Le type est Date (objet Date JavaScript)
    type: Date,
    // Ce champ est obligatoire, une disponibilité doit avoir une date
    required: true,
  },
  // Champ "timeSlots" : tableau des créneaux horaires pour cette date
  timeSlots: [{
    // Champ "startTime" : l'heure de début du créneau (ex: "09:00")
    startTime: {
      // Le type est une chaîne de caractères
      type: String,
      // Ce champ est obligatoire
      required: true,
    },
    // Champ "endTime" : l'heure de fin du créneau (ex: "09:30")
    endTime: {
      // Le type est une chaîne de caractères
      type: String,
      // Ce champ est obligatoire
      required: true,
    },
    // Champ "isAvailable" : indique si le créneau est disponible pour la réservation
    isAvailable: {
      // Le type est booléen (vrai/faux)
      type: Boolean,
      // Par défaut, un créneau est disponible (true)
      default: true,
    },
    // Champ "isBooked" : indique si le créneau a déjà été réservé par un client
    isBooked: {
      // Le type est booléen (vrai/faux)
      type: Boolean,
      // Par défaut, un créneau n'est pas réservé (false)
      default: false,
    },
  }],
  // Référence au staff member si nécessaire dans le futur
  // Champ "staffId" : identifiant du membre du personnel associé à cette disponibilité
  staffId: {
    // Le type est un ObjectId MongoDB, référence vers la collection 'User'
    type: mongoose.Schema.Types.ObjectId,
    // Référence au modèle 'User' pour pouvoir faire des jointures (populate)
    ref: 'User',
  },
// Options du schéma
}, {
  // Active les champs automatiques "createdAt" et "updatedAt" pour suivre la création et la modification
  timestamps: true,
});

// Index pour optimiser les recherches par date
// Création d'un index composé sur les champs "date" et "staffId" pour accélérer les requêtes de recherche
availabilitySchema.index({ date: 1, staffId: 1 });

// Exportation du modèle : on réutilise le modèle existant s'il est déjà compilé, sinon on le crée
// Cela évite l'erreur "Cannot overwrite model once compiled" en développement avec le hot-reload
export default mongoose.models.Availability || mongoose.model('Availability', availabilitySchema);
