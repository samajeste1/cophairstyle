import mongoose from 'mongoose';

const availabilitySchema = new mongoose.Schema({
  date: {
    type: Date,
    required: true,
  },
  timeSlots: [{
    startTime: {
      type: String,
      required: true,
    },
    endTime: {
      type: String,
      required: true,
    },
    isAvailable: {
      type: Boolean,
      default: true,
    },
    isBooked: {
      type: Boolean,
      default: false,
    },
  }],
  // Référence au staff member si nécessaire dans le futur
  staffId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
}, {
  timestamps: true,
});

// Index pour optimiser les recherches par date
availabilitySchema.index({ date: 1, staffId: 1 });

export default mongoose.models.Availability || mongoose.model('Availability', availabilitySchema); 