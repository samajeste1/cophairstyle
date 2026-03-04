// Directive 'use client' indiquant que ce composant s'exécute côté client (nécessaire pour useState et les événements)
'use client';

// Importation du hook useState de React pour gérer l'état local du formulaire
import { useState } from 'react';

// Composant de formulaire d'inscription à la newsletter
export default function NewsletterForm() {
  // État pour stocker la valeur de l'email saisi par l'utilisateur
  const [email, setEmail] = useState('');
  // État pour suivre le statut du formulaire : inactif, en chargement, succès ou erreur
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  // État pour stocker le message de retour affiché à l'utilisateur
  const [message, setMessage] = useState('');

  // Fonction de gestion de la soumission du formulaire
  const handleSubmit = async (e: React.FormEvent) => {
    // Empêcher le rechargement de la page lors de la soumission du formulaire
    e.preventDefault();

    // Si l'email est vide, ne pas soumettre le formulaire
    if (!email) return;

    try {
      // Mettre le statut en chargement pour désactiver le bouton et afficher l'indicateur
      setStatus('loading');

      // Envoyer la requête POST à l'API newsletter avec l'email en JSON
      const response = await fetch('/api/newsletter', {
        method: 'POST', // Méthode HTTP POST pour créer une nouvelle inscription
        headers: {
          'Content-Type': 'application/json', // Indiquer que le corps est en format JSON
        },
        body: JSON.stringify({ email }), // Corps de la requête contenant l'email
      });

      // Extraire les données JSON de la réponse
      const data = await response.json();

      // Si la réponse n'est pas un succès (status code hors 200-299), lever une erreur
      if (!response.ok) {
        throw new Error(data.message || 'Une erreur est survenue');
      }

      // Mettre le statut en succès pour afficher le message de confirmation
      setStatus('success');
      // Définir le message de succès
      setMessage('Merci pour votre inscription !');
      // Réinitialiser le champ email
      setEmail('');

      // Réinitialiser le message de succès après 5 secondes pour le faire disparaître
      setTimeout(() => {
        setStatus('idle'); // Remettre le statut à inactif
        setMessage(''); // Effacer le message
      }, 5000);

    } catch (error) {
      // En cas d'erreur, mettre le statut en erreur
      setStatus('error');
      // Afficher le message d'erreur (provenant de l'API ou message par défaut)
      setMessage(error instanceof Error ? error.message : 'Une erreur est survenue');

      // Réinitialiser le message d'erreur après 5 secondes
      setTimeout(() => {
        setStatus('idle'); // Remettre le statut à inactif
        setMessage(''); // Effacer le message d'erreur
      }, 5000);
    }
  };

  return (
    // Conteneur principal du formulaire avec largeur maximale et centrage horizontal
    <div className="max-w-md mx-auto">
      {/* Formulaire avec gestion de la soumission et disposition en colonne */}
      <form onSubmit={handleSubmit} className="flex flex-col gap-2">
        {/* Conteneur flex pour aligner le champ email et le bouton côte à côte */}
        <div className="flex">
          {/* Champ de saisie email avec styles dynamiques selon le statut */}
          <input
            type="email" // Type email pour la validation native du navigateur
            value={email} // Valeur contrôlée par l'état React
            onChange={(e) => setEmail(e.target.value)} // Mettre à jour l'état à chaque saisie
            placeholder="Votre email" // Texte indicatif affiché quand le champ est vide
            className="flex-grow px-4 py-2 border border-gray-300 rounded-l-md focus:outline-none focus:ring-2 focus:ring-amber-600" // Styles : largeur flexible, padding, bordure et focus doré
            aria-label="Adresse email pour la newsletter" // Label d'accessibilité pour les lecteurs d'écran
            disabled={status === 'loading'} // Désactiver le champ pendant l'envoi
            required // Champ obligatoire
          />
          {/* Bouton de soumission avec styles conditionnels selon le statut de chargement */}
          <button
            type="submit" // Type submit pour déclencher la soumission du formulaire
            className={`text-white font-medium py-2 px-4 rounded-r-md transition-colors ${
              status === 'loading'
                ? 'bg-gray-400 cursor-not-allowed' // Style grisé et curseur interdit pendant le chargement
                : 'bg-amber-600 hover:bg-amber-700' // Style doré avec effet de survol en état normal
            }`}
            disabled={status === 'loading'} // Désactiver le bouton pendant l'envoi
          >
            {/* Texte du bouton qui change selon le statut : "Envoi..." ou "S'inscrire" */}
            {status === 'loading' ? 'Envoi...' : 'S\'inscrire'}
          </button>
        </div>

        {/* Affichage conditionnel du message de retour (succès ou erreur) */}
        {message && (
          <div
            className={`mt-2 text-sm text-center p-2 rounded ${
              status === 'success' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800' // Fond vert pour succès, rouge pour erreur
            }`}
          >
            {/* Afficher le message de retour */}
            {message}
          </div>
        )}
      </form>

      {/* Section des réseaux sociaux */}
      <div className="mt-6 text-center">
        {/* Texte d'introduction pour les réseaux sociaux */}
        <p className="text-gray-700 mb-4">Suivez-nous sur les réseaux sociaux</p>
        {/* Conteneur flex centré pour les icônes de réseaux sociaux */}
        <div className="flex justify-center gap-4">
          {/* Lien vers la page Facebook avec icône SVG */}
          <a href={process.env.NEXT_PUBLIC_RESTAURANT_FACEBOOK_URL} aria-label="Facebook" className="text-gray-700 hover:text-blue-600 transition-colors">
            {/* Icône SVG de Facebook */}
            <svg className="h-8 w-8" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path fillRule="evenodd" d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z" clipRule="evenodd" />
            </svg>
          </a>
          {/* Lien vers la page Instagram avec icône SVG */}
          <a href={process.env.NEXT_PUBLIC_RESTAURANT_INSTAGRAM_URL} aria-label="Instagram" className="text-gray-700 hover:text-pink-600 transition-colors">
            {/* Icône SVG d'Instagram */}
            <svg className="h-8 w-8" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path fillRule="evenodd" d="M12.315 2c2.43 0 2.784.013 3.808.06 1.064.049 1.791.218 2.427.465a4.902 4.902 0 011.772 1.153 4.902 4.902 0 011.153 1.772c.247.636.416 1.363.465 2.427.048 1.067.06 1.407.06 4.123v.08c0 2.643-.012 2.987-.06 4.043-.049 1.064-.218 1.791-.465 2.427a4.902 4.902 0 01-1.153 1.772 4.902 4.902 0 01-1.772 1.153c-.636.247-1.363.416-2.427.465-1.067.048-1.407.06-4.123.06h-.08c-2.643 0-2.987-.012-4.043-.06-1.064-.049-1.791-.218-2.427-.465a4.902 4.902 0 01-1.772-1.153 4.902 4.902 0 01-1.153-1.772c-.247-.636-.416-1.363-.465-2.427-.047-1.024-.06-1.379-.06-3.808v-.63c0-2.43.013-2.784.06-3.808.049-1.064.218-1.791.465-2.427a4.902 4.902 0 011.153-1.772A4.902 4.902 0 015.45 2.525c.636-.247 1.363-.416 2.427-.465C8.901 2.013 9.256 2 11.685 2h.63zm-.081 1.802h-.468c-2.456 0-2.784.011-3.807.058-.975.045-1.504.207-1.857.344-.467.182-.8.398-1.15.748-.35.35-.566.683-.748 1.15-.137.353-.3.882-.344 1.857-.047 1.023-.058 1.351-.058 3.807v.468c0 2.456.011 2.784.058 3.807.045.975.207 1.504.344 1.857.182.466.399.8.748 1.15.35.35.683.566 1.15.748.353.137.882.3 1.857.344 1.054.048 1.37.058 4.041.058h.08c2.597 0 2.917-.01 3.96-.058.976-.045 1.505-.207 1.858-.344.466-.182.8-.398 1.15-.748.35-.35.566-.683.748-1.15.137-.353.3-.882.344-1.857.048-1.055.058-1.37.058-4.041v-.08c0-2.597-.01-2.917-.058-3.96-.045-.976-.207-1.505-.344-1.858a3.097 3.097 0 00-.748-1.15 3.098 3.098 0 00-1.15-.748c-.353-.137-.882-.3-1.857-.344-1.023-.047-1.351-.058-3.807-.058zM12 6.865a5.135 5.135 0 110 10.27 5.135 5.135 0 010-10.27zm0 1.802a3.333 3.333 0 100 6.666 3.333 3.333 0 000-6.666zm5.338-3.205a1.2 1.2 0 110 2.4 1.2 1.2 0 010-2.4z" clipRule="evenodd" />
            </svg>
          </a>
          {/* Lien vers la page X (anciennement Twitter) avec icône SVG */}
          <a href={process.env.NEXT_PUBLIC_RESTAURANT_X_URL} aria-label="X" className="text-gray-700 hover:text-black">
            {/* Icône SVG de X (Twitter) */}
            <svg className="h-8 w-8" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M13.6823 10.6218L20.2391 3H18.6854L12.9921 9.61788L8.44486 3H3.2002L10.0765 13.0074L3.2002 21H4.75404L10.7663 14.0113L15.5685 21H20.8131L13.6819 10.6218H13.6823ZM11.5541 13.0956L10.8574 12.0991L5.31391 4.16971H7.70053L12.1742 10.5689L12.8709 11.5655L18.6861 19.8835H16.2995L11.5541 13.096V13.0956Z" />
            </svg>
          </a>
        </div>
      </div>
    </div>
  );
}
