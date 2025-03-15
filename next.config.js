/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    domains: [
      'lh3.googleusercontent.com', // Pour les images de profil Google
      'avatars.githubusercontent.com', // Pour GitHub si besoin
      'platform-lookaside.fbsbx.com', // Pour Facebook si besoin
    ],
  },
  productionBrowserSourceMaps: false,
  // Ajouter un hook post-build pour exécuter notre script de synchronisation
  webpack: (config, { isServer }) => {
    // Exécuter le script de synchronisation uniquement sur le serveur et en production
    if (isServer && process.env.NODE_ENV === 'production') {
      console.log('Build terminé, démarrage de la synchronisation des données...');
      // Utiliser un processus séparé pour ne pas bloquer le build
      const { spawn } = require('child_process');
      const syncProcess = spawn('node', ['scripts/deploy-sync.js'], {
        stdio: 'inherit',
        shell: true,
      });
      
      syncProcess.on('close', (code) => {
        console.log(`Processus de synchronisation terminé avec le code: ${code}`);
      });
    }
    
    return config;
  },
};

module.exports = nextConfig;
