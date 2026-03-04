// Directive Next.js indiquant que ce composant s'exécute côté client (navigateur)
'use client';

// Importation du composant motion depuis framer-motion pour les animations fluides
import { motion } from 'framer-motion';

// Exportation par défaut du composant LoadingScreen (écran de chargement plein écran)
export default function LoadingScreen() {
  // Rendu du composant
  return (
    // Conteneur animé en plein écran avec apparition en fondu
    <motion.div
      // État initial : invisible (opacité à 0)
      initial={{ opacity: 0 }}
      // État final : visible (opacité à 1)
      animate={{ opacity: 1 }}
      // Conteneur fixe couvrant tout l'écran, fond clair, z-index élevé (50), centrage flex
      className="fixed inset-0 bg-background-light z-50 flex items-center justify-center"
    >
      {/* Spinner de chargement : cercle tournant avec bordure colorée et partie transparente */}
      <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary border-t-transparent"></div>
    </motion.div>
  );
}
