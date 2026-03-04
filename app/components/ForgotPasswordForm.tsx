// Directive Next.js : ce composant s'exécute côté client (navigateur), pas côté serveur
'use client';

// Importation du hook useState pour gérer les états locaux (email, erreur, chargement, message de succès)
import { useState } from 'react';
// Importation du composant Button personnalisé avec gestion de l'état de chargement (spinner)
import Button from '@/app/components/ui/Button';
// Importation du composant Link de Next.js pour la navigation côté client sans rechargement
import Link from 'next/link';
// Importation du schéma de validation Zod pour vérifier le format de l'adresse email
import { forgotPasswordSchema } from '@/app/lib/validation/auth';
// Importation de toast (bibliothèque Sonner) pour afficher des notifications visuelles à l'utilisateur
import { toast } from 'sonner';
// Importation du conteneur de formulaire d'authentification (layout commun : titre, sous-titre, footer)
import AuthFormContainer from './ui/AuthFormContainer';
// Importation du composant FormField réutilisable (combine label, input et message d'erreur)
import FormField from './ui/FormField';

// Composant principal du formulaire de mot de passe oublié
export const ForgotPasswordForm = () => {
  // État de chargement : true quand la requête API est en cours (affiche un spinner sur le bouton)
  const [isLoading, setIsLoading] = useState(false);
  // État de l'email saisi par l'utilisateur dans le champ de formulaire
  const [email, setEmail] = useState('');
  // État du message d'erreur de validation pour le champ email
  const [emailError, setEmailError] = useState('');
  // État du message de succès affiché après envoi réussi du lien de réinitialisation
  const [successMessage, setSuccessMessage] = useState('');

  // Fonction pour gérer les changements de valeur dans le champ email
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    // Mettre à jour l'état email avec la nouvelle valeur saisie
    setEmail(e.target.value);
    // Réinitialiser l'erreur du champ email dès que l'utilisateur modifie sa saisie
    setEmailError('');
  };

  // Fonction asynchrone pour gérer la soumission du formulaire de mot de passe oublié
  const handleSubmit = async (e: React.FormEvent) => {
    // Empêcher le rechargement de la page (comportement par défaut de la soumission de formulaire)
    e.preventDefault();
    // Activer l'indicateur de chargement sur le bouton de soumission
    setIsLoading(true);
    // Réinitialiser le message de succès précédent
    setSuccessMessage('');

    try {
      // Validation côté client de l'email avec le schéma Zod forgotPasswordSchema
      const validationResult = forgotPasswordSchema.safeParse({ email });

      // Si la validation échoue, extraire et afficher l'erreur
      if (!validationResult.success) {
        // Formatage des erreurs Zod pour accéder au message d'erreur du champ email
        const errors = validationResult.error.format();
        // Mise à jour de l'état d'erreur avec le premier message d'erreur ou un message par défaut
        setEmailError(errors.email?._errors[0] || 'Email invalide');
        // Désactiver le chargement et arrêter l'exécution
        setIsLoading(false);
        return;
      }

      // Envoi de la requête POST à l'API de récupération de mot de passe
      const response = await fetch('/api/auth/forgot-password', {
        // Méthode HTTP POST pour déclencher l'envoi de l'email de réinitialisation
        method: 'POST',
        // En-têtes de la requête : indique que le corps est en JSON
        headers: {
          'Content-Type': 'application/json',
        },
        // Corps de la requête : l'email sérialisé en JSON
        body: JSON.stringify({ email }),
      });

      // Parsing de la réponse JSON du serveur
      const data = await response.json();

      // Si la réponse HTTP n'est pas OK (status >= 400), lever une erreur avec le message du serveur
      if (!response.ok) {
        throw new Error(data.error || 'Une erreur est survenue');
      }

      // Afficher le message de succès dans le composant (zone verte)
      setSuccessMessage(data.message || 'Si votre email est enregistré, vous recevrez un lien de réinitialisation de mot de passe.');
      // Afficher une notification toast de succès en haut de l'écran
      toast.success('Email de réinitialisation envoyé si l\'adresse existe.');

      // Réinitialiser le champ email du formulaire après envoi réussi
      setEmail('');

    } catch (error: any) {
      // Log de l'erreur dans la console du navigateur pour le debug
      console.error('Erreur lors de la demande de réinitialisation:', error);
      // Afficher une notification toast d'erreur avec le message de l'erreur
      toast.error(error.message || 'Une erreur est survenue. Veuillez réessayer.');
    } finally {
      // Désactiver l'indicateur de chargement dans tous les cas (succès, erreur, exception)
      setIsLoading(false);
    }
  };

  // Contenu du pied de formulaire : lien de retour vers la page de connexion
  const footerContent = (
    // Lien cliquable pour revenir à la page de connexion
    <Link href="/auth/signin" className="text-sm text-secondary hover:text-secondary-dark transition-colors">
      Retour à la connexion
    </Link>
  );

  // Rendu du composant de formulaire de mot de passe oublié
  return (
    // Conteneur d'authentification avec titre, sous-titre, message de succès et lien du footer
    <AuthFormContainer
      title="Réinitialisation du mot de passe"
      subtitle="Saisissez votre adresse email pour recevoir un lien de réinitialisation"
      successMessage={successMessage}
      footerContent={footerContent}
    >
      {/* Formulaire de demande de réinitialisation avec espacement vertical entre les éléments */}
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Champ email : utilise le composant FormField réutilisable avec label, input et erreur */}
        <FormField
          id="email"
          name="email"
          type="email"
          value={email}
          onChange={handleInputChange}
          label="Email"
          placeholder="votre@email.com"
          error={emailError}
          autoComplete="email"
          required
        />

        {/* Conteneur du bouton de soumission avec marge supérieure */}
        <div className="mt-6">
          {/* Bouton de soumission avec indicateur de chargement et largeur complète */}
          <Button
            type="submit"
            isLoading={isLoading}
            className="w-full flex items-center justify-center"
          >
            Envoyer le lien de réinitialisation
          </Button>
        </div>
      </form>
    </AuthFormContainer>
  );
};
