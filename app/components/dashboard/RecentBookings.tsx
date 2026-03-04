// Directive Next.js indiquant que ce composant s'exécute côté client (navigateur)
'use client';

// Importation des hooks React et du type Dispatch/SetStateAction pour typer les setters d'état
import { useState, useEffect, Dispatch, SetStateAction } from 'react';
// Importation du composant Link de Next.js pour la navigation interne
import Link from 'next/link';
// Importation du hook useSession de NextAuth pour accéder à la session utilisateur
import { useSession } from 'next-auth/react';
// Importation de la fonction format de date-fns pour formater les dates
import { format } from 'date-fns';
// Importation de la locale française pour date-fns
import { fr } from 'date-fns/locale';
// Importation de la bibliothèque toast pour afficher des notifications
import { toast } from 'sonner';
// Importation des icônes Heroicons utilisées dans les cartes de réservation
import {
  CalendarIcon, // Icône calendrier pour la date
  DocumentArrowDownIcon, // Icône téléchargement pour la facture
  ScissorsIcon, // Icône ciseaux pour le service de coiffure
  ClockIcon, // Icône horloge pour la durée
  CurrencyEuroIcon, // Icône euro pour le prix
  StarIcon, // Icône étoile pour les avis
  CheckCircleIcon, // Icône coche (non utilisée directement dans le rendu)
  XCircleIcon // Icône croix (non utilisée directement dans le rendu)
} from '@heroicons/react/24/outline';
// Importation du composant modal pour laisser un avis
import ReviewModal from '@/app/components/reviews/ReviewModal';
// Importation du type Reservation pour la conversion booking -> reservation
import { Reservation } from '@/app/types/booking';

// Interface TypeScript définissant la structure d'une réservation
interface Booking {
  _id: string; // Identifiant unique de la réservation
  serviceDetails: { // Détails du service réservé
    name: string; // Nom du service
    duration: number; // Durée en minutes
    price: number; // Prix en euros
    points: number; // Points de fidélité associés
  };
  date: string; // Date de la réservation
  startTime: string; // Heure de début
  endTime: string; // Heure de fin
  status: 'pending' | 'confirmed' | 'cancelled' | 'completed'; // Statut de la réservation
  createdAt: string; // Date de création
  hasReview?: boolean; // Indique si un avis a déjà été laissé
  invoice?: { // Facture associée (optionnelle)
    url: string; // URL de téléchargement
    number: string; // Numéro de facture
  };
}

// Interface TypeScript pour les propriétés du composant RecentBookings
interface RecentBookingsProps {
  showAll?: boolean; // Si true, affiche toutes les réservations (pas de limite à 3)
  setActiveTab?: Dispatch<SetStateAction<string>> | ((tab: string) => void); // Fonction pour changer l'onglet actif du parent
}

