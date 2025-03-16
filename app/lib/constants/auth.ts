/**
 * Constantes pour les composants d'authentification
 */

// Messages d'erreur
export const AUTH_ERRORS = {
  INVALID_CREDENTIALS: 'Email ou mot de passe incorrect',
  EMAIL_NOT_VERIFIED: 'Veuillez vérifier votre email avant de vous connecter',
  MISSING_TOKEN: 'Token de réinitialisation manquant. Veuillez réessayer ou demander un nouveau lien.',
  EXPIRED_TOKEN: 'Le lien de réinitialisation a expiré',
  INVALID_TOKEN: 'Token invalide ou expiré',
  GENERAL_ERROR: 'Une erreur est survenue. Veuillez réessayer.',
};

// Messages de succès
export const AUTH_SUCCESS = {
  PASSWORD_RESET: 'Mot de passe réinitialisé avec succès!',
  RESET_EMAIL_SENT: 'Si votre email est enregistré, vous recevrez un lien de réinitialisation de mot de passe.',
  REGISTRATION_SUCCESS: 'Inscription réussie! Veuillez vérifier votre email pour activer votre compte.',
};

// Routes
export const AUTH_ROUTES = {
  SIGN_IN: '/auth/signin',
  REGISTER: '/auth/register',
  FORGOT_PASSWORD: '/auth/forgot-password',
  RESET_PASSWORD: '/auth/reset-password',
  VERIFY_REQUEST: '/auth/verify-request',
};

// Délais
export const AUTH_TIMEOUTS = {
  REDIRECT_AFTER_SUCCESS: 3000,
  REDIRECT_AFTER_REGISTRATION: 2000,
};

// Textes des boutons
export const AUTH_BUTTON_TEXT = {
  SIGN_IN: 'Se connecter',
  REGISTER: 'S\'inscrire',
  RESET_PASSWORD: 'Réinitialiser le mot de passe',
  SEND_RESET_LINK: 'Envoyer le lien de réinitialisation',
  CONTINUE_WITH_GOOGLE: 'Continuer avec Google',
  CONTINUE_WITH_APPLE: 'Continuer avec Apple',
};

// Textes des titres et sous-titres
export const AUTH_TITLES = {
  SIGN_IN: 'Connectez-vous à votre compte',
  REGISTER: 'Créer un compte',
  REGISTER_SUBTITLE: 'Rejoignez-nous pour profiter de nos services de Coiffure haut de gamme',
  FORGOT_PASSWORD: 'Réinitialisation du mot de passe',
  FORGOT_PASSWORD_SUBTITLE: 'Saisissez votre adresse email pour recevoir un lien de réinitialisation',
  RESET_PASSWORD: 'Réinitialisation du mot de passe',
  RESET_PASSWORD_SUBTITLE: 'Créez un nouveau mot de passe sécurisé',
};

// Textes des liens
export const AUTH_LINKS = {
  FORGOT_PASSWORD: 'Mot de passe oublié ?',
  BACK_TO_SIGN_IN: 'Retour à la connexion',
  ALREADY_HAVE_ACCOUNT: 'Vous avez déjà un compte ?',
  SIGN_IN: 'Connectez-vous',
  DONT_HAVE_ACCOUNT: 'Vous n\'avez pas de compte ?',
  REGISTER: 'Inscrivez-vous',
  REQUEST_NEW_LINK: 'Demander un nouveau lien',
};

// Placeholders
export const AUTH_PLACEHOLDERS = {
  EMAIL: 'votre@email.com',
  NAME: 'Votre nom',
};

// Libellés des champs
export const AUTH_LABELS = {
  EMAIL: 'Email',
  PASSWORD: 'Mot de passe',
  NEW_PASSWORD: 'Nouveau mot de passe',
  CONFIRM_PASSWORD: 'Confirmer le mot de passe',
  NAME: 'Nom complet',
};

export default {
  AUTH_ERRORS,
  AUTH_SUCCESS,
  AUTH_ROUTES,
  AUTH_TIMEOUTS,
  AUTH_BUTTON_TEXT,
  AUTH_TITLES,
  AUTH_LINKS,
  AUTH_PLACEHOLDERS,
  AUTH_LABELS,
}; 