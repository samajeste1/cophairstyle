'use client';

import { useState, useEffect } from 'react';
import { StarIcon } from '@heroicons/react/24/solid';
import { useRouter } from 'next/navigation';
import { PremiumButton } from '@/components/ui/premium-button';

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
    return <div className="animate-pulse flex justify-center py-8">
      <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-primary border-t-transparent"></div>
    </div>;
  }

  return (
    <section className="py-16 bg-background-light luxury-bg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {reviews.slice(0, 3).map((review) => (
            <div
              key={review._id}
              className="bg-white rounded-xl shadow-luxury p-6 hover:shadow-luxury-hover transition-all duration-300 border border-gray-100 hover:border-secondary/20"
            >
              <div className="flex items-center mb-4">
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
              <p className="text-gray-600 line-clamp-3">{review.comment}</p>
              <p className="mt-4 text-sm text-gray-500">
                {new Date(review.date).toLocaleDateString('fr-FR')}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-16 mb-8 text-center">
          <PremiumButton
            onClick={() => router.push('/testimonials')}
          >
            Voir tous les avis
          </PremiumButton>
        </div>
      </div>
    </section>
  );
} 