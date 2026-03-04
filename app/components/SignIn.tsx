// Directive Next.js : ce composant s'exécute côté client (navigateur), pas côté serveur
'use client';

// Importation de la fonction signIn de NextAuth pour gérer l'authentification (Google, Apple, credentials)
import { signIn } from 'next-auth/react';
// Importation du composant Image optimisé de Next.js pour afficher les logos (Google, Apple)
import Image from 'next/image';
// Importation du hook useState pour gérer les états locaux du composant (chargement, formulaire, erreurs)
import { useState } from 'react';
// Importation du composant Button personnalisé avec gestion de l'état de chargement (spinner)
import Button from '@/app/components/ui/Button';
// Importation des hooks de navigation Next.js : useRouter pour rediriger, useSearchParams pour lire les paramètres d'URL
import { useRouter, useSearchParams } from 'next/navigation';
// Importation de Framer Motion pour ajouter des animations fluides aux éléments (fondu, glissement)
import { motion } from 'framer-motion';
// Importation du composant Link de Next.js pour la navigation côté client sans rechargement de page
import Link from 'next/link';
// Importation du schéma de validation Zod pour valider les champs email et mot de passe avant envoi
import { loginSchema } from '@/app/lib/validation/auth';
// Importation de toast (bibliothèque Sonner) pour afficher des notifications visuelles à l'utilisateur
import { toast } from 'sonner';
// Importation du conteneur de formulaire d'authentification (layout commun : titre, erreur, footer)
import AuthFormContainer from './ui/AuthFormContainer';
// Importation du composant FormField réutilisable qui combine label, input et message d'erreur
import FormField from './ui/FormField';
// Importation des constantes d'authentification : messages d'erreur, routes, textes des boutons, titres, liens, placeholders, labels
import {
  AUTH_ERRORS,
  AUTH_ROUTES,
  AUTH_BUTTON_TEXT,
  AUTH_TITLES,
  AUTH_LINKS,
  AUTH_PLACEHOLDERS,
  AUTH_LABELS
} from '@/app/lib/constants/auth';
// Importation des classes CSS centralisées pour les styles d'authentification (inputs, boutons, liens, etc.)
import { AUTH_STYLES } from '@/app/lib/styles/auth';

