// Importation des hooks React : useState pour l'état local, useEffect pour les effets de bord
import { useState, useEffect } from 'react';

// Interface TypeScript définissant la structure d'un service de coiffure
interface Service {
  // Identifiant unique du service dans MongoDB
  _id: string;
  // Nom du service (ex: "Coupe homme", "Mèches")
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

// Hook personnalisé pour récupérer la liste de tous les services disponibles
export function useServices() {
  // État local pour stocker le tableau des services récupérés (tableau vide par défaut)
  const [services, setServices] = useState<Service[]>([]);
  // État local pour indiquer si le chargement est en cours (true par défaut)
  const [loading, setLoading] = useState(true);
  // État local pour stocker un éventuel message d'erreur (null si pas d'erreur)
  const [error, setError] = useState<string | null>(null);

  // useEffect qui se déclenche une seule fois au montage du composant (tableau de dépendances vide)
  useEffect(() => {
    // Fonction asynchrone pour récupérer tous les services depuis l'API
    const fetchServices = async () => {
      // Bloc try/catch pour gérer les erreurs de la requête API
      try {
        // Appel à l'API pour récupérer la liste de tous les services
        const response = await fetch('/api/services');
        // Si la réponse HTTP n'est pas OK (code 200-299), on lance une erreur
        if (!response.ok) {
          throw new Error('Erreur lors de la récupération des services');
        }
        // Conversion de la réponse JSON en tableau d'objets JavaScript
        const data = await response.json();
        // Mise à jour de l'état avec le tableau des services
        setServices(data);
        // Réinitialisation de l'erreur (au cas où il y en avait une avant)
        setError(null);
      } catch (err) {
        // En cas d'erreur, on stocke le message d'erreur (ou un message par défaut)
        setError(err instanceof Error ? err.message : 'Erreur lors de la récupération des services');
        // On remet la liste des services à un tableau vide
        setServices([]);
      } finally {
        // Dans tous les cas (succès ou erreur), on arrête l'indicateur de chargement
        setLoading(false);
      }
    };

    // Appel de la fonction asynchrone de récupération
    fetchServices();
  // Tableau de dépendances vide : l'effet ne s'exécute qu'une seule fois au montage
  }, []);

  // Fonction utilitaire pour trouver un service spécifique par son identifiant
  const getServiceById = (id: string) => {
    // Recherche dans le tableau des services celui dont l'_id correspond à l'id passé en paramètre
    return services.find(service => service._id === id);
  };

  // Retour de l'objet contenant les services, l'état de chargement, l'erreur et la fonction de recherche
  return { services, loading, error, getServiceById };
}
