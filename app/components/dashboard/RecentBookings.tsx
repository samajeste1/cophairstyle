'use client';

import { useState, useEffect, Dispatch, SetStateAction } from 'react';
import Link from 'next/link';
import { useSession } from 'next-auth/react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { toast } from 'sonner';
import { 
  CalendarIcon,
  DocumentArrowDownIcon,
  ScissorsIcon,
  ClockIcon,
  CurrencyEuroIcon,
  StarIcon,
  CheckCircleIcon,
  XCircleIcon
} from '@heroicons/react/24/outline';
import ReviewModal from '@/app/components/reviews/ReviewModal';
import { Reservation } from '@/app/types/booking';

interface Booking {
  _id: string;
  serviceDetails: {
    name: string;
    duration: number;
    price: number;
    points: number;
  };
  date: string;
  startTime: string;
  endTime: string;
  status: 'pending' | 'confirmed' | 'cancelled' | 'completed';
  createdAt: string;
  hasReview?: boolean;
  invoice?: {
    url: string;
    number: string;
  };
}

interface RecentBookingsProps {
  showAll?: boolean;
  setActiveTab?: Dispatch<SetStateAction<string>> | ((tab: string) => void);
}

export default function RecentBookings({ showAll = false, setActiveTab }: RecentBookingsProps) {
  const { data: session } = useSession();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);

  useEffect(() => {
    const fetchBookings = async () => {
      try {
        // Utiliser la même API que ReservationList
        const response = await fetch('/api/reservations/list?page=1');
        if (!response.ok) throw new Error('Erreur lors de la récupération des réservations');
        
        const data = await response.json();
        setBookings(data.reservations);
      } catch (error) {
        console.error('Erreur:', error);
        toast.error('Impossible de charger vos réservations');
      } finally {
        setLoading(false);
      }
    };

    if (session) {
      fetchBookings();
    }
  }, [session]);

  const handleReviewClick = (booking: Booking) => {
    setSelectedBooking(booking);
    setIsReviewModalOpen(true);
  };

  const handleReviewSubmitted = (bookingId: string) => {
    setBookings(bookings.map(book => 
      book._id === bookingId 
        ? { ...book, hasReview: true }
        : book
    ));
  };

  const handleDownloadInvoice = (invoiceUrl: string) => {
    window.open(invoiceUrl, '_blank');
  };

  // Convertir un Booking en Reservation pour le ReviewModal
  const bookingToReservation = (booking: Booking | null): Reservation | null => {
    if (!booking) return null;
    
    return {
      _id: booking._id,
      pickupAddress: "N/A", // Ces champs ne sont pas utilisés pour les avis
      dropoffAddress: "N/A", // Ces champs ne sont pas utilisés pour les avis
      date: booking.date,
      time: booking.startTime,
      passengers: 0, // Ce champ n'est pas utilisé pour les avis
      status: booking.status,
      amount: booking.serviceDetails?.price || 0,
      userId: "", // Ce champ n'est pas utilisé par le modal
      createdAt: new Date(booking.createdAt),
      updatedAt: new Date(),
      hasReview: booking.hasReview,
      invoice: booking.invoice
    };
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'confirmed':
        return "Confirmée";
      case 'pending':
        return "En attente";
      case 'cancelled':
        return "Annulée";
      case 'completed':
        return "Terminée";
      default:
        return status;
    }
  };

  const formatDate = (dateString: string) => {
    try {
      return format(new Date(dateString), 'dd MMMM yyyy', { locale: fr });
    } catch (error) {
      return dateString;
    }
  };

  const handleViewAll = () => {
    if (setActiveTab) {
      setActiveTab('reservations');
    } else {
      window.location.href = `/dashboard?tab=reservations`;
    }
  };

  if (loading) {
    return (
      <div className="py-4 text-center text-gray-500">
        <div className="flex justify-center items-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-red-500"></div>
        </div>
        <p>Chargement de vos réservations...</p>
      </div>
    );
  }

  if (bookings.length === 0) {
    return (
      <div className="py-8 text-center">
        <p className="text-gray-500 mb-4">Vous n'avez pas encore de réservations.</p>
        <Link
          href="/booking"
          className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-primary bg-secondary hover:bg-secondary-light transition-colors"
        >
          Réserver maintenant
        </Link>
      </div>
    );
  }

  // Limiter le nombre de réservations affichées si showAll est false
  const displayedBookings = showAll ? bookings : bookings.slice(0, 3);

  return (
    <div className="space-y-4">
      {displayedBookings.map((booking) => (
        <div
          key={booking._id}
          className="p-5 bg-white rounded-xl shadow-luxury border border-gray-100 hover:border-secondary/20 transition-all duration-300"
        >
          <div className="flex flex-col space-y-3">
            <div className="flex items-center space-x-2">
              <CalendarIcon className="h-5 w-5 text-primary" />
              <span className="font-medium text-primary">
                {formatDate(booking.date)} à {booking.startTime}
              </span>
            </div>
            
            <div className="flex items-center space-x-2">
              <ScissorsIcon className="h-5 w-5 text-secondary" />
              <span className="text-sm text-gray-700">
                {booking.serviceDetails?.name || "Service non spécifié"}
              </span>
            </div>
            
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className="flex items-center">
                  <ClockIcon className="h-5 w-5 text-primary/70 mr-1" />
                  <span className="text-sm text-gray-700">{booking.serviceDetails?.duration || 0} minutes</span>
                </div>
                
                <div className="flex items-center">
                  <CurrencyEuroIcon className="h-5 w-5 text-secondary mr-1" />
                  <span className="text-sm font-medium">{booking.serviceDetails?.price || 0} €</span>
                </div>
              </div>
              
              <div className="flex items-center space-x-2">
                {booking.serviceDetails?.points > 0 && (
                  <span className="text-sm font-medium text-secondary gold-shine">+{booking.serviceDetails.points} points</span>
                )}
                <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusClass(booking.status)}`}>
                  {getStatusLabel(booking.status)}
                </span>
              </div>
            </div>
            
            <div className="flex justify-end space-x-2 mt-2">
              {/* Bouton pour laisser un avis */}
              {booking.status === 'completed' && (
                booking.hasReview ? (
                  <span className="inline-flex items-center px-3 py-1 border border-gray-200 text-xs leading-4 font-medium rounded-md text-gray-400 bg-gray-50 cursor-not-allowed">
                    <StarIcon className="h-4 w-4 mr-1 text-gray-400" />
                    Avis déjà donné
                  </span>
                ) : (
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
              
              {/* Bouton de téléchargement de facture */}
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
      
      {/* Modal d'avis */}
      <ReviewModal
        isOpen={isReviewModalOpen}
        onClose={() => {
          setIsReviewModalOpen(false);
          setSelectedBooking(null);
        }}
        onReviewSubmitted={() => {
          if (selectedBooking) {
            handleReviewSubmitted(selectedBooking._id);
          }
        }}
        reservation={bookingToReservation(selectedBooking)}
        userEmail={session?.user?.email}
      />
    </div>
  );
}

// Ajouter cette fonction pour obtenir la classe CSS en fonction du statut
function getStatusClass(status: string): string {
  switch (status) {
    case 'completed':
      return 'bg-success/10 text-success';
    case 'confirmed':
      return 'bg-primary/10 text-primary';
    case 'pending':
      return 'bg-secondary/10 text-secondary';
    case 'cancelled':
      return 'bg-error/10 text-error';
    default:
      return 'bg-gray-100 text-gray-800';
  }
} 
