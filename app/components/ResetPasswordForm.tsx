'use client';

import { useState, useEffect } from 'react';
import Button from '@/app/components/ui/Button';
import Link from 'next/link';
import { resetPasswordSchema } from '@/app/lib/validation/auth';
import { useRouter, useSearchParams } from 'next/navigation';
import { toast } from 'sonner';
import AuthFormContainer from './ui/AuthFormContainer';
import FormField from './ui/FormField';

export const ResetPasswordForm = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get('token') || '';
  
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    password: '',
    confirmPassword: '',
  });
  const [formErrors, setFormErrors] = useState<{
    password?: string;
    confirmPassword?: string;
  }>({});
  const [successMessage, setSuccessMessage] = useState('');
  const [tokenError, setTokenError] = useState('');

  useEffect(() => {
    // Vérifier si un token est présent
    if (!token) {
      setTokenError('Token de réinitialisation manquant. Veuillez réessayer ou demander un nouveau lien.');
    }
  }, [token]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    
    // Réinitialiser l'erreur lorsque l'utilisateur modifie le champ
    if (formErrors[name as keyof typeof formErrors]) {
      setFormErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!token) {
      setTokenError('Token de réinitialisation manquant. Veuillez réessayer ou demander un nouveau lien.');
      return;
    }
    
    setIsLoading(true);
    setSuccessMessage('');
    
    try {
      // Valider le formulaire
      const validationResult = resetPasswordSchema.safeParse({
        ...formData,
        token,
      });
      
      if (!validationResult.success) {
        const errors = validationResult.error.format();
        setFormErrors({
          password: errors.password?._errors[0],
          confirmPassword: errors.confirmPassword?._errors[0],
        });
        setIsLoading(false);
        return;
      }
      
      // Appeler l'API de réinitialisation de mot de passe
      const response = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          password: formData.password,
          confirmPassword: formData.confirmPassword,
          token,
        }),
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || 'Une erreur est survenue lors de la réinitialisation du mot de passe');
      }
      
      // Afficher un message de succès
      setSuccessMessage(data.message || 'Mot de passe réinitialisé avec succès!');
      toast.success(data.message || 'Mot de passe réinitialisé avec succès!');
      
      // Réinitialiser le formulaire
      setFormData({
        password: '',
        confirmPassword: '',
      });
      
      // Rediriger vers la page de connexion après un délai
      setTimeout(() => {
        router.push('/auth/signin');
      }, 3000);
      
    } catch (error: any) {
      console.error('Erreur lors de la réinitialisation du mot de passe:', error);
      if (error.message === 'Token invalide ou expiré' || error.message === 'Le lien de réinitialisation a expiré') {
        setTokenError(error.message);
      } else {
        toast.error(error.message || 'Une erreur est survenue. Veuillez réessayer.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const footerContent = (
    <Link href="/auth/signin" className="text-sm text-secondary hover:text-secondary-dark transition-colors">
      Retour à la connexion
    </Link>
  );

  // Personnaliser le message d'erreur pour inclure le lien de demande d'un nouveau lien
  const errorContent = tokenError ? (
    <div className="mt-4 p-3 bg-red-100 text-error rounded-md border border-red-200">
      {tokenError}
      <div className="mt-2">
        <Link href="/auth/forgot-password" className="font-medium text-secondary underline hover:text-secondary-dark transition-colors">
          Demander un nouveau lien
        </Link>
      </div>
    </div>
  ) : null;

  return (
    <AuthFormContainer
      title="Réinitialisation du mot de passe"
      subtitle="Créez un nouveau mot de passe sécurisé"
      successMessage={successMessage}
      errorMessage={tokenError && !errorContent ? tokenError : undefined}
      footerContent={footerContent}
    >
      {errorContent}

      {!tokenError && (
        <form onSubmit={handleSubmit} className="space-y-4">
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
          
          <div className="mt-6">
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