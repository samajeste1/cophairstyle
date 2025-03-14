'use client';

import TestimonialsList from "@/app/components/testimonials/TestimonialsList";

export default function TestimonialsSection() {
  return (
    <div className="bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <h1 className="text-3xl font-bold text-center mb-6">
          Ils nous ont fait confiance
        </h1>
        <p className="text-center text-gray-600 mb-10">
          Découvrez les avis de nos clients sur nos services de coiffure
        </p>
        <TestimonialsList />
      </div>
    </div>
  );
} 