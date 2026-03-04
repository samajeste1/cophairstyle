// Directive 'use client' indiquant que ce composant s'exécute côté client (nécessaire pour les contextes React)
'use client';

// Importation du SessionProvider de NextAuth pour gérer les sessions d'authentification dans toute l'application
import { SessionProvider } from 'next-auth/react';
// Importation du type ReactNode pour typer les enfants du composant
import { ReactNode } from 'react';

// Interface définissant les propriétés attendues par le composant Providers
interface ProvidersProps {
  children: ReactNode; // Les composants enfants qui seront enveloppés par les providers
}

// Composant Providers qui encapsule l'application avec tous les contextes nécessaires
export function Providers({ children }: ProvidersProps) {
  return (
    // SessionProvider de NextAuth fournit l'état de session (utilisateur connecté) à tous les composants enfants
    <SessionProvider>
      {/* Rendu des composants enfants à l'intérieur du provider de session */}
      {children}
    </SessionProvider>
  );
}
