import { MongoClient } from 'mongodb';
import { DB_NAME } from '@/app/lib/config/database';

if (!process.env.MONGODB_URI) {
  throw new Error('Invalid/Missing environment variable: "MONGODB_URI"');
}

const uri = process.env.MONGODB_URI;
const options = {};

let client;
let clientPromise: Promise<MongoClient>;

if (process.env.NODE_ENV === 'development') {
  // En développement, utilisez une variable globale pour que la connexion hot-reload fonctionne
  let globalWithMongo = global as typeof globalThis & {
    _mongoClientPromise?: Promise<MongoClient>;
  };

  if (!globalWithMongo._mongoClientPromise) {
    client = new MongoClient(uri, options);
    globalWithMongo._mongoClientPromise = client.connect();
  }
  clientPromise = globalWithMongo._mongoClientPromise;
} else {
  // En production, il est préférable de ne pas utiliser une variable globale
  client = new MongoClient(uri, options);
  clientPromise = client.connect();
}

export default clientPromise;

// Fonction pour se connecter à la base de données et retourner le client et la base de données
export async function connectToDatabase() {
  try {
    console.log('Tentative de connexion à la base de données...');
    const client = await clientPromise;
    const db = client.db(DB_NAME);
    console.log('Connexion à la base de données réussie');
    
    // Afficher les collections disponibles pour le débogage
    const collections = await db.listCollections().toArray();
    console.log('Collections disponibles:', collections.map(c => c.name));
    
    return { client, db };
  } catch (error) {
    console.error('Erreur lors de la connexion à la base de données:', error);
    throw error;
  }
} 