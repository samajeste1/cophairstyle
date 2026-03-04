// ============================================================================
// VerifyEmailContent.tsx - Page de vérification d'email
// Composant React côté client qui gère la vérification d'email après inscription.
// L'utilisateur arrive sur cette page en cliquant sur le lien dans l'email.
// Le composant extrait le token de l'URL, appelle l'API de vérification,
// et affiche le résultat (succès, erreur, ou chargement).
// ============================================================================

// Directive Next.js : ce composant s'exécute côté client (navigateur)
'use client';

// Importation des hooks React : useState pour l'état local, useEffect pour les effets de bord
import { useState, useEffect } from 'react';
// Importation de Framer Motion pour les animations d'entrée (fondu, glissement, zoom)
import { motion } from 'framer-motion';
// Importation du composant Button personnalisé avec gestion de l'état de chargement
import Button from '@/app/components/ui/Button';
// Importation du composant Link de Next.js pour la navigation côté client sans rechargement
import Link from 'next/link';
// Importation des hooks Next.js : useSearchParams pour le token d'URL, useRouter pour la redirection
import { useSearchParams, useRouter } from 'next/navigation';

// ============================================================================
// COMPOSANT VERIFYEMAILCONTENT
// Gère tout le flux de vérification d'email (extraction token, appel API, affichage)
// ============================================================================

/**
 * Composant de vérification d'email.
 * Extrait le token de l'URL, appelle l'API de vérification et affiche le résultat.
 * Propose un bouton de connexion en cas de succès ou un retour à l'accueil sinon.
 */
