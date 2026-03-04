/**
 * Styles Tailwind réutilisables pour les composants d'authentification
 */

// Exportation de l'objet contenant tous les styles Tailwind CSS pour les pages d'authentification
export const AUTH_STYLES = {
  // Conteneurs
  // Style du conteneur principal : plein écran, centré horizontalement et verticalement, avec fond clair
  MAIN_CONTAINER: "min-h-screen flex items-center justify-center relative bg-background-light luxury-bg",
  // Style du conteneur du formulaire : largeur maximale de 448px, pleine largeur, centré avec marges
  FORM_CONTAINER: "max-w-md w-full relative z-10 mx-4",
  // Style de la carte : ombre portée luxueuse, coins arrondis, bordure subtile
  CARD: "relative shadow-luxury rounded-2xl border border-secondary/10",
  // Style du fond de la carte : blanc semi-transparent avec flou d'arrière-plan
  CARD_BACKGROUND: "absolute inset-0 bg-white/90 backdrop-blur-lg rounded-2xl",
  // Style du contenu de la carte : position relative, padding de 32px, espacement vertical de 24px
  CARD_CONTENT: "relative p-8 space-y-6",

  // Typographie
  // Style du titre principal : marge haute, grande taille, police serif, gras, couleur primaire
  TITLE: "mt-6 text-3xl font-serif font-bold text-primary",
  // Style du sous-titre : petite marge haute, couleur grise
  SUBTITLE: "mt-2 text-gray-600",
  // Style des labels de champs : bloc, petite taille, semi-gras, couleur primaire, marge basse
  LABEL: "block text-sm font-medium text-primary mb-1",
  // Style du texte d'erreur : petite marge haute, petite taille, couleur d'erreur
  ERROR_TEXT: "mt-1 text-sm text-error",
  // Style des liens textuels : petite taille, couleur secondaire avec effet de survol
  LINK_TEXT: "text-sm text-secondary hover:text-secondary-dark transition-colors",

  // Champs de formulaire
  // Style de l'input standard : pleine largeur, padding, bordure grise, coins arrondis, transitions
  INPUT: "mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:border-secondary focus:ring-secondary/20 transition-colors",
  // Style de l'input en erreur : même que standard mais avec bordure et focus rouge
  INPUT_ERROR: "mt-1 block w-full px-3 py-2 border border-error rounded-md shadow-sm focus:outline-none focus:border-error focus:ring-error/20 transition-colors",

  // Messages
  // Style du message de succès : fond vert clair, texte vert, bordure verte
  SUCCESS_MESSAGE: "mt-4 p-3 bg-green-100 text-green-700 rounded-md border border-green-200",
  // Style du message d'erreur : fond rouge clair, texte rouge, bordure rouge
  ERROR_MESSAGE: "mt-4 p-3 bg-red-100 text-error rounded-md border border-red-200",

  // Séparateurs
  // Style du conteneur du séparateur "ou" : marge haute, position relative
  DIVIDER_CONTAINER: "mt-6 relative",
  // Style de la ligne du séparateur : position absolue, centré verticalement
  DIVIDER_LINE: "absolute inset-0 flex items-center",
  // Style du texte du séparateur : centré horizontalement, petite taille
  DIVIDER_TEXT: "relative flex justify-center text-sm",
  // Style du contenu du texte du séparateur : fond blanc, padding horizontal, couleur grise
  DIVIDER_TEXT_CONTENT: "px-2 bg-white text-gray-500",

  // Boutons
  // Style du conteneur des boutons : marge haute
  BUTTON_CONTAINER: "mt-6",
  // Style du bouton : pleine largeur, centré horizontalement et verticalement
  BUTTON: "w-full flex items-center justify-center",
  // Style du conteneur des boutons sociaux (Google, Apple) : marge haute, espacement vertical
  SOCIAL_BUTTONS_CONTAINER: "mt-6 space-y-4",

  // Liens de bas de page
  // Style du conteneur du pied de page : marge haute, texte centré
  FOOTER_CONTAINER: "mt-4 text-center",

  // Animations
  // Style d'animation de fondu : transition d'opacité en 300ms avec courbe ease-in-out
  FADE_IN: "transition-opacity duration-300 ease-in-out",
};

// Exportation par défaut de l'objet AUTH_STYLES pour une importation simplifiée
export default AUTH_STYLES;
