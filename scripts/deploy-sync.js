const { MongoClient, ObjectId } = require('mongodb');
const dotenv = require('dotenv');

// Charger les variables d'environnement
dotenv.config({ path: '.env.local' });

// Utiliser l'URI MongoDB de l'environnement
const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
  throw new Error('Veuillez définir la variable d\'environnement MONGODB_URI');
}

// Nom de la base de données
const DB_NAME = 'cophairstyle';

async function syncUserData(client) {
  try {
    console.log('Synchronisation des données utilisateur...');
    
    const db = client.db(DB_NAME);
    const bookingsCollection = db.collection('bookings');
    const usersCollection = db.collection('users');
    
    // 1. Mettre à jour les informations utilisateur dans les réservations
    const users = await usersCollection.find({}).toArray();
    console.log(`${users.length} utilisateurs trouvés pour la synchronisation`);
    
    let updatedBookings = 0;
    
    for (const user of users) {
      // Mettre à jour toutes les réservations de cet utilisateur
      const updateResult = await bookingsCollection.updateMany(
        { 
          $or: [
            { userId: user._id.toString() },
            { userEmail: user.email },
            { 'user.email': user.email }
          ]
        },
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
      
      updatedBookings += updateResult.modifiedCount;
    }
    
    console.log(`${updatedBookings} réservations mises à jour avec les informations utilisateur`);
    
    return true;
  } catch (error) {
    console.error('Erreur lors de la synchronisation des données utilisateur:', error);
    return false;
  }
}

async function recalculateUserPoints(client, userId) {
  try {
    console.log(`Recalcul des points pour l'utilisateur ${userId}...`);
    
    const db = client.db(DB_NAME);
    const bookingsCollection = db.collection('bookings');
    const usersCollection = db.collection('users');
    
    // Réinitialiser les points et l'historique des points pour cet utilisateur
    await usersCollection.updateOne(
      { _id: new ObjectId(userId) },
      { $set: { points: 0, pointsHistory: [] } }
    );
    
    // Récupérer toutes les réservations complétées de cet utilisateur
    const completedBookings = await bookingsCollection.find({
      userId: userId,
      status: 'completed'
    }).toArray();
    
    console.log(`${completedBookings.length} réservations complétées trouvées pour l'utilisateur`);
    
    let totalPointsAdded = 0;
    
    // Recalculer les points pour chaque réservation complétée
    for (const booking of completedBookings) {
      // Vérifier si la réservation a des points à attribuer
      if (!booking.serviceDetails?.points) {
        console.log(`Réservation ${booking._id} ignorée: points manquants`);
        continue;
      }
      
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
        totalPointsAdded += points;
      } catch (updateError) {
        console.error(`Erreur lors de la mise à jour des points pour l'utilisateur ${userId}:`, updateError);
      }
    }
    
    // Récupérer les points mis à jour
    const updatedUser = await usersCollection.findOne(
      { _id: new ObjectId(userId) },
      { projection: { name: 1, email: 1, points: 1 } }
    );
    
    console.log(`${totalPointsAdded} points attribués à l'utilisateur ${updatedUser?.name || userId}`);
    console.log(`Nouveaux points totaux: ${updatedUser?.points || 0}`);
    
    return true;
  } catch (error) {
    console.error(`Erreur lors du recalcul des points pour l'utilisateur ${userId}:`, error);
    return false;
  }
}

async function recalculateAllPoints(client) {
  try {
    console.log('Démarrage du recalcul des points pour tous les utilisateurs...');
    
    const db = client.db(DB_NAME);
    
    // Récupérer tous les utilisateurs
    const users = await db.collection('users').find({}).toArray();
    console.log(`${users.length} utilisateurs trouvés`);
    
    // Recalculer les points pour chaque utilisateur
    for (const user of users) {
      await recalculateUserPoints(client, user._id.toString());
    }
    
    console.log('Recalcul des points terminé avec succès');
    return true;
  } catch (error) {
    console.error('Erreur lors du recalcul des points:', error);
    return false;
  }
}

async function deploySyncData() {
  console.log('Démarrage de la synchronisation des données pour le déploiement...');
  
  // Créer une nouvelle connexion MongoDB
  const client = new MongoClient(MONGODB_URI);
  
  try {
    await client.connect();
    console.log('Connecté à MongoDB');
    
    // 1. Synchroniser les informations utilisateur
    await syncUserData(client);
    
    // 2. Recalculer les points pour tous les utilisateurs
    await recalculateAllPoints(client);
    
    console.log('Synchronisation des données pour le déploiement terminée avec succès');
  } catch (error) {
    console.error('Erreur lors de la synchronisation des données pour le déploiement:', error);
  } finally {
    await client.close();
    console.log('Déconnecté de MongoDB');
  }
}

// Exécuter le script
deploySyncData()
  .then(() => console.log('Script terminé'))
  .catch(console.error); 