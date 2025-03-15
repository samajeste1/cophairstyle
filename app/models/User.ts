import mongoose, { Document } from 'mongoose';

// Interface pour l'historique des points
interface PointsHistoryEntry {
  date: Date;
  points: number;
  serviceId: mongoose.Types.ObjectId | string;
  serviceName: string;
  bookingId: mongoose.Types.ObjectId | string;
}

export interface IUser extends Document {
  name: string;
  email: string;
  password?: string;
  image?: string;
  emailVerified?: Date;
  verificationToken?: string;
  resetPasswordToken?: string;
  resetPasswordExpires?: Date;
  points: number;
  pointsHistory: PointsHistoryEntry[];
  role: 'user' | 'driver' | 'admin';
  createdAt: Date;
  updatedAt: Date;
}

// Schéma pour l'historique des points
const pointsHistorySchema = new mongoose.Schema({
  date: { type: Date, default: Date.now },
  points: { type: Number, required: true },
  serviceId: { type: mongoose.Schema.Types.ObjectId, ref: 'Service', required: true },
  serviceName: { type: String, required: true },
  bookingId: { type: mongoose.Schema.Types.ObjectId, ref: 'Booking', required: true }
});

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String },
  image: { type: String },
  emailVerified: { type: Date },
  verificationToken: { type: String },
  resetPasswordToken: { type: String },
  resetPasswordExpires: { type: Date },
  points: { type: Number, default: 0 },
  pointsHistory: { type: [pointsHistorySchema], default: [] },
  role: { 
    type: String, 
    enum: ['user', 'driver', 'admin'], 
    default: 'user' 
  }
}, {
  timestamps: true
});

export const User = mongoose.models.User || mongoose.model('User', userSchema); 