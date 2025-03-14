'use client';

import { Suspense } from 'react';
import { VerifyEmailContent } from '@/app/components/VerifyEmailContent';

export default function VerifyEmailPage() {
  return (
    <Suspense fallback={<div>Chargement...</div>}>
      <VerifyEmailContent />
    </Suspense>
  );
} 