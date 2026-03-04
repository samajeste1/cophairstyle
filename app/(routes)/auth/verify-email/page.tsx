// Directive indiquant que ce composant s'exécute côté client (navigateur)
'use client';

// Importation du composant Suspense de React pour gérer le chargement asynchrone
import { Suspense } from 'react';
// Importation du composant de vérification d'email depuis les composants de l'application
import { VerifyEmailContent } from '@/app/components/VerifyEmailContent';

// Définition et exportation par défaut du composant de la page de vérification d'email
export default function VerifyEmailPage() {
  // Rendu du composant avec un Suspense boundary
  return (
    // Suspense affiche un texte de chargement pendant que le composant enfant se charge
    <Suspense fallback={<div>Chargement...</div>}>
      {/* Affichage du contenu de vérification d'email (traitement du token) */}
      <VerifyEmailContent />
    </Suspense>
  );
}
