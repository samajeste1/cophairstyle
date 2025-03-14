export type BookingStatus = 'pending' | 'confirmed' | 'completed' | 'cancelled';
// pending = à venir
// completed = effectué

export interface Booking {
  _id: string;
  userId: string;
  date: string;
  time: string;
  pickupAddress: string;
  dropoffAddress: string;
  passengers: number;
  price: number;
  status: BookingStatus;
  confirmedAt?: Date;
  confirmedBy?: string;
  completedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
  pickupLatLng: {
    lat: number;
    lng: number;
  };
  dropoffLatLng: {
    lat: number;
    lng: number;
  };
  userEmail: string;
  notes?: string;
  vehicleType?: string;
  invoice?: {
    url: string;
    number: string;
    stripeInvoiceId: string;
    issuedAt: Date;
    paidAt: Date;
  };
}

export interface ServiceDetails {
  name: string;
  duration: number;
  price: number;
  points: number;
}

export interface BookingWithUser {
  _id: string;
  userId: string;
  serviceId: string;
  date: string;
  startTime: string;
  endTime: string;
  status: BookingStatus;
  serviceDetails?: ServiceDetails;
  service?: ServiceDetails;
  notes?: string;
  createdAt?: Date;
  confirmedAt?: Date;
  completedAt?: Date;
  cancelledAt?: Date;
  completedBy?: string;
  paymentMethod?: 'card' | 'cash' | 'transfer';
  paymentStatus?: 'pending' | 'paid' | 'failed';
  stripeSessionId?: string;
  stripePaymentId?: string;
  stripeInvoiceId?: string;
  user: {
    name: string;
    email: string;
    image?: string;
  };
}

export interface Reservation {
  _id: string;
  pickupAddress: string;
  dropoffAddress: string;
  date: string;
  time: string;
  passengers: number;
  status: 'pending' | 'confirmed' | 'cancelled' | 'completed';
  amount: number;
  price?: number;
  userId: string;
  createdAt: Date;
  updatedAt: Date;
  hasReview?: boolean;
  invoice?: {
    url: string;
    number: string;
    stripeInvoiceId?: string;
    issuedAt?: Date;
    paidAt?: Date;
  };
}

export interface BookingFormData {
  date: string;
  startTime: string;
  serviceId: string;
  notes?: string;
} 