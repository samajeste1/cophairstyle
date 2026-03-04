// Configuration principale de Tailwind CSS (version JavaScript avec plus de personnalisations)
module.exports = {
  // Définition des chemins vers les fichiers contenant des classes Tailwind (pour le tree-shaking CSS)
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}', // Tous les fichiers dans le dossier pages
    './components/**/*.{js,ts,jsx,tsx,mdx}', // Tous les fichiers dans le dossier components
    './app/**/*.{js,ts,jsx,tsx,mdx}', // Tous les fichiers dans le dossier app (App Router)
  ],
  // Extension du thème par défaut de Tailwind CSS avec les styles personnalisés du salon
  theme: {
    extend: {
      // Palette de couleurs personnalisées avec variantes (clair, par défaut, sombre)
      colors: {
        // Couleur principale : bleu très foncé avec des variantes
        primary: {
          DEFAULT: '#1e1e2f', // Bleu foncé par défaut pour les éléments principaux
          light: '#2d2d44', // Variante claire du bleu foncé
          dark: '#0f0f1a', // Variante très sombre du bleu foncé
        },
        // Couleur secondaire : doré pour l'aspect premium
        secondary: {
          DEFAULT: '#d4af37', // Doré par défaut pour les accents luxueux
          light: '#f1d875', // Variante claire du doré
          dark: '#9c7c38', // Variante sombre du doré
        },
        // Couleurs de fond avec variantes
        background: {
          light: '#f8f8fa', // Fond clair pour les sections secondaires
          DEFAULT: '#ffffff', // Fond blanc par défaut
          dark: '#0f0f1a', // Fond sombre pour le mode sombre ou les sections contrastées
        },
        // Couleur de succès (vert) pour les messages de confirmation
        success: '#2e7d32',
        // Couleur d'erreur (rouge) pour les messages d'erreur
        error: '#c62828',
        // Couleur d'avertissement (jaune foncé) pour les messages d'attention
        warning: '#f57f17',
      },
      // Familles de polices personnalisées
      fontFamily: {
        // Police sans-serif principale : Montserrat avec des polices de secours
        sans: ['Montserrat', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        // Police serif décorative : Playfair Display pour les titres élégants
        serif: ['Playfair Display', 'ui-serif', 'Georgia', 'serif'],
      },
      // Ombres personnalisées pour le style luxueux
      boxShadow: {
        // Ombre subtile pour les éléments au repos
        'luxury': '0 4px 20px rgba(0, 0, 0, 0.05)',
        // Ombre plus prononcée pour les éléments au survol
        'luxury-hover': '0 8px 30px rgba(0, 0, 0, 0.1)',
      },
      // Images de fond personnalisées
      backgroundImage: {
        // Dégradé radial personnalisé
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        // Dégradé conique personnalisé
        'gradient-conic': 'conic-gradient(from 180deg at 50% 50%, var(--tw-gradient-stops))',
        // Motif SVG de luxe avec des croix dorées semi-transparentes
        'luxury-pattern': "url(\"data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23d4af37' fill-opacity='0.05'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E\")",
      },
    },
  },
  // Liste des plugins Tailwind CSS (aucun plugin supplémentaire utilisé)
  plugins: [],
}
