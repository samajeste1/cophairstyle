'use client';

import { SessionProvider } from 'next-auth/react';
import AutoSync from '@/app/components/AutoSync';

export default function ClientProvider({ 
  children 
}: { 
  children: React.ReactNode 
}) {
  return (
    <SessionProvider refetchInterval={0}>
      <AutoSync />
      {children}
    </SessionProvider>
  );
} 