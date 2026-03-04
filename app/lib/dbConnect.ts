// Importation de mongoose, l'ODM (Object Document Mapper) pour MongoDB
import mongoose from 'mongoose';

// Récupération de l'URI de connexion MongoDB depuis les variables d'environnement
const MONGODB_URI = process.env.MONGODB_URI;

// Vérification que la variable d'environnement MONGODB_URI est bien définie
if (!MONGODB_URI) {
  // Si elle est absente, on lance une erreur avec un message explicatif
  throw new Error(
    'Veuillez définir la variable d\'environnement MONGODB_URI dans votre fichier .env.local'
  );
}

// Récupération du cache de connexion mongoose depuis la variable globale
let cached = global.mongoose;

// Si le cache n'existe pas encore, initialisation avec des valeurs nulles
if (!cached) {
  // Création de l'objet cache avec conn (connexion) et promise à null
  cached = global.mongoose = { conn: null, promise: null };
}

// Fonction asynchrone pour se connecter à MongoDB via Mongoose
async function dbConnect() {
  // Si une connexion en cache existe déjà, la réutiliser
  if (cached.conn) {
    // Affichage d'un message indiquant l'utilisation du cache
    console.log('Utilisation de la connexion en cache');
    // Retourne la connexion en cache
    return cached.conn;
  }

  // Si aucune promesse de connexion n'est en cours
  if (!cached.promise) {
    // Configuration des options de connexion Mongoose
    const opts = {
      // Désactivation du buffering des commandes (les erreurs sont immédiates si non connecté)
      bufferCommands: false,
      // Taille maximale du pool de connexions
      maxPoolSize: 10,
      // Délai maximum pour la sélection du serveur (5 secondes)
      serverSelectionTimeoutMS: 5000,
      // Délai maximum pour les opérations sur les sockets (45 secondes)
      socketTimeoutMS: 45000,
    };

    // Affichage d'un message de log pour la tentative de connexion
    console.log('Tentative de connexion à MongoDB...');
    // Connexion à MongoDB avec l'URI et les options, stockage de la promesse dans le cache
    cached.promise = mongoose.connect(MONGODB_URI!, opts)
      // Callback exécuté en cas de connexion réussie
      .then((mongoose) => {
        // Affichage d'un message de succès
        console.log('Connexion MongoDB établie avec succès');
        // Écoute de l'événement 'error' sur la connexion pour les erreurs futures
        mongoose.connection.on('error', (err) => {
          // Affichage de l'erreur MongoDB dans la console
          console.error('Erreur MongoDB:', err);
        });
        // Écoute de l'événement 'disconnected' pour détecter les déconnexions
        mongoose.connection.on('disconnected', () => {
          // Affichage d'un message de déconnexion
          console.log('MongoDB déconnecté');
          // Réinitialisation de la connexion en cache
          cached.conn = null;
          // Réinitialisation de la promesse en cache pour permettre une reconnexion
          cached.promise = null;
        });
        // Retourne l'instance mongoose connectée
        return mongoose;
      })
      // Callback exécuté en cas d'erreur de connexion
      .catch((error) => {
        // Affichage de l'erreur de connexion dans la console
        console.error('Erreur de connexion à MongoDB:', error);
        // Réinitialisation de la promesse pour permettre une nouvelle tentative
        cached.promise = null;
        // Propagation de l'erreur
        throw error;
      });
  }

  // Bloc try-catch pour gérer les erreurs lors de la résolution de la promesse
  try {
    // Attente de la résolution de la promesse de connexion et stockage dans le cache
    cached.conn = await cached.promise;
  } catch (e) {
    // Affichage de l'erreur dans la console
    console.error('Erreur lors de la connexion à MongoDB:', e);
    // Réinitialisation de la promesse en cache pour permettre une nouvelle tentative
    cached.promise = null;
    // Propagation de l'erreur
    throw e;
  }

  // Retourne la connexion mongoose établie
  return cached.conn;
}

// Exportation par défaut de la fonction dbConnect pour utilisation dans toute l'application
export default dbConnect;
