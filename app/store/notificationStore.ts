// Importation de la fonction "create" de Zustand pour créer un store de gestion d'état global
import { create } from 'zustand';

// Interface TypeScript définissant la structure du store de notifications
interface NotificationState {
  // Tableau contenant toutes les notifications actuellement affichées
  notifications: Array<{
    // Identifiant unique de la notification (basé sur le timestamp)
    id: string;
    // Le message texte de la notification affiché à l'utilisateur
    message: string;
    // Le type de notification : succès (vert), erreur (rouge) ou information (bleu)
    type: 'success' | 'error' | 'info';
  }>;
  // Fonction pour ajouter une nouvelle notification au store
  addNotification: (message: string, type: 'success' | 'error' | 'info') => void;
  // Fonction pour supprimer une notification du store par son identifiant
  removeNotification: (id: string) => void;
}

// Création du store Zustand pour la gestion des notifications dans toute l'application
export const useNotificationStore = create<NotificationState>((set) => ({
  // Initialisation du tableau de notifications à vide
  notifications: [],
  // Implémentation de la fonction d'ajout de notification
  addNotification: (message, type) => set((state) => ({
    // On crée un nouveau tableau en copiant les notifications existantes et en ajoutant la nouvelle
    notifications: [...state.notifications, {
      // Génération d'un identifiant unique basé sur le timestamp actuel en millisecondes
      id: Date.now().toString(),
      // Le message de la notification passé en paramètre
      message,
      // Le type de la notification passé en paramètre
      type
    }]
  })),
  // Implémentation de la fonction de suppression de notification par identifiant
  removeNotification: (id) => set((state) => ({
    // On filtre le tableau pour ne garder que les notifications dont l'id ne correspond pas à celui passé en paramètre
    notifications: state.notifications.filter(n => n.id !== id)
  }))
}));
