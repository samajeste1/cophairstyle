'use client';

import { Suspense } from 'react';
import { VerifyRequestContent } from '@/app/components/VerifyRequestContent';

export default function VerifyRequestPage() {
  return (
    <Suspense fallback={<div>Chargement...</div>}>
      <VerifyRequestContent />
    </Suspense>
  );
} 