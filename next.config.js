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
};

module.exports = nextConfig;
