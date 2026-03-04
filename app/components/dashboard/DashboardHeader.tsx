// Directive Next.js indiquant que ce composant s'exécute côté client (navigateur)
'use client';

// Importation du type User depuis NextAuth pour typer les données utilisateur
import { User } from 'next-auth';
// Importation de la fonction signOut de NextAuth pour la déconnexion
import { signOut } from 'next-auth/react';
// Importation du composant Link de Next.js pour la navigation interne sans rechargement de page
import Link from 'next/link';
// Importation du hook useState pour gérer l'état local du composant
import { useState } from 'react';
// Importation des icônes Heroicons pour la cloche et l'avatar utilisateur
import { BellIcon, UserCircleIcon } from '@heroicons/react/24/outline';

// Interface TypeScript définissant les propriétés attendues par le composant
interface DashboardHeaderProps {
  user: User; // L'objet utilisateur connecté
}

// Composant principal du header du tableau de bord, exporté par défaut
export default function DashboardHeader({ user }: DashboardHeaderProps) {
  // État local pour gérer l'ouverture/fermeture du menu déroulant du profil
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);

  // Rendu du composant header
  return (
    // Balise header HTML avec fond blanc et ombre légère
    <header className="bg-white shadow-sm">
      {/* Conteneur centré avec largeur maximale et padding responsive */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Flexbox pour distribuer les éléments horizontalement avec une hauteur fixe de 16 */}
        <div className="flex justify-between h-16">
          {/* Partie gauche : logo et navigation */}
          <div className="flex">
            {/* Conteneur du logo qui ne rétrécit pas */}
            <div className="flex-shrink-0 flex items-center">
              {/* Lien vers la page d'accueil avec le nom du salon */}
              <Link href="/" className="text-2xl font-bold text-red-600">
                CopHairstyle
              </Link>
            </div>
            {/* Navigation principale - masquée sur mobile, visible sur écrans moyens et plus */}
            <nav className="hidden sm:ml-6 sm:flex sm:space-x-8">
              {/* Lien vers le tableau de bord - actif (bordure rouge en bas) */}
              <Link
                href="/dashboard"
                className="border-red-500 text-gray-900 inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium"
              >
                Tableau de bord
              </Link>
              {/* Lien vers la page de réservation - inactif (bordure transparente) */}
              <Link
                href="/booking"
                className="border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700 inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium"
              >
                Réserver
              </Link>
              {/* Lien vers l'historique des réservations - inactif */}
              <Link
                href="/history"
                className="border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700 inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium"
              >
                Mes réservations
              </Link>
            </nav>
          </div>
          {/* Partie droite : notifications et menu profil - visible uniquement sur desktop */}
          <div className="hidden sm:ml-6 sm:flex sm:items-center">
            {/* Bouton des notifications avec icône cloche */}
            <button
              type="button"
              className="bg-white p-1 rounded-full text-gray-400 hover:text-gray-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
            >
              {/* Texte accessible uniquement pour les lecteurs d'écran */}
              <span className="sr-only">Voir les notifications</span>
              {/* Icône de cloche */}
              <BellIcon className="h-6 w-6" aria-hidden="true" />
            </button>

            {/* Menu déroulant du profil utilisateur */}
            <div className="ml-3 relative">
              <div>
                {/* Bouton pour ouvrir/fermer le menu du profil */}
                <button
                  type="button"
                  className="bg-white rounded-full flex text-sm focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
                  id="user-menu-button"
                  onClick={() => setIsProfileMenuOpen(!isProfileMenuOpen)}
                >
                  {/* Texte accessible pour les lecteurs d'écran */}
                  <span className="sr-only">Ouvrir le menu utilisateur</span>
                  {/* Affichage conditionnel : photo de profil ou icône par défaut */}
                  {user.image ? (
                    // Si l'utilisateur a une photo, l'afficher en cercle
                    <img
                      className="h-8 w-8 rounded-full"
                      src={user.image}
                      alt={user.name || 'Avatar'}
                    />
                  ) : (
                    // Sinon, afficher l'icône par défaut
                    <UserCircleIcon className="h-8 w-8 text-gray-400" />
                  )}
                </button>
              </div>

              {/* Menu déroulant conditionnel : affiché uniquement si isProfileMenuOpen est true */}
              {isProfileMenuOpen && (
                // Conteneur du menu déroulant positionné en absolu
                <div
                  className="origin-top-right absolute right-0 mt-2 w-48 rounded-md shadow-lg py-1 bg-white ring-1 ring-black ring-opacity-5 focus:outline-none z-10"
                  role="menu"
                  aria-orientation="vertical"
                  aria-labelledby="user-menu-button"
                >
                  {/* Section affichant l'email de l'utilisateur connecté */}
                  <div className="px-4 py-2 text-xs text-gray-500">
                    Connecté en tant que
                    {/* Email de l'utilisateur tronqué si trop long */}
                    <div className="font-medium text-gray-900 truncate">
                      {user.email}
                    </div>
                  </div>
                  {/* Séparateur horizontal */}
                  <div className="border-t border-gray-100"></div>
                  {/* Lien vers la page de profil - ferme le menu au clic */}
                  <Link
                    href="/profile"
                    className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                    role="menuitem"
                    onClick={() => setIsProfileMenuOpen(false)}
                  >
                    Mon profil
                  </Link>
                  {/* Bouton de déconnexion qui redirige vers la page d'accueil */}
                  <button
                    onClick={() => signOut({ callbackUrl: '/' })}
                    className="w-full text-left block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                    role="menuitem"
                  >
                    Se déconnecter
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Bouton du menu hamburger pour mobile - visible uniquement sur petits écrans */}
          <div className="flex items-center sm:hidden">
            <button
              type="button"
              className="inline-flex items-center justify-center p-2 rounded-md text-gray-400 hover:text-gray-500 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-red-500"
              aria-controls="mobile-menu"
              aria-expanded="false"
            >
              {/* Texte accessible pour les lecteurs d'écran */}
              <span className="sr-only">Ouvrir le menu principal</span>
              {/* Icône hamburger (3 lignes horizontales) en SVG */}
              <svg
                className="block h-6 w-6"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                aria-hidden="true"
              >
                {/* Tracé des 3 lignes horizontales du menu hamburger */}
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 6h16M4 12h16M4 18h16"
                />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
