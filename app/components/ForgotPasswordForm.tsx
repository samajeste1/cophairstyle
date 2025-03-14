'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import Button from '@/app/components/ui/Button';
import Link from 'next/link';
import { forgotPasswordSchema } from '@/app/lib/validation/auth';
import { toast } from 'sonner';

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
                Saisissez votre adresse email pour recevoir un lien de réinitialisation
              </p>
              
              {successMessage && (
                <div className="mt-4 p-3 bg-green-100 text-green-700 rounded-md">
                  {successMessage}
                </div>
              )}
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.1 }}
            >
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                    Email
                  </label>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    value={email}
                    onChange={handleInputChange}
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-red-500 focus:border-red-500"
                    placeholder="votre@email.com"
                  />
                  {emailError && (
                    <p className="mt-1 text-sm text-red-600">{emailError}</p>
                  )}
                </div>
                
                <div className="mt-6">
                  <Button
                    type="submit"
                    isLoading={isLoading}
                    className="w-full flex items-center justify-center bg-red-600 hover:bg-red-700"
                  >
                    Envoyer le lien de réinitialisation
                  </Button>
                </div>
              </form>
            </motion.div>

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