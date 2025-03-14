import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/lib/auth";
import TestimonialsList from "@/app/components/testimonials/TestimonialsList";

export default async function TestimonialsPage() {
  const session = await getServerSession(authOptions);

  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <h1 className="text-4xl font-bold text-center mb-8">
          Ils nous ont fait confiance
        </h1>
        <p className="text-center text-gray-600 mb-12">
          Découvrez les avis de nos clients sur nos services de transport
        </p>
        <TestimonialsList />
      </div>
    </div>
  );
} 