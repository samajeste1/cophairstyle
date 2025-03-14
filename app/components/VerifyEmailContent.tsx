'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import Button from '@/app/components/ui/Button';
import Link from 'next/link';
import { useSearchParams, useRouter } from 'next/navigation';

export const VerifyEmailContent = () => {
  const searchParams = useSearchParams();
  const router = useRouter();
  const token = searchParams.get('token');
  
  const [isLoading, setIsLoading] = useState(false);
  const [isVerified, setIsVerified] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [debugInfo, setDebugInfo] = useState<any>(null);

  useEffect(() => {
    // Si un token est présent, vérifier l'email
    if (token) {
      verifyEmail(token);
    } else {
      setMessage('Veuillez vérifier votre email en cliquant sur le lien qui vous a été envoyé.');
    }
  }, [token]);

  const verifyEmail = async (token: string) => {
    setIsLoading(true);
    setError('');
    
    try {
      console.log('Vérification du token:', token);
      
      const response = await fetch(`/api/auth/verify-email?token=${token}`, {
        method: 'GET',
      });
      
      const data = await response.json();
      setDebugInfo(data);
      
      console.log('Réponse de vérification:', data);
      
      if (!response.ok) {
        throw new Error(data.error || 'Une erreur est survenue lors de la vérification');
      }
      
      setIsVerified(true);
      setMessage(data.message || 'Votre email a été vérifié avec succès!');
      
    } catch (error: any) {
      console.error('Erreur lors de la vérification de l\'email:', error);
      setError(error.message || 'Une erreur est survenue. Veuillez réessayer.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSignIn = () => {
    router.push('/auth/signin');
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
                Vérification de l'email
              </h2>
              
              {isLoading && (
                <div className="mt-8 flex justify-center">
                  <div className="w-12 h-12 border-4 border-red-600 border-t-transparent rounded-full animate-spin"></div>
                </div>
              )}
              
              {error && (
                <div className="mt-4 p-3 bg-red-100 text-red-700 rounded-md">
                  {error}
                </div>
              )}
              
              {!isLoading && !error && (
                <div className="mt-4">
                  {isVerified ? (
                    <motion.div 
                      initial={{ scale: 0.8, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ duration: 0.5 }}
                      className="p-3 bg-green-100 text-green-700 rounded-md"
                    >
                      <div className="flex justify-center mb-4">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                      </div>
                      <p className="text-lg font-medium">{message}</p>
                      <p className="text-sm text-gray-600 mt-2">Vous pouvez maintenant vous connecter avec votre email et mot de passe.</p>
                    </motion.div>
                  ) : (
                    <p className="text-gray-600 mt-2">
                      {message || 'Vérification en cours...'}
                    </p>
                  )}
                </div>
              )}
              
              {debugInfo && process.env.NODE_ENV === 'development' && (
                <div className="mt-4 p-3 bg-gray-100 text-gray-700 rounded-md text-left text-xs">
                  <pre>{JSON.stringify(debugInfo, null, 2)}</pre>
                </div>
              )}
            </motion.div>

            <div className="mt-6">
              {isVerified ? (
                <Button 
                  onClick={handleSignIn}
                  className="w-full flex items-center justify-center bg-red-600 hover:bg-red-700"
                >
                  Se connecter
                </Button>
              ) : (
                <Link href="/" passHref>
                  <Button className="w-full flex items-center justify-center bg-gray-600 hover:bg-gray-700">
                    Retour à l'accueil
                  </Button>
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}; 