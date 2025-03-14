import mongoose from 'mongoose';

const serviceSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  description: {
    type: String,
    required: true,
  },
  duration: {
    type: Number,
    required: true,
    min: 30,
    validate: {
      validator: function(v: number) {
        return v % 30 === 0;
      },
      message: 'La durée doit être un multiple de 30 minutes'
    }
  },
  price: {
    type: Number,
    required: true,
    min: 0,
  },
  points: {
    type: Number,
    required: true,
    min: 0,
    default: 0,
    description: 'Points de fidélité gagnés pour ce service'
  },
  isActive: {
    type: Boolean,
    default: true,
  },
}, {
  timestamps: true,
});

// Vérifier si le modèle existe déjà
const Service = mongoose.models.Service || mongoose.model('Service', serviceSchema);

export default Service; 