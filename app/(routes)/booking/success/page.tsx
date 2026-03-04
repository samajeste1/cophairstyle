// Directive indiquant que ce composant s'exécute côté client (navigateur)
'use client';

// Importation des hooks useEffect (effets de bord) et useState (état local) de React
import { useEffect, useState } from 'react';
// Importation du hook pour accéder aux paramètres d'URL (query string)
import { useSearchParams } from 'next/navigation';
// Importation du hook de navigation pour rediriger l'utilisateur
import { useRouter } from 'next/navigation';
// Importation des icônes pour les états de succès, erreur et chargement
import { CheckCircleIcon, XCircleIcon, ClockIcon } from '@heroicons/react/24/outline';
// Importation des composants UI de carte (Card) depuis la bibliothèque de composants
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
// Importation du composant bouton réutilisable
import { Button } from '@/components/ui/button';

// Définition et exportation par défaut du composant de la page de succès de réservation
export default function BookingSuccessPage() {
  // Récupération des paramètres de recherche de l'URL courante
  const searchParams = useSearchParams();
  // Initialisation du routeur pour la navigation programmatique
  const router = useRouter();
  // Extraction du paramètre 'session_id' de l'URL (identifiant de session Stripe)
  const sessionId = searchParams.get('session_id');
  // État pour suivre le statut de la vérification : chargement, succès ou erreur
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
  // État pour stocker le message d'erreur éventuel
  const [errorMessage, setErrorMessage] = useState('');

  // Effet exécuté au montage et quand sessionId change
  useEffect(() => {
    // Si un identifiant de session Stripe est présent dans l'URL
    if (sessionId) {
      // Lancer la vérification du paiement auprès de l'API
      verifyPayment(sessionId);
    } else {
      // Paiement en espèces ou virement - pas de session_id, on considère le succès directement
      setStatus('success');
    }
  }, [sessionId]);

  // Fonction asynchrone pour vérifier le statut du paiement via l'API
  const verifyPayment = async (sid: string) => {
    try {
      // Appel à l'API de vérification du paiement avec l'identifiant de session
      const response = await fetch(`/api/payment/verify?session_id=${sid}`);
      // Conversion de la réponse en JSON
      const data = await response.json();

      // Si la réponse est OK et le paiement est confirmé
      if (response.ok && data.isPaid) {
        // Mettre à jour le statut en succès
        setStatus('success');
      // Si la réponse est OK mais le paiement n'est pas encore confirmé
      } else if (response.ok && !data.isPaid) {
        // Définir un message d'erreur indiquant que le paiement est en attente
        setErrorMessage('Le paiement n\'a pas encore été confirmé. Veuillez patienter ou réessayer.');
        // Mettre à jour le statut en erreur
        setStatus('error');
      } else {
        // En cas d'autre erreur, utiliser le message d'erreur de l'API ou un message par défaut
        setErrorMessage(data.error || 'Une erreur est survenue lors de la vérification du paiement.');
        // Mettre à jour le statut en erreur
        setStatus('error');
      }
    // Gestion des erreurs réseau ou autres exceptions
    } catch {
      // Message d'erreur générique en cas d'échec de la requête
      setErrorMessage('Impossible de vérifier le paiement. Veuillez réessayer plus tard.');
      // Mettre à jour le statut en erreur
      setStatus('error');
    }
  };

  // Affichage de l'état de chargement pendant la vérification du paiement
  if (status === 'loading') {
    return (
      // Conteneur plein écran centré avec fond gris clair
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        {/* Carte centrée avec largeur maximale */}
        <Card className="max-w-md w-full mx-4">
          {/* Contenu de la carte avec padding et centrage du texte */}
          <CardContent className="pt-8 text-center">
            {/* Spinner animé de chargement (cercle tournant) */}
            <div className="animate-spin w-12 h-12 border-4 border-secondary border-t-transparent rounded-full mx-auto mb-4"></div>
            {/* Message de chargement affiché pendant la vérification */}
            <p className="text-gray-600 text-lg">Vérification du paiement en cours...</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Affichage de l'état d'erreur si la vérification du paiement a échoué
  if (status === 'error') {
    return (
      // Conteneur plein écran centré avec fond gris clair
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        {/* Carte centrée avec largeur maximale */}
        <Card className="max-w-md w-full mx-4">
          {/* En-tête de la carte avec icône d'erreur et titre */}
          <CardHeader className="text-center">
            {/* Icône de croix rouge indiquant une erreur */}
            <XCircleIcon className="w-16 h-16 text-red-500 mx-auto mb-4" />
            {/* Titre indiquant une erreur de paiement */}
            <CardTitle className="text-2xl text-gray-900">Erreur de paiement</CardTitle>
          </CardHeader>
          {/* Contenu de la carte avec le message d'erreur et les boutons d'action */}
          <CardContent className="text-center space-y-4">
            {/* Affichage du message d'erreur dynamique */}
            <p className="text-gray-600">{errorMessage}</p>
            {/* Conteneur pour les boutons d'action empilés verticalement */}
            <div className="flex flex-col gap-3">
              {/* Bouton pour réessayer la réservation, redirige vers la page de réservation */}
              <Button onClick={() => router.push('/booking')} className="btn-gold">
                Réessayer la réservation
              </Button>
              {/* Bouton pour retourner à la page d'accueil */}
              <Button onClick={() => router.push('/')} variant="outline">
                Retour à l&apos;accueil
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Affichage de l'état de succès (paiement confirmé ou demande envoyée)
  return (
    // Conteneur plein écran centré avec fond gris clair
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      {/* Carte centrée avec largeur maximale légèrement plus grande */}
      <Card className="max-w-lg w-full mx-4">
        {/* En-tête de la carte avec icône de succès et titre dynamique */}
        <CardHeader className="text-center">
          {/* Icône de coche verte indiquant le succès */}
          <CheckCircleIcon className="w-16 h-16 text-green-500 mx-auto mb-4" />
          {/* Titre dynamique selon le type de paiement (Stripe ou autre) */}
          <CardTitle className="text-2xl text-gray-900">
            {/* Si sessionId est présent, c'est un paiement Stripe confirmé, sinon une demande envoyée */}
            {sessionId ? 'Réservation confirmée !' : 'Demande envoyée !'}
          </CardTitle>
        </CardHeader>
        {/* Contenu de la carte avec le message de confirmation et les boutons */}
        <CardContent className="text-center space-y-4">
          {/* Affichage conditionnel du message selon le mode de paiement */}
          {sessionId ? (
            // Message affiché quand le paiement Stripe est confirmé
            <p className="text-gray-600">
              Votre paiement a été accepté et votre réservation est confirmée.
              Vous recevrez un email de confirmation dans quelques instants.
            </p>
          ) : (
            // Message affiché quand la demande est envoyée sans paiement en ligne
            <p className="text-gray-600">
              Votre demande de réservation a été envoyée avec succès.
              Notre équipe la confirmera dans les plus brefs délais.
              Vous recevrez une notification par email une fois la réservation confirmée.
            </p>
          )}
          {/* Conteneur pour les boutons d'action avec espacement vertical */}
          <div className="flex flex-col gap-3 pt-4">
            {/* Bouton principal pour accéder au tableau de bord des réservations */}
            <Button onClick={() => router.push('/dashboard')} className="btn-gold">
              Voir mes réservations
            </Button>
            {/* Bouton secondaire pour retourner à la page d'accueil */}
            <Button onClick={() => router.push('/')} variant="outline">
              Retour à l&apos;accueil
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
