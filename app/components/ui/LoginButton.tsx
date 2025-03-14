'use client';

import { useRouter } from 'next/navigation';
import { signOut, useSession } from "next-auth/react";
import { useState } from "react";
import Button from "./Button";
import Notification from "./Notification";

export default function LoginButton() {
  const { data: session } = useSession();
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [showNotification, setShowNotification] = useState(false);
  const [notificationMessage, setNotificationMessage] = useState('');

  const handleAuth = async () => {
    try {
      setIsLoading(true);
      if (session) {
        await signOut();
        setNotificationMessage('Déconnexion réussie');
      } else {
        // Rediriger vers la page de connexion au lieu de se connecter directement
        router.push('/auth/signin');
      }
    } catch (error) {
      setNotificationMessage('Erreur lors de la connexion');
    } finally {
      setIsLoading(false);
      setShowNotification(true);
    }
  };

  return (
    <>
      <Button
        onClick={handleAuth}
        isLoading={isLoading}
        variant={session ? 'secondary' : 'primary'}
        className="flex items-center justify-center"
      >
        {session ? 'Se déconnecter' : 'Se connecter'}
      </Button>

      {showNotification && (
        <Notification
          message={notificationMessage}
          type={notificationMessage.includes('Erreur') ? 'error' : 'success'}
          onClose={() => setShowNotification(false)}
        />
      )}
    </>
  );
} 