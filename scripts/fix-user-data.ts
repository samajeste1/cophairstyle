import { MongoClient, ObjectId } from 'mongodb';
import dotenv from 'dotenv';

// Charger les variables d'environnement
dotenv.config({ path: '.env.local' });

// Utiliser l'URI MongoDB de l'environnement
const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
  throw new Error('Veuillez définir la variable d\'environnement MONGODB_URI');
}

// Nom de la base de données
const DB_NAME = 'cophairstyle';

async function fixUserData() {
  console.log('Démarrage de la correction des données utilisateur...');
  
  // Créer une nouvelle connexion MongoDB
  const client = new MongoClient(MONGODB_URI);
  
  try {
    await client.connect();
    console.log('Connecté à MongoDB');
    
    const db = client.db(DB_NAME);
    const bookingsCollection = db.collection('bookings');
    const usersCollection = db.collection('users');
    
    // 1. Récupérer tous les utilisateurs
    const users = await usersCollection.find({}).toArray();
    console.log(`${users.length} utilisateurs trouvés`);
    
    // 2. Récupérer toutes les réservations
    const bookings = await bookingsCollection.find({}).toArray();
    console.log(`${bookings.length} réservations trouvées`);
    
    let updatedCount = 0;
    let errorCount = 0;
    
    // 3. Pour chaque réservation, mettre à jour les informations utilisateur
    for (const booking of bookings) {
      try {
        // Trouver l'utilisateur correspondant
        let user = null;
        
        // Chercher par userId si disponible
        if (booking.userId) {
          const userId = typeof booking.userId === 'string' 
            ? booking.userId 
            : booking.userId.toString();
          
          user = users.find(u => 
            u._id.toString() === userId || 
            u._id.toString() === new ObjectId(userId).toString()
          );
        }
        
        // Si pas trouvé, chercher par email
        if (!user && booking.userEmail) {
          user = users.find(u => u.email === booking.userEmail);
        }
        
        // Si pas trouvé, chercher par email dans user.email
        if (!user && booking.user && booking.user.email) {
          user = users.find(u => u.email === booking.user.email);
        }
        
        if (user) {
          // Mettre à jour la réservation avec les informations de l'utilisateur
          const updateResult = await bookingsCollection.updateOne(
            { _id: booking._id },
            { 
              $set: { 
                userId: user._id.toString(),
                userEmail: user.email,
                user: {
                  name: user.name || 'Client',
                  email: user.email,
                  image: user.image
                }
              } 
            }
          );
          
          if (updateResult.modifiedCount > 0) {
            updatedCount++;
            console.log(`Réservation ${booking._id} mise à jour avec les informations de ${user.name || 'Client'}`);
          }
        } else {
          console.log(`Aucun utilisateur trouvé pour la réservation ${booking._id}`);
          errorCount++;
        }
      } catch (error) {
        console.error(`Erreur lors de la mise à jour de la réservation ${booking._id}:`, error);
        errorCount++;
      }
    }
    
    console.log(`\nRésumé:`);
    console.log(`- ${updatedCount} réservations mises à jour avec succès`);
    console.log(`- ${errorCount} réservations n'ont pas pu être mises à jour`);
    
  } catch (error) {
    console.error('Erreur lors de la correction des données:', error);
  } finally {
    await client.close();
    console.log('Déconnecté de MongoDB');
  }
}

// Exécuter le script
fixUserData()
  .then(() => console.log('Script terminé'))
  .catch(console.error); 