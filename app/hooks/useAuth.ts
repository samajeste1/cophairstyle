// Directive Next.js indiquant que ce hook s'exécute côté client uniquement
'use client';

// Importation du hook useSession de NextAuth pour accéder à la session d'authentification
import { useSession } from 'next-auth/react';
// Importation du hook useRouter de Next.js pour la navigation programmatique
import { useRouter } from 'next/navigation';
// Importation du hook useEffect de React pour gérer les effets de bord
import { useEffect } from 'react';

// Définition du hook personnalisé useAuth avec un paramètre optionnel pour exiger l'authentification
export function useAuth(requireAuth = false) {
  // Récupération de la session utilisateur et du statut d'authentification via NextAuth
  const { data: session, status } = useSession();
  // Initialisation du routeur Next.js pour les redirections
  const router = useRouter();

  // Premier useEffect : gère la redirection si l'authentification est requise mais l'utilisateur n'est pas connecté
  useEffect(() => {
    // Si l'authentification est requise ET que l'utilisateur n'est pas authentifié
    if (requireAuth && status === 'unauthenticated') {
      // Récupération du chemin actuel de la page pour rediriger après connexion
      const currentPath = window.location.pathname;
      // Redirection vers la page de connexion avec l'URL de retour encodée
      router.push(`/auth/signin?callbackUrl=${encodeURIComponent(currentPath)}`);
    }
  // Dépendances : se ré-exécute si le statut, requireAuth ou le routeur changent
  }, [status, requireAuth, router]);

  // Préchargement des routes uniquement après le montage du composant
  // Deuxième useEffect : précharge les routes principales pour une navigation plus rapide
  useEffect(() => {
    // Si l'utilisateur est authentifié, on précharge les routes courantes
    if (status === 'authenticated') {
      try {
        // Préchargement de la page de réservation
        router.prefetch('/booking')
        // Préchargement de la page d'historique des réservations
        router.prefetch('/history')
        // Préchargement de la page de profil utilisateur
        router.prefetch('/profile')
      } catch (error) {
        // En cas d'erreur de préchargement, on l'ignore silencieusement (non bloquant)
        console.log('Préchargement des routes différé')
      }
    }
  // Dépendances : se ré-exécute si le statut ou le routeur changent
  }, [status, router]);

  // Retour de l'objet contenant les informations d'authentification et les utilitaires
  return {
    // La session utilisateur complète (contient les infos user, token, etc.)
    session,
    // Le statut d'authentification : 'loading', 'authenticated' ou 'unauthenticated'
    status,
    // Booléen pratique indiquant si la session est en cours de chargement
    isLoading: status === 'loading',
    // Le routeur Next.js pour permettre la navigation depuis le composant appelant
    router
  };
}
