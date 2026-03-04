// Directive indiquant que ce composant s'exécute côté client (navigateur)
'use client';

// Importation du composant Suspense de React pour gérer le chargement asynchrone
import { Suspense } from 'react';
// Importation du formulaire de réinitialisation de mot de passe depuis les composants
import { ResetPasswordForm } from '@/app/components/ResetPasswordForm';

// Définition et exportation par défaut du composant de la page de réinitialisation de mot de passe
export default function ResetPasswordPage() {
  // Rendu du composant avec un Suspense boundary
  return (
    // Suspense affiche un texte de chargement pendant que le composant enfant se charge
    <Suspense fallback={<div>Chargement...</div>}>
      {/* Affichage du formulaire de réinitialisation de mot de passe */}
      <ResetPasswordForm />
    </Suspense>
  );
}
