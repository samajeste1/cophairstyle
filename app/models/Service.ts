// Importation de mongoose pour la gestion de la base de données MongoDB
import mongoose from 'mongoose';

// Création du schéma de service pour définir la structure des documents dans la collection "services"
const serviceSchema = new mongoose.Schema({
  // Champ "name" : le nom du service de coiffure (ex: "Coupe homme", "Coloration")
  name: {
    // Le type est une chaîne de caractères
    type: String,
    // Ce champ est obligatoire, un service doit avoir un nom
    required: true,
  },
  // Champ "description" : la description détaillée du service
  description: {
    // Le type est une chaîne de caractères
    type: String,
    // Ce champ est obligatoire, un service doit avoir une description
    required: true,
  },
  // Champ "duration" : la durée du service en minutes
  duration: {
    // Le type est un nombre (en minutes)
    type: Number,
    // Ce champ est obligatoire
    required: true,
    // La durée minimale est de 30 minutes
    min: 30,
    // Validation personnalisée : la durée doit être un multiple de 30 minutes
    validate: {
      // Fonction de validation : vérifie que la valeur est divisible par 30
      validator: function(v: number) {
        return v % 30 === 0;
      },
      // Message d'erreur affiché si la validation échoue
      message: 'La durée doit être un multiple de 30 minutes'
    }
  },
  // Champ "price" : le prix du service en euros
  price: {
    // Le type est un nombre (en euros)
    type: Number,
    // Ce champ est obligatoire
    required: true,
    // Le prix minimum est 0 (pas de prix négatif)
    min: 0,
  },
  // Champ "points" : les points de fidélité gagnés par le client pour ce service
  points: {
    // Le type est un nombre
    type: Number,
    // Ce champ est obligatoire
    required: true,
    // Le minimum de points est 0
    min: 0,
    // Par défaut, un service rapporte 0 points
    default: 0,
    // Description du champ pour la documentation
    description: 'Points de fidélité gagnés pour ce service'
  },
  // Champ "isActive" : indique si le service est actuellement proposé aux clients
  isActive: {
    // Le type est booléen (vrai/faux)
    type: Boolean,
    // Par défaut, un nouveau service est actif (true)
    default: true,
  },
// Options du schéma
}, {
  // Active les champs automatiques "createdAt" et "updatedAt" pour suivre la création et la modification
  timestamps: true,
});

// Vérifier si le modèle existe déjà
// On réutilise le modèle existant s'il est déjà compilé, sinon on le crée à partir du schéma
// Cela évite l'erreur "Cannot overwrite model once compiled" en développement avec le hot-reload de Next.js
const Service = mongoose.models.Service || mongoose.model('Service', serviceSchema);

// Exportation par défaut du modèle Service pour l'utiliser dans les routes API
export default Service;
