'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function InvoicesPage() {
  const router = useRouter();
  
  useEffect(() => {
    // Rediriger vers le tableau de bord avec l'onglet 'invoices' actif
    router.push('/dashboard?tab=invoices');
  }, [router]);

  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-500"></div>
    </div>
  );
} 