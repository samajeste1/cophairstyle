// Importation du client MongoDB depuis le package officiel 'mongodb'
import { MongoClient } from 'mongodb'

// Vérification que la variable d'environnement MONGODB_URI est bien définie
if (!process.env.MONGODB_URI) {
  // Si elle est absente, on lance une erreur pour empêcher le démarrage de l'application
  throw new Error('Invalid/Missing environment variable: "MONGODB_URI"')
}

// Récupération de l'URI de connexion MongoDB depuis les variables d'environnement
const uri = process.env.MONGODB_URI
// Options de configuration du client MongoDB (vide par défaut, utilise les options par défaut)
const options = {}

// Déclaration de la variable qui contiendra l'instance du client MongoDB
let client
// Déclaration de la promesse qui résoudra vers le client MongoDB une fois connecté
let clientPromise: Promise<MongoClient>

// Vérification si l'environnement est en mode développement
if (process.env.NODE_ENV === 'development') {
  // En développement, utilisez une variable globale pour que la connexion hot-reload fonctionne
  // Typage de la variable globale pour y ajouter la propriété _mongoClientPromise
  let globalWithMongo = global as typeof globalThis & {
    // Propriété optionnelle qui stocke la promesse de connexion MongoDB
    _mongoClientPromise?: Promise<MongoClient>
  }

  // Si la promesse de connexion n'existe pas encore dans le cache global
  if (!globalWithMongo._mongoClientPromise) {
    // Création d'une nouvelle instance du client MongoDB avec l'URI et les options
    client = new MongoClient(uri, options)
    // Connexion au serveur MongoDB et stockage de la promesse dans le cache global
    globalWithMongo._mongoClientPromise = client.connect()
  }
  // Récupération de la promesse de connexion depuis le cache global
  clientPromise = globalWithMongo._mongoClientPromise
} else {
  // En production, il est préférable de ne pas utiliser une variable globale
  // Création d'une nouvelle instance du client MongoDB
  client = new MongoClient(uri, options)
  // Connexion au serveur MongoDB et stockage de la promesse
  clientPromise = client.connect()
}

// Exportation par défaut de la promesse de connexion MongoDB pour utilisation dans toute l'application
export default clientPromise
