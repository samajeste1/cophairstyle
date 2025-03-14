'use client';

import Link from 'next/link';
import { useEffect, useState, useRef } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import confetti from 'canvas-confetti';
import { FaStar, FaHome, FaCheck, FaEnvelope } from 'react-icons/fa';
import { useSession } from 'next-auth/react';

export default function BookingSuccessPage() {
  const { data: session } = useSession();
  const router = useRouter();
  const searchParams = useSearchParams();
  const sessionId = searchParams.get('session_id');
  const [paymentVerified, setPaymentVerified] = useState(false);
  const [loading, setLoading] = useState(true);
  const [emailSent, setEmailSent] = useState(false);
  const [bookingId, setBookingId] = useState<string | null>(null);
  const confettiTriggered = useRef(false);
  const confettiCanvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    // Si un ID de session Stripe est présent, vérifier le paiement
    if (sessionId) {
      verifyPayment();
    } else {
      // Si pas de session ID, on considère que c'est une réservation sans paiement
      setLoading(false);
      setPaymentVerified(true);
    }
  }, [sessionId]);

  // Effet pour déclencher les confettis une fois que tout est vérifié
  useEffect(() => {
    if (paymentVerified && !loading && !confettiTriggered.current) {
      triggerConfetti();
      confettiTriggered.current = true;
      
      // Simuler l'envoi d'email réussi après 1 seconde
      const emailTimer = setTimeout(() => {
        setEmailSent(true);
      }, 1500);
      
      return () => clearTimeout(emailTimer);
    }
  }, [paymentVerified, loading]);

  const triggerConfetti = () => {
    const duration = 3 * 1000;
    const animationEnd = Date.now() + duration;
    const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 0 };

    function randomInRange(min: number, max: number) {
      return Math.random() * (max - min) + min;
    }

    const interval = setInterval(function() {
      const timeLeft = animationEnd - Date.now();

      if (timeLeft <= 0) {
        return clearInterval(interval);
      }

      const particleCount = 50 * (timeLeft / duration);
      
      // Lancer des confettis depuis les deux côtés
      confetti({
        ...defaults,
        particleCount,
        origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 }
      });
      confetti({
        ...defaults,
        particleCount,
        origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 }
      });
    }, 250);
  };

  const verifyPayment = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/payment/verify?session_id=${sessionId}`);
      if (response.ok) {
        const data = await response.json();
        setPaymentVerified(data.isPaid);
        if (data.bookingId) {
          setBookingId(data.bookingId);
        }
      }
    } catch (error) {
      console.error('Erreur lors de la vérification du paiement:', error);
    } finally {
      // Délai artificiel pour montrer l'animation de chargement
      setTimeout(() => {
        setLoading(false);
      }, 1000);
    }
  };

  // Fonction pour rediriger vers la page d'avis avec l'ID de réservation
  const handleReviewClick = () => {
    if (bookingId) {
      router.push(`/dashboard?tab=reservations&openReview=${bookingId}`);
    } else {
      router.push('/dashboard?tab=reservations');
    }
  };

  return (
    <main className="flex-1 py-8 bg-gray-50">
      <div className="container mx-auto px-4 max-w-2xl text-center">
        <div className="bg-white p-8 rounded-lg shadow-md">
          {loading ? (
            <div className="text-center py-12">
              <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-red-600 mb-6"></div>
              <h2 className="text-2xl font-medium text-gray-800">Vérification en cours...</h2>
              <p className="text-gray-500 mt-4">Nous vérifions votre paiement et préparons votre réservation.</p>
            </div>
          ) : (
            <>
              <div className="w-20 h-20 mx-auto bg-green-100 rounded-full flex items-center justify-center mb-8">
                <FaCheck className="w-10 h-10 text-green-500" />
              </div>

              <h1 className="text-3xl font-bold text-gray-900 mb-4">
                {sessionId && paymentVerified 
                  ? 'Réservation confirmée !'
                  : 'Demande de réservation envoyée !'}
              </h1>
              
              <div className="text-gray-600 space-y-4 mb-8">
                {sessionId && paymentVerified ? (
                  <>
                    <p className="text-lg">
                      Votre paiement a été effectué avec succès et votre rendez-vous est confirmé.
                    </p>
                    <div className="flex items-center justify-center space-x-2 text-green-600">
                      <FaEnvelope className="w-5 h-5" />
                      <p>{emailSent ? 'Un email de confirmation vous a été envoyé.' : 'Envoi de l\'email de confirmation...'}</p>
                    </div>
                    <p className="text-sm mt-4">
                      Vous pouvez consulter votre réservation dans votre espace personnel.
                    </p>
                  </>
                ) : (
                  <>
                    <p className="text-lg">
                      Votre demande de rendez-vous a été envoyée avec succès.
                      {sessionId ? ' Cependant, nous n\'avons pas pu confirmer votre paiement.' : ' Le coiffeur examinera votre demande dans les plus brefs délais.'}
                    </p>
                    <p>
                      Vous recevrez un email de confirmation une fois que votre rendez-vous
                      aura été validé par le coiffeur.
                    </p>
                    <p className="text-sm mt-4">
                      En attendant, vous pouvez consulter l'état de votre réservation
                      dans votre espace personnel.
                    </p>
                  </>
                )}
              </div>

              <div className="flex flex-col sm:flex-row justify-center items-center space-y-4 sm:space-y-0 sm:space-x-6 mt-8">
                <Link
                  href="/dashboard"
                  className="w-full sm:w-auto flex items-center justify-center px-6 py-3 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors"
                >
                  <FaHome className="mr-2" />
                  <span>Tableau de bord</span>
                </Link>
                
                <button
                  onClick={handleReviewClick}
                  className="w-full sm:w-auto flex items-center justify-center px-6 py-3 bg-gray-100 text-gray-800 rounded-md hover:bg-gray-200 transition-colors"
                >
                  <FaStar className="mr-2 text-yellow-500" />
                  <span>Laisser un avis</span>
                </button>
              </div>
            </>
          )}
        </div>
      </div>
      
      {/* Canvas caché pour les confettis */}
      <canvas ref={confettiCanvasRef} className="fixed inset-0 pointer-events-none z-50" style={{ display: 'none' }}></canvas>
    </main>
  );
}
