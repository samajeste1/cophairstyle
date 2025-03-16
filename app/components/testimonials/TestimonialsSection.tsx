'use client';

import TestimonialsList from "@/app/components/testimonials/TestimonialsList";

export default function TestimonialsSection() {
  return (
    <div className="bg-background-light luxury-bg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-serif font-bold text-primary mb-4">
            Ils nous ont fait confiance
          </h1>
          <div className="w-20 h-1 bg-secondary mx-auto mb-6"></div>
          <p className="text-gray-600 max-w-3xl mx-auto">
            Découvrez les avis de nos clients sur nos services de coiffure
          </p>
        </div>
        <TestimonialsList />
      </div>
    </div>
  );
} 