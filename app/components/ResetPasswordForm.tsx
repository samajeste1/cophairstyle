'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import Button from '@/app/components/ui/Button';
import Link from 'next/link';
import { resetPasswordSchema } from '@/app/lib/validation/auth';
import { useRouter, useSearchParams } from 'next/navigation';
import { toast } from 'sonner';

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

  return (
    <div className="min-h-screen flex items-center justify-center relative bg-gray-50">
      <div className="max-w-md w-full relative z-10 mx-4">
        <div className="relative shadow-2xl rounded-2xl border-2 border-black-500">
          {/* Fond avec effet de blur */}
          <div className="absolute inset-0 bg-white/80 backdrop-blur-lg rounded-2xl shadow-lg"></div>
          
          {/* Contenu */}
          <div className="relative p-8 space-y-6">
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="text-center"
            >
              <h2 className="mt-6 text-3xl font-extrabold text-gray-900">
                Réinitialisation du mot de passe
              </h2>
              <p className="mt-2 text-gray-600">
                Créez un nouveau mot de passe sécurisé
              </p>
              
              {tokenError && (
                <div className="mt-4 p-3 bg-red-100 text-red-700 rounded-md">
                  {tokenError}
                  <div className="mt-2">
                    <Link href="/auth/forgot-password" className="font-medium underline">
                      Demander un nouveau lien
                    </Link>
                  </div>
                </div>
              )}
              
              {successMessage && (
                <div className="mt-4 p-3 bg-green-100 text-green-700 rounded-md">
                  {successMessage}
                </div>
              )}
            </motion.div>

            {!tokenError && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.1 }}
              >
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <label htmlFor="password" className="block text-sm font-medium text-gray-700">
                      Nouveau mot de passe
                    </label>
                    <input
                      id="password"
                      name="password"
                      type="password"
                      value={formData.password}
                      onChange={handleInputChange}
                      className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-red-500 focus:border-red-500"
                    />
                    {formErrors.password && (
                      <p className="mt-1 text-sm text-red-600">{formErrors.password}</p>
                    )}
                  </div>
                  
                  <div>
                    <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700">
                      Confirmer le mot de passe
                    </label>
                    <input
                      id="confirmPassword"
                      name="confirmPassword"
                      type="password"
                      value={formData.confirmPassword}
                      onChange={handleInputChange}
                      className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-red-500 focus:border-red-500"
                    />
                    {formErrors.confirmPassword && (
                      <p className="mt-1 text-sm text-red-600">{formErrors.confirmPassword}</p>
                    )}
                  </div>
                  
                  <div className="mt-6">
                    <Button
                      type="submit"
                      isLoading={isLoading}
                      className="w-full flex items-center justify-center bg-red-600 hover:bg-red-700"
                    >
                      Réinitialiser le mot de passe
                    </Button>
                  </div>
                </form>
              </motion.div>
            )}

            <div className="mt-4 text-center">
              <Link href="/auth/signin" className="text-sm text-red-500 hover:text-red-700">
                Retour à la connexion
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}; 