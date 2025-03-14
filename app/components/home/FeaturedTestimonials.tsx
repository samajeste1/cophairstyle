'use client';

import { useState, useEffect } from 'react';
import { StarIcon } from '@heroicons/react/24/solid';
import { useRouter } from 'next/navigation';

interface Review {
  _id: string;
  rating: number;
  comment: string;
  userEmail: string;
  date: string;
}

export default function FeaturedTestimonials() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const fetchReviews = async () => {
      try {
        const response = await fetch('/api/reviews/featured');
        const data = await response.json();
        setReviews(data.reviews);
      } catch (error) {
        console.error('Erreur:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchReviews();
  }, []);

  if (loading) {
    return <div className="animate-pulse">Chargement...</div>;
  }

  return (
    <section className="py-12 bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <h2 className="text-3xl font-bold text-gray-900">
            Ce que nos clients disent
          </h2>
          <p className="mt-4 text-lg text-gray-600">
            Découvrez les expériences de nos clients satisfaits
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {reviews.slice(0, 3).map((review) => (
            <div
              key={review._id}
              className="bg-white rounded-lg shadow-sm p-6 hover:shadow-md transition-shadow"
            >
              <div className="flex items-center mb-4">
                <div className="flex text-yellow-400">
                  {[...Array(5)].map((_, i) => (
                    <StarIcon
                      key={i}
                      className={`h-5 w-5 ${
                        i < review.rating ? 'text-yellow-400' : 'text-gray-200'
                      }`}
                    />
                  ))}
                </div>
              </div>
              <p className="text-gray-600 line-clamp-3">{review.comment}</p>
              <p className="mt-4 text-sm text-gray-500">
                {new Date(review.date).toLocaleDateString('fr-FR')}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-16 mb-8 text-center">
          <button
            onClick={() => router.push('/testimonials')}
            className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-primary hover:bg-primary-dark transition-colors"
          >
            Voir tous les avis
          </button>
        </div>
      </div>
    </section>
  );
} 