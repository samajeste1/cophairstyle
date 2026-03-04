// ============================================================================
// RegisterForm.tsx - Formulaire d'inscription client
// Composant React côté client (use client) qui gère le formulaire d'inscription :
// - Validation côté client avec Zod avant envoi
// - Appel API POST /api/auth/register
// - Affichage des erreurs de validation par champ
// - Message de succès et redirection vers la page de vérification d'email
// ============================================================================

// Directive Next.js : ce composant s'exécute côté client (navigateur)
'use client';

// Importation du hook useState pour la gestion d'état local (formulaire, erreurs, chargement)
import { useState } from 'react';
// Importation du composant Button personnalisé avec état de chargement (affiche un spinner)
import Button from '@/app/components/ui/Button';
// Importation du composant Link de Next.js pour la navigation côté client sans rechargement
import Link from 'next/link';
// Importation du schéma de validation Zod pour vérifier les champs d'inscription (nom, email, mot de passe, confirmation)
import { registerSchema } from '@/app/lib/validation/auth';
// Importation du hook useRouter pour la navigation programmatique (redirection après inscription)
import { useRouter } from 'next/navigation';
// Importation de toast (Sonner) pour afficher des notifications visuelles (succès, erreur)
import { toast } from 'sonner';
// Importation du conteneur de formulaire d'authentification (layout commun : titre, sous-titre, footer)
import AuthFormContainer from './ui/AuthFormContainer';
// Importation du composant FormField réutilisable (combine label, input et message d'erreur)
import FormField from './ui/FormField';

// ============================================================================
// COMPOSANT REGISTERFORM
// Formulaire d'inscription avec validation, gestion d'erreurs et feedback
// ============================================================================

/**
 * Composant de formulaire d'inscription.
 * Gère la saisie, la validation et l'envoi des données d'inscription.
 * Après une inscription réussie, redirige vers la page de vérification d'email.
 */
