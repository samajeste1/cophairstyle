const { MongoClient } = require('mongodb');
const dotenv = require('dotenv');
import clientPromise from '../app/lib/mongodb/client';
import { DB_NAME } from '../app/lib/config/database';

// Charger les variables d'environnement
dotenv.config({ path: '.env.local' });

async function main() {
  if (!process.env.MONGODB_URI) {
    console.error('❌ MONGODB_URI manquant dans .env.local');
    process.exit(1);
  }

  console.log('🔄 Démarrage de la migration des réservations...');

  try {
    // Connexion à MongoDB
    const client = await clientPromise;
    const db = client.db(DB_NAME);
    const bookingsCollection = db.collection('bookings');

    console.log('✅ Connecté à la base de données');

    // 1. Sauvegarder l'état actuel (optionnel mais recommandé)
    console.log('📦 Création d\'une sauvegarde des réservations...');
    const backup = await bookingsCollection.find({}).toArray();
    await db.collection('bookings_backup').insertMany(backup);
    console.log(`✅ Sauvegarde créée avec ${backup.length} réservations`);

    // 2. Mettre à jour les statuts
    console.log('🔄 Mise à jour des statuts...');

    // Mettre à jour 'confirmed' vers 'completed'
    const confirmedResult = await bookingsCollection.updateMany(
      { status: 'confirmed' },
      { $set: { status: 'completed' } }
    );

    // Les réservations 'pending' restent 'pending'
    // Les réservations 'cancelled' seront mises en 'pending' si la date est future
    const now = new Date();
    const cancelledResult = await bookingsCollection.updateMany(
      { 
        status: 'cancelled',
        $expr: {
          $gt: [
            { $dateFromString: { dateString: '$date' } },
            now
          ]
        }
      },
      { $set: { status: 'pending' } }
    );

    // Statistiques de la migration
    const stats = {
      confirmed: confirmedResult.modifiedCount,
      cancelled: cancelledResult.modifiedCount,
      total: await bookingsCollection.countDocuments()
    };

    console.log('\n📊 Résultats de la migration :');
    console.log(`- ${stats.confirmed} réservations 'confirmed' → 'completed'`);
    console.log(`- ${stats.cancelled} réservations 'cancelled' → 'pending'`);
    console.log(`- Total des réservations : ${stats.total}`);

    // Vérification finale
    const finalCheck = await bookingsCollection.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]).toArray();

    console.log('\n📊 État final des réservations :');
    finalCheck.forEach(status => {
      console.log(`- ${status._id}: ${status.count}`);
    });

    await client.close();
    console.log('\n✅ Migration terminée avec succès !');

  } catch (error) {
    console.error('❌ Erreur pendant la migration :', error);
    process.exit(1);
  }
}

main(); 