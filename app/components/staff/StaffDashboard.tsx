// Directive Next.js indiquant que ce composant s'exécute côté client (navigateur)
'use client';

// Importation des hooks React pour gérer l'état et les effets de bord
import { useState, useEffect } from 'react';
// Importation du hook useSession de NextAuth pour accéder à la session utilisateur
import { useSession } from 'next-auth/react';
// Importation de la fonction format de date-fns et de la locale française
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
// Importation des types TypeScript pour les réservations avec données utilisateur et les statuts
import { BookingWithUser, BookingStatus } from '@/app/types/booking';
// Importation des icônes Heroicons utilisées dans les onglets de navigation
import {
  CheckCircleIcon, // Icône coche pour les mises à jour en temps réel
  CalendarIcon, // Icône calendrier pour l'onglet calendrier
  ChartBarIcon, // Icône graphique pour l'onglet statistiques
  ClockIcon, // Icône horloge pour l'onglet réservations
  UserCircleIcon, // Icône utilisateur pour l'onglet profil
  CogIcon, // Icône engrenage (non utilisée dans les onglets actuels)
  WrenchScrewdriverIcon // Icône outil pour l'onglet services
} from '@heroicons/react/24/outline';
// Importation des composants enfants utilisés dans chaque onglet
import Calendar from '@/app/components/staff/Calendar'; // Calendrier des réservations
import Statistics from '@/app/components/staff/Statistics'; // Statistiques et graphiques
import BookingsList from '@/app/components/staff/BookingsList'; // Liste des réservations
import RealTimeUpdates from '@/app/components/staff/RealTimeUpdates'; // Mises à jour en direct
import Profile from '@/app/components/staff/Profile'; // Profil du staff
import ServicesManagement from '@/app/components/staff/ServicesManagement'; // Gestion des services

// Type union pour les onglets disponibles dans le tableau de bord staff
type DashboardTab = 'calendar' | 'bookings' | 'stats' | 'realtime' | 'profile' | 'settings';

