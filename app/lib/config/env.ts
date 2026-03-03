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
export const config = {
  // Configuration de Stripe (paiements en ligne)
  stripe: {
    // Clé secrète Stripe (côté serveur uniquement, jamais exposée au client)
    secretKey: process.env.STRIPE_SECRET_KEY!,
    // Clé publique Stripe (exposée au client pour le formulaire de paiement)
    publicKey: process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!,
    // Version de l'API Stripe utilisée (fixée pour garantir la compatibilité)
    apiVersion: '2025-02-24.acacia' as const,
    // Secret du webhook Stripe pour vérifier l'authenticité des événements
    webhookSecret: process.env.STRIPE_WEBHOOK_SECRET!,
  },

  // Configuration de l'authentification
  auth: {
    // Configuration OAuth Google (connexion via compte Google)
    google: {
      // ID client Google OAuth (identifie l'application auprès de Google)
      clientId: process.env.GOOGLE_CLIENT_ID!,
      // Secret client Google OAuth (authentifie l'application)
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    },
    // Configuration NextAuth (gestion des sessions et JWT)
    nextAuth: {
      // Secret utilisé pour signer les tokens JWT et chiffrer les sessions
      secret: process.env.NEXTAUTH_SECRET!,
      // URL de base de l'application (utilisée pour les callbacks OAuth)
      url: process.env.NEXTAUTH_URL!,
    },
  },

  // Configuration de MongoDB (base de données)
  mongodb: {
    // URI de connexion MongoDB (contient l'hôte, le port, les identifiants)
    uri: process.env.MONGODB_URI!,
  },

  // Configuration de l'envoi d'emails (SMTP Gmail)
  email: {
    // Adresse Gmail utilisée pour envoyer les emails
    serverUser: process.env.EMAIL_SERVER_USER!,
    // Mot de passe d'application Gmail (généré dans les paramètres Google)
    serverPassword: process.env.EMAIL_SERVER_PASSWORD!,
    // Adresse d'expéditeur affichée dans les emails (format: "Nom <email>")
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

// Parcours de chaque catégorie de configuration (stripe, auth, mongodb, email)
Object.entries(config).forEach(([key, value]) => {
  // Parcours de chaque variable dans la catégorie
  Object.entries(value).forEach(([subKey, subValue]) => {
    // Si la valeur est undefined ou vide, lever une erreur descriptive
    if (!subValue) {
      throw new Error(`Missing environment variable: ${key}.${subKey}`);
    }
  });
});