// Composant principal des réservations récentes, exporté par défaut
export default function RecentBookings({ showAll = false, setActiveTab }: RecentBookingsProps) {
  // Récupération de la session utilisateur via NextAuth
  const { data: session } = useSession();
  // État local pour stocker la liste des réservations
  const [bookings, setBookings] = useState<Booking[]>([]);
  // État local pour gérer l'indicateur de chargement
  const [loading, setLoading] = useState(true);
  // État local pour gérer l'ouverture/fermeture du modal d'avis
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
  // État local pour stocker la réservation sélectionnée pour laisser un avis
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);

  // Effet qui se déclenche quand la session change pour charger les réservations
  useEffect(() => {
    // Fonction asynchrone pour récupérer les réservations depuis l'API
    const fetchBookings = async () => {
      try {
        // Appel à l'API de liste des réservations (page 1)
        const response = await fetch('/api/reservations/list?page=1');
        // Vérifier si la réponse est valide
        if (!response.ok) throw new Error('Erreur lors de la récupération des réservations');

        // Convertir la réponse en JSON
        const data = await response.json();
        // Stocker les réservations dans l'état
        setBookings(data.reservations);
      } catch (error) {
        // Afficher l'erreur dans la console
        console.error('Erreur:', error);
        // Afficher un toast d'erreur à l'utilisateur
        toast.error('Impossible de charger vos réservations');
      } finally {
        // Désactiver le chargement dans tous les cas
        setLoading(false);
      }
    };

    // Lancer la récupération uniquement si une session existe
    if (session) {
      fetchBookings();
    }
  }, [session]); // Dépendance : se relance quand la session change

  // Gestionnaire de clic sur le bouton "Laisser un avis"
  const handleReviewClick = (booking: Booking) => {
    // Sélectionner la réservation pour l'avis
    setSelectedBooking(booking);
    // Ouvrir le modal d'avis
    setIsReviewModalOpen(true);
  };

  // Gestionnaire appelé après la soumission d'un avis pour mettre à jour l'état
  const handleReviewSubmitted = (bookingId: string) => {
    // Mettre à jour la réservation concernée pour indiquer qu'un avis a été donné
    setBookings(bookings.map(book =>
      book._id === bookingId
        ? { ...book, hasReview: true } // Marquer comme ayant un avis
        : book // Laisser les autres réservations inchangées
    ));
  };

  // Gestionnaire pour télécharger une facture dans un nouvel onglet
  const handleDownloadInvoice = (invoiceUrl: string) => {
    window.open(invoiceUrl, '_blank');
  };

  // Fonction de conversion d'un objet Booking en Reservation pour le ReviewModal
  const bookingToReservation = (booking: Booking | null): Reservation | null => {
    // Si aucune réservation n'est sélectionnée, retourner null
    if (!booking) return null;

    // Créer un objet Reservation à partir du Booking
    return {
      _id: booking._id, // Identifiant unique
      pickupAddress: "N/A", // Adresse non utilisée pour les avis
      dropoffAddress: "N/A", // Adresse non utilisée pour les avis
      date: booking.date, // Date de la réservation
      time: booking.startTime, // Heure de début
      passengers: 0, // Nombre de passagers non utilisé pour les avis
      status: booking.status, // Statut de la réservation
      amount: booking.serviceDetails?.price || 0, // Montant du service
      userId: "", // ID utilisateur non utilisé par le modal
      createdAt: new Date(booking.createdAt), // Date de création
      updatedAt: new Date(), // Date de mise à jour (maintenant)
      hasReview: booking.hasReview, // Indique si un avis existe
      invoice: booking.invoice // Informations de facture
    };
  };

  // Fonction pour obtenir le libellé français d'un statut de réservation
  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'confirmed':
        return "Confirmée"; // Réservation confirmée
      case 'pending':
        return "En attente"; // Réservation en attente de confirmation
      case 'cancelled':
        return "Annulée"; // Réservation annulée
      case 'completed':
        return "Terminée"; // Réservation terminée
      default:
        return status; // Retourner le statut brut si inconnu
    }
  };

  // Fonction pour formater une date en format français lisible
  const formatDate = (dateString: string) => {
    try {
      // Formater la date au format "04 mars 2026"
      return format(new Date(dateString), 'dd MMMM yyyy', { locale: fr });
    } catch (error) {
      // En cas d'erreur, retourner la chaîne brute
      return dateString;
    }
  };

  // Fonction pour naviguer vers la vue de toutes les réservations
  const handleViewAll = () => {
    if (setActiveTab) {
      // Si le setter d'onglet est disponible, changer l'onglet directement
      setActiveTab('reservations');
    } else {
      // Sinon, rediriger vers le tableau de bord avec le paramètre d'onglet dans l'URL
      window.location.href = `/dashboard?tab=reservations`;
    }
  };

  // Afficher un spinner de chargement pendant la récupération des données
  if (loading) {
    return (
      <div className="py-4 text-center text-gray-500">
        {/* Conteneur centré avec spinner animé */}
        <div className="flex justify-center items-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-red-500"></div>
        </div>
        {/* Message de chargement */}
        <p>Chargement de vos réservations...</p>
      </div>
    );
  }

  // Afficher un message et un lien de réservation si aucune réservation n'existe
  if (bookings.length === 0) {
    return (
      <div className="py-8 text-center">
        {/* Message indiquant l'absence de réservations */}
        <p className="text-gray-500 mb-4">Vous n'avez pas encore de réservations.</p>
        {/* Bouton-lien pour créer une nouvelle réservation */}
        <Link
          href="/booking"
          className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-primary bg-secondary hover:bg-secondary-light transition-colors"
        >
          Réserver maintenant
        </Link>
      </div>
    );
  }

  // Limiter le nombre de réservations affichées à 3 si showAll est false
  const displayedBookings = showAll ? bookings : bookings.slice(0, 3);

  // Rendu principal du composant avec la liste des réservations
  return (
    // Conteneur principal avec espacement vertical
    <div className="space-y-4">
      {/* Itération sur les réservations à afficher */}
      {displayedBookings.map((booking) => (
        // Carte individuelle pour chaque réservation avec effet de survol
        <div
          key={booking._id}
          className="p-5 bg-white rounded-xl shadow-luxury border border-gray-100 hover:border-secondary/20 transition-all duration-300"
        >
          {/* Contenu de la carte en colonne */}
          <div className="flex flex-col space-y-3">
            {/* Ligne 1 : Date et heure de la réservation */}
            <div className="flex items-center space-x-2">
              <CalendarIcon className="h-5 w-5 text-primary" />
              <span className="font-medium text-primary">
                {formatDate(booking.date)} à {booking.startTime}
              </span>
            </div>

            {/* Ligne 2 : Nom du service avec icône ciseaux */}
            <div className="flex items-center space-x-2">
              <ScissorsIcon className="h-5 w-5 text-secondary" />
              <span className="text-sm text-gray-700">
                {booking.serviceDetails?.name || "Service non spécifié"}
              </span>
            </div>

            {/* Ligne 3 : Durée, prix, points et statut */}
            <div className="flex items-center justify-between">
              {/* Partie gauche : durée et prix */}
              <div className="flex items-center space-x-4">
                {/* Durée du service */}
                <div className="flex items-center">
                  <ClockIcon className="h-5 w-5 text-primary/70 mr-1" />
                  <span className="text-sm text-gray-700">{booking.serviceDetails?.duration || 0} minutes</span>
                </div>

                {/* Prix du service */}
                <div className="flex items-center">
                  <CurrencyEuroIcon className="h-5 w-5 text-secondary mr-1" />
                  <span className="text-sm font-medium">{booking.serviceDetails?.price || 0} €</span>
                </div>
              </div>

              {/* Partie droite : points de fidélité et badge de statut */}
              <div className="flex items-center space-x-2">
                {/* Afficher les points de fidélité si supérieurs à 0 */}
                {booking.serviceDetails?.points > 0 && (
                  <span className="text-sm font-medium text-secondary gold-shine">+{booking.serviceDetails.points} points</span>
                )}
                {/* Badge de statut avec couleur dynamique */}
                <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusClass(booking.status)}`}>
                  {getStatusLabel(booking.status)}
                </span>
              </div>
            </div>

            {/* Ligne 4 : Boutons d'actions (avis et facture) */}
            <div className="flex justify-end space-x-2 mt-2">
              {/* Bouton pour laisser un avis - visible uniquement pour les réservations terminées */}
              {booking.status === 'completed' && (
                booking.hasReview ? (
                  // Si un avis a déjà été donné, afficher un badge désactivé
                  <span className="inline-flex items-center px-3 py-1 border border-gray-200 text-xs leading-4 font-medium rounded-md text-gray-400 bg-gray-50 cursor-not-allowed">
                    <StarIcon className="h-4 w-4 mr-1 text-gray-400" />
                    Avis déjà donné
                  </span>
                ) : (
                  // Si aucun avis, afficher le bouton pour en laisser un
                  <button
                    onClick={() => handleReviewClick(booking)}
                    className="inline-flex items-center px-3 py-1 border border-transparent text-xs font-medium rounded-md shadow-sm text-primary bg-secondary hover:bg-secondary-light focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-secondary transition-colors"
                    title="Laisser un avis"
                  >
                    <StarIcon className="h-4 w-4 mr-1" />
                    Laisser un avis
                  </button>
                )
              )}

              {/* Bouton de téléchargement de facture - visible si une facture existe */}
              {booking.invoice?.url ? (
                <button
                  onClick={() => handleDownloadInvoice(booking.invoice!.url)}
                  className="inline-flex items-center px-3 py-1 border border-transparent text-xs font-medium rounded-md shadow-sm text-white bg-primary hover:bg-primary-dark focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary transition-colors"
                  title="Télécharger la facture"
                >
                  <DocumentArrowDownIcon className="h-4 w-4 mr-1" />
                  Télécharger
                </button>
              ) : null}
            </div>
          </div>
        </div>
      ))}

      {/* Bouton "Voir tout" affiché si showAll est false et qu'il y a plus de 3 réservations */}
      {!showAll && bookings.length > 3 && (
        <div className="pt-2 text-center">
          <button
            onClick={handleViewAll}
            className="inline-flex items-center justify-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
          >
            Voir toutes vos réservations ({bookings.length})
          </button>
        </div>
      )}

      {/* Modal d'avis - composant pour soumettre un avis sur une réservation */}
      <ReviewModal
        isOpen={isReviewModalOpen} // Contrôle l'ouverture du modal
        onClose={() => { // Gestionnaire de fermeture du modal
          setIsReviewModalOpen(false); // Fermer le modal
          setSelectedBooking(null); // Désélectionner la réservation
        }}
        onReviewSubmitted={() => { // Gestionnaire appelé après soumission de l'avis
          if (selectedBooking) {
            handleReviewSubmitted(selectedBooking._id); // Mettre à jour l'état
          }
        }}
        reservation={bookingToReservation(selectedBooking)} // Conversion Booking -> Reservation
        userEmail={session?.user?.email} // Email de l'utilisateur pour l'avis
      />
    </div>
  );
}

// Fonction utilitaire pour obtenir les classes CSS en fonction du statut de la réservation
function getStatusClass(status: string): string {
  switch (status) {
    case 'completed':
      return 'bg-success/10 text-success'; // Vert pour les réservations terminées
    case 'confirmed':
      return 'bg-primary/10 text-primary'; // Couleur primaire pour les confirmées
    case 'pending':
      return 'bg-secondary/10 text-secondary'; // Couleur secondaire pour les en attente
    case 'cancelled':
      return 'bg-error/10 text-error'; // Rouge pour les annulées
    default:
      return 'bg-gray-100 text-gray-800'; // Gris par défaut pour les statuts inconnus
  }
}
