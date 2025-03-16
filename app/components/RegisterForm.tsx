'use client';

import { useState } from 'react';
import Button from '@/app/components/ui/Button';
import Link from 'next/link';
import { registerSchema } from '@/app/lib/validation/auth';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import AuthFormContainer from './ui/AuthFormContainer';
import FormField from './ui/FormField';

export const RegisterForm = () => {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [formErrors, setFormErrors] = useState<{
    name?: string;
    email?: string;
    password?: string;
    confirmPassword?: string;
  }>({});
  const [successMessage, setSuccessMessage] = useState('');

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
    setIsLoading(true);
    setSuccessMessage('');
    
    try {
      // Valider le formulaire
      const validationResult = registerSchema.safeParse(formData);
      
      if (!validationResult.success) {
        const errors = validationResult.error.format();
        setFormErrors({
          name: errors.name?._errors[0],
          email: errors.email?._errors[0],
          password: errors.password?._errors[0],
          confirmPassword: errors.confirmPassword?._errors[0],
        });
        setIsLoading(false);
        return;
      }
      
      // Appeler l'API d'inscription
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          password: formData.password,
          confirmPassword: formData.confirmPassword,
        }),
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || 'Une erreur est survenue lors de l\'inscription');
      }
      
      // Afficher un message de succès
      setSuccessMessage(data.message || 'Inscription réussie! Veuillez vérifier votre email pour activer votre compte.');
      toast.success('Inscription réussie! Veuillez vérifier votre email.');
      
      // Réinitialiser le formulaire
      setFormData({
        name: '',
        email: '',
        password: '',
        confirmPassword: '',
      });
      
      // Rediriger vers la page de vérification d'email
      setTimeout(() => {
        router.push('/auth/verify-request');
      }, 2000);
      
    } catch (error: any) {
      console.error('Erreur lors de l\'inscription:', error);
      toast.error(error.message || 'Une erreur est survenue. Veuillez réessayer.');
    } finally {
      setIsLoading(false);
    }
  };

  const footerContent = (
    <>
      <span className="text-sm text-gray-600">Vous avez déjà un compte ?</span>
      <Link href="/auth/signin" className="ml-1 text-sm text-secondary hover:text-secondary-dark transition-colors">
        Connectez-vous
      </Link>
    </>
  );

  return (
    <AuthFormContainer
      title="Créer un compte"
      subtitle="Rejoignez-nous pour profiter de nos services de Coiffure haut de gamme"
      successMessage={successMessage}
      footerContent={footerContent}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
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
            S'inscrire
          </Button>
        </div>
      </form>
    </AuthFormContainer>
  );
}; 