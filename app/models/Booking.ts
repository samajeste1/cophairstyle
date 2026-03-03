import mongoose from 'mongoose';

const bookingSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: false // Temporairement optionnel pour déboguer
  },
  serviceId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Service',
    required: true
  },
  // Détails du service au moment de la réservation
  serviceDetails: {
    name: {
      type: String,
      required: true
    },
    duration: {
      type: Number,
      required: true
    },
    price: {
      type: Number,
      required: true
    },
    points: {
      type: Number,
      required: true
    }
  },
  date: {
    type: String,
    required: true
  },
  startTime: {
    type: String,
    required: true
  },
  endTime: {
    type: String,
    required: true
  },
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'cancelled', 'completed'],
    default: 'pending'
  },
  notes: {
    type: String,
    default: ''
  },
  completedAt: {
    type: Date
  },
  completedBy: {
    type: String
  },
  // Informations de paiement
  paymentMethod: {
    type: String,
    enum: ['card', 'cash', 'transfer'],
    default: 'card'
  },
  paymentStatus: {
    type: String,
    enum: ['pending', 'paid', 'failed', 'refunded'],
    default: 'pending'
  },
  paymentIntentId: {
    type: String
  },
  stripeSessionId: {
    type: String
  },
  stripePaymentId: {
    type: String
  },
  confirmedAt: {
    type: Date
  },
  emailsSent: {
    type: Boolean,
    default: false
  },
  // Informations utilisateur au moment de la réservation
  user: {
    name: String,
    email: String,
    image: String
  }
}, {
  timestamps: true
});

// Créer un index composé pour optimiser les recherches
bookingSchema.index({ date: 1, startTime: 1 });
bookingSchema.index({ userId: 1, date: 1 });
bookingSchema.index({ paymentStatus: 1 });

export default mongoose.models.Booking || mongoose.model('Booking', bookingSchema); 