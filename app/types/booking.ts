// Définition du type pour les statuts possibles d'une réservation
// 'pending' = en attente de confirmation, 'confirmed' = confirmée, 'completed' = terminée, 'cancelled' = annulée
export type BookingStatus = 'pending' | 'confirmed' | 'completed' | 'cancelled';
// pending = à venir
// completed = effectué

// Interface principale pour une réservation (Booking)
export interface Booking {
  // Identifiant unique de la réservation dans MongoDB
  _id: string;
  // Identifiant de l'utilisateur qui a fait la réservation
  userId: string;
  // La date de la réservation (format chaîne de caractères)
  date: string;
  // L'heure de la réservation (format chaîne de caractères)
  time: string;
  // L'adresse de prise en charge (héritage du modèle VTC, utilisé comme adresse du salon)
  pickupAddress: string;
  // L'adresse de destination (héritage du modèle VTC)
  dropoffAddress: string;
  // Le nombre de passagers (héritage du modèle VTC)
  passengers: number;
  // Le prix de la réservation en euros
  price: number;
  // Le statut actuel de la réservation
  status: BookingStatus;
  // La date de confirmation de la réservation (optionnel, rempli quand confirmé)
  confirmedAt?: Date;
  // L'identifiant de la personne qui a confirmé la réservation (optionnel)
  confirmedBy?: string;
  // La date à laquelle le service a été effectué (optionnel)
  completedAt?: Date;
  // La date de création de la réservation (ajoutée automatiquement)
  createdAt: Date;
  // La date de dernière modification de la réservation (ajoutée automatiquement)
  updatedAt: Date;
  // Les coordonnées GPS du lieu de prise en charge
  pickupLatLng: {
    // Latitude
    lat: number;
    // Longitude
    lng: number;
  };
  // Les coordonnées GPS de la destination
  dropoffLatLng: {
    // Latitude
    lat: number;
    // Longitude
    lng: number;
  };
  // L'adresse email de l'utilisateur associé à la réservation
  userEmail: string;
  // Des notes supplémentaires laissées par le client (optionnel)
  notes?: string;
  // Le type de véhicule demandé (optionnel, héritage VTC)
  vehicleType?: string;
  // Les informations de facturation associées à la réservation (optionnel)
  invoice?: {
    // L'URL pour télécharger la facture
    url: string;
    // Le numéro de la facture
    number: string;
    // L'identifiant de la facture Stripe
    stripeInvoiceId: string;
    // La date d'émission de la facture
    issuedAt: Date;
    // La date de paiement de la facture
    paidAt: Date;
  };
}

// Interface pour les détails d'un service de coiffure
export interface ServiceDetails {
  // Le nom du service (ex: "Coupe homme", "Coloration")
  name: string;
  // La durée du service en minutes
  duration: number;
  // Le prix du service en euros
  price: number;
  // Les points de fidélité gagnés pour ce service
  points: number;
}

// Interface pour une réservation avec les informations de l'utilisateur associé
export interface BookingWithUser {
  // Identifiant unique de la réservation
  _id: string;
  // Identifiant de l'utilisateur qui a réservé
  userId: string;
  // Identifiant du service réservé
  serviceId: string;
  // La date de la réservation
  date: string;
  // L'heure de début du créneau réservé
  startTime: string;
  // L'heure de fin du créneau réservé
  endTime: string;
  // Le statut actuel de la réservation
  status: BookingStatus;
  // Les détails du service (optionnel, rempli par jointure ou populate)
  serviceDetails?: ServiceDetails;
  // Alias alternatif pour les détails du service (optionnel)
  service?: ServiceDetails;
  // Notes supplémentaires du client (optionnel)
  notes?: string;
  // Date de création de la réservation (optionnel)
  createdAt?: Date;
  // Date de confirmation (optionnel)
  confirmedAt?: Date;
  // Date de complétion du service (optionnel)
  completedAt?: Date;
  // Date d'annulation (optionnel)
  cancelledAt?: Date;
  // Identifiant de la personne qui a marqué le service comme terminé (optionnel)
  completedBy?: string;
  // Méthode de paiement choisie : carte bancaire, espèces ou virement (optionnel)
  paymentMethod?: 'card' | 'cash' | 'transfer';
  // Statut du paiement : en attente, payé ou échoué (optionnel)
  paymentStatus?: 'pending' | 'paid' | 'failed';
  // Identifiant de la session Stripe pour le paiement en ligne (optionnel)
  stripeSessionId?: string;
  // Identifiant du paiement Stripe (optionnel)
  stripePaymentId?: string;
  // Identifiant de la facture Stripe (optionnel)
  stripeInvoiceId?: string;
  // Informations de l'utilisateur qui a fait la réservation
  user: {
    // Le nom de l'utilisateur
    name: string;
    // L'adresse email de l'utilisateur
    email: string;
    // L'URL de la photo de profil de l'utilisateur (optionnel)
    image?: string;
  };
}

// Interface pour une réservation (ancien format, compatibilité)
export interface Reservation {
  // Identifiant unique de la réservation
  _id: string;
  // Adresse de prise en charge
  pickupAddress: string;
  // Adresse de destination
  dropoffAddress: string;
  // Date de la réservation
  date: string;
  // Heure de la réservation
  time: string;
  // Nombre de passagers
  passengers: number;
  // Statut de la réservation : en attente, confirmée, annulée ou terminée
  status: 'pending' | 'confirmed' | 'cancelled' | 'completed';
  // Le montant total de la réservation
  amount: number;
  // Le prix (optionnel, alias pour amount)
  price?: number;
  // Identifiant de l'utilisateur
  userId: string;
  // Date de création
  createdAt: Date;
  // Date de dernière modification
  updatedAt: Date;
  // Indique si un avis a été laissé pour cette réservation (optionnel)
  hasReview?: boolean;
  // Informations de facturation (optionnel)
  invoice?: {
    // URL de téléchargement de la facture
    url: string;
    // Numéro de la facture
    number: string;
    // Identifiant de la facture Stripe (optionnel)
    stripeInvoiceId?: string;
    // Date d'émission de la facture (optionnel)
    issuedAt?: Date;
    // Date de paiement de la facture (optionnel)
    paidAt?: Date;
  };
}

// Interface pour les données du formulaire de réservation (ce que le client remplit)
export interface BookingFormData {
  // La date choisie par le client pour la réservation
  date: string;
  // L'heure de début du créneau choisi
  startTime: string;
  // L'identifiant du service sélectionné
  serviceId: string;
  // Des notes ou demandes spéciales du client (optionnel)
  notes?: string;
}
