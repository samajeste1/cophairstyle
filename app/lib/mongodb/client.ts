import { MongoClient } from 'mongodb';

if (!process.env.MONGODB_URI) {
  throw new Error('Ajouter votre MongoDB URI dans .env.local');
}

const uri = process.env.MONGODB_URI;
const options = {};

let client: MongoClient;
let clientPromise: Promise<MongoClient>;

// Implémentation simple de cache en mémoire
const cache = new Map<string, { data: any; timestamp: number }>();
const CACHE_TTL = 60_000; // 1 minute en millisecondes

export async function getCachedData(key: string, fetchFn: () => Promise<any>) {
  const now = Date.now();
  const cached = cache.get(key);

  // Vérifier si les données sont en cache et valides
  if (cached && (now - cached.timestamp) < CACHE_TTL) {
    return cached.data;
  }

  // Si pas en cache ou expiré, récupérer les données
  const data = await fetchFn();
  cache.set(key, { data, timestamp: now });
  return data;
}

if (process.env.NODE_ENV === 'development') {
  // En développement, on utilise une variable globale pour éviter
  // de multiples connexions pendant le hot reload
  let globalWithMongo = global as typeof globalThis & {
    _mongoClientPromise?: Promise<MongoClient>;
  };

  if (!globalWithMongo._mongoClientPromise) {
    client = new MongoClient(uri, options);
    globalWithMongo._mongoClientPromise = client.connect();
  }
  clientPromise = globalWithMongo._mongoClientPromise;
} else {
  // En production, on crée une nouvelle connexion
  client = new MongoClient(uri, options);
  clientPromise = client.connect();
}

export default clientPromise; 