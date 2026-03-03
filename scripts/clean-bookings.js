// Script pour nettoyer les réservations conflictuelles
require('dotenv').config();
const mongoose = require('mongoose');
const { format } = require('date-fns');

// URI MongoDB directement dans le script
const MONGODB_URI = process.env.MONGODB_URI || "mongodb+srv://admin:admin@first.c8mfp.mongodb.net/cophairstyle?retryWrites=true&w=majority&appName=first";

// Connexion à MongoDB
async function main() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('Connecté à MongoDB');

    // Définir le schéma de réservation
    const bookingSchema = new mongoose.Schema({
      date: String,
      startTime: String,
      endTime: String,
      status: String
    });
    
    // Définir le schéma de disponibilité
    const availabilitySchema = new mongoose.Schema({
      date: Date,
      timeSlots: [{
        startTime: String,
        endTime: String,
        isAvailable: Boolean,
        isBooked: Boolean
      }]
    });

    // Créer les modèles
    const Booking = mongoose.models.Booking || mongoose.model('Booking', bookingSchema);
    const Availability = mongoose.models.Availability || mongoose.model('Availability', availabilitySchema);

    // Date à nettoyer
    const dateToClean = '2025-03-13';
    
    // 1. Supprimer toutes les réservations pour cette date
    const deleteResult = await Booking.deleteMany({ date: dateToClean });
    console.log(`${deleteResult.deletedCount} réservations supprimées pour le ${dateToClean}`);

    // 2. Réinitialiser les disponibilités pour cette date
    const dayStart = new Date(dateToClean);
    dayStart.setHours(0, 0, 0, 0);
    
    const dayEnd = new Date(dateToClean);
    dayEnd.setHours(23, 59, 59, 999);
    
    const availability = await Availability.findOne({
      date: {
        $gte: dayStart,
        $lt: dayEnd
      }
    });

    if (availability) {
      // Réinitialiser tous les créneaux isBooked à false
      availability.timeSlots.forEach(slot => {
        slot.isBooked = false;
      });
      
      await availability.save();
      console.log(`Disponibilités réinitialisées pour le ${dateToClean}`);
    } else {
      console.log(`Aucune disponibilité trouvée pour le ${dateToClean}`);
    }

    console.log('Nettoyage terminé avec succès');
  } catch (error) {
    console.error('Erreur lors du nettoyage:', error);
  } finally {
    await mongoose.disconnect();
    console.log('Déconnecté de MongoDB');
  }
}

main(); 