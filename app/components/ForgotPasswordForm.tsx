'use client';

import { useState } from 'react';
import Button from '@/app/components/ui/Button';
import Link from 'next/link';
import { forgotPasswordSchema } from '@/app/lib/validation/auth';
import { toast } from 'sonner';
import AuthFormContainer from './ui/AuthFormContainer';
import FormField from './ui/FormField';

export const ForgotPasswordForm = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setEmail(e.target.value);
    setEmailError('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setSuccessMessage('');
    
    try {
      // Valider l'email
      const validationResult = forgotPasswordSchema.safeParse({ email });
      
      if (!validationResult.success) {
        const errors = validationResult.error.format();
        setEmailError(errors.email?._errors[0] || 'Email invalide');
        setIsLoading(false);
        return;
      }
      
      // Appeler l'API de récupération de mot de passe
      const response = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email }),
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || 'Une erreur est survenue');
      }
      
      // Afficher un message de succès
      setSuccessMessage(data.message || 'Si votre email est enregistré, vous recevrez un lien de réinitialisation de mot de passe.');
      toast.success('Email de réinitialisation envoyé si l\'adresse existe.');
      
      // Réinitialiser le formulaire
      setEmail('');
      
    } catch (error: any) {
      console.error('Erreur lors de la demande de réinitialisation:', error);
      toast.error(error.message || 'Une erreur est survenue. Veuillez réessayer.');
    } finally {
      setIsLoading(false);
    }
  };

  const footerContent = (
    <Link href="/auth/signin" className="text-sm text-secondary hover:text-secondary-dark transition-colors">
      Retour à la connexion
    </Link>
  );

  return (
    <AuthFormContainer
      title="Réinitialisation du mot de passe"
      subtitle="Saisissez votre adresse email pour recevoir un lien de réinitialisation"
      successMessage={successMessage}
      footerContent={footerContent}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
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
        
        <div className="mt-6">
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