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

async function recalculatePoints() {
  console.log('Démarrage du recalcul des points de fidélité...');
  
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
    
    // 2. Récupérer toutes les réservations complétées
    const completedBookings = await bookingsCollection.find({
      status: 'completed'
    }).toArray();
    console.log(`${completedBookings.length} réservations complétées trouvées`);
    
    // 3. Réinitialiser les points et l'historique des points pour tous les utilisateurs
    const resetResult = await usersCollection.updateMany(
      {},
      { $set: { points: 0, pointsHistory: [] } }
    );
    console.log(`Points réinitialisés pour ${resetResult.modifiedCount} utilisateurs`);
    
    // 4. Recalculer les points pour chaque réservation complétée
    let updatedUsers = 0;
    let totalPointsAdded = 0;
    
    for (const booking of completedBookings) {
      try {
        // Vérifier si la réservation a un userId et des points à attribuer
        if (!booking.userId || !booking.serviceDetails?.points) {
          console.log(`Réservation ${booking._id} ignorée: userId ou points manquants`);
          continue;
        }
        
        const userId = typeof booking.userId === 'string' 
          ? booking.userId 
          : booking.userId.toString();
        
        const points = booking.serviceDetails.points;
        const serviceName = booking.serviceDetails.name;
        
        // Créer l'entrée d'historique
        const historyEntry = {
          date: booking.completedAt || booking.updatedAt || new Date(),
          points: points,
          serviceId: booking.serviceId,
          serviceName: serviceName,
          bookingId: booking._id
        };
        
        // Mettre à jour l'utilisateur avec les points
        try {
          // Utiliser la commande directe de MongoDB pour éviter les problèmes de typage
          const updateCommand = {
            update: 'users',
            updates: [
              {
                q: { _id: new ObjectId(userId) },
                u: {
                  $inc: { points: points },
                  $push: {
                    pointsHistory: {
                      date: booking.completedAt || booking.updatedAt || new Date(),
                      points: points,
                      serviceId: booking.serviceId,
                      serviceName: serviceName,
                      bookingId: booking._id
                    }
                  }
                }
              }
            ]
          };
          
          const result = await db.command(updateCommand);
          
          if (result.nModified > 0) {
            updatedUsers++;
            totalPointsAdded += points;
            console.log(`${points} points attribués à l'utilisateur ${userId} pour le service ${serviceName}`);
          }
        } catch (updateError) {
          console.error(`Erreur lors de la mise à jour des points pour l'utilisateur ${userId}:`, updateError);
        }
      } catch (error) {
        console.error(`Erreur lors du traitement de la réservation ${booking._id}:`, error);
      }
    }
    
    // 5. Afficher les résultats
    console.log(`\nRésumé:`);
    console.log(`- ${updatedUsers} utilisateurs ont reçu des points`);
    console.log(`- ${totalPointsAdded} points attribués au total`);
    
    // 6. Afficher les points actuels de chaque utilisateur
    const updatedUsersList = await usersCollection.find({}, { projection: { name: 1, email: 1, points: 1 } }).toArray();
    console.log(`\nPoints actuels des utilisateurs:`);
    for (const user of updatedUsersList) {
      console.log(`- ${user.name} (${user.email}): ${user.points || 0} points`);
    }
    
  } catch (error) {
    console.error('Erreur lors du recalcul des points:', error);
  } finally {
    await client.close();
    console.log('Déconnecté de MongoDB');
  }
}

// Exécuter le script
recalculatePoints()
  .then(() => console.log('Script terminé'))
  .catch(console.error); 