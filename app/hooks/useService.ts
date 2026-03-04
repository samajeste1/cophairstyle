// Importation des hooks React : useState pour l'état local, useEffect pour les effets de bord
import { useState, useEffect } from 'react';

// Interface TypeScript définissant la structure d'un service de coiffure
interface Service {
  // Identifiant unique du service dans MongoDB
  _id: string;
  // Nom du service (ex: "Coupe femme", "Brushing")
  name: string;
  // Description détaillée du service
  description: string;
  // Durée du service en minutes
  duration: number;
  // Prix du service en euros
  price: number;
  // Points de fidélité gagnés pour ce service
  points: number;
  // Indique si le service est actuellement actif et proposé aux clients
  isActive: boolean;
}

// Hook personnalisé pour récupérer un service spécifique par son identifiant
export function useService(serviceId: string) {
  // État local pour stocker les données du service récupéré (null si pas encore chargé)
  const [service, setService] = useState<Service | null>(null);
  // État local pour indiquer si le chargement est en cours (true par défaut)
  const [loading, setLoading] = useState(true);
  // État local pour stocker un éventuel message d'erreur (null si pas d'erreur)
  const [error, setError] = useState<string | null>(null);

  // useEffect qui se déclenche à chaque changement de serviceId
  useEffect(() => {
    // Fonction asynchrone pour récupérer le service depuis l'API
    const fetchService = async () => {
      // Si aucun serviceId n'est fourni, on réinitialise l'état et on arrête
      if (!serviceId) {
        // On met le service à null car il n'y a rien à afficher
        setService(null);
        // On arrête l'indicateur de chargement
        setLoading(false);
        // On sort de la fonction
        return;
      }

      // Bloc try/catch pour gérer les erreurs de la requête API
      try {
        // Appel à l'API pour récupérer le service par son identifiant
        const response = await fetch(`/api/services/${serviceId}`);
        // Si la réponse HTTP n'est pas OK (code 200-299), on lance une erreur
        if (!response.ok) {
          throw new Error('Service non trouvé');
        }
        // Conversion de la réponse en objet JavaScript
        const data = await response.json();
        // Mise à jour de l'état avec les données du service
        setService(data);
        // Réinitialisation de l'erreur (au cas où il y en avait une avant)
        setError(null);
      } catch (err) {
        // En cas d'erreur, on stocke le message d'erreur (ou un message par défaut)
        setError(err instanceof Error ? err.message : 'Erreur lors de la récupération du service');
        // On remet le service à null car les données ne sont pas fiables
        setService(null);
      } finally {
        // Dans tous les cas (succès ou erreur), on arrête l'indicateur de chargement
        setLoading(false);
      }
    };

    // Appel de la fonction asynchrone de récupération
    fetchService();
  // Dépendance : se ré-exécute quand le serviceId change
  }, [serviceId]);

  // Retour de l'objet contenant le service, l'état de chargement et l'erreur éventuelle
  return { service, loading, error };
}
