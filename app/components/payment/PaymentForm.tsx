'use client';

import { useState } from 'react';
import { loadStripe } from '@stripe/stripe-js';

const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!);

interface PaymentFormProps {
  amount: number;
  bookingId: string;
}

export default function PaymentForm({ amount, bookingId }: PaymentFormProps) {
  const [loading, setLoading] = useState(false);

  const handlePayment = async () => {
    try {
      setLoading(true);
      
      // Créer une session de paiement
      const response = await fetch('/api/create-payment-session', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          amount,
          bookingId,
        }),
      });

      const { sessionId } = await response.json();
      
      // Rediriger vers Stripe
      const stripe = await stripePromise;
      await stripe?.redirectToCheckout({ sessionId });
      
    } catch (error) {
      console.error('Erreur de paiement:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mt-6">
      <h3 className="text-lg font-semibold mb-4">Paiement sécurisé</h3>
      
      <div className="bg-gray-50 p-4 rounded-lg mb-4">
        <p className="text-lg font-medium">
          Total à payer : {(amount / 100).toFixed(2)} €
        </p>
      </div>

      <button
        onClick={handlePayment}
        disabled={loading}
        className="w-full bg-primary text-white py-3 px-4 rounded-lg hover:bg-primary/90 disabled:opacity-50"
      >
        {loading ? 'Traitement...' : 'Payer maintenant'}
      </button>
    </div>
  );
} 