// Composant principal du tableau de bord staff, exporté par défaut
export default function StaffDashboard() {
  // Récupération de la session utilisateur via NextAuth
  const { data: session } = useSession();
  // État local pour gérer l'onglet actuellement actif (par défaut : calendrier)
  const [activeTab, setActiveTab] = useState<DashboardTab>('calendar');
  // État local pour stocker la liste des réservations
  const [bookings, setBookings] = useState<BookingWithUser[]>([]);
  // État local pour gérer l'indicateur de chargement initial
  const [loading, setLoading] = useState(true);
  // État local pour stocker les IDs des réservations en cours de traitement (éviter les doubles clics)
  const [loadingBookingIds, setLoadingBookingIds] = useState<string[]>([]);
  // État local pour stocker les statistiques calculées
  const [stats, setStats] = useState({
    totalBookings: 0, // Nombre total de réservations
    totalRevenue: 0, // Revenu total des réservations terminées
    averagePrice: 0, // Prix moyen par réservation terminée
    completionRate: 0 // Taux de complétion (terminées / confirmées en %)
  });

  // Fonction pour calculer les statistiques à partir des données de réservations
  const calculateStats = (bookingsData: BookingWithUser[]) => {
    // Log de débogage avec les données reçues
    console.log('Calcul des statistiques avec les données:', bookingsData);
    // Filtrer les réservations terminées
    const completed = bookingsData.filter(b => b.status === 'completed');
    // Filtrer les réservations confirmées
    const confirmed = bookingsData.filter(b => b.status === 'confirmed');
    // Logs de débogage
    console.log('Réservations complétées:', completed.length);
    console.log('Réservations confirmées:', confirmed.length);
    // Retourner les statistiques calculées
    return {
      totalBookings: bookingsData.length, // Nombre total de réservations
      totalRevenue: completed.reduce((sum, b) => sum + (b.serviceDetails?.price || 0), 0), // Somme des prix des terminées
      averagePrice: completed.length ? completed.reduce((sum, b) => sum + (b.serviceDetails?.price || 0), 0) / completed.length : 0, // Moyenne des prix
      completionRate: confirmed.length ? (completed.length / confirmed.length) * 100 : 0 // Taux terminées/confirmées
    };
  };

  // Fonction asynchrone pour charger les réservations depuis l'API staff
  const fetchBookings = async () => {
    try {
      // Log de début de chargement
      console.log('Début du chargement des réservations');
      // Appel à l'API des réservations staff
      const response = await fetch('/api/staff/bookings');
      // Log du code de statut de la réponse
      console.log('Réponse reçue:', response.status);
      // Vérifier la validité de la réponse
      if (!response.ok) throw new Error('Erreur lors de la récupération des réservations');
      // Convertir la réponse en JSON
      const data = await response.json();
      // Log des données reçues
      console.log('Données reçues:', data);
      // Mettre à jour l'état avec les réservations
      setBookings(data);
      // Calculer les nouvelles statistiques
      const newStats = calculateStats(data);
      // Log des statistiques calculées
      console.log('Nouvelles statistiques calculées:', newStats);
      // Mettre à jour l'état des statistiques
      setStats(newStats);
    } catch (error) {
      // Afficher l'erreur dans la console
      console.error('Erreur:', error);
    } finally {
      // Désactiver l'indicateur de chargement
      setLoading(false);
    }
  };

  // Effet qui charge les réservations quand la session change
  useEffect(() => {
    // Charger les réservations uniquement si une session existe
    if (session) {
      fetchBookings();
    }
  }, [session]); // Dépendance : session

  // Fonction asynchrone pour confirmer une réservation en attente
  const confirmBooking = async (bookingId: string) => {
    try {
      // Ajouter l'ID de la réservation à la liste des IDs en cours de traitement
      setLoadingBookingIds(prev => [...prev, bookingId]);
      // Appel à l'API de confirmation de réservation
      const response = await fetch('/api/staff/confirm-booking', {
        method: 'POST', // Méthode HTTP POST
        headers: {
          'Content-Type': 'application/json', // Type de contenu JSON
        },
        body: JSON.stringify({ bookingId }), // Corps de la requête avec l'ID
      });

      // Vérifier la validité de la réponse
      if (!response.ok) throw new Error('Erreur lors de la confirmation');

      // Mettre à jour immédiatement l'interface utilisateur (mise à jour optimiste)
      const updatedBookings = bookings.map(booking =>
        booking._id === bookingId
          ? { ...booking, status: 'confirmed' as BookingStatus } // Changer le statut en "confirmé"
          : booking // Laisser les autres inchangées
      );
      setBookings(updatedBookings); // Mettre à jour la liste
      setStats(calculateStats(updatedBookings)); // Recalculer les statistiques

      // Recharger les données depuis le serveur pour synchroniser
      await fetchBookings();
    } catch (error) {
      // Afficher l'erreur dans la console
      console.error('Erreur:', error);
    } finally {
      // Retirer l'ID de la liste des réservations en cours de traitement
      setLoadingBookingIds(prev => prev.filter(id => id !== bookingId));
    }
  };

  // Fonction asynchrone pour annuler une réservation
  const cancelBooking = async (bookingId: string) => {
    try {
      // Ajouter l'ID à la liste des réservations en cours de traitement
      setLoadingBookingIds(prev => [...prev, bookingId]);
      // Appel à l'API d'annulation de réservation
      const response = await fetch('/api/staff/cancel-booking', {
        method: 'POST', // Méthode HTTP POST
        headers: {
          'Content-Type': 'application/json', // Type de contenu JSON
        },
        body: JSON.stringify({ bookingId }), // Corps avec l'ID de la réservation
      });

      // Vérifier la validité de la réponse
      if (!response.ok) throw new Error('Erreur lors de l\'annulation');

      // Mise à jour optimiste de l'interface
      const updatedBookings = bookings.map(booking =>
        booking._id === bookingId
          ? { ...booking, status: 'cancelled' as BookingStatus } // Changer le statut en "annulé"
          : booking // Laisser les autres inchangées
      );
      setBookings(updatedBookings); // Mettre à jour la liste
      setStats(calculateStats(updatedBookings)); // Recalculer les statistiques

      // Recharger les données depuis le serveur
      await fetchBookings();
    } catch (error) {
      // Afficher l'erreur dans la console
      console.error('Erreur:', error);
    } finally {
      // Retirer l'ID de la liste des réservations en traitement
      setLoadingBookingIds(prev => prev.filter(id => id !== bookingId));
    }
  };

  // Fonction asynchrone pour marquer une réservation comme terminée
  const markAsCompleted = async (bookingId: string) => {
    try {
      // Ajouter l'ID à la liste des réservations en cours de traitement
      setLoadingBookingIds(prev => [...prev, bookingId]);
      // Rechercher la réservation dans la liste locale
      const booking = bookings.find(b => b._id === bookingId);
      // Vérifier si la réservation existe
      if (!booking) {
        console.error('Réservation non trouvée');
        return; // Arrêter si non trouvée
      }

      // Vérifier si la réservation est déjà terminée
      if (booking.status === 'completed') {
        console.log('La réservation est déjà marquée comme terminée');
        return; // Arrêter si déjà terminée
      }

      // Vérifier que la réservation est bien confirmée avant de la terminer
      if (booking.status !== 'confirmed') {
        console.error('La réservation doit être confirmée avant d\'être marquée comme terminée');
        return; // Arrêter si non confirmée
      }

      // Appel à l'API pour marquer la réservation comme terminée
      const response = await fetch('/api/staff/complete-booking', {
        method: 'POST', // Méthode HTTP POST
        headers: {
          'Content-Type': 'application/json', // Type de contenu JSON
        },
        body: JSON.stringify({ bookingId }), // Corps avec l'ID de la réservation
      });

      // Vérifier la validité de la réponse
      if (!response.ok) throw new Error('Erreur lors de la mise à jour');

      // Mise à jour optimiste de l'interface
      const updatedBookings = bookings.map(booking =>
        booking._id === bookingId
          ? { ...booking, status: 'completed' as BookingStatus } // Changer le statut en "terminé"
          : booking // Laisser les autres inchangées
      );
      setBookings(updatedBookings); // Mettre à jour la liste
      setStats(calculateStats(updatedBookings)); // Recalculer les statistiques

      // Recharger les données depuis le serveur pour synchroniser
      await fetchBookings();
    } catch (error) {
      // Afficher l'erreur dans la console
      console.error('Erreur:', error);
    } finally {
      // Retirer l'ID de la liste des réservations en traitement
      setLoadingBookingIds(prev => prev.filter(id => id !== bookingId));
    }
  };

  // Fonction asynchrone pour migrer les anciennes réservations vers le nouveau format
  const migrateBookings = async () => {
    try {
      // Appel à l'API de migration des réservations
      const response = await fetch('/api/bookings/migrate', {
        method: 'POST', // Méthode HTTP POST
        headers: {
          'Content-Type': 'application/json', // Type de contenu JSON
        }
      });

      // Vérifier la validité de la réponse
      if (!response.ok) {
        const error = await response.json(); // Récupérer le message d'erreur
        throw new Error(error.error || 'Erreur lors de la migration');
      }

      // Récupérer le résultat de la migration
      const result = await response.json();
      // Afficher une alerte avec les résultats de la migration
      alert(`Migration terminée !\nTotal: ${result.stats.total}\nMises à jour: ${result.stats.updated}\nErreurs: ${result.stats.errors}`);

      // Recharger les réservations après la migration
      await fetchBookings();
    } catch (error) {
      // Afficher l'erreur dans la console
      console.error('Erreur:', error);
      // Afficher une alerte d'erreur
      alert('Erreur lors de la migration. Consultez la console pour plus de détails.');
    }
  };

  // Afficher un message de chargement pendant le chargement initial
  if (loading) {
    return <div className="text-center py-8">Chargement...</div>;
  }

  // Définition des onglets de navigation avec leur ID, nom et icône
  const tabs = [
    { id: 'calendar', name: 'Calendrier', icon: CalendarIcon }, // Onglet calendrier
    { id: 'bookings', name: 'Réservations', icon: ClockIcon }, // Onglet liste des réservations
    { id: 'stats', name: 'Stats', icon: ChartBarIcon }, // Onglet statistiques
    { id: 'realtime', name: 'Live', icon: CheckCircleIcon }, // Onglet mises à jour en direct
    { id: 'profile', name: 'Profil', icon: UserCircleIcon }, // Onglet profil
    { id: 'settings', name: 'Services', icon: WrenchScrewdriverIcon }, // Onglet gestion des services
  ];

  // Rendu principal du composant StaffDashboard
  return (
    // Conteneur pleine page avec fond gris clair
    <div className="min-h-screen bg-gray-50">
      {/* Navigation mobile fixée en bas de l'écran - masquée sur desktop */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 md:hidden z-10">
        {/* Disposition des onglets répartis uniformément */}
        <div className="flex justify-around">
          {/* Itération sur chaque onglet pour créer un bouton */}
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as DashboardTab)} // Changer l'onglet actif au clic
              className={`flex flex-col items-center p-2 flex-1 ${
                activeTab === tab.id
                  ? 'text-indigo-600' // Couleur active (violet)
                  : 'text-gray-500 hover:text-gray-700' // Couleur inactive
              }`}
            >
              {/* Icône de l'onglet */}
              <tab.icon className="h-6 w-6" />
              {/* Nom de l'onglet en petit texte */}
              <span className="text-xs mt-1">{tab.name}</span>
            </button>
          ))}
        </div>
      </nav>

      {/* Navigation desktop - masquée sur mobile */}
      <nav className="hidden md:block bg-white shadow-sm">
        {/* Conteneur centré avec largeur maximale */}
        <div className="max-w-7xl mx-auto px-4">
          {/* Barre de navigation avec espacement horizontal */}
          <div className="flex justify-between h-16">
            <div className="flex space-x-8">
              {/* Itération sur chaque onglet pour créer un bouton desktop */}
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as DashboardTab)} // Changer l'onglet actif au clic
                  className={`inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium ${
                    activeTab === tab.id
                      ? 'border-indigo-500 text-indigo-600' // Style actif avec bordure violette
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300' // Style inactif
                  }`}
                >
                  {/* Icône de l'onglet */}
                  <tab.icon className="h-5 w-5 mr-2" />
                  {/* Nom de l'onglet - masqué sur tablette, visible sur grand écran */}
                  <span className="hidden lg:inline">{tab.name}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </nav>

      {/* Contenu principal de la page */}
      <main className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8 pb-20 md:pb-6">
        {/* Aperçu rapide : 4 cartes de statistiques en grille */}
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-6">
          {/* Carte : nombre total de réservations */}
          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-4 sm:p-5">
              <div className="flex items-center">
                {/* Icône horloge */}
                <div className="flex-shrink-0">
                  <ClockIcon className="h-5 w-5 sm:h-6 sm:w-6 text-gray-400" />
                </div>
                {/* Texte : label et valeur */}
                <div className="ml-3 sm:ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-xs sm:text-sm font-medium text-gray-500 truncate">
                      Total
                    </dt>
                    <dd className="text-sm sm:text-lg font-medium text-gray-900">
                      {stats.totalBookings}
                    </dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>
          {/* Carte : revenu total */}
          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-4 sm:p-5">
              <div className="flex items-center">
                {/* Icône graphique */}
                <div className="flex-shrink-0">
                  <ChartBarIcon className="h-5 w-5 sm:h-6 sm:w-6 text-gray-400" />
                </div>
                {/* Texte : label et valeur en euros */}
                <div className="ml-3 sm:ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-xs sm:text-sm font-medium text-gray-500 truncate">
                      Revenu
                    </dt>
                    <dd className="text-sm sm:text-lg font-medium text-gray-900">
                      {stats.totalRevenue}€
                    </dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>
          {/* Carte : prix moyen par réservation */}
          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-4 sm:p-5">
              <div className="flex items-center">
                {/* Icône coche */}
                <div className="flex-shrink-0">
                  <CheckCircleIcon className="h-5 w-5 sm:h-6 sm:w-6 text-gray-400" />
                </div>
                {/* Texte : label et valeur arrondie en euros */}
                <div className="ml-3 sm:ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-xs sm:text-sm font-medium text-gray-500 truncate">
                      Moy.
                    </dt>
                    <dd className="text-sm sm:text-lg font-medium text-gray-900">
                      {stats.averagePrice.toFixed(0)}€
                    </dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>
          {/* Carte : taux de complétion */}
          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-4 sm:p-5">
              <div className="flex items-center">
                {/* Icône utilisateur */}
                <div className="flex-shrink-0">
                  <UserCircleIcon className="h-5 w-5 sm:h-6 sm:w-6 text-gray-400" />
                </div>
                {/* Texte : label et pourcentage arrondi */}
                <div className="ml-3 sm:ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-xs sm:text-sm font-medium text-gray-500 truncate">
                      Taux
                    </dt>
                    <dd className="text-sm sm:text-lg font-medium text-gray-900">
                      {stats.completionRate.toFixed(0)}%
                    </dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Contenu de l'onglet actif dans une carte blanche */}
        <div className="bg-white shadow rounded-lg p-4 sm:p-6">
          {/* Onglet Calendrier : affiche le calendrier avec les réservations */}
          {activeTab === 'calendar' && (
            <Calendar
              bookings={bookings} // Liste des réservations
              onComplete={markAsCompleted} // Callback pour terminer
              onConfirm={confirmBooking} // Callback pour confirmer
              onCancel={cancelBooking} // Callback pour annuler
              loadingBookingIds={loadingBookingIds} // IDs en cours de traitement
            />
          )}
          {/* Onglet Réservations : affiche la liste des réservations */}
          {activeTab === 'bookings' && (
            <BookingsList
              bookings={bookings} // Liste des réservations
              onComplete={markAsCompleted} // Callback pour terminer
              onConfirm={confirmBooking} // Callback pour confirmer
              onCancel={cancelBooking} // Callback pour annuler
              loadingBookingIds={loadingBookingIds} // IDs en cours de traitement
            />
          )}
          {/* Onglet Statistiques : affiche les graphiques et statistiques */}
          {activeTab === 'stats' && (
            <Statistics bookings={bookings} stats={stats} />
          )}
          {/* Onglet Live : affiche les mises à jour en temps réel */}
          {activeTab === 'realtime' && (
            <RealTimeUpdates bookings={bookings} />
          )}
          {/* Onglet Profil : affiche le profil du staff */}
          {activeTab === 'profile' && (
            <Profile session={session} />
          )}
          {/* Onglet Services : affiche la gestion des services et le bouton de migration */}
          {activeTab === 'settings' && (
            <div>
              {/* En-tête avec titre et bouton de migration */}
              <div className="mb-6 flex justify-between items-center">
                <h2 className="text-lg font-medium text-gray-900">Gestion des services</h2>
                {/* Bouton pour lancer la migration des réservations */}
                <button
                  onClick={migrateBookings}
                  className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                >
                  Migrer les réservations
                </button>
              </div>
              {/* Composant de gestion des services */}
              <ServicesManagement />
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
