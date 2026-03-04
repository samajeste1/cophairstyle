// Directive indiquant que ce composant s'exécute côté client (navigateur)
'use client';

// Importation du composant Suspense de React pour gérer le chargement asynchrone
import { Suspense } from 'react';
// Importation du formulaire de mot de passe oublié depuis les composants de l'application
import { ForgotPasswordForm } from '@/app/components/ForgotPasswordForm';

// Définition et exportation par défaut du composant de la page "Mot de passe oublié"
export default function ForgotPasswordPage() {
  // Rendu du composant avec un Suspense boundary
  return (
    // Suspense affiche un texte de chargement pendant que le composant enfant se charge
    <Suspense fallback={<div>Chargement...</div>}>
      {/* Affichage du formulaire de récupération de mot de passe */}
      <ForgotPasswordForm />
    </Suspense>
  );
}
