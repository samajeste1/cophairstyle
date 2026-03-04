// Directive Next.js indiquant que ce composant s'exécute côté client (navigateur)
'use client';

// Importation des composants motion et AnimatePresence pour les animations d'entrée/sortie
import { motion, AnimatePresence } from 'framer-motion';
// Importation des icônes Heroicons pour chaque type de toast (succès, erreur, avertissement, info)
import {
  CheckCircleIcon,   // Icône de coche dans un cercle pour le succès
  XCircleIcon,       // Icône de X dans un cercle pour l'erreur
  ExclamationTriangleIcon, // Icône de triangle d'exclamation pour l'avertissement
  InformationCircleIcon,   // Icône de i dans un cercle pour l'information
  XMarkIcon          // Icône de X pour le bouton de fermeture
} from '@heroicons/react/24/outline';
// Importation des hooks useState et useEffect pour gérer l'état et les effets
import { useState, useEffect } from 'react';

// Définition du type TypeScript pour les variantes de toast possibles
export type ToastType = 'success' | 'error' | 'warning' | 'info';

// Interface TypeScript pour les propriétés d'un toast individuel
interface ToastProps {
  // Identifiant unique du toast
  id: string;
  // Type du toast déterminant l'apparence visuelle
  type: ToastType;
  // Titre principal du toast
  title: string;
  // Message descriptif optionnel sous le titre
  message?: string;
  // Durée d'affichage en millisecondes (5000ms par défaut)
  duration?: number;
  // Fonction de rappel pour fermer le toast en passant son identifiant
  onClose: (id: string) => void;
}

// Interface TypeScript pour les propriétés du gestionnaire de toasts
interface ToastManagerProps {
  // Tableau de tous les toasts actuellement affichés
  toasts: ToastProps[];
  // Fonction de rappel pour fermer un toast spécifique
  onClose: (id: string) => void;
}

// Configuration visuelle pour chaque type de toast (icône, couleurs)
const toastConfig = {
  // Configuration du toast de succès : couleurs vertes
  success: {
    icon: CheckCircleIcon,           // Icône de succès (coche)
    bgColor: 'bg-green-500/10',      // Fond vert très léger
    borderColor: 'border-green-500/30', // Bordure verte semi-transparente
    iconColor: 'text-green-500',     // Couleur de l'icône verte
    titleColor: 'text-green-400'     // Couleur du titre verte
  },
  // Configuration du toast d'erreur : couleurs rouges
  error: {
    icon: XCircleIcon,               // Icône d'erreur (X dans un cercle)
    bgColor: 'bg-red-500/10',        // Fond rouge très léger
    borderColor: 'border-red-500/30', // Bordure rouge semi-transparente
    iconColor: 'text-red-500',       // Couleur de l'icône rouge
    titleColor: 'text-red-400'       // Couleur du titre rouge
  },
  // Configuration du toast d'avertissement : couleurs jaunes
  warning: {
    icon: ExclamationTriangleIcon,    // Icône d'avertissement (triangle)
    bgColor: 'bg-yellow-500/10',     // Fond jaune très léger
    borderColor: 'border-yellow-500/30', // Bordure jaune semi-transparente
    iconColor: 'text-yellow-500',    // Couleur de l'icône jaune
    titleColor: 'text-yellow-400'    // Couleur du titre jaune
  },
  // Configuration du toast d'information : couleurs bleues
  info: {
    icon: InformationCircleIcon,     // Icône d'information (i dans un cercle)
    bgColor: 'bg-blue-500/10',       // Fond bleu très léger
    borderColor: 'border-blue-500/30', // Bordure bleue semi-transparente
    iconColor: 'text-blue-500',      // Couleur de l'icône bleue
    titleColor: 'text-blue-400'      // Couleur du titre bleue
  }
};

