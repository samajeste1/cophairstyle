// Directive Next.js indiquant que ce composant s'exécute côté client (navigateur)
'use client';

// Importation des hooks useState et useEffect pour gérer l'état et les effets de bord
import { useState, useEffect } from 'react';
// Importation de l'icône de fermeture (X) depuis la bibliothèque Heroicons
import { XMarkIcon } from '@heroicons/react/24/outline';

// Définition de l'interface TypeScript pour les propriétés de la notification
interface NotificationProps {
  // Message texte à afficher dans la notification
  message: string;
  // Type de notification déterminant la couleur (succès, erreur ou information)
  type: 'success' | 'error' | 'info';
  // Durée d'affichage en millisecondes avant fermeture automatique (5000ms par défaut)
  duration?: number;
  // Fonction de rappel optionnelle appelée à la fermeture de la notification
  onClose?: () => void;
}

// Exportation par défaut du composant Notification avec déstructuration des props
export default function Notification({
  message,
  type,
  // Durée par défaut de 5 secondes (5000 millisecondes)
  duration = 5000,
  onClose
}: NotificationProps) {
  // État contrôlant la visibilité de la notification (visible par défaut)
  const [isVisible, setIsVisible] = useState(true);

  // Effet de bord pour la fermeture automatique après la durée spécifiée
  useEffect(() => {
    // Création d'un minuteur qui masque la notification après la durée
    const timer = setTimeout(() => {
      // Masquer la notification
      setIsVisible(false);
      // Appeler la fonction de rappel onClose si elle existe (chaînage optionnel)
      onClose?.();
    }, duration);

    // Fonction de nettoyage : annulation du minuteur si le composant est démonté avant
    return () => clearTimeout(timer);
  }, [duration, onClose]); // Dépendances : recréer l'effet si la durée ou onClose change

  // Sélection de la couleur de fond et du texte selon le type de notification
  const bgColor = {
    // Succès : fond vert léger avec texte vert
    success: 'bg-success/10 text-success',
    // Erreur : fond rouge léger avec texte rouge
    error: 'bg-error/10 text-error',
    // Information : fond primaire léger avec texte primaire
    info: 'bg-primary/10 text-primary'
  }[type]; // Sélection dynamique selon la valeur de type

  // Si la notification n'est plus visible, ne rien rendre
  if (!isVisible) return null;

  // Rendu du composant notification
  return (
    // Conteneur fixé en bas à droite de l'écran avec ombre, bordure et transition
    <div className={`fixed bottom-4 right-4 p-4 rounded-xl shadow-luxury ${bgColor} transition-all duration-300 border border-current/20`}>
      {/* Conteneur flex pour aligner le message et le bouton de fermeture */}
      <div className="flex items-center">
        {/* Texte du message de notification en gras */}
        <p className="font-medium">{message}</p>
        {/* Bouton de fermeture manuelle de la notification */}
        <button
          // Au clic : masquer la notification et appeler la fonction de rappel
          onClick={() => {
            setIsVisible(false);
            onClose?.();
          }}
          // Marge à gauche et transition d'opacité au survol
          className="ml-4 hover:opacity-70 transition-opacity"
        >
          {/* Icône de fermeture (X) de 20x20 pixels */}
          <XMarkIcon className="h-5 w-5" />
        </button>
      </div>
    </div>
  );
}
