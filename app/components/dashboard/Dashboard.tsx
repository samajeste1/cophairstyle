// Directive Next.js indiquant que ce composant s'exécute côté client (navigateur)
'use client';

// Importation du type User depuis NextAuth pour typer les données utilisateur
import { User } from 'next-auth';
// Importation de motion depuis framer-motion pour les animations d'entrée
import { motion } from 'framer-motion';
// Importation du composant Link de Next.js pour la navigation interne
import Link from 'next/link';
// Importation des hooks React pour gérer l'état et les effets de bord
import { useState, useEffect } from 'react';
// Importation des icônes Heroicons utilisées dans le tableau de bord
import {
  CalendarIcon, // Icône calendrier pour les dates
  ClockIcon, // Icône horloge pour les horaires
  UserIcon, // Icône utilisateur pour le profil
  CreditCardIcon, // Icône carte de crédit pour les paiements
  MapPinIcon, // Icône épingle pour les adresses
  ArrowRightIcon, // Icône flèche droite pour les liens
  ChartBarIcon, // Icône graphique pour les statistiques
  BellIcon, // Icône cloche pour les notifications
  DocumentTextIcon, // Icône document pour les factures
  HomeIcon, // Icône maison pour le bouton retour
  SparklesIcon // Icône étoiles pour le programme de fidélité
} from '@heroicons/react/24/outline';
// Importation du composant qui affiche les réservations récentes
import RecentBookings from './RecentBookings';
// Importation du composant qui affiche les statistiques du tableau de bord
import DashboardStats from './DashboardStats';
// Importation du composant qui affiche la liste complète des réservations
import ReservationList from '../reservations/ReservationList';
// Importation du composant formulaire de profil utilisateur
import ProfileForm from '../profile/ProfileForm';

// Importation de la fonction format de date-fns pour formater les dates
import { format } from 'date-fns';
// Importation de la locale française pour date-fns
import { fr } from 'date-fns/locale';
// Importation du hook useState (alias useStateInvoices, non utilisé directement ici)
import { useState as useStateInvoices } from 'react';
// Importation de l'icône de téléchargement de document
import { DocumentArrowDownIcon } from '@heroicons/react/24/outline';
// Importation de la bibliothèque toast pour afficher des notifications à l'utilisateur
import { toast } from 'sonner';

// Définition de l'interface TypeScript pour une facture
interface Invoice {
  _id: string; // Identifiant unique de la facture
  bookingId: string; // Identifiant de la réservation associée
  date: string; // Date de la facture
  pickupAddress: string; // Adresse de départ
  dropoffAddress: string; // Adresse d'arrivée
  price: number; // Montant de la facture
  invoiceNumber: string; // Numéro de la facture
  invoiceUrl: string; // URL de téléchargement de la facture
  issuedAt: string; // Date d'émission de la facture
}

