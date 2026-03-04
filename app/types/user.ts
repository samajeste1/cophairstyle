// Interface TypeScript définissant la structure du profil utilisateur
export interface UserProfile {
  // Identifiant unique de l'utilisateur dans la base de données
  userId: string;
  // Adresse email de l'utilisateur
  email: string;
  // Nom complet de l'utilisateur
  name: string;
  // URL de la photo de profil de l'utilisateur
  picture: string;
  // Le fournisseur d'authentification utilisé (ex: "credentials", "google", "github")
  authProvider: string;
  // L'identifiant unique de l'utilisateur chez le fournisseur d'authentification
  authProviderId: string;
  // Numéro de téléphone de l'utilisateur (optionnel)
  phoneNumber?: string;
  // Langue préférée de l'utilisateur (optionnel, ex: "fr", "en")
  preferredLanguage?: string;
  // Adresse postale de l'utilisateur (optionnel)
  address?: {
    // Nom de la rue et numéro (optionnel)
    street?: string;
    // Ville (optionnel)
    city?: string;
    // Code postal (optionnel)
    postalCode?: string;
    // Pays (optionnel)
    country?: string;
  };
  // Préférences de communication de l'utilisateur (optionnel)
  preferences?: {
    // Indique si l'utilisateur souhaite recevoir des notifications
    notifications: boolean;
    // Indique si l'utilisateur est abonné à la newsletter
    newsletter: boolean;
  };
  // Date de création du compte utilisateur
  createdAt: Date;
  // Date de la dernière modification du profil
  updatedAt: Date;
  // Date de la dernière connexion de l'utilisateur
  lastLoginAt: Date;
}