// Composant Toast individuel exporté, représentant une notification toast unique
export function Toast({ id, type, title, message, duration = 5000, onClose }: ToastProps) {
  // État contrôlant la visibilité du toast (visible par défaut)
  const [isVisible, setIsVisible] = useState(true);
  // Récupération de la configuration visuelle correspondant au type de toast
  const config = toastConfig[type];
  // Récupération du composant icône depuis la configuration
  const Icon = config.icon;

  // Effet de bord pour la fermeture automatique après la durée spécifiée
  useEffect(() => {
    // Création d'un minuteur pour fermer automatiquement le toast
    const timer = setTimeout(() => {
      // Appel de la fonction de fermeture
      handleClose();
    }, duration);

    // Nettoyage : annulation du minuteur si le composant est démonté
    return () => clearTimeout(timer);
  }, [duration]); // Dépendance : recréer l'effet si la durée change

  // Fonction de fermeture du toast avec animation de sortie
  const handleClose = () => {
    // Masquer le toast pour déclencher l'animation de sortie
    setIsVisible(false);
    // Après 300ms (durée de l'animation de sortie), retirer le toast du gestionnaire
    setTimeout(() => onClose(id), 300);
  };

  // Rendu du composant avec gestion des animations d'entrée/sortie
  return (
    // AnimatePresence permet d'animer les éléments qui sont retirés du DOM
    <AnimatePresence>
      {/* Rendu conditionnel : uniquement si le toast est visible */}
      {isVisible && (
        // Conteneur animé du toast avec animations d'entrée et de sortie
        <motion.div
          // Animation d'entrée : apparition depuis la droite avec mise à l'échelle
          initial={{ opacity: 0, x: 300, scale: 0.8 }}
          // État final : visible, à sa position normale, taille normale
          animate={{ opacity: 1, x: 0, scale: 1 }}
          // Animation de sortie : disparition vers la droite avec réduction
          exit={{ opacity: 0, x: 300, scale: 0.8 }}
          // Durée de 0.3 seconde avec courbe d'accélération douce
          transition={{ duration: 0.3, ease: "easeOut" }}
          // Classes CSS : largeur max, padding, coins arrondis, bordure, flou de fond
          className={`
            relative max-w-sm w-full p-4 rounded-xl border backdrop-blur-md
            ${config.bgColor} ${config.borderColor}
            shadow-lg hover:shadow-xl transition-shadow duration-300
          `}
        >
          {/* Barre de progression qui se réduit progressivement pendant la durée du toast */}
          <motion.div
            // Commence à 100% de largeur
            initial={{ width: '100%' }}
            // Se réduit à 0% sur la durée du toast
            animate={{ width: '0%' }}
            // Durée en secondes (conversion depuis millisecondes), animation linéaire
            transition={{ duration: duration / 1000, ease: "linear" }}
            // Barre dorée en haut du toast avec coins arrondis
            className="absolute top-0 left-0 h-1 bg-secondary rounded-t-xl"
          />

          {/* Conteneur flex pour aligner l'icône, le contenu et le bouton de fermeture */}
          <div className="flex items-start space-x-3">
            {/* Icône du type de toast */}
            <div className={`flex-shrink-0 p-1 rounded-full ${config.iconColor}`}>
              {/* Rendu de l'icône correspondant au type (succès, erreur, etc.) */}
              <Icon className="w-6 h-6" />
            </div>

            {/* Contenu textuel du toast (titre et message optionnel) */}
            <div className="flex-1 min-w-0">
              {/* Titre du toast avec la couleur correspondante au type */}
              <h4 className={`text-sm font-semibold ${config.titleColor}`}>
                {title}
              </h4>
              {/* Affichage conditionnel du message descriptif s'il est fourni */}
              {message && (
                // Message en gris clair sous le titre
                <p className="text-sm text-gray-300 mt-1 leading-relaxed">
                  {message}
                </p>
              )}
            </div>

            {/* Bouton de fermeture manuelle du toast */}
            <button
              // Au clic : déclencher la fermeture du toast
              onClick={handleClose}
              // Style du bouton : rond, survol avec fond semi-transparent
              className="flex-shrink-0 p-1 rounded-full hover:bg-white/10 transition-colors duration-200"
            >
              {/* Icône de fermeture (X) en gris, blanche au survol */}
              <XMarkIcon className="w-4 h-4 text-gray-400 hover:text-white" />
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

// Composant ToastManager exporté, qui gère l'affichage de tous les toasts actifs
export function ToastManager({ toasts, onClose }: ToastManagerProps) {
  // Rendu du composant
  return (
    // Conteneur fixé en haut à droite de l'écran avec un z-index élevé (50)
    <div className="fixed top-4 right-4 z-50 space-y-3 max-w-sm">
      {/* AnimatePresence pour animer l'apparition et la disparition de chaque toast */}
      <AnimatePresence>
        {/* Itération sur tous les toasts actifs pour les afficher */}
        {toasts.map((toast) => (
          // Rendu de chaque toast individuel avec sa clé unique
          <Toast
            key={toast.id}
            // Propagation de toutes les propriétés du toast
            {...toast}
            // Fonction de fermeture passée au toast
            onClose={onClose}
          />
        ))}
      </AnimatePresence>
    </div>
  );
}

// Hook personnalisé useToast pour gérer facilement les toasts dans les composants
export function useToast() {
  // État contenant la liste de tous les toasts actifs
  const [toasts, setToasts] = useState<ToastProps[]>([]);

  // Fonction pour ajouter un nouveau toast (sans id ni onClose, générés automatiquement)
  const addToast = (toast: Omit<ToastProps, 'id' | 'onClose'>) => {
    // Génération d'un identifiant unique aléatoire de 9 caractères
    const id = Math.random().toString(36).substr(2, 9);
    // Ajout du nouveau toast à la liste existante avec l'id généré et la fonction de suppression
    setToasts(prev => [...prev, { ...toast, id, onClose: removeToast }]);
  };

  // Fonction pour retirer un toast de la liste par son identifiant
  const removeToast = (id: string) => {
    // Filtrage du tableau pour exclure le toast ayant l'id spécifié
    setToasts(prev => prev.filter(toast => toast.id !== id));
  };

  // Objet toast avec des méthodes raccourcies pour chaque type de notification
  const toast = {
    // Méthode pour afficher un toast de succès avec titre et message optionnel
    success: (title: string, message?: string) =>
      addToast({ type: 'success', title, message }),
    // Méthode pour afficher un toast d'erreur avec titre et message optionnel
    error: (title: string, message?: string) =>
      addToast({ type: 'error', title, message }),
    // Méthode pour afficher un toast d'avertissement avec titre et message optionnel
    warning: (title: string, message?: string) =>
      addToast({ type: 'warning', title, message }),
    // Méthode pour afficher un toast d'information avec titre et message optionnel
    info: (title: string, message?: string) =>
      addToast({ type: 'info', title, message })
  };

  // Retour des valeurs et fonctions utilisables par les composants consommateurs
  return {
    // Liste actuelle des toasts
    toasts,
    // Objet avec les méthodes raccourcies (toast.success, toast.error, etc.)
    toast,
    // Fonction pour retirer un toast manuellement
    removeToast,
    // Composant ToastManager pré-configuré avec les toasts et la fonction de fermeture
    ToastManager: () => <ToastManager toasts={toasts} onClose={removeToast} />
  };
}
