'use client';

import { motion } from 'framer-motion';
import Button from '@/app/components/ui/Button';
import Link from 'next/link';

export const VerifyRequestContent = () => {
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
                Vérifiez votre email
              </h2>
              
              <div className="mt-6 bg-blue-50 p-4 rounded-md text-blue-800">
                <div className="flex justify-center mb-4">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                </div>
                <p className="text-lg">
                  Un email de vérification a été envoyé à votre adresse email.
                </p>
                <p className="mt-2">
                  Veuillez vérifier votre boîte de réception et cliquer sur le lien pour activer votre compte.
                </p>
              </div>
              
              <div className="mt-6 space-y-4">
                <p className="text-gray-600">
                  N'avez-vous pas reçu l'email? Vérifiez votre dossier spam ou essayez de vous inscrire à nouveau.
                </p>
              </div>
            </motion.div>

            <div className="mt-6 flex flex-col space-y-3">
              <Link href="/auth/signin" passHref>
                <Button className="w-full flex items-center justify-center bg-red-600 hover:bg-red-700">
                  Retour à la connexion
                </Button>
              </Link>
              
              <Link href="/" passHref>
                <Button variant="secondary" className="w-full flex items-center justify-center border-gray-300 hover:bg-gray-50">
                  Retour à l'accueil
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}; 