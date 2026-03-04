// Importation du client MongoDB depuis le package officiel 'mongodb'
import { MongoClient } from 'mongodb';

// Vérification que la variable d'environnement MONGODB_URI est bien définie
if (!process.env.MONGODB_URI) {
  // Si elle est absente, on affiche un message d'erreur indiquant d'ajouter l'URI dans .env.local
  throw new Error('Ajouter votre MongoDB URI dans .env.local');
}

// Récupération de l'URI de connexion MongoDB depuis les variables d'environnement
const uri = process.env.MONGODB_URI;
// Options de configuration du client MongoDB (vide par défaut)
const options = {};

// Déclaration de la variable typée pour l'instance du client MongoDB
let client: MongoClient;
// Déclaration de la promesse qui résoudra vers le client MongoDB connecté
let clientPromise: Promise<MongoClient>;

// Implémentation simple de cache en mémoire
// Utilisation d'une Map pour stocker les données en cache avec leur horodatage
const cache = new Map<string, { data: any; timestamp: number }>();
// Durée de vie du cache : 1 minute en millisecondes (60 000 ms)
const CACHE_TTL = 60_000; // 1 minute en millisecondes

// Fonction asynchrone pour récupérer des données en cache ou les charger si nécessaire
export async function getCachedData(key: string, fetchFn: () => Promise<any>) {
  // Récupération du timestamp actuel en millisecondes
  const now = Date.now();
  // Tentative de récupération des données depuis le cache via la clé
  const cached = cache.get(key);

  // Vérifier si les données sont en cache et valides (non expirées)
  if (cached && (now - cached.timestamp) < CACHE_TTL) {
    // Retourne les données du cache si elles sont encore valides
    return cached.data;
  }

  // Si pas en cache ou expiré, récupérer les données via la fonction de chargement
  const data = await fetchFn();
  // Stockage des nouvelles données dans le cache avec le timestamp actuel
  cache.set(key, { data, timestamp: now });
  // Retourne les données fraîchement chargées
  return data;
}

// Vérification si l'environnement est en mode développement
if (process.env.NODE_ENV === 'development') {
  // En développement, on utilise une variable globale pour éviter
  // de multiples connexions pendant le hot reload
  // Typage de la variable globale pour inclure la propriété _mongoClientPromise
  let globalWithMongo = global as typeof globalThis & {
    // Propriété optionnelle stockant la promesse de connexion MongoDB
    _mongoClientPromise?: Promise<MongoClient>;
  };

  // Si la promesse de connexion n'existe pas encore dans le cache global
  if (!globalWithMongo._mongoClientPromise) {
    // Création d'une nouvelle instance du client MongoDB
    client = new MongoClient(uri, options);
    // Connexion et stockage de la promesse dans la variable globale
    globalWithMongo._mongoClientPromise = client.connect();
  }
  // Récupération de la promesse de connexion depuis le cache global
  clientPromise = globalWithMongo._mongoClientPromise;
} else {
  // En production, on crée une nouvelle connexion sans cache global
  client = new MongoClient(uri, options);
  // Connexion au serveur MongoDB et stockage de la promesse
  clientPromise = client.connect();
}

// Exportation par défaut de la promesse de connexion MongoDB
export default clientPromise;
