'use client';

import { useState, useEffect } from 'react';
import { StarIcon } from '@heroicons/react/24/solid';

interface Review {
  _id: string;
  rating: number;
  comment: string;
  userEmail: string;
  date: string;
}

export default function TestimonialsList() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchReviews();
  }, []);

  const fetchReviews = async () => {
    try {
      const response = await fetch('/api/reviews/list');
      const data = await response.json();
      
      if (!response.ok) throw new Error(data.error);
      
      setReviews(data.reviews);
    } catch (error) {
      setError('Erreur lors du chargement des avis');
      console.error('Erreur:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="text-center">Chargement...</div>;
  if (error) return <div className="text-center text-red-600">{error}</div>;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {reviews.map((review) => (
        <div key={review._id} className="bg-white rounded-lg shadow-md p-6 flex flex-col min-h-[200px]">
          <div className="flex items-center justify-between mb-4">
            <div className="text-sm font-medium text-gray-900">
              {review.userEmail.split('@')[0]}
            </div>
            <div className="flex text-yellow-400">
              {[...Array(5)].map((_, i) => (
                <StarIcon
                  key={i}
                  className={`h-5 w-5 ${
                    i < review.rating ? 'text-yellow-400' : 'text-gray-300'
                  }`}
                />
              ))}
            </div>
          </div>
          <div className="bg-gray-50 rounded-lg p-4 flex-grow">
            <p className="text-gray-700">{review.comment}</p>
          </div>
          <div className="text-sm text-gray-500 mt-4">
            <p>{new Date(review.date).toLocaleDateString('fr-FR')}</p>
          </div>
        </div>
      ))}
    </div>
  );
} 