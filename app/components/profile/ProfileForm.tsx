// Directive Next.js indiquant que ce composant s'exécute côté client (navigateur)
'use client';

// Importation du hook useState pour gérer l'état local du formulaire
import { useState } from 'react';
// Importation du type UserProfile pour le typage des données utilisateur
import { UserProfile } from '@/app/types/user';
// Importation de la fonction toast de la bibliothèque sonner pour les notifications
import { toast } from 'sonner';

// Définition de l'interface TypeScript pour les propriétés du composant ProfileForm
interface ProfileFormProps {
  // Données initiales du profil utilisateur (null si nouveau profil)
  initialData: UserProfile | null;
}

// Exportation par défaut du composant ProfileForm (formulaire de profil utilisateur)
export default function ProfileForm({ initialData }: ProfileFormProps) {
  // État du formulaire initialisé avec les données existantes ou des valeurs par défaut
  const [formData, setFormData] = useState({
    // Numéro de téléphone : valeur existante ou chaîne vide
    phoneNumber: initialData?.phoneNumber || '',
    // Langue préférée : valeur existante ou français par défaut
    preferredLanguage: initialData?.preferredLanguage || 'fr',
    // Objet adresse avec sous-champs
    address: {
      // Rue : valeur existante ou chaîne vide
      street: initialData?.address?.street || '',
      // Ville : valeur existante ou chaîne vide
      city: initialData?.address?.city || '',
      // Code postal : valeur existante ou chaîne vide
      postalCode: initialData?.address?.postalCode || '',
      // Pays : valeur existante ou "France" par défaut
      country: initialData?.address?.country || 'France',
    },
    // Objet préférences avec options booléennes
    preferences: {
      // Notifications activées : valeur existante ou false par défaut
      notifications: initialData?.preferences?.notifications || false,
      // Newsletter activée : valeur existante ou false par défaut
      newsletter: initialData?.preferences?.newsletter || false,
    }
  });

  // Fonction asynchrone de soumission du formulaire
  const handleSubmit = async (e: React.FormEvent) => {
    // Empêcher le rechargement de la page par défaut du formulaire
    e.preventDefault();
    try {
      // Envoi de la requête PUT à l'API de mise à jour du profil
      const response = await fetch('/api/user/profile', {
        // Méthode HTTP PUT pour la mise à jour
        method: 'PUT',
        // En-têtes indiquant que le corps est en JSON
        headers: {
          'Content-Type': 'application/json',
        },
        // Conversion des données du formulaire en chaîne JSON
        body: JSON.stringify(formData),
      });

      // Vérification du succès de la réponse (status 200-299)
      if (!response.ok) throw new Error('Erreur lors de la mise à jour');

      // Affichage d'un toast de succès
      toast.success('Profil mis à jour avec succès');
    } catch (error) {
      // Affichage d'un toast d'erreur en cas d'échec
      toast.error('Erreur lors de la mise à jour du profil');
    }
  };

  // Rendu du composant formulaire
  return (
    // Formulaire avec gestionnaire de soumission et espacement vertical entre les champs
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* ===== Champ Numéro de téléphone ===== */}
      <div>
        {/* Label du champ téléphone */}
        <label className="block text-sm font-medium text-primary mb-1">
          Numéro de téléphone
        </label>
        {/* Champ de saisie de type téléphone */}
        <input
          type="tel"
          // Valeur contrôlée liée à l'état du formulaire
          value={formData.phoneNumber}
          // Mise à jour de l'état à chaque modification
          onChange={(e) => setFormData({...formData, phoneNumber: e.target.value})}
          // Styles du champ avec bordure, ombre et transition de couleur au focus
          className="mt-1 block w-full rounded-md border border-gray-300 shadow-sm focus:border-secondary focus:ring-secondary/20 p-2 transition-colors"
        />
      </div>

      {/* ===== Champ Langue préférée ===== */}
      <div>
        {/* Label du champ langue */}
        <label className="block text-sm font-medium text-primary mb-1">
          Langue préférée
        </label>
        {/* Liste déroulante pour la sélection de la langue */}
        <select
          // Valeur contrôlée liée à l'état du formulaire
          value={formData.preferredLanguage}
          // Mise à jour de l'état lors de la sélection d'une langue
          onChange={(e) => setFormData({...formData, preferredLanguage: e.target.value})}
          // Styles du sélecteur avec bordure et transition
          className="mt-1 block w-full rounded-md border border-gray-300 shadow-sm focus:border-secondary focus:ring-secondary/20 p-2 transition-colors"
        >
          {/* Option pour le français */}
          <option value="fr">Français</option>
          {/* Option pour l'anglais */}
          <option value="en">English</option>
        </select>
      </div>

      {/* ===== Section Adresse ===== */}
      <div className="space-y-4">
        {/* Titre de la section adresse */}
        <h3 className="text-lg font-serif font-bold text-primary">Adresse</h3>
        {/* Grille responsive pour les champs d'adresse */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {/* Champ Rue */}
          <div>
            <label className="block text-sm font-medium text-primary mb-1">Rue</label>
            <input
              type="text"
              // Valeur contrôlée liée au sous-objet adresse
              value={formData.address.street}
              // Mise à jour de la rue tout en préservant les autres champs d'adresse
              onChange={(e) => setFormData({
                ...formData,
                address: {...formData.address, street: e.target.value}
              })}
              // Styles du champ
              className="mt-1 block w-full rounded-md border border-gray-300 shadow-sm focus:border-secondary focus:ring-secondary/20 p-2 transition-colors"
            />
          </div>
          {/* Champ Ville */}
          <div>
            <label className="block text-sm font-medium text-primary mb-1">Ville</label>
            <input
              type="text"
              // Valeur contrôlée liée au sous-objet adresse
              value={formData.address.city}
              // Mise à jour de la ville tout en préservant les autres champs d'adresse
              onChange={(e) => setFormData({
                ...formData,
                address: {...formData.address, city: e.target.value}
              })}
              // Styles du champ
              className="mt-1 block w-full rounded-md border border-gray-300 shadow-sm focus:border-secondary focus:ring-secondary/20 p-2 transition-colors"
            />
          </div>
          {/* Champ Code postal */}
          <div>
            <label className="block text-sm font-medium text-primary mb-1">Code postal</label>
            <input
              type="text"
              // Valeur contrôlée liée au sous-objet adresse
              value={formData.address.postalCode}
              // Mise à jour du code postal tout en préservant les autres champs d'adresse
              onChange={(e) => setFormData({
                ...formData,
                address: {...formData.address, postalCode: e.target.value}
              })}
              // Styles du champ
              className="mt-1 block w-full rounded-md border border-gray-300 shadow-sm focus:border-secondary focus:ring-secondary/20 p-2 transition-colors"
            />
          </div>
        </div>
      </div>

      {/* ===== Section Préférences ===== */}
      <div className="space-y-4">
        {/* Titre de la section préférences */}
        <h3 className="text-lg font-medium text-primary">Préférences</h3>
        <div className="space-y-2">
          {/* Case à cocher pour les notifications */}
          <label className="flex items-center">
            <input
              type="checkbox"
              // État contrôlé de la case à cocher
              checked={formData.preferences.notifications}
              // Mise à jour de la préférence de notifications
              onChange={(e) => setFormData({
                ...formData,
                preferences: {...formData.preferences, notifications: e.target.checked}
              })}
              // Styles de la case à cocher
              className="rounded border-gray-300 text-secondary focus:ring-secondary/20"
            />
            {/* Label de la case à cocher des notifications */}
            <span className="ml-2 text-gray-700">Recevoir des notifications</span>
          </label>
          {/* Case à cocher pour la newsletter */}
          <label className="flex items-center">
            <input
              type="checkbox"
              // État contrôlé de la case à cocher
              checked={formData.preferences.newsletter}
              // Mise à jour de la préférence de newsletter
              onChange={(e) => setFormData({
                ...formData,
                preferences: {...formData.preferences, newsletter: e.target.checked}
              })}
              // Styles de la case à cocher
              className="rounded border-gray-300 text-secondary focus:ring-secondary/20"
            />
            {/* Label de la case à cocher de la newsletter */}
            <span className="ml-2 text-gray-700">S'abonner à la newsletter</span>
          </label>
        </div>
      </div>

      {/* ===== Bouton de soumission ===== */}
      <div className="pt-5">
        {/* Bouton de sauvegarde occupant toute la largeur */}
        <button
          type="submit"
          // Styles du bouton : fond primaire, texte blanc, arrondi, ombre et transition
          className="w-full bg-primary text-white py-2 px-4 rounded-md hover:bg-primary-dark transition-colors shadow-sm hover:shadow-md"
        >
          Sauvegarder les modifications
        </button>
      </div>
    </form>
  );
}
