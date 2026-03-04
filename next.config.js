// Annotation de type JSDoc pour activer l'autocomplétion de la configuration Next.js
/** @type {import('next').NextConfig} */
// Objet de configuration principal de Next.js
const nextConfig = {
  // Configuration du traitement des images dans Next.js
  images: {
    // Liste des domaines externes autorisés pour le chargement d'images
    domains: [
      'lh3.googleusercontent.com', // Domaine pour les images de profil Google (OAuth)
      'avatars.githubusercontent.com', // Domaine pour les avatars GitHub (OAuth)
      'platform-lookaside.fbsbx.com', // Domaine pour les images de profil Facebook (OAuth)
    ],
  },
  // Désactiver les source maps en production pour réduire la taille du bundle et protéger le code source
  productionBrowserSourceMaps: false,
  // Configuration personnalisée de Webpack pour ajouter un script de synchronisation post-build
  webpack: (config, { isServer }) => {
    // Exécuter le script de synchronisation uniquement côté serveur et en mode production
    if (isServer && process.env.NODE_ENV === 'production') {
      // Afficher un message de log indiquant le début de la synchronisation
      console.log('Build terminé, démarrage de la synchronisation des données...');
      // Importer le module child_process pour lancer un processus externe
      const { spawn } = require('child_process');
      // Lancer le script de synchronisation dans un processus séparé pour ne pas bloquer le build
      const syncProcess = spawn('node', ['scripts/deploy-sync.js'], {
        stdio: 'inherit', // Hériter des flux d'entrée/sortie du processus parent
        shell: true, // Utiliser le shell pour exécuter la commande
      });

      // Écouter la fin du processus de synchronisation et afficher le code de sortie
      syncProcess.on('close', (code) => {
        console.log(`Processus de synchronisation terminé avec le code: ${code}`);
      });
    }

    // Retourner la configuration webpack (modifiée ou non)
    return config;
  },
  // Configuration des en-têtes HTTP personnalisés pour les routes API
  async headers() {
    return [
      {
        // Appliquer ces en-têtes à toutes les routes commençant par /api/
        source: '/api/:path*',
        headers: [
          // Autoriser l'envoi des cookies et identifiants dans les requêtes CORS
          { key: 'Access-Control-Allow-Credentials', value: 'true' },
          // Autoriser toutes les origines (à restreindre en production pour la sécurité)
          { key: 'Access-Control-Allow-Origin', value: '*' },
          // Définir les méthodes HTTP autorisées pour les requêtes CORS
          { key: 'Access-Control-Allow-Methods', value: 'GET,DELETE,PATCH,POST,PUT' },
          // Définir les en-têtes autorisés dans les requêtes CORS
          { key: 'Access-Control-Allow-Headers', value: 'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version' },
        ],
      },
    ];
  },
  // Configuration des réécritures d'URL (rewrites) pour le routage interne
  async rewrites() {
    return [
      {
        // Réécrire les routes API vers elles-mêmes (utile pour la compatibilité de déploiement)
        source: '/api/:path*',
        destination: '/api/:path*',
      },
    ];
  },
};

// Exporter la configuration Next.js en tant que module CommonJS
module.exports = nextConfig;
