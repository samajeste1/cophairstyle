// ============================================================================
// env.ts - Configuration centralisée des variables d'environnement
// Ce fichier regroupe toutes les variables d'environnement nécessaires
// au fonctionnement de l'application et vérifie qu'elles sont bien définies
// au démarrage. Si une variable manque, une erreur est levée immédiatement.
// ============================================================================

/**
 * Objet de configuration centralisé regroupant toutes les variables
 * d'environnement du projet, organisées par domaine fonctionnel.
 * Le '!' (non-null assertion) indique à TypeScript que la valeur sera
 * vérifiée à l'exécution par la validation ci-dessous.
 */
// Export de l'objet de configuration principal contenant toutes les variables d'environnement
export const config = {
  // Section de configuration pour Stripe (gestion des paiements en ligne)
  stripe: {
    // Clé secrète Stripe utilisée côté serveur pour authentifier les requêtes API (ne jamais exposer au client)
    secretKey: process.env.STRIPE_SECRET_KEY!,
    // Clé publique Stripe utilisée côté client pour initialiser le formulaire de paiement
    publicKey: process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!,
    // Version de l'API Stripe figée pour garantir la compatibilité et éviter les changements imprévus
    apiVersion: '2025-02-24.acacia' as const,
    // Secret du webhook Stripe utilisé pour vérifier la signature des événements reçus (sécurité)
    webhookSecret: process.env.STRIPE_WEBHOOK_SECRET!,
  },

  // Section de configuration pour l'authentification des utilisateurs
  auth: {
    // Sous-section pour la connexion via compte Google (OAuth 2.0)
    google: {
      // Identifiant client Google OAuth qui identifie l'application auprès des serveurs Google
      clientId: process.env.GOOGLE_CLIENT_ID!,
      // Secret client Google OAuth qui authentifie l'application lors de l'échange de tokens
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    },
    // Sous-section pour NextAuth (bibliothèque de gestion des sessions et de l'authentification)
    nextAuth: {
      // Secret cryptographique utilisé pour signer les tokens JWT et chiffrer les cookies de session
      secret: process.env.NEXTAUTH_SECRET!,
      // URL de base de l'application utilisée par NextAuth pour construire les URLs de callback OAuth
      url: process.env.NEXTAUTH_URL!,
    },
  },

  // Section de configuration pour la base de données MongoDB
  mongodb: {
    // URI de connexion MongoDB contenant le protocole, les identifiants, l'hôte, le port et les options
    uri: process.env.MONGODB_URI!,
  },

  // Section de configuration pour le service d'envoi d'emails via SMTP Gmail
  email: {
    // Adresse email Gmail utilisée comme identifiant pour se connecter au serveur SMTP
    serverUser: process.env.EMAIL_SERVER_USER!,
    // Mot de passe d'application Gmail généré depuis les paramètres de sécurité Google (pas le mot de passe principal)
    serverPassword: process.env.EMAIL_SERVER_PASSWORD!,
    // Adresse d'expéditeur affichée dans les emails envoyés (format typique : "Nom <email@gmail.com>")
    from: process.env.EMAIL_FROM!,
  },
};

// ============================================================================
// VALIDATION DES VARIABLES D'ENVIRONNEMENT AU DÉMARRAGE
// Parcourt toutes les variables de configuration et lève une erreur
// si l'une d'entre elles est manquante. Cela permet de détecter les
// problèmes de configuration immédiatement au lieu de les découvrir
// à l'exécution lors d'un appel API.
// ============================================================================

// Parcours de chaque catégorie de configuration (stripe, auth, mongodb, email) sous forme de paires [clé, valeur]
Object.entries(config).forEach(([key, value]) => {
  // Parcours de chaque variable individuelle à l'intérieur de la catégorie
  Object.entries(value).forEach(([subKey, subValue]) => {
    // Vérification que la valeur n'est ni undefined, ni null, ni une chaîne vide
    if (!subValue) {
      // Si la variable est manquante, lever une erreur descriptive avec le chemin complet de la variable
      throw new Error(`Missing environment variable: ${key}.${subKey}`);
    }
  });
});
