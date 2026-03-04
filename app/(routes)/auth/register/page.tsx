// Directive indiquant que ce composant s'exécute côté client (navigateur)
'use client';

// Importation du composant Suspense de React pour gérer le chargement asynchrone
import { Suspense } from 'react';
// Importation du formulaire d'inscription depuis les composants de l'application
import { RegisterForm } from '@/app/components/RegisterForm';
// Importation du type Metadata de Next.js (non utilisé ici car 'use client' empêche l'export de metadata)
import { Metadata } from 'next';

// Définition et exportation par défaut du composant de la page d'inscription
export default function RegisterPage() {
  // Rendu du composant avec un Suspense boundary
  return (
    // Suspense affiche un texte de chargement pendant que le composant enfant se charge
    <Suspense fallback={<div>Chargement...</div>}>
      {/* Affichage du formulaire d'inscription utilisateur */}
      <RegisterForm />
    </Suspense>
  );
}
