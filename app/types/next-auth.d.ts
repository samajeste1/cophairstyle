// Importation du module next-auth pour pouvoir l'augmenter avec des types personnalisés
import 'next-auth';

// Déclaration de module pour augmenter les types par défaut de NextAuth
declare module 'next-auth' {
  // Augmentation de l'interface Session pour ajouter des propriétés personnalisées
  interface Session {
    // Redéfinition de l'objet user dans la session avec des champs supplémentaires
    user: {
      // Le nom de l'utilisateur (optionnel, peut être null)
      name?: string | null;
      // L'adresse email de l'utilisateur (optionnel, peut être null)
      email?: string | null;
      // L'URL de la photo de profil (optionnel, peut être null)
      image?: string | null;
      // Indique si l'utilisateur fait partie du personnel du salon (optionnel)
      isStaff?: boolean;
    };
  }
}

// Déclaration de module pour augmenter les types JWT de NextAuth
declare module 'next-auth/jwt' {
  // Augmentation de l'interface JWT pour ajouter le champ isStaff au token
  interface JWT {
    // Indique si l'utilisateur est un membre du personnel, stocké dans le token JWT (optionnel)
    isStaff?: boolean;
  }
}
