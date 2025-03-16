/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    serverActions: true,
  },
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
  async headers() {
    return [
      {
        source: '/api/:path*',
        headers: [
          { key: 'Access-Control-Allow-Credentials', value: 'true' },
          { key: 'Access-Control-Allow-Origin', value: '*' },
          { key: 'Access-Control-Allow-Methods', value: 'GET,DELETE,PATCH,POST,PUT' },
          { key: 'Access-Control-Allow-Headers', value: 'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version' },
        ],
      },
    ];
  },
  async rewrites() {
    return [
      {
        source: '/api/:path*',
        destination: '/api/:path*',
      },
    ];
  },
};

module.exports = nextConfig;
