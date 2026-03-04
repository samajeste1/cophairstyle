// Directive Next.js : ce composant s'exécute côté client (navigateur), pas côté serveur
'use client';

// Importation de Framer Motion pour ajouter des animations d'entrée fluides (fondu, glissement)
import { motion } from 'framer-motion';
// Importation du composant Button personnalisé avec variantes de style (primaire, secondaire)
import Button from '@/app/components/ui/Button';
// Importation du composant Link de Next.js pour la navigation côté client sans rechargement de page
import Link from 'next/link';

// Composant de la page de demande de vérification d'email - affiché après l'inscription pour informer l'utilisateur
export const VerifyRequestContent = () => {
  // Rendu du composant
  return (
    // Conteneur pleine page centré verticalement et horizontalement avec fond gris clair
    <div className="min-h-screen flex items-center justify-center relative bg-gray-50">
      {/* Carte centrée avec largeur maximale de 448px (max-w-md) et marges latérales de 16px */}
      <div className="max-w-md w-full relative z-10 mx-4">
        {/* Conteneur avec grande ombre portée, coins arrondis et bordure */}
        <div className="relative shadow-2xl rounded-2xl border-2 border-black-500">
          {/* Fond blanc semi-transparent avec effet de flou (glassmorphism) pour un aspect moderne */}
          <div className="absolute inset-0 bg-white/80 backdrop-blur-lg rounded-2xl shadow-lg"></div>

          {/* Contenu principal avec padding de 32px et espacement vertical de 24px entre les sections */}
          <div className="relative p-8 space-y-6">
            {/* Animation d'entrée avec Framer Motion : fondu progressif + glissement vers le bas */}
            <motion.div
              initial={{ opacity: 0, y: -20 }}   // État initial : invisible, décalé de 20px vers le haut
              animate={{ opacity: 1, y: 0 }}      // État final : visible, position normale
              transition={{ duration: 0.5 }}       // Durée de l'animation : 500 millisecondes
              className="text-center"              // Centrage du texte
            >
              {/* Titre principal de la page */}
              <h2 className="mt-6 text-3xl font-extrabold text-gray-900">
                Vérifiez votre email
              </h2>

              {/* Zone d'information bleue contenant les instructions pour l'utilisateur */}
              <div className="mt-6 bg-blue-50 p-4 rounded-md text-blue-800">
                {/* Icône d'enveloppe email en SVG centrée */}
                <div className="flex justify-center mb-4">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    {/* Chemin SVG représentant une enveloppe (icône email) */}
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                </div>
                {/* Message principal informant que l'email de vérification a été envoyé */}
                <p className="text-lg">
                  Un email de vérification a été envoyé à votre adresse email.
                </p>
                {/* Instructions détaillées pour l'utilisateur */}
                <p className="mt-2">
                  Veuillez vérifier votre boîte de réception et cliquer sur le lien pour activer votre compte.
                </p>
              </div>

              {/* Section de conseil supplémentaire pour les cas où l'email n'arrive pas */}
              <div className="mt-6 space-y-4">
                <p className="text-gray-600">
                  N'avez-vous pas reçu l'email? Vérifiez votre dossier spam ou essayez de vous inscrire à nouveau.
                </p>
              </div>
            </motion.div>

            {/* Section des boutons d'action disposés verticalement avec espacement de 12px */}
            <div className="mt-6 flex flex-col space-y-3">
              {/* Lien vers la page de connexion encapsulant un bouton rouge */}
              <Link href="/auth/signin" passHref>
                {/* Bouton primaire rouge pour retourner à la page de connexion */}
                <Button className="w-full flex items-center justify-center bg-red-600 hover:bg-red-700">
                  Retour à la connexion
                </Button>
              </Link>

              {/* Lien vers la page d'accueil encapsulant un bouton secondaire */}
              <Link href="/" passHref>
                {/* Bouton secondaire (bordure grise) pour retourner à la page d'accueil */}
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
