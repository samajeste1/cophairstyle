import { MongoClient, ObjectId } from 'mongodb';
import dotenv from 'dotenv';
import clientPromise from '../app/lib/mongodb/client';
import { DB_NAME } from '../app/lib/config/database';

// Charger les variables d'environnement
dotenv.config({ path: '.env.local' });

const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
  throw new Error('Veuillez définir la variable d\'environnement MONGODB_URI');
}

async function updateBookingsUserInfo() {
  const client = await clientPromise;
  
  try {
    await client.connect();
    console.log('Connecté à MongoDB');
    
    const db = client.db(DB_NAME);
    const bookingsCollection = db.collection('bookings');
    const usersCollection = db.collection('users');
    
    // Récupérer toutes les réservations qui n'ont pas d'informations utilisateur complètes
    const bookings = await bookingsCollection.find({
      userEmail: { $exists: true },
      $or: [
        { userId: { $exists: false } },
        { customerName: { $exists: false } }
      ]
    }).toArray();
    
    console.log(`${bookings.length} réservations à mettre à jour`);
    
    let updatedCount = 0;
    
    for (const booking of bookings) {
      // Trouver l'utilisateur correspondant à l'email
      const user = await usersCollection.findOne({ email: booking.userEmail });
      
      if (user) {
        // Mettre à jour la réservation avec les informations de l'utilisateur
        await bookingsCollection.updateOne(
          { _id: booking._id },
          { 
            $set: { 
              userId: user._id.toString(),
              customerName: user.name || 'Client',
              customerImage: user.image
            } 
          }
        );
        updatedCount++;
        console.log(`Réservation ${booking._id} mise à jour avec les informations de ${user.name || 'Client'}`);
      } else {
        console.log(`Aucun utilisateur trouvé pour l'email ${booking.userEmail}`);
      }
    }
    
    console.log(`${updatedCount} réservations mises à jour avec succès`);
    
  } catch (error) {
    console.error('Erreur lors de la mise à jour des réservations:', error);
  } finally {
    await client.close();
    console.log('Déconnecté de MongoDB');
  }
}

// Exécuter le script
updateBookingsUserInfo()
  .then(() => console.log('Script terminé'))
  .catch(console.error); 