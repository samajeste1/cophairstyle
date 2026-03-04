// Directive indiquant que ce composant s'exécute côté client (navigateur)
'use client';

// Importation du composant Suspense de React pour gérer le chargement asynchrone
import { Suspense } from 'react';
// Importation du composant qui affiche la demande de vérification (message invitant à vérifier ses emails)
import { VerifyRequestContent } from '@/app/components/VerifyRequestContent';

// Définition et exportation par défaut du composant de la page de demande de vérification
export default function VerifyRequestPage() {
  // Rendu du composant avec un Suspense boundary
  return (
    // Suspense affiche un texte de chargement pendant que le composant enfant se charge
    <Suspense fallback={<div>Chargement...</div>}>
      {/* Affichage du message demandant à l'utilisateur de vérifier sa boîte email */}
      <VerifyRequestContent />
    </Suspense>
  );
}
