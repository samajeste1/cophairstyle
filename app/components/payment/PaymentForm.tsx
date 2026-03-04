// Directive Next.js indiquant que ce composant s'exécute côté client (navigateur)
'use client';

// Importation du hook useState de React pour gérer l'état local du composant
import { useState } from 'react';
// Importation de la fonction loadStripe pour initialiser le SDK Stripe côté client
import { loadStripe } from '@stripe/stripe-js';

// Initialisation asynchrone de l'instance Stripe avec la clé publique depuis les variables d'environnement
// Le '!' (non-null assertion) indique à TypeScript que cette variable est toujours définie
const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!);

// Interface TypeScript définissant les propriétés attendues par le composant PaymentForm
interface PaymentFormProps {
  amount: number;     // Montant à payer en centimes (ex: 2500 = 25.00€)
  bookingId: string;  // Identifiant unique de la réservation associée au paiement
}

// Composant principal du formulaire de paiement Stripe
export default function PaymentForm({ amount, bookingId }: PaymentFormProps) {
  // État local pour suivre si un paiement est en cours de traitement
  const [loading, setLoading] = useState(false);

  // Fonction asynchrone déclenchée lorsque l'utilisateur clique sur le bouton de paiement
  const handlePayment = async () => {
    try {
      // Activation de l'indicateur de chargement pour désactiver le bouton et afficher "Traitement..."
      setLoading(true);

      // Envoi d'une requête POST à l'API pour créer une session de paiement Stripe
      const response = await fetch('/api/create-payment-session', {
        method: 'POST',  // Méthode HTTP POST pour envoyer des données
        headers: {
          'Content-Type': 'application/json',  // Indication que le corps est au format JSON
        },
        // Corps de la requête contenant le montant et l'identifiant de la réservation
        body: JSON.stringify({
          amount,      // Montant du paiement en centimes
          bookingId,   // Identifiant de la réservation pour lier le paiement
        }),
      });

      // Extraction de l'identifiant de session Stripe depuis la réponse JSON
      const { sessionId } = await response.json();

      // Récupération de l'instance Stripe initialisée (résolution de la promesse)
      const stripe = await stripePromise;
      // Redirection de l'utilisateur vers la page de paiement Stripe Checkout
      // L'opérateur '?.' (optional chaining) évite une erreur si stripe est null
      await stripe?.redirectToCheckout({ sessionId });

    } catch (error) {
      // En cas d'erreur, affichage dans la console pour le débogage
      console.error('Erreur de paiement:', error);
    } finally {
      // Désactivation de l'indicateur de chargement dans tous les cas (succès ou erreur)
      setLoading(false);
    }
  };

  // Rendu JSX du formulaire de paiement
  return (
    // Conteneur principal avec une marge supérieure de 24px (mt-6)
    <div className="mt-6">
      {/* Titre de la section de paiement */}
      <h3 className="text-lg font-semibold mb-4">Paiement sécurisé</h3>

      {/* Boîte grise affichant le montant total à payer */}
      <div className="bg-gray-50 p-4 rounded-lg mb-4">
        {/* Montant converti de centimes en euros avec 2 décimales */}
        <p className="text-lg font-medium">
          Total à payer : {(amount / 100).toFixed(2)} €
        </p>
      </div>

      {/* Bouton de paiement qui déclenche la redirection vers Stripe */}
      <button
        onClick={handlePayment}        // Appel de la fonction de paiement au clic
        disabled={loading}              // Désactivation du bouton pendant le traitement
        className="w-full bg-primary text-white py-3 px-4 rounded-lg hover:bg-primary/90 disabled:opacity-50"
        // Styles : pleine largeur, fond couleur primaire, texte blanc, coins arrondis,
        // effet de survol avec opacité réduite, opacité réduite quand désactivé
      >
        {/* Texte dynamique selon l'état de chargement */}
        {loading ? 'Traitement...' : 'Payer maintenant'}
      </button>
    </div>
  );
}
