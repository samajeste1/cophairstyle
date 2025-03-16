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

  if (loading) return <div className="text-center py-8">
    <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-primary border-t-transparent mb-4"></div>
    <p className="text-gray-500">Chargement des avis...</p>
  </div>;
  
  if (error) return <div className="text-center py-8 text-error">{error}</div>;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {reviews.map((review) => (
        <div key={review._id} className="bg-white rounded-xl shadow-luxury hover:shadow-luxury-hover p-6 flex flex-col min-h-[200px] border border-gray-100 hover:border-secondary/20 transition-all duration-300">
          <div className="flex items-center justify-between mb-4">
            <div className="text-sm font-medium text-primary">
              {review.userEmail.split('@')[0]}
            </div>
            <div className="flex text-secondary">
              {[...Array(5)].map((_, i) => (
                <StarIcon
                  key={i}
                  className={`h-5 w-5 ${
                    i < review.rating ? 'text-secondary' : 'text-gray-200'
                  }`}
                />
              ))}
            </div>
          </div>
          <div className="bg-background-light rounded-lg p-4 flex-grow">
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