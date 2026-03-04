// Directive Next.js indiquant que ce composant s'exécute côté client (navigateur)
'use client';

// Importation du type ButtonHTMLAttributes pour hériter des attributs HTML natifs du bouton
import { ButtonHTMLAttributes } from 'react';

// Définition de l'interface TypeScript pour les propriétés du bouton, étendant les attributs HTML natifs
interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  // Propriété optionnelle indiquant si le bouton est en état de chargement
  isLoading?: boolean;
  // Propriété optionnelle définissant la variante visuelle du bouton (primaire, secondaire ou noir)
  variant?: 'primary' | 'secondary' | 'black';
}

// Exportation par défaut du composant Button avec déstructuration des props
export default function Button({
  // Contenu enfant du bouton (texte, icônes, etc.)
  children,
  // État de chargement du bouton (false par défaut)
  isLoading,
  // Variante visuelle du bouton, 'primary' par défaut
  variant = 'primary',
  // Classes CSS additionnelles, chaîne vide par défaut
  className = '',
  // Reste des propriétés HTML du bouton (onClick, type, etc.)
  ...props
}: ButtonProps) {
  // Styles de base communs à toutes les variantes du bouton
  const baseStyles = "relative px-4 py-2 rounded-md transition-all font-medium shadow-sm hover:shadow-md";
  // Sélection des styles spécifiques selon la variante choisie
  const variantStyles = {
    // Variante primaire : fond couleur primaire, texte blanc, survol plus foncé
    primary: 'bg-primary text-white hover:bg-primary-dark',
    // Variante secondaire : fond secondaire, texte primaire, survol plus clair
    secondary: 'bg-secondary text-primary hover:bg-secondary-light',
    // Variante noire : fond sombre, texte blanc, survol avec légère transparence
    black: 'bg-primary-dark text-white hover:bg-primary/90'
  }[variant]; // Sélection dynamique selon la valeur de variant

  // Rendu du composant bouton
  return (
    <button
      // Combinaison de toutes les classes CSS : base, variante, état de chargement et classes personnalisées
      className={`
        ${baseStyles}
        ${variantStyles}
        ${isLoading ? 'cursor-not-allowed opacity-70' : ''}
        ${className}
      `}
      // Désactivation du bouton pendant le chargement pour empêcher les clics multiples
      disabled={isLoading}
      // Propagation de toutes les autres propriétés HTML (onClick, type, etc.)
      {...props}
    >
      {/* Affichage conditionnel : spinner de chargement ou contenu du bouton */}
      {isLoading ? (
        // Conteneur centré pour le spinner de chargement
        <div className="flex items-center justify-center">
          {/* Spinner animé : cercle tournant avec bordure blanche et partie transparente */}
          <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
        </div>
      ) : children}
    </button>
  );
}
