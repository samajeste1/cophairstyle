module.exports = {
  extends: 'next/core-web-vitals',
  rules: {
    // Désactiver les avertissements pour les apostrophes non échappées
    'react/no-unescaped-entities': 'off',
    
    // Désactiver les avertissements pour les dépendances manquantes dans useEffect
    'react-hooks/exhaustive-deps': 'warn',
    
    // Désactiver les avertissements pour l'utilisation de let au lieu de const
    'prefer-const': 'warn',
    
    // Désactiver les avertissements pour l'utilisation de <img> au lieu de <Image />
    '@next/next/no-img-element': 'warn'
  }
}; 