export const RegisterForm = () => {
  // Hook de navigation Next.js pour les redirections programmatiques
  const router = useRouter();

  // État de chargement : true quand le formulaire est en cours d'envoi (affiche un spinner sur le bouton)
  const [isLoading, setIsLoading] = useState(false);

  // État des données du formulaire (contrôlé par React) - chaque champ est lié à un état
  const [formData, setFormData] = useState({
    name: '',           // Nom complet de l'utilisateur
    email: '',          // Adresse email de l'utilisateur
    password: '',       // Mot de passe choisi par l'utilisateur
    confirmPassword: '', // Confirmation du mot de passe (doit correspondre)
  });

  // État des erreurs de validation par champ - chaque champ peut avoir un message d'erreur
  const [formErrors, setFormErrors] = useState<{
    name?: string;            // Erreur sur le champ nom
    email?: string;           // Erreur sur le champ email
    password?: string;        // Erreur sur le champ mot de passe
    confirmPassword?: string; // Erreur sur le champ confirmation du mot de passe
  }>({});

  // État du message de succès affiché après une inscription réussie
  const [successMessage, setSuccessMessage] = useState('');

  /**
   * Gère les changements dans les champs du formulaire.
   * Met à jour l'état formData et efface l'erreur du champ modifié.
   *
   * @param {React.ChangeEvent<HTMLInputElement>} e - Événement de changement du champ input
   */
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    // Extraction du nom du champ (name) et de sa nouvelle valeur (value) depuis l'événement
    const { name, value } = e.target;
    // Mise à jour de l'état formData en fusionnant la nouvelle valeur avec les valeurs précédentes
    setFormData((prev) => ({ ...prev, [name]: value }));

    // Réinitialisation de l'erreur du champ modifié pour un retour visuel immédiat
    if (formErrors[name as keyof typeof formErrors]) {
      setFormErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  /**
   * Gère la soumission du formulaire d'inscription.
   * Valide les données avec Zod, appelle l'API et gère la réponse.
   *
   * @param {React.FormEvent} e - Événement de soumission du formulaire
   */
  const handleSubmit = async (e: React.FormEvent) => {
    // Empêcher le rechargement de la page (comportement par défaut des formulaires HTML)
    e.preventDefault();
    // Activer l'indicateur de chargement sur le bouton de soumission
    setIsLoading(true);
    // Réinitialiser le message de succès précédent
    setSuccessMessage('');

    try {
      // ---- Validation côté client avec Zod ----

      // Validation des données du formulaire avec le schéma Zod d'inscription
      const validationResult = registerSchema.safeParse(formData);

      // Si la validation échoue, extraire et afficher les erreurs par champ
      if (!validationResult.success) {
        // Formatage des erreurs Zod pour pouvoir y accéder par nom de champ
        const errors = validationResult.error.format();
        // Mise à jour de l'état des erreurs avec le premier message d'erreur de chaque champ
        setFormErrors({
          name: errors.name?._errors[0],
          email: errors.email?._errors[0],
          password: errors.password?._errors[0],
          confirmPassword: errors.confirmPassword?._errors[0],
        });
        // Désactiver le chargement et arrêter l'exécution de la fonction
        setIsLoading(false);
        return;
      }

      // ---- Appel à l'API d'inscription ----

      // Envoi de la requête POST à l'API d'inscription avec les données du formulaire
      const response = await fetch('/api/auth/register', {
        // Méthode HTTP POST pour créer un nouvel utilisateur
        method: 'POST',
        // En-têtes de la requête : indique que le corps est en JSON
        headers: {
          'Content-Type': 'application/json',
        },
        // Corps de la requête : données du formulaire sérialisées en JSON
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          password: formData.password,
          confirmPassword: formData.confirmPassword,
        }),
      });

      // Parsing de la réponse JSON du serveur
      const data = await response.json();

      // Si la réponse HTTP n'est pas OK (status >= 400), lever une erreur avec le message du serveur
      if (!response.ok) {
        throw new Error(data.error || 'Une erreur est survenue lors de l\'inscription');
      }

      // ---- Gestion du succès ----

      // Afficher le message de succès dans le composant (zone verte)
      setSuccessMessage(data.message || 'Inscription réussie! Vous pouvez maintenant vous connecter.');
      // Afficher une notification toast de succès en haut de l'écran
      toast.success('Inscription réussie! Redirection vers la connexion...');

      // Réinitialiser tous les champs du formulaire après inscription réussie
      setFormData({
        name: '',
        email: '',
        password: '',
        confirmPassword: '',
      });

      // Redirection vers la page de connexion après un délai de 2 secondes
      setTimeout(() => {
        router.push('/auth/signin');
      }, 2000);

    } catch (error: any) {
      // Log de l'erreur dans la console du navigateur pour le debug
      console.error('Erreur lors de l\'inscription:', error);
      // Afficher une notification toast d'erreur avec le message de l'erreur
      toast.error(error.message || 'Une erreur est survenue. Veuillez réessayer.');
    } finally {
      // Désactiver l'indicateur de chargement dans tous les cas (succès, erreur, exception)
      setIsLoading(false);
    }
  };

  // ---- Contenu du footer du formulaire ----
  // Lien vers la page de connexion pour les utilisateurs ayant déjà un compte
  const footerContent = (
    <>
      {/* Texte d'invitation pour les utilisateurs déjà inscrits */}
      <span className="text-sm text-gray-600">Vous avez déjà un compte ?</span>
      {/* Lien cliquable vers la page de connexion */}
      <Link href="/auth/signin" className="ml-1 text-sm text-secondary hover:text-secondary-dark transition-colors">
        Connectez-vous
      </Link>
    </>
  );

  // ---- Rendu du formulaire d'inscription ----
  return (
    // Conteneur d'authentification avec titre, sous-titre, message de succès et lien du footer
    <AuthFormContainer
      title="Créer un compte"
      subtitle="Rejoignez-nous pour profiter de nos services de Coiffure haut de gamme"
      successMessage={successMessage}
      footerContent={footerContent}
    >
      {/* Formulaire d'inscription avec espacement vertical entre les champs */}
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Champ: Nom complet - texte libre avec autocomplétion du navigateur */}
        <FormField
          id="name"
          name="name"
          type="text"
          value={formData.name}
          onChange={handleInputChange}
          label="Nom complet"
          placeholder="Votre nom"
          error={formErrors.name}
          autoComplete="name"
          required
        />

        {/* Champ: Adresse email - validation de type email par le navigateur */}
        <FormField
          id="email"
          name="email"
          type="email"
          value={formData.email}
          onChange={handleInputChange}
          label="Email"
          placeholder="votre@email.com"
          error={formErrors.email}
          autoComplete="email"
          required
        />

        {/* Champ: Mot de passe - type password pour masquer la saisie */}
        <FormField
          id="password"
          name="password"
          type="password"
          value={formData.password}
          onChange={handleInputChange}
          label="Mot de passe"
          error={formErrors.password}
          autoComplete="new-password"
          required
        />

        {/* Champ: Confirmation du mot de passe - doit correspondre au mot de passe ci-dessus */}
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

        {/* Bouton de soumission avec indicateur de chargement (spinner) et marge supérieure */}
        <div className="mt-6">
          <Button
            type="submit"
            isLoading={isLoading}
            className="w-full flex items-center justify-center"
          >
            S'inscrire
          </Button>
        </div>
      </form>
    </AuthFormContainer>
  );
};
