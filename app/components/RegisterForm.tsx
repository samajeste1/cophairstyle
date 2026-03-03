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

// Importation du hook useState pour la gestion d'état local
import { useState } from 'react';
// Importation du composant Button personnalisé avec état de chargement
import Button from '@/app/components/ui/Button';
// Importation du composant Link de Next.js pour la navigation côté client
import Link from 'next/link';
// Importation du schéma de validation Zod pour l'inscription
import { registerSchema } from '@/app/lib/validation/auth';
// Importation du hook useRouter pour la navigation programmatique
import { useRouter } from 'next/navigation';
// Importation de toast (Sonner) pour les notifications utilisateur
import { toast } from 'sonner';
// Importation du conteneur de formulaire d'authentification (layout commun)
import AuthFormContainer from './ui/AuthFormContainer';
// Importation du composant FormField réutilisable (label + input + erreur)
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

  // État de chargement : true quand le formulaire est en cours d'envoi
  const [isLoading, setIsLoading] = useState(false);

  // État des données du formulaire (contrôlé par React)
  const [formData, setFormData] = useState({
    name: '',           // Nom complet de l'utilisateur
    email: '',          // Adresse email
    password: '',       // Mot de passe
    confirmPassword: '', // Confirmation du mot de passe
  });

  // État des erreurs de validation par champ
  const [formErrors, setFormErrors] = useState<{
    name?: string;            // Erreur sur le champ nom
    email?: string;           // Erreur sur le champ email
    password?: string;        // Erreur sur le champ mot de passe
    confirmPassword?: string; // Erreur sur le champ confirmation
  }>({});

  // État du message de succès après inscription réussie
  const [successMessage, setSuccessMessage] = useState('');

  /**
   * Gère les changements dans les champs du formulaire.
   * Met à jour l'état formData et efface l'erreur du champ modifié.
   *
   * @param {React.ChangeEvent<HTMLInputElement>} e - Événement de changement
   */
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    // Extraction du nom et de la valeur du champ modifié
    const { name, value } = e.target;
    // Mise à jour de l'état formData avec la nouvelle valeur
    setFormData((prev) => ({ ...prev, [name]: value }));

    // Réinitialisation de l'erreur du champ modifié (feedback immédiat)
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
    // Empêcher le rechargement de la page (comportement par défaut des formulaires)
    e.preventDefault();
    // Activer l'indicateur de chargement
    setIsLoading(true);
    // Réinitialiser le message de succès
    setSuccessMessage('');

    try {
      // ---- Validation côté client avec Zod ----

      // Validation des données du formulaire avec le schéma Zod
      const validationResult = registerSchema.safeParse(formData);

      // Si la validation échoue, extraire et afficher les erreurs par champ
      if (!validationResult.success) {
        // Formatage des erreurs Zod par champ
        const errors = validationResult.error.format();
        // Mise à jour de l'état des erreurs pour chaque champ
        setFormErrors({
          name: errors.name?._errors[0],
          email: errors.email?._errors[0],
          password: errors.password?._errors[0],
          confirmPassword: errors.confirmPassword?._errors[0],
        });
        // Désactiver le chargement et arrêter l'exécution
        setIsLoading(false);
        return;
      }

      // ---- Appel à l'API d'inscription ----

      // Envoi de la requête POST à l'API d'inscription
      const response = await fetch('/api/auth/register', {
        // Méthode HTTP POST
        method: 'POST',
        // En-têtes : type de contenu JSON
        headers: {
          'Content-Type': 'application/json',
        },
        // Corps de la requête : données du formulaire en JSON
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          password: formData.password,
          confirmPassword: formData.confirmPassword,
        }),
      });

      // Parsing de la réponse JSON
      const data = await response.json();

      // Si la réponse n'est pas OK (status >= 400), lever une erreur
      if (!response.ok) {
        throw new Error(data.error || 'Une erreur est survenue lors de l\'inscription');
      }

      // ---- Gestion du succès ----

      // Afficher le message de succès dans le formulaire
      setSuccessMessage(data.message || 'Inscription réussie! Vous pouvez maintenant vous connecter.');
      // Afficher une notification toast de succès
      toast.success('Inscription réussie! Redirection vers la connexion...');

      // Réinitialiser les champs du formulaire
      setFormData({
        name: '',
        email: '',
        password: '',
        confirmPassword: '',
      });

      // Redirection vers la page de connexion après 2 secondes
      setTimeout(() => {
        router.push('/auth/signin');
      }, 2000);

    } catch (error: any) {
      // Log de l'erreur dans la console du navigateur
      console.error('Erreur lors de l\'inscription:', error);
      // Afficher une notification toast d'erreur
      toast.error(error.message || 'Une erreur est survenue. Veuillez réessayer.');
    } finally {
      // Désactiver l'indicateur de chargement dans tous les cas
      setIsLoading(false);
    }
  };

  // ---- Contenu du footer du formulaire ----
  // Lien vers la page de connexion pour les utilisateurs ayant déjà un compte
  const footerContent = (
    <>
      {/* Texte d'invitation */}
      <span className="text-sm text-gray-600">Vous avez déjà un compte ?</span>
      {/* Lien vers la page de connexion */}
      <Link href="/auth/signin" className="ml-1 text-sm text-secondary hover:text-secondary-dark transition-colors">
        Connectez-vous
      </Link>
    </>
  );

  // ---- Rendu du formulaire ----
  return (
    // Conteneur d'authentification avec titre, sous-titre et message de succès
    <AuthFormContainer
      title="Créer un compte"
      subtitle="Rejoignez-nous pour profiter de nos services de Coiffure haut de gamme"
      successMessage={successMessage}
      footerContent={footerContent}
    >
      {/* Formulaire d'inscription avec espacement vertical entre les champs */}
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Champ: Nom complet */}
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

        {/* Champ: Adresse email */}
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

        {/* Champ: Mot de passe */}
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

        {/* Champ: Confirmation du mot de passe */}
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

        {/* Bouton de soumission avec indicateur de chargement */}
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