export const VerifyEmailContent = () => {
  // Hook pour accéder aux paramètres de recherche de l'URL (?token=...)
  const searchParams = useSearchParams();
  // Hook pour la navigation programmatique (redirection vers la page de connexion)
  const router = useRouter();
  // Extraction du token de vérification depuis les paramètres d'URL
  const token = searchParams.get('token');

  // État de chargement : true pendant l'appel API de vérification (affiche un spinner)
  const [isLoading, setIsLoading] = useState(false);
  // État de vérification : true si l'email a été vérifié avec succès
  const [isVerified, setIsVerified] = useState(false);
  // État d'erreur : message d'erreur affiché si la vérification échoue
  const [error, setError] = useState('');
  // État du message : message informatif à afficher à l'utilisateur (succès ou instruction)
  const [message, setMessage] = useState('');
  // État de debug : données de réponse API complètes (affichées uniquement en mode développement)
  const [debugInfo, setDebugInfo] = useState<any>(null);

  // ============================================================================
  // EFFET DE VÉRIFICATION AUTOMATIQUE AU CHARGEMENT
  // Se déclenche automatiquement si un token est présent dans l'URL
  // ============================================================================

  useEffect(() => {
    // Si un token est présent dans l'URL, lancer la vérification automatiquement
    if (token) {
      verifyEmail(token);
    } else {
      // Si pas de token dans l'URL, afficher un message d'information à l'utilisateur
      setMessage('Veuillez vérifier votre email en cliquant sur le lien qui vous a été envoyé.');
    }
  }, [token]); // Se re-déclenche si le token change

  // ============================================================================
  // FONCTION DE VÉRIFICATION D'EMAIL
  // Appelle l'API GET /api/auth/verify-email?token=<token>
  // ============================================================================

  /**
   * Appelle l'API de vérification d'email avec le token fourni.
   * Met à jour l'état du composant selon le résultat de l'API.
   *
   * @param {string} token - Le token de vérification extrait de l'URL
   */
  const verifyEmail = async (token: string) => {
    // Activer l'indicateur de chargement (affiche le spinner)
    setIsLoading(true);
    // Réinitialiser les erreurs précédentes
    setError('');

    try {
      // Log du token dans la console pour le debugging en développement
      console.log('Vérification du token:', token);

      // Appel GET à l'API de vérification avec le token en paramètre de requête
      const response = await fetch(`/api/auth/verify-email?token=${token}`, {
        method: 'GET', // Méthode HTTP GET pour la vérification
      });

      // Parsing de la réponse JSON retournée par le serveur
      const data = await response.json();
      // Stockage des données de debug pour affichage conditionnel en développement
      setDebugInfo(data);

      // Log de la réponse complète dans la console pour le debugging
      console.log('Réponse de vérification:', data);

      // Si la réponse HTTP n'est pas OK (status >= 400), lever une erreur avec le message du serveur
      if (!response.ok) {
        throw new Error(data.error || 'Une erreur est survenue lors de la vérification');
      }

      // Marquer l'email comme vérifié avec succès
      setIsVerified(true);
      // Afficher le message de succès retourné par l'API ou un message par défaut
      setMessage(data.message || 'Votre email a été vérifié avec succès!');

    } catch (error: any) {
      // Log de l'erreur dans la console du navigateur pour le debug
      console.error('Erreur lors de la vérification de l\'email:', error);
      // Afficher le message d'erreur dans la zone d'erreur du composant
      setError(error.message || 'Une erreur est survenue. Veuillez réessayer.');
    } finally {
      // Désactiver l'indicateur de chargement dans tous les cas (succès ou erreur)
      setIsLoading(false);
    }
  };

  /**
   * Redirige l'utilisateur vers la page de connexion.
   * Appelée quand l'utilisateur clique sur le bouton "Se connecter".
   */
  const handleSignIn = () => {
    // Navigation programmatique vers la page de connexion
    router.push('/auth/signin');
  };

  // ============================================================================
  // RENDU DU COMPOSANT
  // Affiche un spinner pendant le chargement, un message d'erreur si échec,
  // ou un message de succès avec bouton de connexion si vérifié.
  // ============================================================================

  return (
    // Conteneur pleine page centré verticalement et horizontalement avec fond gris clair
    <div className="min-h-screen flex items-center justify-center relative bg-gray-50">
      {/* Carte centrée avec largeur maximale de 448px (max-w-md) et marges latérales */}
      <div className="max-w-md w-full relative z-10 mx-4">
        {/* Conteneur avec grande ombre portée et bordure arrondie */}
        <div className="relative shadow-2xl rounded-2xl border-2 border-black-500">
          {/* Fond blanc semi-transparent avec effet de flou (glassmorphism) */}
          <div className="absolute inset-0 bg-white/80 backdrop-blur-lg rounded-2xl shadow-lg"></div>

          {/* Contenu principal avec padding de 32px et espacement vertical de 24px */}
          <div className="relative p-8 space-y-6">
            {/* Animation d'entrée avec Framer Motion : fondu + glissement vers le bas */}
            <motion.div
              initial={{ opacity: 0, y: -20 }}   // État initial : invisible, décalé de 20px vers le haut
              animate={{ opacity: 1, y: 0 }}      // État final : visible, position normale
              transition={{ duration: 0.5 }}       // Durée de l'animation : 500 millisecondes
              className="text-center"
            >
              {/* Titre de la page de vérification d'email */}
              <h2 className="mt-6 text-3xl font-extrabold text-gray-900">
                Vérification de l'email
              </h2>

              {/* Spinner de chargement : affiché uniquement pendant l'appel API */}
              {isLoading && (
                <div className="mt-8 flex justify-center">
                  {/* Cercle animé en rotation continue (spinner CSS avec border-t-transparent) */}
                  <div className="w-12 h-12 border-4 border-red-600 border-t-transparent rounded-full animate-spin"></div>
                </div>
              )}

              {/* Zone d'erreur rouge : affichée si la vérification a échoué */}
              {error && (
                <div className="mt-4 p-3 bg-red-100 text-red-700 rounded-md">
                  {/* Message d'erreur retourné par l'API */}
                  {error}
                </div>
              )}

              {/* Contenu principal : affiché quand le chargement est terminé et qu'il n'y a pas d'erreur */}
              {!isLoading && !error && (
                <div className="mt-4">
                  {isVerified ? (
                    // Animation de succès : effet de zoom + fondu pour une apparition dynamique
                    <motion.div
                      initial={{ scale: 0.8, opacity: 0 }}  // État initial : réduit à 80% et invisible
                      animate={{ scale: 1, opacity: 1 }}    // État final : taille normale et visible
                      transition={{ duration: 0.5 }}         // Durée de l'animation : 500 millisecondes
                      className="p-3 bg-green-100 text-green-700 rounded-md"
                    >
                      {/* Icône de succès : coche verte en SVG centrée */}
                      <div className="flex justify-center mb-4">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          {/* Chemin SVG de la coche (checkmark) */}
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                      </div>
                      {/* Message de succès de la vérification */}
                      <p className="text-lg font-medium">{message}</p>
                      {/* Texte d'instruction indiquant à l'utilisateur qu'il peut maintenant se connecter */}
                      <p className="text-sm text-gray-600 mt-2">Vous pouvez maintenant vous connecter avec votre email et mot de passe.</p>
                    </motion.div>
                  ) : (
                    // Message par défaut affiché si la vérification n'est pas encore terminée
                    <p className="text-gray-600 mt-2">
                      {/* Affiche le message d'état ou "Vérification en cours..." par défaut */}
                      {message || 'Vérification en cours...'}
                    </p>
                  )}
                </div>
              )}

              {/* Informations de debug : visibles uniquement en mode développement (NODE_ENV=development) */}
              {debugInfo && process.env.NODE_ENV === 'development' && (
                <div className="mt-4 p-3 bg-gray-100 text-gray-700 rounded-md text-left text-xs">
                  {/* Affichage JSON formaté (avec indentation de 2 espaces) des données de réponse API */}
                  <pre>{JSON.stringify(debugInfo, null, 2)}</pre>
                </div>
              )}
            </motion.div>

            {/* Section des boutons d'action en bas de la carte */}
            <div className="mt-6">
              {isVerified ? (
                // Si la vérification a réussi : bouton de connexion rouge
                <Button
                  onClick={handleSignIn}
                  className="w-full flex items-center justify-center bg-red-600 hover:bg-red-700"
                >
                  Se connecter
                </Button>
              ) : (
                // Si la vérification n'a pas réussi : bouton de retour à l'accueil gris
                <Link href="/" passHref>
                  <Button className="w-full flex items-center justify-center bg-gray-600 hover:bg-gray-700">
                    Retour à l'accueil
                  </Button>
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
