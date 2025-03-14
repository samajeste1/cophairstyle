import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/lib/utils/authOptions";
import { redirect } from "next/navigation";
import TestimonialsSection from "@/app/components/testimonials/TestimonialsSection";
import Link from "next/link";
import { HomeIcon } from "@heroicons/react/24/outline";

export default async function DashboardTestimonialsPage() {
  const session = await getServerSession(authOptions);

  if (!session || !session.user) {
    redirect("/login?callbackUrl=/dashboard/testimonials");
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white rounded-xl shadow-sm overflow-hidden p-6">
          <div className="flex items-center mb-4 space-x-4">
            <Link 
              href="/dashboard"
              className="inline-flex items-center px-3 py-2 border border-gray-300 text-sm leading-4 font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
            >
              <HomeIcon className="h-4 w-4 mr-1" />
              Retour
            </Link>
            <h2 className="text-xl font-semibold">Avis clients</h2>
          </div>
          <TestimonialsSection />
        </div>
      </div>
    </div>
  );
} 