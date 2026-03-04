// Importation du type Config de Tailwind CSS pour le typage TypeScript de la configuration
import type { Config } from "tailwindcss";

// Objet de configuration principal de Tailwind CSS (version TypeScript)
const config: Config = {
  // Définition des chemins vers les fichiers contenant des classes Tailwind (pour le tree-shaking CSS)
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}", // Tous les fichiers dans le dossier pages
    "./components/**/*.{js,ts,jsx,tsx,mdx}", // Tous les fichiers dans le dossier components
    "./app/**/*.{js,ts,jsx,tsx,mdx}", // Tous les fichiers dans le dossier app (App Router)
  ],
  // Extension du thème par défaut de Tailwind CSS
  theme: {
    extend: {
      // Définition des couleurs personnalisées du salon
      colors: {
        primary: "#1a237e", // Bleu foncé professionnel pour les éléments principaux
        secondary: "#ffd700", // Or pour donner un aspect premium et luxueux
        accent: "#4a90e2", // Bleu clair pour les éléments d'accentuation et les interactions
      },
    },
  },
  // Liste des plugins Tailwind CSS (aucun plugin supplémentaire utilisé)
  plugins: [],
};
// Exportation de la configuration par défaut
export default config;
