'use client';

import { signIn } from 'next-auth/react';
import Image from 'next/image';
import { useState } from 'react';
import Button from '@/app/components/ui/Button';
import { useRouter, useSearchParams } from 'next/navigation';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { loginSchema } from '@/app/lib/validation/auth';
import { toast } from 'sonner';

export const SignIn = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [appleLoading, setAppleLoading] = useState(false);
  const [formLoading, setFormLoading] = useState(false);
  const searchParams = useSearchParams();
  const router = useRouter();
  const callbackUrl = searchParams.get('callbackUrl') || '/';
  const error = searchParams.get('error');
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  const [formErrors, setFormErrors] = useState<{ email?: string; password?: string }>({});

  const handleGoogleSignIn = async () => {
    setIsLoading(true);
    await signIn('google', { callbackUrl: callbackUrl });
    setIsLoading(false);
  };

  const handleAppleSignIn = async () => {
    setAppleLoading(true);
    await signIn('apple', { callbackUrl: callbackUrl });
    setAppleLoading(false);
  };

  const handleSignIn = async (provider: string) => {
    try {
      await signIn(provider, {
        callbackUrl: callbackUrl,
        redirect: true,
      });
    } catch (error) {
      console.error('Erreur de connexion:', error);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    
    // Réinitialiser l'erreur lorsque l'utilisateur modifie le champ
    if (formErrors[name as keyof typeof formErrors]) {
      setFormErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  const handleEmailSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormLoading(true);
    
    try {
      // Valider le formulaire
      const validationResult = loginSchema.safeParse(formData);
      
      if (!validationResult.success) {
        const errors = validationResult.error.format();
        setFormErrors({
          email: errors.email?._errors[0],
          password: errors.password?._errors[0],
        });
        setFormLoading(false);
        return;
      }
      
      // Appeler NextAuth pour la connexion
      const result = await signIn('credentials', {
        redirect: false,
        email: formData.email,
        password: formData.password,
      });

      if (result?.error) {
        if (result.error === "Veuillez vérifier votre email avant de vous connecter") {
          toast.error('Veuillez vérifier votre email avant de vous connecter');
          router.push('/auth/verify-request');
        } else {
          toast.error('Email ou mot de passe incorrect');
        }
      } else {
        router.push(callbackUrl);
      }
    } catch (err) {
      console.error('Erreur lors de la connexion:', err);
      toast.error('Une erreur est survenue. Veuillez réessayer.');
    } finally {
      setFormLoading(false);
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
                Connectez-vous à votre compte
              </h2>
              {error && error !== 'email_not_verified' && (
                <div className="mt-2 text-red-600">
                  Une erreur s'est produite. Veuillez réessayer.
                </div>
              )}
              {error === 'email_not_verified' && (
                <div className="mt-2 text-red-600">
                  Veuillez vérifier votre email avant de vous connecter.
                </div>
              )}
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.1 }}
              className="mt-8"
            >
              <form onSubmit={handleEmailSignIn} className="space-y-4">
                <div>
                  <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                    Email
                  </label>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-red-500 focus:border-red-500"
                    placeholder="votre@email.com"
                  />
                  {formErrors.email && (
                    <p className="mt-1 text-sm text-red-600">{formErrors.email}</p>
                  )}
                </div>
                
                <div>
                  <div className="flex justify-between">
                    <label htmlFor="password" className="block text-sm font-medium text-gray-700">
                      Mot de passe
                    </label>
                    <Link href="/auth/forgot-password" className="text-sm text-red-500 hover:text-red-700">
                      Mot de passe oublié ?
                    </Link>
                  </div>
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
                
                <Button
                  type="submit"
                  isLoading={formLoading}
                  className="w-full flex items-center justify-center bg-red-600 hover:bg-red-700"
                >
                  Se connecter
                </Button>
              </form>
            </motion.div>

            <div className="mt-4 text-center">
              <span className="text-sm text-gray-600">Vous n'avez pas de compte ?</span>
              <Link href="/auth/register" className="ml-1 text-sm text-red-500 hover:text-red-700">
                Inscrivez-vous
              </Link>
            </div>

            <div className="mt-6 relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-300"></div>
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-2 bg-white text-gray-500">Ou continuer avec</span>
              </div>
            </div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.2 }}
              className="mt-6 space-y-4"
            >
              <Button
                onClick={() => handleSignIn('google')}
                isLoading={isLoading}
                className="w-full flex items-center justify-center bg-black hover:bg-grey-500 text-white border border-gray-300"
              >
                {!isLoading && (
                  <Image
                    src="/logo/google.webp"
                    alt="Google"
                    width={20}
                    height={20}
                    className="mr-2"
                  />
                )}
                Continuer avec Google
              </Button>

              <div className="relative">
                <Button
                  disabled
                  className="w-full flex items-center justify-center bg-gray-400 cursor-not-allowed opacity-50"
                >
                  <Image
                    src="/logo/apple.svg"
                    alt="Apple"
                    width={20}
                    height={20}
                    className="mr-2"
                  />
                  Continuer avec Apple
                </Button>
                <span className="absolute inset-0 flex items-center justify-center text-sm text-white font-medium bg-black/60 rounded">
                  Bientôt disponible
                </span>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
}