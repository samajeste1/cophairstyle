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

export function useServices() {
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchServices = async () => {
      try {
        const response = await fetch('/api/services');
        if (!response.ok) {
          throw new Error('Erreur lors de la récupération des services');
        }
        const data = await response.json();
        setServices(data);
        setError(null);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Erreur lors de la récupération des services');
        setServices([]);
      } finally {
        setLoading(false);
      }
    };

    fetchServices();
  }, []);

  const getServiceById = (id: string) => {
    return services.find(service => service._id === id);
  };

  return { services, loading, error, getServiceById };
} 