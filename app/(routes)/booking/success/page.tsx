'use client';

import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { useRouter } from 'next/navigation';
import { CheckCircleIcon, XCircleIcon, ClockIcon } from '@heroicons/react/24/outline';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

export default function BookingSuccessPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const sessionId = searchParams.get('session_id');
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    if (sessionId) {
      verifyPayment(sessionId);
    } else {
      // Paiement en espèces ou virement - pas de session_id
      setStatus('success');
    }
  }, [sessionId]);

  const verifyPayment = async (sid: string) => {
    try {
      const response = await fetch(`/api/payment/verify?session_id=${sid}`);
      const data = await response.json();

      if (response.ok && data.isPaid) {
        setStatus('success');
      } else if (response.ok && !data.isPaid) {
        setErrorMessage('Le paiement n\'a pas encore été confirmé. Veuillez patienter ou réessayer.');
        setStatus('error');
      } else {
        setErrorMessage(data.error || 'Une erreur est survenue lors de la vérification du paiement.');
        setStatus('error');
      }
    } catch {
      setErrorMessage('Impossible de vérifier le paiement. Veuillez réessayer plus tard.');
      setStatus('error');
    }
  };

  if (status === 'loading') {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Card className="max-w-md w-full mx-4">
          <CardContent className="pt-8 text-center">
            <div className="animate-spin w-12 h-12 border-4 border-secondary border-t-transparent rounded-full mx-auto mb-4"></div>
            <p className="text-gray-600 text-lg">Vérification du paiement en cours...</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (status === 'error') {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Card className="max-w-md w-full mx-4">
          <CardHeader className="text-center">
            <XCircleIcon className="w-16 h-16 text-red-500 mx-auto mb-4" />
            <CardTitle className="text-2xl text-gray-900">Erreur de paiement</CardTitle>
          </CardHeader>
          <CardContent className="text-center space-y-4">
            <p className="text-gray-600">{errorMessage}</p>
            <div className="flex flex-col gap-3">
              <Button onClick={() => router.push('/booking')} className="btn-gold">
                Réessayer la réservation
              </Button>
              <Button onClick={() => router.push('/')} variant="outline">
                Retour à l&apos;accueil
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <Card className="max-w-lg w-full mx-4">
        <CardHeader className="text-center">
          <CheckCircleIcon className="w-16 h-16 text-green-500 mx-auto mb-4" />
          <CardTitle className="text-2xl text-gray-900">
            {sessionId ? 'Réservation confirmée !' : 'Demande envoyée !'}
          </CardTitle>
        </CardHeader>
        <CardContent className="text-center space-y-4">
          {sessionId ? (
            <p className="text-gray-600">
              Votre paiement a été accepté et votre réservation est confirmée.
              Vous recevrez un email de confirmation dans quelques instants.
            </p>
          ) : (
            <p className="text-gray-600">
              Votre demande de réservation a été envoyée avec succès.
              Notre équipe la confirmera dans les plus brefs délais.
              Vous recevrez une notification par email une fois la réservation confirmée.
            </p>
          )}
          <div className="flex flex-col gap-3 pt-4">
            <Button onClick={() => router.push('/dashboard')} className="btn-gold">
              Voir mes réservations
            </Button>
            <Button onClick={() => router.push('/')} variant="outline">
              Retour à l&apos;accueil
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