// Composant pour l'onglet des factures du tableau de bord
function InvoicesTab() {
  // État local pour stocker la liste des factures
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  // État local pour gérer l'indicateur de chargement
  const [loading, setLoading] = useState(true);

  // Effet qui s'exécute au montage du composant pour charger les factures
  useEffect(() => {
    // Fonction asynchrone pour récupérer les factures depuis l'API
    const fetchInvoices = async () => {
      try {
        // Activer l'indicateur de chargement
        setLoading(true);
        // Appel à l'API des réservations pour récupérer les données
        const response = await fetch('/api/reservations/list?page=1&limit=50');
        // Vérifier si la réponse est valide, sinon lancer une erreur
        if (!response.ok) throw new Error('Erreur lors de la récupération des factures');

        // Convertir la réponse en JSON
        const data = await response.json();

        // Filtrer uniquement les réservations qui possèdent une facture avec URL
        const reservationsWithInvoices = data.reservations.filter(
          (reservation: any) => reservation.invoice?.url
        );

        // Transformer les données de réservation en format facture
        const formattedInvoices = reservationsWithInvoices.map((reservation: any) => ({
          _id: reservation._id, // Identifiant unique
          bookingId: reservation._id, // Identifiant de la réservation
          date: reservation.date, // Date de la réservation
          pickupAddress: reservation.pickupAddress, // Adresse de départ
          dropoffAddress: reservation.dropoffAddress, // Adresse d'arrivée
          price: reservation.price || reservation.amount, // Prix (avec fallback sur amount)
          invoiceNumber: reservation.invoice.number, // Numéro de facture
          invoiceUrl: reservation.invoice.url, // URL de la facture
          issuedAt: reservation.invoice.issuedAt || new Date(reservation.createdAt).toISOString(), // Date d'émission
        }));

        // Mettre à jour l'état avec les factures formatées
        setInvoices(formattedInvoices);
      } catch (error) {
        // Afficher l'erreur dans la console en cas de problème
        console.error('Erreur:', error);
        // Afficher un toast d'erreur à l'utilisateur
        toast.error('Impossible de charger vos factures');
      } finally {
        // Désactiver l'indicateur de chargement dans tous les cas
        setLoading(false);
      }
    };

    // Lancer la récupération des factures
    fetchInvoices();
  }, []); // Le tableau vide signifie que l'effet ne s'exécute qu'une seule fois au montage

  // Fonction pour ouvrir la facture dans un nouvel onglet du navigateur
  const handleDownloadInvoice = (invoiceUrl: string) => {
    window.open(invoiceUrl, '_blank');
  };

  // Fonction pour formater une date en format français lisible (ex: 04 mars 2026)
  const formatDate = (dateString: string) => {
    try {
      return format(new Date(dateString), 'dd MMMM yyyy', { locale: fr });
    } catch (error) {
      // En cas d'erreur de formatage, retourner la chaîne brute
      return dateString;
    }
  };

  // Rendu du composant InvoicesTab
  return (
    // Conteneur principal avec espacement vertical entre les éléments
    <div className="space-y-6">
      {/* Titre de la section des factures */}
      <h2 className="text-xl font-serif font-bold text-primary mb-6">Vos factures</h2>

      {/* Affichage conditionnel : spinner de chargement, message vide, ou liste des factures */}
      {loading ? (
        // Affichage du spinner de chargement animé
        <div className="flex justify-center items-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-4 border-primary border-t-transparent"></div>
        </div>
      ) : invoices.length === 0 ? (
        // Affichage du message quand aucune facture n'est disponible
        <div className="text-center py-8">
          <p className="text-gray-500 mb-4">Aucune facture disponible pour le moment.</p>
          <p className="text-sm text-gray-400">Les factures sont générées automatiquement après le paiement de vos réservations.</p>
        </div>
      ) : (
        // Affichage de la liste des factures
        <div className="space-y-4">
          {/* Itération sur chaque facture pour l'afficher */}
          {invoices.map((invoice) => (
            // Carte individuelle pour chaque facture avec effet de survol
            <div
              key={invoice._id}
              className="border border-gray-200 rounded-xl shadow-luxury hover:shadow-luxury-hover p-5 transition-all duration-300 hover:border-secondary/20"
            >
              {/* Disposition en colonnes : infos à gauche, prix et bouton à droite */}
              <div className="flex flex-col md:flex-row justify-between">
                {/* Colonne gauche : date et adresses */}
                <div className="space-y-2">
                  {/* Affichage de la date avec icône calendrier */}
                  <div className="flex items-center space-x-2">
                    <CalendarIcon className="h-5 w-5 text-primary" />
                    <span className="font-medium text-primary">
                      {formatDate(invoice.date)}
                    </span>
                  </div>

                  {/* Affichage des adresses de départ et d'arrivée */}
                  <div className="space-y-1">
                    {/* Adresse de départ avec icône épingle secondaire */}
                    <div className="flex items-start">
                      <MapPinIcon className="h-5 w-5 text-secondary mr-2 flex-shrink-0 mt-0.5" />
                      <div className="text-sm text-gray-700">
                        {invoice.pickupAddress}
                      </div>
                    </div>
                    {/* Adresse d'arrivée avec icône épingle primaire */}
                    <div className="flex items-start">
                      <MapPinIcon className="h-5 w-5 text-primary mr-2 flex-shrink-0 mt-0.5" />
                      <div className="text-sm text-gray-700">
                        {invoice.dropoffAddress}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Colonne droite : numéro de facture, prix et bouton de téléchargement */}
                <div className="mt-4 md:mt-0 md:text-right">
                  {/* Numéro de la facture */}
                  <div className="font-medium text-primary">Facture #{invoice.invoiceNumber}</div>
                  {/* Montant de la facture en gros caractères */}
                  <div className="text-xl font-bold text-secondary mt-1">{invoice.price} €</div>
                  {/* Bouton de téléchargement de la facture */}
                  <button
                    onClick={() => handleDownloadInvoice(invoice.invoiceUrl)}
                    className="mt-3 inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-primary hover:bg-primary-dark focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary transition-colors"
                  >
                    {/* Icône de téléchargement à côté du texte */}
                    <DocumentArrowDownIcon className="h-5 w-5 mr-2" />
                    Télécharger
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// Composant pour l'onglet du profil utilisateur dans le tableau de bord
function ProfileTab({ user }: { user: User }) {
  // État local pour stocker les données du profil récupérées depuis l'API
  const [profileData, setProfileData] = useState<any>(null);
  // État local pour gérer l'indicateur de chargement
  const [loading, setLoading] = useState(true);

  // Effet qui s'exécute au montage pour charger les données du profil
  useEffect(() => {
    // Fonction asynchrone pour récupérer le profil depuis l'API
    const fetchProfile = async () => {
      try {
        // Activer l'indicateur de chargement
        setLoading(true);
        // Appel à l'API du profil utilisateur
        const response = await fetch('/api/user/profile');
        // Convertir la réponse en JSON
        const data = await response.json();
        // Stocker les données du profil dans l'état
        setProfileData(data);
      } catch (error) {
        // Afficher l'erreur dans la console en cas de problème
        console.error('Erreur lors du chargement du profil:', error);
      } finally {
        // Désactiver l'indicateur de chargement dans tous les cas
        setLoading(false);
      }
    };

    // Lancer la récupération du profil
    fetchProfile();
  }, []); // Exécution unique au montage

  // Afficher un spinner pendant le chargement
  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-4 border-primary border-t-transparent"></div>
      </div>
    );
  }

  // Rendu du profil utilisateur une fois les données chargées
  return (
    <div className="space-y-6">
      {/* En-tête du profil avec photo et informations de base */}
      <div className="flex items-center mb-8">
        {/* Photo de profil de l'utilisateur avec fallback sur une image par défaut */}
        <img
          src={user.image || '/default-avatar.png'}
          alt="Photo de profil"
          className="w-20 h-20 rounded-full mr-4 border-2 border-secondary/20"
        />
        {/* Nom et email de l'utilisateur */}
        <div>
          <h3 className="text-lg font-medium text-primary">{user.name}</h3>
          <p className="text-sm text-gray-500">{user.email}</p>
        </div>
      </div>

      {/* Formulaire de modification du profil avec les données initiales */}
      <ProfileForm initialData={profileData} />
    </div>
  );
}

// Interface TypeScript pour les propriétés du composant Dashboard
interface DashboardProps {
  user: User; // L'utilisateur connecté
}

// Type union pour les onglets disponibles dans le tableau de bord
type Tab = 'home' | 'reservations' | 'invoices' | 'profile';

// Fonction utilitaire pour calculer le niveau de fidélité en fonction des points
function calculateLoyaltyLevel(points: number): number {
  if (points >= 1000) return 3; // Niveau 3 : 1000 points ou plus
  if (points >= 500) return 2; // Niveau 2 : entre 500 et 999 points
  if (points >= 100) return 1; // Niveau 1 : entre 100 et 499 points
  return 0; // Niveau 0 : moins de 100 points
}

// Fonction utilitaire pour calculer le pourcentage de progression vers le niveau suivant
function calculateLoyaltyProgress(points: number): number {
  if (points >= 1000) return 100; // Progression maximale atteinte
  if (points >= 500) return 50 + (points - 500) / 10; // Progression entre niveau 2 et 3
  if (points >= 100) return (points - 100) / 8; // Progression entre niveau 1 et 2
  return points; // Progression vers le niveau 1
}

// Fonction utilitaire pour obtenir le message indiquant les points restants pour le prochain niveau
function getNextLevelMessage(points: number): string {
  if (points >= 1000) {
    // Message de félicitations pour le niveau maximum
    return "Félicitations ! Vous avez atteint le niveau maximum.";
  }
  if (points >= 500) {
    // Message indiquant les points manquants pour le niveau 3
    return `Plus que ${1000 - points} points pour atteindre le niveau 3.`;
  }
  if (points >= 100) {
    // Message indiquant les points manquants pour le niveau 2
    return `Plus que ${500 - points} points pour atteindre le niveau 2.`;
  }
  // Message indiquant les points manquants pour le niveau 1
  return `Plus que ${100 - points} points pour atteindre le niveau 1.`;
}

// Composant principal du tableau de bord client exporté par défaut
export default function Dashboard({ user }: DashboardProps) {
  // État pour gérer l'onglet actuellement actif (par défaut : accueil)
  const [activeTab, setActiveTab] = useState<Tab>('home');
  // État pour stocker les statistiques de l'utilisateur
  const [stats, setStats] = useState<{
    totalBookings: number; // Nombre total de réservations
    completedBookings: number; // Nombre de réservations terminées
    pendingBookings: number; // Nombre de réservations en attente
    confirmedBookings: number; // Nombre de réservations confirmées
    totalSpent: number; // Montant total dépensé
    totalDistance: number; // Distance totale parcourue
    loyaltyPoints: number; // Points de fidélité accumulés
  }>({
    // Valeurs initiales à zéro
    totalBookings: 0,
    completedBookings: 0,
    pendingBookings: 0,
    confirmedBookings: 0,
    totalSpent: 0,
    totalDistance: 0,
    loyaltyPoints: 0
  });

  // Effet pour récupérer les statistiques au montage du composant
  useEffect(() => {
    // Fonction asynchrone pour appeler l'API des statistiques
    const fetchStats = async () => {
      try {
        // Appel à l'API des statistiques de réservation
        const response = await fetch('/api/bookings/stats');
        // Si la réponse est valide, mettre à jour les statistiques
        if (response.ok) {
          const data = await response.json();
          setStats(data);
        }
      } catch (error) {
        // Afficher l'erreur dans la console
        console.error('Error fetching stats:', error);
      }
    };

    // Lancer la récupération des statistiques
    fetchStats();
  }, []); // Exécution unique au montage

  // Effet pour détecter le paramètre 'tab' dans l'URL et définir l'onglet actif
  useEffect(() => {
    // Récupérer les paramètres de recherche de l'URL courante
    const params = new URLSearchParams(window.location.search);
    // Extraire la valeur du paramètre 'tab'
    const tabParam = params.get('tab');

    // Si le paramètre est un onglet valide, l'activer
    if (tabParam && ['reservations', 'invoices', 'profile'].includes(tabParam)) {
      setActiveTab(tabParam as Tab);

      // Nettoyer l'URL en retirant le paramètre pour éviter les problèmes de navigation
      const newUrl = window.location.pathname;
      window.history.replaceState({}, '', newUrl);
    }
  }, []); // Exécution unique au montage

  // Fonction pour rendre le contenu de l'onglet actif
  const renderTabContent = () => {
    switch (activeTab) {
      // Onglet d'accueil : affiche les stats, actions rapides, fidélité et réservations récentes
      case 'home':
        return (
          // Grille responsive à 12 colonnes pour organiser le contenu
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Section des statistiques - occupe toute la largeur */}
            <motion.div
              initial={{ opacity: 0, y: 20 }} // Animation : départ invisible et décalé vers le bas
              animate={{ opacity: 1, y: 0 }} // Animation : arrivée visible et en position
              transition={{ duration: 0.5 }} // Durée de l'animation : 0.5 secondes
              className="lg:col-span-12 mb-6"
            >
              {/* Composant affichant les cartes de statistiques */}
              <DashboardStats />
            </motion.div>

            {/* Section des actions rapides - 8 colonnes en desktop */}
            <motion.div
              initial={{ opacity: 0, y: 20 }} // Animation d'entrée
              animate={{ opacity: 1, y: 0 }} // Animation finale
              transition={{ duration: 0.5, delay: 0.1 }} // Légère temporisation pour effet cascade
              className="lg:col-span-8 bg-white rounded-xl shadow-luxury overflow-hidden"
            >
              <div className="p-6">
                {/* Titre de la section */}
                <h2 className="text-xl font-serif font-bold text-primary mb-6">Actions rapides</h2>
                {/* Liste des boutons d'action rapide */}
                <div className="space-y-4">
                  {/* Bouton pour accéder aux réservations */}
                  <button
                    onClick={() => setActiveTab('reservations')}
                    className="w-full flex items-center p-4 rounded-lg bg-background-light hover:bg-secondary/10 transition-colors group"
                  >
                    {/* Icône dans un cercle décoratif */}
                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center mr-4 group-hover:bg-secondary/20">
                      <CalendarIcon className="h-5 w-5 text-primary" />
                    </div>
                    {/* Texte du bouton */}
                    <div className="flex-1">
                      <h3 className="font-medium">Mes réservations</h3>
                      <p className="text-sm text-gray-500">Voir l'historique complet</p>
                    </div>
                    {/* Flèche à droite pour indiquer la navigation */}
                    <ArrowRightIcon className="h-5 w-5 text-gray-400 group-hover:text-secondary" />
                  </button>

                  {/* Bouton pour accéder au profil */}
                  <button
                    onClick={() => setActiveTab('profile')}
                    className="w-full flex items-center p-4 rounded-lg bg-background-light hover:bg-secondary/10 transition-colors group"
                  >
                    {/* Icône utilisateur */}
                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center mr-4 group-hover:bg-secondary/20">
                      <UserIcon className="h-5 w-5 text-primary" />
                    </div>
                    {/* Texte du bouton */}
                    <div className="flex-1">
                      <h3 className="font-medium">Mon profil</h3>
                      <p className="text-sm text-gray-500">Gérer mes informations</p>
                    </div>
                    {/* Flèche de navigation */}
                    <ArrowRightIcon className="h-5 w-5 text-gray-400 group-hover:text-secondary" />
                  </button>

                  {/* Bouton pour accéder aux factures */}
                  <button
                    onClick={() => setActiveTab('invoices')}
                    className="w-full flex items-center p-4 rounded-lg bg-background-light hover:bg-secondary/10 transition-colors group"
                  >
                    {/* Icône document */}
                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center mr-4 group-hover:bg-secondary/20">
                      <DocumentTextIcon className="h-5 w-5 text-primary" />
                    </div>
                    {/* Texte du bouton */}
                    <div className="flex-1">
                      <h3 className="font-medium">Mes factures</h3>
                      <p className="text-sm text-gray-500">Consulter et télécharger</p>
                    </div>
                    {/* Flèche de navigation */}
                    <ArrowRightIcon className="h-5 w-5 text-gray-400 group-hover:text-secondary" />
                  </button>

                  {/* Lien pour créer une nouvelle réservation - style mis en avant avec couleur secondaire */}
                  <Link
                    href="/booking"
                    className="w-full flex items-center p-4 rounded-lg bg-secondary text-primary hover:bg-secondary-light transition-colors group"
                  >
                    {/* Icône horloge sur fond blanc semi-transparent */}
                    <div className="w-10 h-10 rounded-full bg-white/30 flex items-center justify-center mr-4">
                      <ClockIcon className="h-5 w-5 text-primary" />
                    </div>
                    {/* Texte du bouton */}
                    <div className="flex-1">
                      <h3 className="font-medium">Nouvelle réservation</h3>
                      <p className="text-sm text-primary/80">Prendre rendez-vous</p>
                    </div>
                    {/* Flèche de navigation */}
                    <ArrowRightIcon className="h-5 w-5 text-primary" />
                  </Link>
                </div>
              </div>
            </motion.div>

            {/* Section du programme de fidélité - 4 colonnes en desktop, à droite */}
            <motion.div
              initial={{ opacity: 0, y: 20 }} // Animation d'entrée
              animate={{ opacity: 1, y: 0 }} // Animation finale
              transition={{ duration: 0.5, delay: 0.2 }} // Temporisation plus longue pour effet cascade
              className="lg:col-span-4 bg-primary text-white rounded-xl shadow-luxury overflow-hidden h-fit"
            >
              <div className="p-20">
                {/* Titre de la section fidélité */}
                <h2 className="text-xl font-serif font-bold mb-6">Programme fidélité</h2>
                {/* Affichage des points avec icône étoile */}
                <div className="flex items-center mb-6">
                  {/* Cercle décoratif avec l'icône étoile */}
                  <div className="w-16 h-16 rounded-full bg-secondary flex items-center justify-center mr-4">
                    <SparklesIcon className="h-8 w-8 text-primary" />
                  </div>
                  {/* Nombre de points et label */}
                  <div>
                    <div className="text-3xl font-bold">{stats?.loyaltyPoints || 0}</div>
                    <div className="text-gray-300">Points fidélité</div>
                  </div>
                </div>

                {/* Barre de progression vers le niveau suivant */}
                <div className="mb-6">
                  {/* Labels de la barre : Progression et Niveau actuel */}
                  <div className="flex justify-between text-sm mb-2">
                    <span>Progression</span>
                    <span>Niveau {calculateLoyaltyLevel(stats?.loyaltyPoints || 0)}</span>
                  </div>
                  {/* Barre de progression avec fond semi-transparent */}
                  <div className="w-full bg-white/20 rounded-full h-2">
                    {/* Remplissage de la barre en fonction de la progression */}
                    <div
                      className="bg-secondary h-2 rounded-full gold-shine"
                      style={{ width: `${calculateLoyaltyProgress(stats?.loyaltyPoints || 0)}%` }}
                    ></div>
                  </div>
                </div>

                {/* Message indiquant les points restants pour le prochain niveau */}
                <div className="text-sm text-gray-300 mb-4">
                  {getNextLevelMessage(stats?.loyaltyPoints || 0)}
                </div>

                {/* Bouton "En savoir plus" sur le programme de fidélité */}
                <button className="w-full py-2 px-4 bg-white/10 hover:bg-white/20 text-white rounded-lg transition-colors text-sm">
                  En savoir plus
                </button>
              </div>
            </motion.div>

            {/* Section des réservations récentes - occupe toute la largeur en dessous */}
            <motion.div
              initial={{ opacity: 0, y: 20 }} // Animation d'entrée
              animate={{ opacity: 1, y: 0 }} // Animation finale
              transition={{ duration: 0.5, delay: 0.3 }} // Temporisation la plus longue
              className="lg:col-span-12 bg-white rounded-xl shadow-luxury overflow-hidden"
            >
              <div className="p-6">
                {/* En-tête avec titre et lien "Voir tout" */}
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-xl font-serif font-bold text-primary">Réservations récentes</h2>
                  {/* Bouton pour voir toutes les réservations */}
                  <button
                    onClick={() => setActiveTab('reservations')}
                    className="text-sm font-medium text-secondary hover:text-secondary-dark flex items-center"
                  >
                    Voir tout
                    <ArrowRightIcon className="ml-1 h-4 w-4" />
                  </button>
                </div>
                {/* Composant qui affiche les réservations récentes */}
                <RecentBookings setActiveTab={setActiveTab} />
              </div>
            </motion.div>
          </div>
        );
      // Onglet des réservations : affiche l'historique complet
      case 'reservations':
        return (
          <div className="bg-white rounded-xl shadow-luxury overflow-hidden p-6">
            {/* En-tête avec bouton retour et titre */}
            <div className="flex items-center mb-6 space-x-4">
              {/* Bouton pour revenir à l'accueil */}
              <button
                onClick={() => setActiveTab('home')}
                className="inline-flex items-center px-4 py-2 border border-primary/20 text-sm font-medium rounded-md text-primary bg-white hover:bg-primary/5 transition-colors"
              >
                <HomeIcon className="h-4 w-4 mr-2" />
                Retour
              </button>
              {/* Titre de la section */}
              <h2 className="text-xl font-serif font-bold text-primary">Historique des réservations</h2>
            </div>
            {/* Composant de liste des réservations avec l'email de l'utilisateur */}
            <ReservationList userEmail={user.email} />
          </div>
        );
      // Onglet des factures : affiche la liste des factures
      case 'invoices':
        return (
          <div className="bg-white rounded-xl shadow-luxury overflow-hidden p-6">
            {/* En-tête avec bouton retour et titre */}
            <div className="flex items-center mb-6 space-x-4">
              {/* Bouton pour revenir à l'accueil */}
              <button
                onClick={() => setActiveTab('home')}
                className="inline-flex items-center px-4 py-2 border border-primary/20 text-sm font-medium rounded-md text-primary bg-white hover:bg-primary/5 transition-colors"
              >
                <HomeIcon className="h-4 w-4 mr-2" />
                Retour
              </button>
              {/* Titre de la section */}
              <h2 className="text-xl font-serif font-bold text-primary">Mes factures</h2>
            </div>
            {/* Composant d'affichage des factures */}
            <InvoicesTab />
          </div>
        );
      // Onglet du profil : affiche le formulaire de profil
      case 'profile':
        return (
          <div className="bg-white rounded-xl shadow-luxury overflow-hidden p-6">
            {/* En-tête avec bouton retour et titre */}
            <div className="flex items-center mb-6 space-x-4">
              {/* Bouton pour revenir à l'accueil */}
              <button
                onClick={() => setActiveTab('home')}
                className="inline-flex items-center px-4 py-2 border border-primary/20 text-sm font-medium rounded-md text-primary bg-white hover:bg-primary/5 transition-colors"
              >
                <HomeIcon className="h-4 w-4 mr-2" />
                Retour
              </button>
              {/* Titre de la section */}
              <h2 className="text-xl font-serif font-bold text-primary">Mon profil</h2>
            </div>
            {/* Composant d'affichage du profil avec les données de l'utilisateur */}
            <ProfileTab user={user} />
          </div>
        );
      // Cas par défaut : ne rien afficher
      default:
        return null;
    }
  };

  // Rendu principal du composant Dashboard
  return (
    // Conteneur pleine page avec fond clair et texture luxe
    <div className="min-h-screen bg-background-light luxury-bg">
      {/* Conteneur centré avec largeur maximale et padding responsive */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Message de bienvenue animé */}
        <motion.div
          initial={{ opacity: 0, y: 20 }} // Animation d'entrée : invisible et décalé
          animate={{ opacity: 1, y: 0 }} // Animation finale : visible et en position
          transition={{ duration: 0.5 }} // Durée de l'animation
          className="mb-8"
        >
          {/* Titre de bienvenue avec le nom de l'utilisateur */}
          <h1 className="text-3xl font-serif font-bold text-primary mb-2">
            Bienvenue, {user.name || 'Cher client'}
          </h1>
          {/* Ligne décorative dorée sous le titre */}
          <div className="w-20 h-1 bg-secondary mb-4"></div>
          {/* Sous-titre descriptif */}
          <p className="text-gray-600">
            Votre espace personnel pour gérer vos rendez-vous et votre profil.
          </p>
        </motion.div>

        {/* Rendu du contenu de l'onglet actif */}
        {renderTabContent()}
      </div>
    </div>
  );
}
