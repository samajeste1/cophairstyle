// Importation de React pour pouvoir utiliser les types d'événements React
import React from 'react';
// Importation des constantes de styles pour les formulaires d'authentification
import { AUTH_STYLES } from '@/app/lib/styles/auth';

// Définition de l'interface TypeScript pour les propriétés du champ de formulaire
interface FormFieldProps {
  // Identifiant unique du champ (utilisé pour lier le label à l'input)
  id: string;
  // Nom du champ (utilisé pour l'envoi du formulaire)
  name: string;
  // Type du champ (text, email, password, tel, etc.)
  type: string;
  // Valeur actuelle du champ
  value: string;
  // Fonction de rappel appelée à chaque modification du champ
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  // Texte du label affiché au-dessus du champ
  label: string;
  // Texte indicatif optionnel affiché dans le champ quand il est vide
  placeholder?: string;
  // Message d'erreur optionnel affiché sous le champ en cas de validation échouée
  error?: string;
  // Indique si le champ est obligatoire (false par défaut)
  required?: boolean;
  // Attribut HTML autoComplete optionnel pour l'aide au remplissage automatique du navigateur
  autoComplete?: string;
}

// Exportation du composant FormField avec déstructuration des props
export const FormField = ({
  id,
  name,
  type,
  value,
  onChange,
  label,
  placeholder,
  error,
  // Valeur par défaut pour required : false (champ non obligatoire par défaut)
  required = false,
  autoComplete,
}: FormFieldProps) => {
  // Rendu du composant
  return (
    // Conteneur principal du champ de formulaire
    <div>
      {/* Label cliquable associé au champ via l'attribut htmlFor */}
      <label
        // Association du label avec l'input correspondant via l'id
        htmlFor={id}
        // Application des styles du label depuis les constantes
        className={AUTH_STYLES.LABEL}
      >
        {/* Texte du label */}
        {label}
        {/* Affichage d'un astérisque rouge si le champ est obligatoire */}
        {required && <span className="text-error ml-1">*</span>}
      </label>
      {/* Champ de saisie HTML */}
      <input
        // Identifiant unique du champ pour le lier au label
        id={id}
        // Nom du champ pour l'envoi du formulaire
        name={name}
        // Type du champ (email, password, text, etc.)
        type={type}
        // Valeur contrôlée du champ (gérée par le state parent)
        value={value}
        // Gestionnaire de changement appelé à chaque frappe
        onChange={onChange}
        // Texte indicatif affiché quand le champ est vide
        placeholder={placeholder}
        // Aide au remplissage automatique du navigateur
        autoComplete={autoComplete}
        // Application conditionnelle des styles : style d'erreur si erreur, sinon style normal
        className={error ? AUTH_STYLES.INPUT_ERROR : AUTH_STYLES.INPUT}
      />
      {/* Affichage conditionnel du message d'erreur sous le champ */}
      {error && (
        // Paragraphe stylisé en rouge pour le message d'erreur de validation
        <p className={AUTH_STYLES.ERROR_TEXT}>{error}</p>
      )}
    </div>
  );
};

// Exportation par défaut du composant FormField
export default FormField;