// Composant principal de connexion exporté - gère la connexion par email/mot de passe et via les réseaux sociaux
export const SignIn = () => {
  // État de chargement pour le bouton de connexion Google (true = spinner affiché)
  const [isLoading, setIsLoading] = useState(false);
  // État de chargement pour le bouton de connexion Apple (true = spinner affiché)
  const [appleLoading, setAppleLoading] = useState(false);
  // État de chargement pour le formulaire email/mot de passe (true = spinner affiché)
  const [formLoading, setFormLoading] = useState(false);
  // Hook pour lire les paramètres de recherche de l'URL (?callbackUrl=..., ?error=...)
  const searchParams = useSearchParams();
  // Hook pour la navigation programmatique (redirection après connexion réussie)
  const router = useRouter();
  // Récupération de l'URL de retour depuis les paramètres ou '/' par défaut
  const callbackUrl = searchParams.get('callbackUrl') || '/';
  // Récupération d'un éventuel message d'erreur passé via l'URL (ex: email_not_verified)
  const error = searchParams.get('error');
  // État du formulaire contrôlé : stocke les valeurs email et mot de passe saisies
  const [formData, setFormData] = useState({
    email: '',       // Valeur du champ email
    password: '',    // Valeur du champ mot de passe
  });
  // État des erreurs de validation par champ (email et/ou password)
  const [formErrors, setFormErrors] = useState<{ email?: string; password?: string }>({});

  // Fonction asynchrone pour gérer la connexion via Google OAuth
  const handleGoogleSignIn = async () => {
    // Activer l'état de chargement du bouton Google
    setIsLoading(true);
    try {
      // Appel à NextAuth pour déclencher le flux OAuth Google avec redirection automatique
      await signIn('google', {
        callbackUrl,     // URL de retour après connexion réussie
        redirect: true,  // Redirection automatique vers Google puis vers callbackUrl
      });
    } catch (error) {
      // En cas d'erreur, afficher dans la console et montrer un toast d'erreur
      console.error('Erreur de connexion Google:', error);
      toast.error(AUTH_ERRORS.GENERAL_ERROR);
    } finally {
      // Désactiver l'état de chargement dans tous les cas (succès ou erreur)
      setIsLoading(false);
    }
  };

  // Fonction asynchrone pour gérer la connexion via Apple (actuellement désactivée dans l'UI)
  const handleAppleSignIn = async () => {
    // Activer l'état de chargement du bouton Apple
    setAppleLoading(true);
    // Appel à NextAuth pour déclencher le flux OAuth Apple
    await signIn('apple', { callbackUrl: callbackUrl });
    // Désactiver l'état de chargement après la tentative
    setAppleLoading(false);
  };

  // Fonction générique pour gérer la connexion via un fournisseur OAuth quelconque
  const handleSignIn = async (provider: string) => {
    try {
      // Appel à NextAuth avec le fournisseur spécifié et redirection automatique
      await signIn(provider, {
        callbackUrl: callbackUrl,  // URL de retour après connexion
        redirect: true,            // Redirection automatique activée
      });
    } catch (error) {
      // En cas d'erreur, afficher dans la console du navigateur
      console.error('Erreur de connexion:', error);
    }
  };

  // Fonction pour gérer les changements de valeur dans les champs du formulaire
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    // Extraire le nom du champ et sa nouvelle valeur depuis l'événement
    const { name, value } = e.target;
    // Mettre à jour l'état formData en fusionnant la nouvelle valeur avec les valeurs existantes
    setFormData((prev) => ({ ...prev, [name]: value }));

    // Réinitialiser l'erreur du champ modifié pour fournir un retour immédiat à l'utilisateur
    if (formErrors[name as keyof typeof formErrors]) {
      setFormErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  // Fonction asynchrone pour gérer la soumission du formulaire de connexion email/mot de passe
  const handleEmailSignIn = async (e: React.FormEvent) => {
    // Empêcher le rechargement de la page (comportement par défaut de la soumission de formulaire)
    e.preventDefault();
    // Activer l'état de chargement du bouton de soumission
    setFormLoading(true);

    try {
      // Validation côté client des données du formulaire avec le schéma Zod loginSchema
      const validationResult = loginSchema.safeParse(formData);

      // Si la validation échoue, extraire et afficher les erreurs pour chaque champ
      if (!validationResult.success) {
        // Formatage des erreurs Zod pour accéder aux messages par nom de champ
        const errors = validationResult.error.format();
        // Mise à jour de l'état des erreurs avec le premier message d'erreur de chaque champ
        setFormErrors({
          email: errors.email?._errors[0],
          password: errors.password?._errors[0],
        });
        // Désactiver le chargement et arrêter l'exécution de la fonction
        setFormLoading(false);
        return;
      }

      // Appel à NextAuth avec le fournisseur 'credentials' (email + mot de passe) sans redirection automatique
      const result = await signIn('credentials', {
        redirect: false,             // Pas de redirection automatique pour gérer la réponse manuellement
        email: formData.email,       // Email saisi par l'utilisateur
        password: formData.password, // Mot de passe saisi par l'utilisateur
      });

      // Vérifier si NextAuth a retourné une erreur dans la réponse
      if (result?.error) {
        // Si l'erreur est spécifiquement "email non vérifié", afficher le toast et rediriger
        if (result.error === AUTH_ERRORS.EMAIL_NOT_VERIFIED) {
          toast.error(AUTH_ERRORS.EMAIL_NOT_VERIFIED);
          router.push(AUTH_ROUTES.VERIFY_REQUEST);
        } else {
          // Pour toute autre erreur, afficher un message d'identifiants invalides
          toast.error(AUTH_ERRORS.INVALID_CREDENTIALS);
        }
      } else {
        // Si pas d'erreur, la connexion a réussi : rediriger vers l'URL de retour
        router.push(callbackUrl);
      }
    } catch (err) {
      // En cas d'exception inattendue, logger l'erreur et afficher un toast générique
      console.error('Erreur lors de la connexion:', err);
      toast.error(AUTH_ERRORS.GENERAL_ERROR);
    } finally {
      // Désactiver l'état de chargement dans tous les cas (succès, erreur, exception)
      setFormLoading(false);
    }
  };

  // Détermination du message d'erreur à afficher en haut du formulaire selon le paramètre d'URL 'error'
  const errorMessage = error && error !== 'email_not_verified'
    ? AUTH_ERRORS.GENERAL_ERROR            // Erreur générique si le paramètre n'est pas 'email_not_verified'
    : error === 'email_not_verified'
    ? AUTH_ERRORS.EMAIL_NOT_VERIFIED       // Message spécifique si l'email n'est pas vérifié
    : '';                                  // Pas de message si pas d'erreur

  // Contenu du pied de formulaire : lien vers la page d'inscription pour les nouveaux utilisateurs
  const footerContent = (
    <>
      {/* Texte invitant l'utilisateur à créer un compte */}
      <span className="text-sm text-gray-600">{AUTH_LINKS.DONT_HAVE_ACCOUNT}</span>
      {/* Lien cliquable vers la page d'inscription */}
      <Link href={AUTH_ROUTES.REGISTER} className={AUTH_STYLES.LINK_TEXT}>
        {AUTH_LINKS.REGISTER}
      </Link>
    </>
  );

  // Rendu du composant de connexion
  return (
    // Conteneur du formulaire d'authentification avec titre, message d'erreur et contenu du footer
    <AuthFormContainer
      title={AUTH_TITLES.SIGN_IN}
      errorMessage={errorMessage}
      footerContent={footerContent}
    >
      {/* Formulaire de connexion par email et mot de passe avec espacement vertical entre les champs */}
      <form onSubmit={handleEmailSignIn} className="space-y-4">
        {/* Champ email : utilise le composant FormField réutilisable avec label, input et erreur */}
        <FormField
          id="email"
          name="email"
          type="email"
          value={formData.email}
          onChange={handleInputChange}
          label={AUTH_LABELS.EMAIL}
          placeholder={AUTH_PLACEHOLDERS.EMAIL}
          error={formErrors.email}
          autoComplete="email"
        />

        {/* Bloc du champ mot de passe avec lien "Mot de passe oublié" */}
        <div>
          {/* Conteneur flex pour placer le label et le lien côte à côte */}
          <div className="flex justify-between">
            {/* Label du champ mot de passe */}
            <label htmlFor="password" className={AUTH_STYLES.LABEL}>
              {AUTH_LABELS.PASSWORD}
            </label>
            {/* Lien vers la page de réinitialisation du mot de passe */}
            <Link href={AUTH_ROUTES.FORGOT_PASSWORD} className={AUTH_STYLES.LINK_TEXT}>
              {AUTH_LINKS.FORGOT_PASSWORD}
            </Link>
          </div>
          {/* Champ de saisie du mot de passe avec style conditionnel selon la présence d'une erreur */}
          <input
            id="password"
            name="password"
            type="password"
            value={formData.password}
            onChange={handleInputChange}
            className={formErrors.password ? AUTH_STYLES.INPUT_ERROR : AUTH_STYLES.INPUT}
            autoComplete="current-password"
          />
          {/* Affichage du message d'erreur sous le champ si une erreur de validation existe */}
          {formErrors.password && (
            <p className={AUTH_STYLES.ERROR_TEXT}>{formErrors.password}</p>
          )}
        </div>

        {/* Bouton de soumission du formulaire avec indicateur de chargement */}
        <Button
          type="submit"
          isLoading={formLoading}
          className={AUTH_STYLES.BUTTON}
        >
          {AUTH_BUTTON_TEXT.SIGN_IN}
        </Button>
      </form>

      {/* Séparateur visuel "Ou continuer avec" entre le formulaire et les boutons sociaux */}
      <div className={AUTH_STYLES.DIVIDER_CONTAINER}>
        {/* Ligne horizontale du séparateur */}
        <div className={AUTH_STYLES.DIVIDER_LINE}>
          <div className="w-full border-t border-gray-300"></div>
        </div>
        {/* Texte au centre du séparateur */}
        <div className={AUTH_STYLES.DIVIDER_TEXT}>
          <span className={AUTH_STYLES.DIVIDER_TEXT_CONTENT}>Ou continuer avec</span>
        </div>
      </div>

      {/* Conteneur des boutons de connexion sociale avec animation d'entrée en fondu */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2 }}
        className={AUTH_STYLES.SOCIAL_BUTTONS_CONTAINER}
      >
        {/* Bouton de connexion Google */}
        <Button
          onClick={handleGoogleSignIn}
          isLoading={isLoading}
          variant="black"
          className={AUTH_STYLES.BUTTON}
        >
          {/* Afficher le logo Google seulement quand le bouton n'est pas en chargement */}
          {!isLoading && (
            <Image
              src="/logo/google.webp"
              alt="Google"
              width={20}
              height={20}
              className="mr-2"
            />
          )}
          {/* Texte du bouton Google */}
          {AUTH_BUTTON_TEXT.CONTINUE_WITH_GOOGLE}
        </Button>

        {/* Conteneur relatif pour le bouton Apple désactivé avec overlay "Bientôt disponible" */}
        <div className="relative">
          {/* Bouton Apple désactivé (disabled) avec opacité réduite */}
          <Button
            disabled
            variant="secondary"
            className={`${AUTH_STYLES.BUTTON} opacity-50`}
          >
            {/* Logo Apple */}
            <Image
              src="/logo/apple.svg"
              alt="Apple"
              width={20}
              height={20}
              className="mr-2"
            />
            {/* Texte du bouton Apple */}
            {AUTH_BUTTON_TEXT.CONTINUE_WITH_APPLE}
          </Button>
          {/* Overlay semi-transparent par-dessus le bouton Apple indiquant que la fonctionnalité arrive bientôt */}
          <span className="absolute inset-0 flex items-center justify-center text-sm text-white font-medium bg-black/60 rounded-md">
            Bientôt disponible
          </span>
        </div>
      </motion.div>
    </AuthFormContainer>
  );
}
