import { Reservation } from './booking';

// Étendre le type Reservation pour inclure serviceDetails
declare module '@/app/types/booking' {
  interface Reservation {
    serviceDetails?: {
      name: string;
      duration: number;
      price: number;
      points: number;
    };
  }
} 