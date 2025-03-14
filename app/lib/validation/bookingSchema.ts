import { z } from 'zod';

export const bookingSchema = z.object({
  pickupAddress: z.string().min(1, "L'adresse de départ est requise"),
  dropoffAddress: z.string().min(1, "L'adresse d'arrivée est requise"),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Format de date invalide"),
  time: z.string().regex(/^\d{2}:\d{2}$/, "Format d'heure invalide"),
  passengers: z.number().min(1, "Au moins un passager est requis").max(8, "Maximum 8 passagers"),
  latLng: z.object({
    lat: z.number(),
    lng: z.number()
  }).optional()
});

export type BookingFormData = z.infer<typeof bookingSchema>; 