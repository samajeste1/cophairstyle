'use client';

import { useState } from 'react';
import { UserProfile } from '@/app/types/user';
import { toast } from 'sonner';

interface ProfileFormProps {
  initialData: UserProfile | null;
}

export default function ProfileForm({ initialData }: ProfileFormProps) {
  const [formData, setFormData] = useState({
    phoneNumber: initialData?.phoneNumber || '',
    preferredLanguage: initialData?.preferredLanguage || 'fr',
    address: {
      street: initialData?.address?.street || '',
      city: initialData?.address?.city || '',
      postalCode: initialData?.address?.postalCode || '',
      country: initialData?.address?.country || 'France',
    },
    preferences: {
      notifications: initialData?.preferences?.notifications || false,
      newsletter: initialData?.preferences?.newsletter || false,
    }
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const response = await fetch('/api/user/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      if (!response.ok) throw new Error('Erreur lors de la mise à jour');

      toast.success('Profil mis à jour avec succès');
    } catch (error) {
      toast.error('Erreur lors de la mise à jour du profil');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <label className="block text-sm font-medium text-primary mb-1">
          Numéro de téléphone
        </label>
        <input
          type="tel"
          value={formData.phoneNumber}
          onChange={(e) => setFormData({...formData, phoneNumber: e.target.value})}
          className="mt-1 block w-full rounded-md border border-gray-300 shadow-sm focus:border-secondary focus:ring-secondary/20 p-2 transition-colors"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-primary mb-1">
          Langue préférée
        </label>
        <select
          value={formData.preferredLanguage}
          onChange={(e) => setFormData({...formData, preferredLanguage: e.target.value})}
          className="mt-1 block w-full rounded-md border border-gray-300 shadow-sm focus:border-secondary focus:ring-secondary/20 p-2 transition-colors"
        >
          <option value="fr">Français</option>
          <option value="en">English</option>
        </select>
      </div>

      <div className="space-y-4">
        <h3 className="text-lg font-serif font-bold text-primary">Adresse</h3>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-sm font-medium text-primary mb-1">Rue</label>
            <input
              type="text"
              value={formData.address.street}
              onChange={(e) => setFormData({
                ...formData,
                address: {...formData.address, street: e.target.value}
              })}
              className="mt-1 block w-full rounded-md border border-gray-300 shadow-sm focus:border-secondary focus:ring-secondary/20 p-2 transition-colors"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-primary mb-1">Ville</label>
            <input
              type="text"
              value={formData.address.city}
              onChange={(e) => setFormData({
                ...formData,
                address: {...formData.address, city: e.target.value}
              })}
              className="mt-1 block w-full rounded-md border border-gray-300 shadow-sm focus:border-secondary focus:ring-secondary/20 p-2 transition-colors"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-primary mb-1">Code postal</label>
            <input
              type="text"
              value={formData.address.postalCode}
              onChange={(e) => setFormData({
                ...formData,
                address: {...formData.address, postalCode: e.target.value}
              })}
              className="mt-1 block w-full rounded-md border border-gray-300 shadow-sm focus:border-secondary focus:ring-secondary/20 p-2 transition-colors"
            />
          </div>
        </div>
      </div>

      <div className="space-y-4">
        <h3 className="text-lg font-medium text-primary">Préférences</h3>
        <div className="space-y-2">
          <label className="flex items-center">
            <input
              type="checkbox"
              checked={formData.preferences.notifications}
              onChange={(e) => setFormData({
                ...formData,
                preferences: {...formData.preferences, notifications: e.target.checked}
              })}
              className="rounded border-gray-300 text-secondary focus:ring-secondary/20"
            />
            <span className="ml-2 text-gray-700">Recevoir des notifications</span>
          </label>
          <label className="flex items-center">
            <input
              type="checkbox"
              checked={formData.preferences.newsletter}
              onChange={(e) => setFormData({
                ...formData,
                preferences: {...formData.preferences, newsletter: e.target.checked}
              })}
              className="rounded border-gray-300 text-secondary focus:ring-secondary/20"
            />
            <span className="ml-2 text-gray-700">S'abonner à la newsletter</span>
          </label>
        </div>
      </div>

      <div className="pt-5">
        <button
          type="submit"
          className="w-full bg-primary text-white py-2 px-4 rounded-md hover:bg-primary-dark transition-colors shadow-sm hover:shadow-md"
        >
          Sauvegarder les modifications
        </button>
      </div>
    </form>
  );
} 