import { useState, useEffect } from 'react';

interface Service {
  _id: string;
  name: string;
  description: string;
  duration: number;
  price: number;
  points: number;
  isActive: boolean;
}

export function useService(serviceId: string) {
  const [service, setService] = useState<Service | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchService = async () => {
      if (!serviceId) {
        setService(null);
        setLoading(false);
        return;
      }

      try {
        const response = await fetch(`/api/services/${serviceId}`);
        if (!response.ok) {
          throw new Error('Service non trouvé');
        }
        const data = await response.json();
        setService(data);
        setError(null);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Erreur lors de la récupération du service');
        setService(null);
      } finally {
        setLoading(false);
      }
    };

    fetchService();
  }, [serviceId]);

  return { service, loading, error };
} 