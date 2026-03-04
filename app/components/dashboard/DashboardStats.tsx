// Directive Next.js indiquant que ce composant s'exécute côté client (navigateur)
'use client';

// Importation des hooks React pour gérer l'état et les effets de bord
import { useState, useEffect } from 'react';
// Importation du hook useSession de NextAuth pour accéder à la session utilisateur
import { useSession } from 'next-auth/react';
// Importation des icônes Heroicons pour les statistiques
import {
  CheckCircleIcon, // Icône coche pour les réservations terminées
  ClockIcon, // Icône horloge pour les réservations en attente
  CurrencyEuroIcon, // Icône euro pour le total dépensé
  MapIcon // Icône carte (non utilisée dans le rendu actuel)
} from '@heroicons/react/24/outline';
// Importation du composant Link de Next.js (non utilisé dans le rendu actuel)
import Link from 'next/link';

// Interface TypeScript définissant la structure des statistiques
interface Stats {
  totalBookings: number; // Nombre total de réservations
  completedBookings: number; // Nombre de réservations terminées
  pendingBookings: number; // Nombre de réservations en attente
  confirmedBookings: number; // Nombre de réservations confirmées
  totalSpent: number; // Montant total dépensé
  totalDistance: number; // Distance totale (non utilisée dans le rendu)
  loyaltyPoints: number; // Points de fidélité (non utilisés dans le rendu)
}

// Composant principal des statistiques du tableau de bord, exporté par défaut
export default function DashboardStats() {
  // Récupération de la session utilisateur via NextAuth
  const { data: session } = useSession();
  // État local pour stocker les statistiques avec des valeurs initiales à zéro
  const [stats, setStats] = useState<Stats>({
    totalBookings: 0,
    completedBookings: 0,
    pendingBookings: 0,
    confirmedBookings: 0,
    totalSpent: 0,
    totalDistance: 0,
    loyaltyPoints: 0
  });
  // État local pour gérer l'indicateur de chargement
  const [loading, setLoading] = useState(true);

  // Effet qui se déclenche quand la session change pour charger les statistiques
  useEffect(() => {
    // Fonction asynchrone pour récupérer les statistiques depuis l'API
    const fetchStats = async () => {
      try {
        // Log de débogage indiquant le début de la récupération
        console.log('Récupération des statistiques...');
        // Appel à l'API des statistiques de réservation
        const response = await fetch('/api/bookings/stats');
        // Log du code de statut de la réponse
        console.log('Réponse reçue:', response.status);

        // Vérifier si la réponse n'est pas valide
        if (!response.ok) {
          // Lire le texte d'erreur de la réponse
          const errorText = await response.text();
          // Afficher l'erreur API dans la console
          console.error('Erreur API:', errorText);
          // Lancer une erreur pour passer dans le bloc catch
          throw new Error('Erreur lors de la récupération des statistiques');
        }

        // Convertir la réponse en JSON
        const data = await response.json();
        // Log des données reçues pour débogage
        console.log('Données reçues:', data);
        // Mettre à jour l'état avec les statistiques reçues
        setStats(data);
      } catch (error) {
        // Afficher l'erreur complète dans la console
        console.error('Erreur complète:', error);
        // En cas d'erreur, réinitialiser les statistiques à zéro
        setStats({
          totalBookings: 0,
          completedBookings: 0,
          pendingBookings: 0,
          confirmedBookings: 0,
          totalSpent: 0,
          totalDistance: 0,
          loyaltyPoints: 0
        });
      } finally {
        // Désactiver l'indicateur de chargement dans tous les cas
        setLoading(false);
      }
    };

    // Vérifier si une session existe avant de lancer la récupération
    if (session) {
      console.log('Session trouvée, démarrage de la récupération');
      // Lancer la récupération des statistiques
      fetchStats();
    } else {
      // Log si aucune session n'est trouvée
      console.log('Pas de session trouvée');
    }
  }, [session]); // Dépendance : se relance quand la session change

  // Afficher un message de chargement si les données ne sont pas encore prêtes
  if (loading) {
    return (
      <div className="py-4 text-center text-gray-500">
        Chargement des statistiques...
      </div>
    );
  }

  // Définition des éléments de statistiques à afficher sous forme de cartes
  const statItems = [
    {
      name: 'Réservations terminées', // Libellé de la statistique
      value: stats.completedBookings, // Valeur : nombre de réservations terminées
      icon: <CheckCircleIcon className="h-6 w-6 text-success" />, // Icône verte de succès
      color: 'bg-success/10', // Couleur de fond de la carte
      borderColor: 'border-success/20', // Couleur de bordure de la carte
    },
    {
      name: 'En attente', // Libellé de la statistique
      value: stats.confirmedBookings, // Valeur : nombre de réservations confirmées/en attente
      icon: <ClockIcon className="h-6 w-6 text-primary" />, // Icône horloge couleur primaire
      color: 'bg-primary/5', // Couleur de fond de la carte
      borderColor: 'border-primary/20', // Couleur de bordure de la carte
    },
    {
      name: 'Total dépensé', // Libellé de la statistique
      value: `${stats.totalSpent} €`, // Valeur : montant total dépensé avec symbole euro
      icon: <CurrencyEuroIcon className="h-6 w-6 text-secondary" />, // Icône euro couleur secondaire
      color: 'bg-secondary/10', // Couleur de fond de la carte
      borderColor: 'border-secondary/20', // Couleur de bordure de la carte
    },
  ];

  // Log de débogage pour le rendu des statistiques
  console.log('Rendu des statistiques:', stats);

  // Rendu du composant avec les cartes de statistiques
  return (
    <div>
      {/* Grille responsive : 1 colonne sur mobile, 3 colonnes sur tablette et desktop */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        {/* Itération sur chaque élément de statistique pour créer une carte */}
        {statItems.map((item, index) => (
          // Carte individuelle avec couleur de fond et bordure dynamiques
          <div
            key={index}
            className={`${item.color} p-6 rounded-xl border ${item.borderColor || 'border-transparent'} shadow-luxury relative`}
          >
            {/* Disposition horizontale : icône à gauche, texte à droite */}
            <div className="flex items-center">
              {/* Conteneur de l'icône avec fond semi-transparent */}
              <div className="mr-4 p-3 rounded-full bg-white/10">{item.icon}</div>
              {/* Texte : nom de la statistique et sa valeur */}
              <div>
                {/* Nom de la statistique en petite police grise */}
                <p className={`text-sm font-medium text-gray-600 opacity-80`}>{item.name}</p>
                {/* Valeur de la statistique en gros caractères gras */}
                <p className={`text-2xl font-bold text-primary`}>{item.value}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
