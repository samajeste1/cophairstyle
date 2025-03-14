'use client';

import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

export function useAuth(requireAuth = false) {
  const { data: session, status } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (requireAuth && status === 'unauthenticated') {
      const currentPath = window.location.pathname;
      router.push(`/auth/signin?callbackUrl=${encodeURIComponent(currentPath)}`);
    }
  }, [status, requireAuth, router]);

  // Préchargement des routes uniquement après le montage du composant
  useEffect(() => {
    if (status === 'authenticated') {
      try {
        router.prefetch('/booking')
        router.prefetch('/history')
        router.prefetch('/profile')
      } catch (error) {
        console.log('Préchargement des routes différé')
      }
    }
  }, [status, router]);

  return { 
    session, 
    status, 
    isLoading: status === 'loading',
    router 
  };
} 
