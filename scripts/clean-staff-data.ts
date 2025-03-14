import { config } from 'dotenv';
import { MongoClient } from 'mongodb';
import clientPromise from '../app/lib/mongodb/client';
import { DB_NAME } from '../app/lib/config/database';

// Charger les variables d'environnement depuis .env.local
config({ path: '.env.local' });

async function cleanDatabase() {
  console.log('🔄 Démarrage du nettoyage complet de la base de données...');

  try {
    const client = await clientPromise;
    console.log('✅ Connecté à la base de données');

    const db = client.db(DB_NAME);

    // Supprimer toutes les données d'authentification
    await db.collection("users").deleteMany({});
    await db.collection("accounts").deleteMany({});
    await db.collection("sessions").deleteMany({});
    await db.collection("verification_tokens").deleteMany({});

    console.log('✅ Toutes les données d\'authentification ont été supprimées');

    await client.close();
    console.log('✅ Nettoyage terminé avec succès !');
  } catch (error) {
    console.error('❌ Erreur lors du nettoyage:', error);
    process.exit(1);
  }
}

cleanDatabase();