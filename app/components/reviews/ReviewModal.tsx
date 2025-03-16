'use client';

import { useState } from 'react';
import { StarIcon } from '@heroicons/react/24/solid';
import { StarIcon as StarOutlineIcon } from '@heroicons/react/24/outline';
import { Reservation } from '@/app/types/booking';

interface ReviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  onReviewSubmitted: () => void;
  reservation: Reservation | null;
  userEmail: string | null | undefined;
}

export default function ReviewModal({ isOpen, onClose, onReviewSubmitted, reservation, userEmail }: ReviewModalProps) {
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen || !reservation) return null;

  // Vérifier si la réservation a déjà un avis
  const hasReview = reservation.hasReview;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const response = await fetch('/api/reviews/create', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          reservationId: reservation._id,
          rating,
          comment,
          userEmail,
          date: new Date().toISOString(),
        }),
      });

      if (!response.ok) throw new Error('Erreur lors de la soumission');

      onReviewSubmitted();
      onClose();
      setRating(0);
      setComment('');
    } catch (error) {
      console.error('Erreur:', error);
      alert('Une erreur est survenue lors de la soumission de votre avis');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl p-6 max-w-md w-full shadow-luxury">
        <h2 className="text-2xl font-serif font-bold text-primary mb-6">
          {hasReview ? 'Avis déjà donné' : 'Laisser un avis'}
        </h2>
        
        <form onSubmit={handleSubmit}>
          <div className="mb-6">
            <label className="block text-primary font-medium mb-2">Note</label>
            <div className="flex gap-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  className="text-secondary hover:scale-110 transition-transform"
                  disabled={hasReview}
                >
                  {star <= rating ? (
                    <StarIcon className="h-8 w-8" />
                  ) : (
                    <StarOutlineIcon className="h-8 w-8" />
                  )}
                </button>
              ))}
            </div>
          </div>

          <div className="mb-6">
            <label className="block text-primary font-medium mb-2">Commentaire</label>
            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              className="w-full border border-gray-300 rounded-md p-3 h-32 focus:border-secondary focus:ring-secondary/20 transition-colors"
              placeholder="Partagez votre expérience..."
              required
              disabled={hasReview}
            />
          </div>

          <div className="flex justify-end gap-4">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-primary hover:text-primary-dark transition-colors"
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={isSubmitting || rating === 0 || hasReview}
              className="px-4 py-2 bg-secondary text-primary rounded-md hover:bg-secondary-light transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {hasReview ? 'Avis déjà donné' : (isSubmitting ? 'Envoi...' : 'Envoyer')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
} 