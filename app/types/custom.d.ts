// Importation du type Reservation depuis le module booking
import { Reservation } from './booking';

// Étendre le type Reservation pour inclure serviceDetails
// Utilisation de la déclaration de module TypeScript pour augmenter l'interface Reservation existante
declare module '@/app/types/booking' {
  // Augmentation de l'interface Reservation avec des propriétés supplémentaires
  interface Reservation {
    // Les détails du service associé à la réservation (optionnel)
    serviceDetails?: {
      // Le nom du service de coiffure
      name: string;
      // La durée du service en minutes
      duration: number;
      // Le prix du service en euros
      price: number;
      // Les points de fidélité gagnés pour ce service
      points: number;
    };
  }
}
