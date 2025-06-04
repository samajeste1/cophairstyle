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

// Types pour le formulaire de contact
type ContactFormData = {
  typeClient: 'particulier' | 'entreprise'; // Nouveau champ
  nom: string;
  email: string;
  telephone: string;
  nomEntreprise?: string; // Champ conditionnel
  poste?: string; // Champ conditionnel
  secteurActivite?: string; // Champ conditionnel
  sujet: string;
  message: string;
  doNotSubscribeToNewsletter: boolean; // Case à cocher pour NE PAS s'inscrire à la newsletter
};

export default function ContactForm() {
  // États pour gérer l'envoi du formulaire
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [submitError, setSubmitError] = useState('');

  // Configuration du formulaire avec react-hook-form
  const {
    register,
    handleSubmit,
    watch, // Pour observer les changements de typeClient
    reset,
    formState: { errors },
  } = useForm<ContactFormData>({
    defaultValues: {
      typeClient: 'particulier', // Valeur par défaut
      doNotSubscribeToNewsletter: false, // Par défaut, l'utilisateur SERA inscrit à la newsletter
    },
  });

  const typeClientSelectionne = watch('typeClient'); // Observer la valeur de typeClient

  // Fonction pour gérer l'envoi du formulaire
  const onSubmit = async (data: ContactFormData) => {
    setIsSubmitting(true);
    setSubmitError('');
    
    try {
      // Envoi des données à notre API
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });
      
      const result = await response.json();
      
      if (!response.ok) {
        throw new Error(result.error || 'Une erreur est survenue lors de l\'envoi du formulaire');
      }
      
      console.log('Message envoyé avec succès:', result);
      setSubmitSuccess(true);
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
      {/* Message de succès */}
      {submitSuccess && (
        <NotificationPopup
          isVisible={submitSuccess}
          type="contact"
          onClose={() => setSubmitSuccess(false)}
        />
      )}
      
      {/* Message d'erreur */}
      {submitError && (
        <div className="p-4 bg-red-50 rounded-md border border-red-200 text-red-700">
          {submitError}
        </div>
      )}
      
      {/* Type de client */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Vous êtes : *</label>
        <div className="flex space-x-4">
          <label className="flex items-center">
            <input
              type="radio"
              value="particulier"
              {...register('typeClient', { required: "Veuillez sélectionner une option" })}
              className="mr-2 h-4 w-4 text-gold focus:ring-gold border-gray-300"
            />
            <span className="text-gray-700">Un particulier</span>
          </label>
          <label className="flex items-center">
            <input
              type="radio"
              value="entreprise"
              {...register('typeClient', { required: "Veuillez sélectionner une option" })}
              className="mr-2 h-4 w-4 text-gold focus:ring-gold border-gray-300"
            />
            <span className="text-gray-700">Une entreprise</span>
          </label>
        </div>
        {errors.typeClient && <p className="mt-1 text-sm text-red-600">{errors.typeClient.message}</p>}
      </div>
      
      {/* Champ Nom */}
      <div>
        <label htmlFor="nom" className="block text-sm font-medium text-gray-700 mb-1">
          Nom complet *
        </label>
        <input
          id="nom"
          type="text"
          className={`w-full px-4  py-2 border ${errors.nom ? 'border-red-500' : 'border-gray-300'} rounded-md focus:ring-2 focus:ring-gold/50 focus:border-gold transition-colors`}
          {...register('nom', { required: "Le nom est requis" })}
        />
        {errors.nom && (
          <p className="mt-1 text-sm text-red-600">{errors.nom.message}</p>
        )}
      </div>
      
      {/* Champs spécifiques à l'entreprise */}
      {typeClientSelectionne === 'entreprise' && (
        <>
          <div>
            <label htmlFor="nomEntreprise" className="block text-sm font-medium text-gray-700 mb-1">
              Nom de l'entreprise *
            </label>
            <input
              id="nomEntreprise"
              type="text"
              className={`w-full px-4 py-2 border ${errors.nomEntreprise ? 'border-red-500' : 'border-gray-300'} rounded-md focus:ring-2 focus:ring-gold/50 focus:border-gold transition-colors`}
              {...register('nomEntreprise', { 
                required: typeClientSelectionne === 'entreprise' ? "Le nom de l'entreprise est requis" : false 
              })}
            />
            {errors.nomEntreprise && (
              <p className="mt-1 text-sm text-red-600">{errors.nomEntreprise.message}</p>
            )}
          </div>

          <div>
            <label htmlFor="poste" className="block text-sm font-medium text-gray-700 mb-1">
              Votre poste (optionnel)
            </label>
            <input
              id="poste"
              type="text"
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-gold/50 focus:border-gold transition-colors"
              {...register('poste')}
            />
          </div>

          <div>
            <label htmlFor="secteurActivite" className="block text-sm font-medium text-gray-700 mb-1">
              Secteur d'activité (optionnel)
            </label>
            <input
              id="secteurActivite"
              type="text"
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-gold/50 focus:border-gold transition-colors"
              {...register('secteurActivite')}
              placeholder="Ex: Restauration, Technologie, Conseil..."
            />
          </div>
        </>
      )}
      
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
          Téléphone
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
          <option value="information_generale">Demande d'information générale</option>
          <option value="reservation_groupe">Réservation pour un groupe</option>
          <option value="privatisation">Privatisation d'espace</option>
          <option value="evenement_entreprise">Événement d'entreprise</option>
          <option value="partenariat">Proposition de partenariat</option>
          <option value="menu">Questions sur nos menus</option>
          <option value="recrutement">Recrutement</option>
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
          placeholder={typeClientSelectionne === 'entreprise' ? "Décrivez votre besoin, le type d'événement envisagé, le nombre de personnes, etc." : "N'hésitez pas à nous faire part de votre demande..."}
        ></textarea>
        {errors.message && (
          <p className="mt-1 text-sm text-red-600">{errors.message.message}</p>
        )}
      </div>

      {/* Case à cocher pour ne pas s'inscrire à la newsletter */}
      <div>
        <label className="flex items-start space-x-3 cursor-pointer">
          <input
            type="checkbox"
            {...register('doNotSubscribeToNewsletter')}
            className="mt-1 h-4 w-4 text-gold focus:ring-gold border-gray-300 rounded"
          />
          <div className="text-sm">
            <span className="text-gray-700">
              Je ne souhaite pas recevoir la newsletter de L'Esplanade avec nos actualités, 
              événements spéciaux et offres exclusives.
            </span>
            <p className="text-xs text-gray-500 mt-1">
              Vous pouvez vous réinscrire à tout moment. Vos données sont protégées 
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