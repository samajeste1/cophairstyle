// Importation du client MongoDB depuis le package officiel 'mongodb'
import { MongoClient } from 'mongodb';
// Importation du nom de la base de données depuis le fichier de configuration
import { DB_NAME } from '@/app/lib/config/database';

// Vérification que la variable d'environnement MONGODB_URI est bien définie
if (!process.env.MONGODB_URI) {
  // Si elle est absente, on lance une erreur pour empêcher le démarrage
  throw new Error('Invalid/Missing environment variable: "MONGODB_URI"');
}

// Récupération de l'URI de connexion MongoDB depuis les variables d'environnement
const uri = process.env.MONGODB_URI;
// Options de configuration du client MongoDB (vide par défaut)
const options = {};

// Déclaration de la variable pour l'instance du client MongoDB
let client;
// Déclaration de la promesse qui résoudra vers le client MongoDB connecté
let clientPromise: Promise<MongoClient>;

// Vérification si l'environnement est en mode développement
if (process.env.NODE_ENV === 'development') {
  // En développement, utilisez une variable globale pour que la connexion hot-reload fonctionne
  // Typage de la variable globale pour y ajouter la propriété _mongoClientPromise
  let globalWithMongo = global as typeof globalThis & {
    // Propriété optionnelle stockant la promesse de connexion MongoDB en cache global
    _mongoClientPromise?: Promise<MongoClient>;
  };

  // Si la promesse de connexion n'existe pas encore dans le cache global
  if (!globalWithMongo._mongoClientPromise) {
    // Création d'une nouvelle instance du client MongoDB avec l'URI et les options
    client = new MongoClient(uri, options);
    // Connexion au serveur et stockage de la promesse dans le cache global
    globalWithMongo._mongoClientPromise = client.connect();
  }
  // Récupération de la promesse de connexion depuis le cache global
  clientPromise = globalWithMongo._mongoClientPromise;
} else {
  // En production, il est préférable de ne pas utiliser une variable globale
  // Création d'une nouvelle instance du client MongoDB
  client = new MongoClient(uri, options);
  // Connexion au serveur MongoDB et stockage de la promesse
  clientPromise = client.connect();
}

// Exportation par défaut de la promesse de connexion MongoDB
export default clientPromise;

// Fonction pour se connecter à la base de données et retourner le client et la base de données
export async function connectToDatabase() {
  // Bloc try-catch pour gérer les erreurs de connexion
  try {
    // Affichage d'un message de log pour le débogage
    console.log('Tentative de connexion à la base de données...');
    // Attente de la résolution de la promesse de connexion
    const client = await clientPromise;
    // Récupération de la base de données spécifique via le nom configuré (DB_NAME)
    const db = client.db(DB_NAME);
    // Affichage d'un message de succès dans la console
    console.log('Connexion à la base de données réussie');

    // Afficher les collections disponibles pour le débogage
    // Récupération de la liste de toutes les collections dans la base de données
    const collections = await db.listCollections().toArray();
    // Affichage des noms des collections pour vérification
    console.log('Collections disponibles:', collections.map(c => c.name));

    // Retourne un objet contenant le client MongoDB et la base de données
    return { client, db };
  } catch (error) {
    // Affichage de l'erreur dans la console en cas d'échec
    console.error('Erreur lors de la connexion à la base de données:', error);
    // Propagation de l'erreur pour que l'appelant puisse la gérer
    throw error;
  }
}
