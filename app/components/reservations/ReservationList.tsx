'use client';

import { useState, useEffect } from 'react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { useSearchParams, useRouter } from 'next/navigation';
import { 
  MapPinIcon, 
  CalendarIcon, 
  UserGroupIcon, 
  CurrencyEuroIcon,
  DocumentArrowDownIcon,
  ArrowLongRightIcon,
  StarIcon,
  ClockIcon,
  ScissorsIcon,
  ChatBubbleLeftRightIcon
} from '@heroicons/react/24/outline';
import { Reservation } from '@/app/types/booking';
import ReviewModal from '@/app/components/reviews/ReviewModal';

interface ReservationListProps {
  userEmail: string | null | undefined;
  userId?: string;
}

// Étendre le type Reservation pour inclure les propriétés que nous utilisons
interface ExtendedReservation extends Reservation {
  serviceDetails?: {
    name: string;
    duration: number;
    price: number;
    points: number;
  };
  startTime?: string;
  endTime?: string;
}

export default function ReservationList({ userEmail, userId }: ReservationListProps) {
  const [reservations, setReservations] = useState<ExtendedReservation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({
    total: 0,
    pages: 0,
    current: 1,
    limit: 10
  });
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
  const [selectedReservation, setSelectedReservation] = useState<ExtendedReservation | null>(null);
  const searchParams = useSearchParams();
  const router = useRouter();

  const fetchReservations = async (pageNumber: number) => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await fetch(`/api/reservations/list?page=${pageNumber}&limit=${pagination.limit}`);
      
      if (!response.ok) {
        throw new Error('Erreur lors de la récupération des réservations');
      }
      
      const data = await response.json();
      console.log('Réservations récupérées:', data.reservations);
      setReservations(data.reservations);
      setPagination(data.pagination);
    } catch (err) {
      console.error('Erreur:', err);
      setError('Impossible de charger vos réservations');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (userEmail) {
      fetchReservations(page);
    }
    
    // Vérifier si on doit ouvrir le modal d'avis
    const openReviewParam = searchParams.get('openReview');
    if (openReviewParam) {
      const reservation = reservations.find(r => r._id === openReviewParam);
      if (reservation) {
        setSelectedReservation(reservation);
        setIsReviewModalOpen(true);
      }
    }
  }, [userEmail, page, searchParams, reservations]);

  const handleRefresh = () => {
    fetchReservations(page);
  };

  const handleReviewClick = (reservation: ExtendedReservation) => {
    setSelectedReservation(reservation);
    setIsReviewModalOpen(true);
  };

  const handleReviewSubmitted = (reservationId: string) => {
    setReservations(reservations.map(res => 
      res._id === reservationId 
        ? { ...res, hasReview: true }
        : res
    ));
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

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'confirmed':
        return "bg-blue-100 text-blue-800"; // Bleu pour confirmée
      case 'pending':
        return "bg-orange-100 text-orange-800"; // Orange pour en attente
      case 'cancelled':
        return "bg-red-100 text-red-800"; // Rouge pour annulée
      case 'completed':
        return "bg-green-100 text-green-800"; // Vert pour terminée
      default:
        return "bg-yellow-100 text-yellow-800"; // Jaune par défaut
    }
  };

  const formatDate = (dateString: string) => {
    try {
      return format(new Date(dateString), 'dd MMMM yyyy', { locale: fr });
    } catch (error) {
      return dateString;
    }
  };

  const handleDownloadInvoice = (invoiceUrl: string) => {
    window.open(invoiceUrl, '_blank');
  };

  if (loading && reservations.length === 0) {
    return (
      <div className="py-4 text-center text-gray-500">
        <div className="flex justify-center items-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-red-500"></div>
        </div>
        <p>Chargement de vos réservations...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="py-4 text-center text-red-500">
        <p>{error}</p>
        <button 
          onClick={handleRefresh}
          className="mt-2 px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600"
        >
          Réessayer
        </button>
      </div>
    );
  }

  if (reservations.length === 0) {
    return (
      <div className="py-8 text-center">
        <p className="text-gray-500">Vous n'avez pas encore de réservations.</p>
      </div>
    );
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-semibold">Mes réservations</h2>
        <button
          onClick={() => router.push('/dashboard/testimonials')}
          className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 transition-colors"
        >
          <ChatBubbleLeftRightIcon className="h-5 w-5 mr-2" />
          Voir tous les avis
        </button>
      </div>

      <div className="space-y-4">
        {reservations.map((reservation) => (
          <div
            key={reservation._id}
            className="p-4 bg-white rounded-lg shadow-sm border border-gray-100"
          >
            <div className="flex flex-col space-y-3">
              <div className="flex items-center space-x-2">
                <CalendarIcon className="h-5 w-5 text-gray-500" />
                <span className="font-medium">
                  {formatDate(reservation.date)} à {reservation.time || reservation.startTime}
                </span>
              </div>
              
              <div className="flex items-center space-x-2">
                <ScissorsIcon className="h-5 w-5 text-red-500" />
                <span className="text-sm text-gray-700">
                  {reservation.serviceDetails?.name || "Service de coiffure"}
                </span>
              </div>
              
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div className="flex items-center">
                    <ClockIcon className="h-5 w-5 text-blue-500 mr-1" />
                    <span className="text-sm text-gray-700">
                      {reservation.serviceDetails?.duration || "30"} minutes
                    </span>
                  </div>
                  
                  <div className="flex items-center">
                    <CurrencyEuroIcon className="h-5 w-5 text-green-500 mr-1" />
                    <span className="text-sm font-medium">
                      {reservation.price || reservation.amount || reservation.serviceDetails?.price} €
                    </span>
                  </div>
                </div>
                
                <div className="flex items-center space-x-2">
                  {reservation.status === 'pending' && reservation.serviceDetails?.points && (
                    <span className="text-sm font-medium text-purple-600">
                      +{reservation.serviceDetails.points} points
                    </span>
                  )}
                  <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(reservation.status)}`}>
                    {getStatusLabel(reservation.status)}
                  </span>
                </div>
              </div>
              
              <div className="flex justify-end space-x-2 mt-2">
                {/* Bouton pour laisser un avis */}
                {reservation.status === 'completed' && (
                  reservation.hasReview ? (
                    <span className="inline-flex items-center px-3 py-1 border border-gray-300 text-xs leading-4 font-medium rounded-md text-gray-400 bg-gray-50 cursor-not-allowed">
                      <StarIcon className="h-4 w-4 mr-1 text-gray-400" />
                      Avis déjà donné
                    </span>
                  ) : (
                    <button
                      onClick={() => handleReviewClick(reservation)}
                      className="inline-flex items-center px-3 py-1 border border-transparent text-xs font-medium rounded-md shadow-sm text-white bg-yellow-500 hover:bg-yellow-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-yellow-500 transition-colors"
                      title="Laisser un avis"
                    >
                      <StarIcon className="h-4 w-4 mr-1" />
                      Laisser un avis
                    </button>
                  )
                )}
                
                {/* Bouton de téléchargement de facture */}
                {reservation.invoice?.url ? (
                  <button
                    onClick={() => handleDownloadInvoice(reservation.invoice!.url)}
                    className="inline-flex items-center px-3 py-1 border border-transparent text-xs font-medium rounded-md shadow-sm text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 transition-colors"
                    title="Télécharger la facture"
                  >
                    <DocumentArrowDownIcon className="h-4 w-4 mr-1" />
                    Télécharger
                  </button>
                ) : (
                  reservation.status === 'confirmed' || reservation.status === 'completed' ? (
                    <span className="inline-flex items-center px-3 py-1 border border-gray-300 text-xs leading-4 font-medium rounded-md text-gray-400 bg-gray-50 cursor-not-allowed">
                      <DocumentArrowDownIcon className="h-4 w-4 mr-1 text-gray-400" />
                      Facture non disponible
                    </span>
                  ) : null
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Pagination */}
      <div className="flex justify-center space-x-2 mt-6">
        <button
          onClick={() => setPage(page - 1)}
          disabled={page === 1}
          className="px-4 py-2 border rounded disabled:opacity-50"
        >
          Précédent
        </button>
        <span className="px-4 py-2">
          Page {page} sur {pagination.pages || 1}
        </span>
        <button
          onClick={() => setPage(page + 1)}
          disabled={page >= pagination.pages}
          className="px-4 py-2 border rounded disabled:opacity-50"
        >
          Suivant
        </button>
      </div>
      
      {/* Modal d'avis */}
      <ReviewModal
        isOpen={isReviewModalOpen}
        onClose={() => {
          setIsReviewModalOpen(false);
          setSelectedReservation(null);
        }}
        onReviewSubmitted={() => {
          if (selectedReservation) {
            handleReviewSubmitted(selectedReservation._id);
          }
        }}
        reservation={selectedReservation}
        userEmail={userEmail}
      />
    </div>
  );
} 