// Importation de mongoose et du type Document pour typer le modèle utilisateur
import mongoose, { Document } from 'mongoose';

// Interface pour l'historique des points
// Définit la structure TypeScript d'une entrée dans l'historique des points de fidélité
interface PointsHistoryEntry {
  // La date à laquelle les points ont été attribués
  date: Date;
  // Le nombre de points gagnés pour cette entrée
  points: number;
  // L'identifiant du service qui a généré ces points (ObjectId ou chaîne)
  serviceId: mongoose.Types.ObjectId | string;
  // Le nom du service associé (pour affichage sans avoir à faire une jointure)
  serviceName: string;
  // L'identifiant de la réservation liée à ces points (ObjectId ou chaîne)
  bookingId: mongoose.Types.ObjectId | string;
}

// Interface TypeScript pour le document utilisateur, étend Document de Mongoose
export interface IUser extends Document {
  // Le nom complet de l'utilisateur
  name: string;
  // L'adresse email de l'utilisateur (unique)
  email: string;
  // Le mot de passe hashé (optionnel car les utilisateurs OAuth n'en ont pas)
  password?: string;
  // L'URL de la photo de profil (optionnel)
  image?: string;
  // La date de vérification de l'email (optionnel, undefined si non vérifié)
  emailVerified?: Date;
  // Le token de vérification d'email envoyé à l'inscription (optionnel)
  verificationToken?: string;
  // Le token de réinitialisation du mot de passe (optionnel)
  resetPasswordToken?: string;
  // La date d'expiration du token de réinitialisation (optionnel)
  resetPasswordExpires?: Date;
  // Le nombre total de points de fidélité accumulés par l'utilisateur
  points: number;
  // L'historique détaillé de tous les points gagnés
  pointsHistory: PointsHistoryEntry[];
  // Le rôle de l'utilisateur : 'user' (client), 'driver' (employé), ou 'admin' (administrateur)
  role: 'user' | 'driver' | 'admin';
  // La date de création du compte (ajoutée automatiquement par timestamps)
  createdAt: Date;
  // La date de dernière modification du compte (ajoutée automatiquement par timestamps)
  updatedAt: Date;
}

// Schéma pour l'historique des points
// Sous-schéma Mongoose utilisé comme type imbriqué dans le schéma utilisateur
const pointsHistorySchema = new mongoose.Schema({
  // La date de l'attribution des points, par défaut la date actuelle
  date: { type: Date, default: Date.now },
  // Le nombre de points gagnés, champ obligatoire
  points: { type: Number, required: true },
  // Référence vers le service associé dans la collection 'Service', champ obligatoire
  serviceId: { type: mongoose.Schema.Types.ObjectId, ref: 'Service', required: true },
  // Le nom du service dupliqué ici pour éviter des requêtes supplémentaires, champ obligatoire
  serviceName: { type: String, required: true },
  // Référence vers la réservation associée dans la collection 'Booking', champ obligatoire
  bookingId: { type: mongoose.Schema.Types.ObjectId, ref: 'Booking', required: true }
});

// Création du schéma principal de l'utilisateur
const userSchema = new mongoose.Schema({
  // Le nom de l'utilisateur, obligatoire
  name: { type: String, required: true },
  // L'email de l'utilisateur, obligatoire et unique (pas de doublons)
  email: { type: String, required: true, unique: true },
  // Le mot de passe hashé, optionnel (les comptes OAuth n'ont pas de mot de passe)
  password: { type: String },
  // L'URL de l'image de profil, optionnel
  image: { type: String },
  // La date de vérification de l'email, optionnel
  emailVerified: { type: Date },
  // Le token envoyé par email pour vérifier le compte
  verificationToken: { type: String },
  // Le token envoyé par email pour réinitialiser le mot de passe
  resetPasswordToken: { type: String },
  // La date d'expiration du token de réinitialisation (1 heure après création)
  resetPasswordExpires: { type: Date },
  // Le solde total de points de fidélité, initialisé à 0
  points: { type: Number, default: 0 },
  // Le tableau contenant l'historique des points, utilise le sous-schéma, initialisé vide
  pointsHistory: { type: [pointsHistorySchema], default: [] },
  // Le rôle de l'utilisateur dans l'application
  role: {
    // Le type est une chaîne de caractères
    type: String,
    // Les valeurs autorisées sont 'user', 'driver' et 'admin'
    enum: ['user', 'driver', 'admin'],
    // Par défaut, un nouvel utilisateur a le rôle 'user' (client)
    default: 'user'
  }
// Options du schéma
}, {
  // Active les champs automatiques "createdAt" et "updatedAt"
  timestamps: true
});

// Exportation du modèle User : on réutilise le modèle existant s'il est déjà compilé, sinon on le crée
// Cela évite l'erreur "Cannot overwrite model once compiled" en développement avec le hot-reload de Next.js
export const User = mongoose.models.User || mongoose.model('User', userSchema);
