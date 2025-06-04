'use client';

import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import NotificationPopup from './NotificationPopup';

const buttonStyle = {
  background: `linear-gradient(to right, rgba(201, 165, 95, 0.9), rgba(201, 165, 95, 1))`,
  borderWidth: '2px',
  borderColor: `rgba(201, 165, 95, 0.7)`,
  boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
  transition: 'all 0.4s cubic-bezier(0.16, 1, 0.3, 1), transform 0.3s ease, box-shadow 0.3s ease'
};

// Types pour le formulaire de contact particulier
type ContactFormData = {
  nom: string;
  email: string;
  telephone?: string;
  sujet: string;
  message: string;
  subscribeToNewsletter: boolean; // Case à cocher pour s'inscrire à la newsletter
};

export default function ContactFormParticulier() {
  // États pour gérer l'envoi du formulaire
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [newsletterSuccess, setNewsletterSuccess] = useState(false);

  // Configuration du formulaire avec react-hook-form
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ContactFormData>({
    defaultValues: {
      subscribeToNewsletter: true, // Par défaut, l'utilisateur s'inscrit à la newsletter
    },
  });

  // Fonction pour gérer l'envoi du formulaire
  const onSubmit = async (data: ContactFormData) => {
    setIsSubmitting(true);
    setSubmitError('');
    
    try {
      // Envoi du message de contact
      const contactResponse = await fetch('/api/contact', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          typeClient: 'particulier',
          nom: data.nom,
          email: data.email,
          telephone: data.telephone,
          sujet: data.sujet,
          message: data.message,
          doNotSubscribeToNewsletter: !data.subscribeToNewsletter, // Inverser la logique
        }),
      });
      
      const contactResult = await contactResponse.json();
      
      if (!contactResponse.ok) {
        throw new Error(contactResult.error || 'Une erreur est survenue lors de l\'envoi du formulaire');
      }
      
      console.log('Message envoyé avec succès:', contactResult);
      setSubmitSuccess(true);

      // Si l'utilisateur s'inscrit à la newsletter, gérer l'inscription séparément
      if (data.subscribeToNewsletter) {
        try {
          const newsletterResponse = await fetch('/api/newsletter', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({ email: data.email }),
          });
          
          const newsletterResult = await newsletterResponse.json();
          
          if (newsletterResponse.ok) {
            setNewsletterSuccess(true);
          } else {
            console.warn('Erreur inscription newsletter:', newsletterResult.message);
            // Ne pas faire échouer le formulaire si seule la newsletter échoue
          }
        } catch (newsletterError) {
          console.warn('Erreur inscription newsletter:', newsletterError);
          // Ne pas faire échouer le formulaire si seule la newsletter échoue
        }
      }
      
      reset(); // Réinitialiser le formulaire après l'envoi
    } catch (error: any) {
      console.error('Erreur lors de l\'envoi:', error);
      setSubmitError(error.message || 'Une erreur est survenue lors de l\'envoi du formulaire. Veuillez réessayer.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="mt-8 bg-white rounded-lg shadow-lg border border-gold/20 relative overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-gold/90 to-gold"></div>
      <div className="p-8">
        <h3 className="text-2xl font-bold text-gray-800 mb-6 text-center font-display">Contactez-nous</h3>
        
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {/* Messages de succès */}
          {submitSuccess && (
            <NotificationPopup
              isVisible={submitSuccess}
              type="contact"
              onClose={() => setSubmitSuccess(false)}
            />
          )}
          
          {newsletterSuccess && (
            <NotificationPopup
              isVisible={newsletterSuccess}
              type="newsletter"
              onClose={() => setNewsletterSuccess(false)}
            />
          )}
          
          {/* Message d'erreur */}
          {submitError && (
            <div className="p-4 bg-red-50 rounded-md border border-red-200 text-red-700">
              {submitError}
            </div>
          )}
          
          {/* Champ Nom */}
          <div>
            <label htmlFor="nom" className="block text-sm font-medium text-gray-700 mb-1">
              Nom complet *
            </label>
            <input
              id="nom"
              type="text"
              className={`w-full px-4 py-2 border ${errors.nom ? 'border-red-500' : 'border-gray-300'} rounded-md focus:ring-2 focus:ring-gold/50 focus:border-gold transition-colors`}
              {...register('nom', { required: "Le nom est requis" })}
            />
            {errors.nom && (
              <p className="mt-1 text-sm text-red-600">{errors.nom.message}</p>
            )}
          </div>
          
          {/* Champ Email */}
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
              Email *
            </label>
            <input
              id="email"
              type="email"
              className={`w-full px-4 py-2 border ${errors.email ? 'border-red-500' : 'border-gray-300'} rounded-md focus:ring-2 focus:ring-gold/50 focus:border-gold transition-colors`}
              {...register('email', { 
                required: "L'email est requis",
                pattern: {
                  value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                  message: "Adresse email invalide"
                }
              })}
            />
            {errors.email && (
              <p className="mt-1 text-sm text-red-600">{errors.email.message}</p>
            )}
          </div>
          
          {/* Champ Téléphone */}
          <div>
            <label htmlFor="telephone" className="block text-sm font-medium text-gray-700 mb-1">
              Téléphone (optionnel)
            </label>
            <input
              id="telephone"
              type="tel"
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-gold/50 focus:border-gold transition-colors"
              {...register('telephone')}
            />
          </div>
          
          {/* Champ Sujet */}
          <div>
            <label htmlFor="sujet" className="block text-sm font-medium text-gray-700 mb-1">
              Sujet *
            </label>
            <select
              id="sujet"
              className={`w-full px-4 py-2 border ${errors.sujet ? 'border-red-500' : 'border-gray-300'} rounded-md focus:ring-2 focus:ring-gold/50 focus:border-gold transition-colors`}
              {...register('sujet', { required: "Le sujet est requis" })}
            >
              <option value="">Sélectionnez un sujet</option>
              <option value="prise_rendez_vous">Prise de rendez-vous</option>
              <option value="information_generale">Demande d'information générale</option>
              <option value="services_coiffure">Questions sur nos services de coiffure</option>
              <option value="tarifs">Informations sur les tarifs</option>
              <option value="horaires">Questions sur les horaires</option>
              <option value="produits">Questions sur nos produits</option>
              <option value="reclamation">Réclamation ou retour</option>
              <option value="autre">Autre demande</option>
            </select>
            {errors.sujet && (
              <p className="mt-1 text-sm text-red-600">{errors.sujet.message}</p>
            )}
          </div>
          
          {/* Champ Message */}
          <div>
            <label htmlFor="message" className="block text-sm font-medium text-gray-700 mb-1">
              Message *
            </label>
            <textarea
              id="message"
              rows={5}
              className={`w-full px-4 py-2 border ${errors.message ? 'border-red-500' : 'border-gray-300'} rounded-md focus:ring-2 focus:ring-gold/50 focus:border-gold transition-colors`}
              {...register('message', { required: "Le message est requis" })}
              placeholder="Décrivez votre demande, vos préférences ou toute information utile..."
            ></textarea>
            {errors.message && (
              <p className="mt-1 text-sm text-red-600">{errors.message.message}</p>
            )}
          </div>

          {/* Case à cocher pour s'inscrire à la newsletter */}
          <div>
            <label className="flex items-start space-x-3 cursor-pointer">
              <input
                type="checkbox"
                {...register('subscribeToNewsletter')}
                className="mt-1 h-4 w-4 text-gold focus:ring-gold border-gray-300 rounded"
              />
              <div className="text-sm">
                <span className="text-gray-700">
                  Je souhaite recevoir la newsletter de CopHairStyle avec les actualités, 
                  conseils beauté et offres exclusives.
                </span>
                <p className="text-xs text-gray-500 mt-1">
                  Vous pouvez vous désinscrire à tout moment. Vos données sont protégées 
                  conformément à notre politique de confidentialité.
                </p>
              </div>
            </label>
          </div>
          
          {/* Bouton d'envoi */}
          <div className="flex justify-center">
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-8 py-4 rounded-sm font-medium text-sm uppercase tracking-wider bg-yellow-500 text-white transform transition-all duration-500 ease-out hover:scale-105 hover:shadow-lg w-full sm:w-auto"
              style={buttonStyle}
            >
              {isSubmitting ? (
                <>
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white inline" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Envoi en cours...
                </>
              ) : 'Envoyer le message'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
} 