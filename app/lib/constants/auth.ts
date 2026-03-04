/**
 * Constantes pour les composants d'authentification
 */

// Messages d'erreur
// Objet contenant tous les messages d'erreur d'authentification en français
export const AUTH_ERRORS = {
  // Message affiché lorsque l'email ou le mot de passe est incorrect
  INVALID_CREDENTIALS: 'Email ou mot de passe incorrect',
  // Message affiché lorsque l'utilisateur n'a pas encore vérifié son email
  EMAIL_NOT_VERIFIED: 'Veuillez vérifier votre email avant de vous connecter',
  // Message affiché lorsque le token de réinitialisation est manquant dans l'URL
  MISSING_TOKEN: 'Token de réinitialisation manquant. Veuillez réessayer ou demander un nouveau lien.',
  // Message affiché lorsque le lien de réinitialisation a expiré
  EXPIRED_TOKEN: 'Le lien de réinitialisation a expiré',
  // Message affiché lorsque le token est invalide ou a expiré
  INVALID_TOKEN: 'Token invalide ou expiré',
  // Message d'erreur générique pour les cas non spécifiques
  GENERAL_ERROR: 'Une erreur est survenue. Veuillez réessayer.',
};

// Messages de succès
// Objet contenant tous les messages de succès d'authentification en français
export const AUTH_SUCCESS = {
  // Message affiché après une réinitialisation de mot de passe réussie
  PASSWORD_RESET: 'Mot de passe réinitialisé avec succès!',
  // Message affiché après l'envoi du lien de réinitialisation (volontairement vague pour la sécurité)
  RESET_EMAIL_SENT: 'Si votre email est enregistré, vous recevrez un lien de réinitialisation de mot de passe.',
  // Message affiché après une inscription réussie
  REGISTRATION_SUCCESS: 'Inscription réussie! Veuillez vérifier votre email pour activer votre compte.',
};

// Routes
// Objet contenant les chemins URL des pages d'authentification
export const AUTH_ROUTES = {
  // Route vers la page de connexion
  SIGN_IN: '/auth/signin',
  // Route vers la page d'inscription
  REGISTER: '/auth/register',
  // Route vers la page de mot de passe oublié
  FORGOT_PASSWORD: '/auth/forgot-password',
  // Route vers la page de réinitialisation du mot de passe
  RESET_PASSWORD: '/auth/reset-password',
  // Route vers la page de vérification de la demande
  VERIFY_REQUEST: '/auth/verify-request',
};

// Délais
// Objet contenant les délais en millisecondes pour les redirections automatiques
export const AUTH_TIMEOUTS = {
  // Délai de redirection après une action réussie (3 secondes)
  REDIRECT_AFTER_SUCCESS: 3000,
  // Délai de redirection après une inscription réussie (2 secondes)
  REDIRECT_AFTER_REGISTRATION: 2000,
};

// Textes des boutons
// Objet contenant les libellés des boutons d'authentification en français
export const AUTH_BUTTON_TEXT = {
  // Texte du bouton de connexion
  SIGN_IN: 'Se connecter',
  // Texte du bouton d'inscription
  REGISTER: 'S\'inscrire',
  // Texte du bouton de réinitialisation du mot de passe
  RESET_PASSWORD: 'Réinitialiser le mot de passe',
  // Texte du bouton d'envoi du lien de réinitialisation
  SEND_RESET_LINK: 'Envoyer le lien de réinitialisation',
  // Texte du bouton de connexion via Google
  CONTINUE_WITH_GOOGLE: 'Continuer avec Google',
  // Texte du bouton de connexion via Apple
  CONTINUE_WITH_APPLE: 'Continuer avec Apple',
};

// Textes des titres et sous-titres
// Objet contenant les titres et sous-titres des pages d'authentification en français
export const AUTH_TITLES = {
  // Titre de la page de connexion
  SIGN_IN: 'Connectez-vous à votre compte',
  // Titre de la page d'inscription
  REGISTER: 'Créer un compte',
  // Sous-titre de la page d'inscription
  REGISTER_SUBTITLE: 'Rejoignez-nous pour profiter de nos services de Coiffure haut de gamme',
  // Titre de la page de mot de passe oublié
  FORGOT_PASSWORD: 'Réinitialisation du mot de passe',
  // Sous-titre de la page de mot de passe oublié
  FORGOT_PASSWORD_SUBTITLE: 'Saisissez votre adresse email pour recevoir un lien de réinitialisation',
  // Titre de la page de réinitialisation du mot de passe
  RESET_PASSWORD: 'Réinitialisation du mot de passe',
  // Sous-titre de la page de réinitialisation du mot de passe
  RESET_PASSWORD_SUBTITLE: 'Créez un nouveau mot de passe sécurisé',
};

// Textes des liens
// Objet contenant les libellés des liens de navigation d'authentification en français
export const AUTH_LINKS = {
  // Texte du lien vers la page de mot de passe oublié
  FORGOT_PASSWORD: 'Mot de passe oublié ?',
  // Texte du lien de retour vers la page de connexion
  BACK_TO_SIGN_IN: 'Retour à la connexion',
  // Texte affiché avant le lien de connexion sur la page d'inscription
  ALREADY_HAVE_ACCOUNT: 'Vous avez déjà un compte ?',
  // Texte du lien de connexion
  SIGN_IN: 'Connectez-vous',
  // Texte affiché avant le lien d'inscription sur la page de connexion
  DONT_HAVE_ACCOUNT: 'Vous n\'avez pas de compte ?',
  // Texte du lien d'inscription
  REGISTER: 'Inscrivez-vous',
  // Texte du lien pour demander un nouveau lien de réinitialisation
  REQUEST_NEW_LINK: 'Demander un nouveau lien',
};

// Placeholders
// Objet contenant les textes d'aide (placeholders) pour les champs de formulaire
export const AUTH_PLACEHOLDERS = {
  // Placeholder du champ email
  EMAIL: 'votre@email.com',
  // Placeholder du champ nom
  NAME: 'Votre nom',
};

// Libellés des champs
// Objet contenant les libellés (labels) des champs de formulaire d'authentification
export const AUTH_LABELS = {
  // Libellé du champ email
  EMAIL: 'Email',
  // Libellé du champ mot de passe
  PASSWORD: 'Mot de passe',
  // Libellé du champ nouveau mot de passe
  NEW_PASSWORD: 'Nouveau mot de passe',
  // Libellé du champ de confirmation du mot de passe
  CONFIRM_PASSWORD: 'Confirmer le mot de passe',
  // Libellé du champ nom complet
  NAME: 'Nom complet',
};

// Exportation par défaut de tous les objets de constantes regroupés
export default {
  // Constantes des messages d'erreur
  AUTH_ERRORS,
  // Constantes des messages de succès
  AUTH_SUCCESS,
  // Constantes des routes d'authentification
  AUTH_ROUTES,
  // Constantes des délais de redirection
  AUTH_TIMEOUTS,
  // Constantes des textes de boutons
  AUTH_BUTTON_TEXT,
  // Constantes des titres et sous-titres
  AUTH_TITLES,
  // Constantes des textes de liens
  AUTH_LINKS,
  // Constantes des placeholders
  AUTH_PLACEHOLDERS,
  // Constantes des libellés de champs
  AUTH_LABELS,
};
