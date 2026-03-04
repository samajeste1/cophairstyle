// Importation du type ReactNode depuis React, qui représente tout élément pouvant être rendu (texte, JSX, etc.)
import { ReactNode } from 'react';
// Importation du composant motion depuis framer-motion pour les animations fluides
import { motion } from 'framer-motion';
// Importation des constantes de styles pour les formulaires d'authentification
import { AUTH_STYLES } from '@/app/lib/styles/auth';

// Définition de l'interface TypeScript pour les propriétés du composant AuthFormContainer
interface AuthFormContainerProps {
  // Contenu enfant à afficher à l'intérieur du conteneur (le formulaire)
  children: ReactNode;
  // Titre principal du formulaire d'authentification
  title: string;
  // Sous-titre optionnel affiché sous le titre
  subtitle?: string;
  // Message d'erreur optionnel affiché en rouge
  errorMessage?: string;
  // Message de succès optionnel affiché en vert
  successMessage?: string;
  // Contenu optionnel affiché dans le pied de page du formulaire (liens, etc.)
  footerContent?: ReactNode;
}

// Exportation du composant AuthFormContainer avec déstructuration des props
export const AuthFormContainer = ({
  children,
  title,
  subtitle,
  errorMessage,
  successMessage,
  footerContent,
}: AuthFormContainerProps) => {
  // Rendu du composant
  return (
    // Conteneur principal avec les styles d'authentification globaux
    <div className={AUTH_STYLES.MAIN_CONTAINER}>
      {/* Conteneur du formulaire centré dans la page */}
      <div className={AUTH_STYLES.FORM_CONTAINER}>
        {/* Carte principale qui contient tout le formulaire */}
        <div className={AUTH_STYLES.CARD}>
          {/* Fond avec effet de blur (flou) pour un aspect visuel premium */}
          <div className={AUTH_STYLES.CARD_BACKGROUND}></div>

          {/* Contenu principal de la carte */}
          <div className={AUTH_STYLES.CARD_CONTENT}>
            {/* Animation d'apparition du titre avec un glissement vers le haut */}
            <motion.div
              // État initial : invisible et décalé de 20px vers le bas
              initial={{ opacity: 0, y: -20 }}
              // État final : visible et à sa position normale
              animate={{ opacity: 1, y: 0 }}
              // Durée de la transition : 0.5 seconde
              transition={{ duration: 0.5 }}
              // Centrage du texte
              className="text-center"
            >
              {/* Titre principal du formulaire */}
              <h2 className={AUTH_STYLES.TITLE}>
                {/* Affichage dynamique du titre passé en prop */}
                {title}
              </h2>

              {/* Affichage conditionnel du sous-titre si fourni */}
              {subtitle && (
                <p className={AUTH_STYLES.SUBTITLE}>
                  {/* Texte du sous-titre */}
                  {subtitle}
                </p>
              )}

              {/* Affichage conditionnel du message d'erreur si fourni */}
              {errorMessage && (
                <div className={AUTH_STYLES.ERROR_MESSAGE}>
                  {/* Texte du message d'erreur */}
                  {errorMessage}
                </div>
              )}

              {/* Affichage conditionnel du message de succès si fourni */}
              {successMessage && (
                <div className={AUTH_STYLES.SUCCESS_MESSAGE}>
                  {/* Texte du message de succès */}
                  {successMessage}
                </div>
              )}
            </motion.div>

            {/* Animation d'apparition du contenu du formulaire avec un léger délai */}
            <motion.div
              // État initial : invisible
              initial={{ opacity: 0 }}
              // État final : visible
              animate={{ opacity: 1 }}
              // Délai de 0.1 seconde avant le début de l'animation
              transition={{ delay: 0.1 }}
              // Marge supérieure de 2rem (32px)
              className="mt-8"
            >
              {/* Rendu du contenu enfant (le formulaire proprement dit) */}
              {children}
            </motion.div>

            {/* Affichage conditionnel du contenu du pied de page si fourni */}
            {footerContent && (
              <div className={AUTH_STYLES.FOOTER_CONTAINER}>
                {/* Contenu du pied de page (liens d'inscription, de connexion, etc.) */}
                {footerContent}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

// Exportation par défaut du composant AuthFormContainer
export default AuthFormContainer;
