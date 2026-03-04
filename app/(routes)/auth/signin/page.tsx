// Directive indiquant que ce composant s'exécute côté client (navigateur)
'use client';

// Importation du composant Suspense de React pour gérer le chargement asynchrone
import { Suspense } from 'react';
// Importation du composant de connexion depuis les composants de l'application
import { SignIn } from '@/app/components/SignIn';

// Définition et exportation par défaut du composant de la page de connexion
export default function SignInPage() {
  // Rendu du composant avec un Suspense boundary
  return (
    // Suspense affiche un texte de chargement pendant que le composant enfant se charge
    <Suspense fallback={<div>Chargement...</div>}>
      {/* Affichage du formulaire de connexion */}
      <SignIn />
    </Suspense>
  );
}
