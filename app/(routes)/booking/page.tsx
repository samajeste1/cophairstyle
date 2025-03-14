import { Metadata } from 'next';
import BookingForm from '@/app/components/BookingForm';

export const metadata: Metadata = {
  title: 'Réservation | Cophairstyle',
  description: 'Prenez rendez-vous chez Cophairstyle',
};

export default function BookingPage() {
  return (
    <main className="flex-1 py-8">
      <div className="container mx-auto px-4">
        <BookingForm />
      </div>
    </main>
  );
} 