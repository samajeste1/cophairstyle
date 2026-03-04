// Directive Next.js indiquant que ce composant s'exécute côté client (navigateur)
'use client';

// Importation du hook useRouter pour la navigation programmatique dans Next.js
import { useRouter } from 'next/navigation';
// Importation de signOut pour la déconnexion et useSession pour accéder à la session utilisateur
import { signOut, useSession } from "next-auth/react";
// Importation du hook useState pour gérer l'état local du composant
import { useState } from "react";
// Importation du composant Button personnalisé
import Button from "./Button";
// Importation du composant Notification pour afficher les messages de retour
import Notification from "./Notification";

// Exportation par défaut du composant LoginButton (bouton de connexion/déconnexion)
export default function LoginButton() {
  // Récupération des données de session de l'utilisateur (null si non connecté)
  const { data: session } = useSession();
  // Initialisation du routeur pour les redirections
  const router = useRouter();
  // État pour gérer l'affichage du spinner de chargement sur le bouton
  const [isLoading, setIsLoading] = useState(false);
  // État pour contrôler la visibilité de la notification
  const [showNotification, setShowNotification] = useState(false);
  // État pour stocker le message de la notification
  const [notificationMessage, setNotificationMessage] = useState('');

  // Fonction asynchrone gérant l'action d'authentification (connexion ou déconnexion)
  const handleAuth = async () => {
    try {
      // Activation de l'état de chargement
      setIsLoading(true);
      // Vérification si l'utilisateur est déjà connecté
      if (session) {
        // Si connecté : déconnexion via NextAuth
        await signOut();
        // Mise à jour du message de notification après déconnexion réussie
        setNotificationMessage('Déconnexion réussie');
      } else {
        // Si non connecté : redirection vers la page de connexion
        router.push('/auth/signin');
      }
    } catch (error) {
      // En cas d'erreur : mise à jour du message d'erreur
      setNotificationMessage('Erreur lors de la connexion');
    } finally {
      // Désactivation de l'état de chargement (exécuté dans tous les cas)
      setIsLoading(false);
      // Affichage de la notification
      setShowNotification(true);
    }
  };

  // Rendu du composant
  return (
    // Fragment React pour retourner plusieurs éléments sans conteneur DOM supplémentaire
    <>
      {/* Bouton d'authentification avec gestion de l'état de chargement */}
      <Button
        // Gestionnaire de clic déclenchant la connexion ou la déconnexion
        onClick={handleAuth}
        // Passage de l'état de chargement au composant Button pour afficher le spinner
        isLoading={isLoading}
        // Variante visuelle : secondaire si connecté, primaire si non connecté
        variant={session ? 'secondary' : 'primary'}
        // Classes CSS pour le centrage du contenu
        className="flex items-center justify-center"
      >
        {/* Texte dynamique du bouton selon l'état de connexion */}
        {session ? 'Se déconnecter' : 'Se connecter'}
      </Button>

      {/* Affichage conditionnel de la notification après une action */}
      {showNotification && (
        <Notification
          // Message à afficher dans la notification
          message={notificationMessage}
          // Type de notification : erreur si le message contient 'Erreur', sinon succès
          type={notificationMessage.includes('Erreur') ? 'error' : 'success'}
          // Fonction de fermeture qui masque la notification
          onClose={() => setShowNotification(false)}
        />
      )}
    </>
  );
}
