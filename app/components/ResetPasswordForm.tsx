// Directive Next.js : ce composant s'exécute côté client (navigateur), pas côté serveur
'use client';

// Importation des hooks React : useState pour l'état local, useEffect pour les effets de bord au montage
import { useState, useEffect } from 'react';
// Importation du composant Button personnalisé avec gestion de l'état de chargement (spinner)
import Button from '@/app/components/ui/Button';
// Importation du composant Link de Next.js pour la navigation côté client sans rechargement
import Link from 'next/link';
// Importation du schéma de validation Zod pour vérifier le nouveau mot de passe et sa confirmation
import { resetPasswordSchema } from '@/app/lib/validation/auth';
// Importation des hooks Next.js : useRouter pour rediriger, useSearchParams pour lire le token dans l'URL
import { useRouter, useSearchParams } from 'next/navigation';
// Importation de toast (bibliothèque Sonner) pour afficher des notifications visuelles
import { toast } from 'sonner';
// Importation du conteneur de formulaire d'authentification (layout commun : titre, sous-titre, footer)
import AuthFormContainer from './ui/AuthFormContainer';
// Importation du composant FormField réutilisable (combine label, input et message d'erreur)
import FormField from './ui/FormField';

// Composant principal du formulaire de réinitialisation de mot de passe
export const ResetPasswordForm = () => {
  // Hook de navigation Next.js pour les redirections programmatiques (vers la page de connexion)
  const router = useRouter();
  // Hook pour accéder aux paramètres de recherche de l'URL (?token=...)
  const searchParams = useSearchParams();
  // Extraction du token de réinitialisation depuis les paramètres d'URL, ou chaîne vide si absent
  const token = searchParams.get('token') || '';

  // État de chargement : true quand la requête API est en cours (affiche un spinner sur le bouton)
  const [isLoading, setIsLoading] = useState(false);
  // État des données du formulaire (contrôlé par React) : nouveau mot de passe et confirmation
  const [formData, setFormData] = useState({
    password: '',        // Nouveau mot de passe saisi par l'utilisateur
    confirmPassword: '', // Confirmation du nouveau mot de passe
  });
  // État des erreurs de validation par champ
  const [formErrors, setFormErrors] = useState<{
    password?: string;        // Erreur sur le champ mot de passe
    confirmPassword?: string; // Erreur sur le champ confirmation
  }>({});
  // État du message de succès affiché après réinitialisation réussie du mot de passe
  const [successMessage, setSuccessMessage] = useState('');
  // État d'erreur lié au token (manquant, invalide ou expiré)
  const [tokenError, setTokenError] = useState('');

  // Effet de bord exécuté au montage : vérifie la présence du token dans l'URL
  useEffect(() => {
    // Si le token est absent, afficher un message d'erreur spécifique
    if (!token) {
      setTokenError('Token de réinitialisation manquant. Veuillez réessayer ou demander un nouveau lien.');
    }
  }, [token]); // Se re-déclenche si le token change

  // Fonction pour gérer les changements de valeur dans les champs du formulaire
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    // Extraire le nom du champ et sa nouvelle valeur depuis l'événement
    const { name, value } = e.target;
    // Mettre à jour l'état formData en fusionnant la nouvelle valeur avec les valeurs existantes
    setFormData((prev) => ({ ...prev, [name]: value }));

    // Réinitialiser l'erreur du champ modifié pour un retour visuel immédiat
    if (formErrors[name as keyof typeof formErrors]) {
      setFormErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  // Fonction asynchrone pour gérer la soumission du formulaire de réinitialisation
  const handleSubmit = async (e: React.FormEvent) => {
    // Empêcher le rechargement de la page (comportement par défaut de la soumission de formulaire)
    e.preventDefault();

    // Vérifier la présence du token avant de continuer
    if (!token) {
      setTokenError('Token de réinitialisation manquant. Veuillez réessayer ou demander un nouveau lien.');
      return;
    }

    // Activer l'indicateur de chargement sur le bouton de soumission
    setIsLoading(true);
    // Réinitialiser le message de succès précédent
    setSuccessMessage('');

    try {
      // Validation côté client des données avec le schéma Zod (mot de passe, confirmation et token)
      const validationResult = resetPasswordSchema.safeParse({
        ...formData, // Inclut password et confirmPassword
        token,       // Inclut le token de réinitialisation
      });

      // Si la validation échoue, extraire et afficher les erreurs par champ
      if (!validationResult.success) {
        // Formatage des erreurs Zod pour accéder aux messages par nom de champ
        const errors = validationResult.error.format();
        // Mise à jour de l'état des erreurs avec le premier message d'erreur de chaque champ
        setFormErrors({
          password: errors.password?._errors[0],
          confirmPassword: errors.confirmPassword?._errors[0],
        });
        // Désactiver le chargement et arrêter l'exécution
        setIsLoading(false);
        return;
      }

      // Envoi de la requête POST à l'API de réinitialisation de mot de passe
      const response = await fetch('/api/auth/reset-password', {
        // Méthode HTTP POST pour réinitialiser le mot de passe
        method: 'POST',
        // En-têtes de la requête : indique que le corps est en JSON
        headers: {
          'Content-Type': 'application/json',
        },
        // Corps de la requête : nouveau mot de passe, confirmation et token sérialisés en JSON
        body: JSON.stringify({
          password: formData.password,
          confirmPassword: formData.confirmPassword,
          token,
        }),
      });

      // Parsing de la réponse JSON du serveur
      const data = await response.json();

      // Si la réponse HTTP n'est pas OK (status >= 400), lever une erreur avec le message du serveur
      if (!response.ok) {
        throw new Error(data.error || 'Une erreur est survenue lors de la réinitialisation du mot de passe');
      }

      // Afficher le message de succès dans le composant (zone verte)
      setSuccessMessage(data.message || 'Mot de passe réinitialisé avec succès!');
      // Afficher une notification toast de succès en haut de l'écran
      toast.success(data.message || 'Mot de passe réinitialisé avec succès!');

      // Réinitialiser les champs du formulaire après succès
      setFormData({
        password: '',
        confirmPassword: '',
      });

      // Redirection vers la page de connexion après un délai de 3 secondes
      setTimeout(() => {
        router.push('/auth/signin');
      }, 3000);

    } catch (error: any) {
      // Log de l'erreur dans la console du navigateur pour le debug
      console.error('Erreur lors de la réinitialisation du mot de passe:', error);
      // Si l'erreur concerne un token invalide ou expiré, afficher dans la zone d'erreur token
      if (error.message === 'Token invalide ou expiré' || error.message === 'Le lien de réinitialisation a expiré') {
        setTokenError(error.message);
      } else {
        // Pour les autres erreurs, afficher une notification toast
        toast.error(error.message || 'Une erreur est survenue. Veuillez réessayer.');
      }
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

  // Contenu d'erreur personnalisé pour les erreurs de token (avec lien pour demander un nouveau lien)
  const errorContent = tokenError ? (
    // Zone d'erreur rouge avec bordure pour les problèmes de token
    <div className="mt-4 p-3 bg-red-100 text-error rounded-md border border-red-200">
      {/* Message d'erreur du token */}
      {tokenError}
      {/* Lien pour demander un nouveau lien de réinitialisation */}
      <div className="mt-2">
        <Link href="/auth/forgot-password" className="font-medium text-secondary underline hover:text-secondary-dark transition-colors">
          Demander un nouveau lien
        </Link>
      </div>
    </div>
  ) : null; // Si pas d'erreur de token, ne rien afficher

  // Rendu du composant de réinitialisation de mot de passe
  return (
    // Conteneur d'authentification avec titre, sous-titre, message de succès/erreur et footer
    <AuthFormContainer
      title="Réinitialisation du mot de passe"
      subtitle="Créez un nouveau mot de passe sécurisé"
      successMessage={successMessage}
      errorMessage={tokenError && !errorContent ? tokenError : undefined}
      footerContent={footerContent}
    >
      {/* Affichage du contenu d'erreur personnalisé si le token est invalide */}
      {errorContent}

      {/* Le formulaire n'est affiché que si le token est valide (pas d'erreur de token) */}
      {!tokenError && (
        // Formulaire de réinitialisation avec espacement vertical entre les champs
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Champ: Nouveau mot de passe - type password pour masquer la saisie */}
          <FormField
            id="password"
            name="password"
            type="password"
            value={formData.password}
            onChange={handleInputChange}
            label="Nouveau mot de passe"
            error={formErrors.password}
            autoComplete="new-password"
            required
          />

          {/* Champ: Confirmation du nouveau mot de passe - doit correspondre au champ ci-dessus */}
          <FormField
            id="confirmPassword"
            name="confirmPassword"
            type="password"
            value={formData.confirmPassword}
            onChange={handleInputChange}
            label="Confirmer le mot de passe"
            error={formErrors.confirmPassword}
            autoComplete="new-password"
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
              Réinitialiser le mot de passe
            </Button>
          </div>
        </form>
      )}
    </AuthFormContainer>
  );
};
