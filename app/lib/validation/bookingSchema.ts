// Importation de la bibliothèque Zod pour la validation de schémas
import { z } from 'zod';

// Définition du schéma de validation pour le formulaire de réservation
export const bookingSchema = z.object({
  // Validation de l'adresse de départ : doit être une chaîne non vide
  pickupAddress: z.string().min(1, "L'adresse de départ est requise"),
  // Validation de l'adresse d'arrivée : doit être une chaîne non vide
  dropoffAddress: z.string().min(1, "L'adresse d'arrivée est requise"),
  // Validation de la date : doit correspondre au format AAAA-MM-JJ (ex: 2026-03-04)
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Format de date invalide"),
  // Validation de l'heure : doit correspondre au format HH:MM (ex: 14:30)
  time: z.string().regex(/^\d{2}:\d{2}$/, "Format d'heure invalide"),
  // Validation du nombre de passagers : minimum 1, maximum 8
  passengers: z.number().min(1, "Au moins un passager est requis").max(8, "Maximum 8 passagers"),
  // Validation optionnelle des coordonnées GPS (latitude et longitude)
  latLng: z.object({
    // Latitude : doit être un nombre
    lat: z.number(),
    // Longitude : doit être un nombre
    lng: z.number()
  }).optional() // Ce champ est optionnel et peut ne pas être fourni
});

// Type TypeScript inféré automatiquement à partir du schéma de réservation
export type BookingFormData = z.infer<typeof bookingSchema>;
