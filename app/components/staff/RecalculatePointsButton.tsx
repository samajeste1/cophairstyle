'use client';

import { useState } from 'react';
import { toast } from 'react-hot-toast';

export default function RecalculatePointsButton() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);

  const handleRecalculatePoints = async () => {
    if (!confirm('Êtes-vous sûr de vouloir recalculer les points de fidélité pour tous les utilisateurs ? Cette action réinitialisera les points actuels.')) {
      return;
    }

    setLoading(true);
    setResult(null);

    try {
      const response = await fetch('/api/debug/recalculate-points', {
        method: 'POST',
      });

      if (!response.ok) {
        throw new Error('Erreur lors du recalcul des points');
      }

      const data = await response.json();
      setResult(data);
      toast.success('Points de fidélité recalculés avec succès');
    } catch (error) {
      console.error('Erreur:', error);
      toast.error('Erreur lors du recalcul des points');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mt-4">
      <button
        onClick={handleRecalculatePoints}
        disabled={loading}
        className="px-4 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {loading ? 'Recalcul en cours...' : 'Recalculer les points de fidélité'}
      </button>

      {result && (
        <div className="mt-4 p-4 bg-gray-50 rounded-md">
          <h3 className="text-lg font-medium text-gray-900 mb-2">Résultat du recalcul</h3>
          <div className="space-y-2">
            <p>Réservations traitées: {result.stats.totalBookings}</p>
            <p>Succès: {result.stats.success}</p>
            <p>Erreurs: {result.stats.errors}</p>
          </div>

          {result.users && result.users.length > 0 && (
            <div className="mt-4">
              <h4 className="text-md font-medium text-gray-900 mb-2">Utilisateurs mis à jour</h4>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Nom</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Email</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Points</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {result.users.map((user: any) => (
                      <tr key={user.id}>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{user.name}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{user.email}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{user.points}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
} 