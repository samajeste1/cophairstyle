/**
 * Styles Tailwind réutilisables pour les composants d'authentification
 */

export const AUTH_STYLES = {
  // Conteneurs
  MAIN_CONTAINER: "min-h-screen flex items-center justify-center relative bg-background-light luxury-bg",
  FORM_CONTAINER: "max-w-md w-full relative z-10 mx-4",
  CARD: "relative shadow-luxury rounded-2xl border border-secondary/10",
  CARD_BACKGROUND: "absolute inset-0 bg-white/90 backdrop-blur-lg rounded-2xl",
  CARD_CONTENT: "relative p-8 space-y-6",
  
  // Typographie
  TITLE: "mt-6 text-3xl font-serif font-bold text-primary",
  SUBTITLE: "mt-2 text-gray-600",
  LABEL: "block text-sm font-medium text-primary mb-1",
  ERROR_TEXT: "mt-1 text-sm text-error",
  LINK_TEXT: "text-sm text-secondary hover:text-secondary-dark transition-colors",
  
  // Champs de formulaire
  INPUT: "mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:border-secondary focus:ring-secondary/20 transition-colors",
  INPUT_ERROR: "mt-1 block w-full px-3 py-2 border border-error rounded-md shadow-sm focus:outline-none focus:border-error focus:ring-error/20 transition-colors",
  
  // Messages
  SUCCESS_MESSAGE: "mt-4 p-3 bg-green-100 text-green-700 rounded-md border border-green-200",
  ERROR_MESSAGE: "mt-4 p-3 bg-red-100 text-error rounded-md border border-red-200",
  
  // Séparateurs
  DIVIDER_CONTAINER: "mt-6 relative",
  DIVIDER_LINE: "absolute inset-0 flex items-center",
  DIVIDER_TEXT: "relative flex justify-center text-sm",
  DIVIDER_TEXT_CONTENT: "px-2 bg-white text-gray-500",
  
  // Boutons
  BUTTON_CONTAINER: "mt-6",
  BUTTON: "w-full flex items-center justify-center",
  SOCIAL_BUTTONS_CONTAINER: "mt-6 space-y-4",
  
  // Liens de bas de page
  FOOTER_CONTAINER: "mt-4 text-center",
  
  // Animations
  FADE_IN: "transition-opacity duration-300 ease-in-out",
};

export default AUTH_STYLES; 