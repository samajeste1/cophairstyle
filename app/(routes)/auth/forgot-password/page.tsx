'use client';

import { Suspense } from 'react';
import { ForgotPasswordForm } from '@/app/components/ForgotPasswordForm';

export default function ForgotPasswordPage() {
  return (
    <Suspense fallback={<div>Chargement...</div>}>
      <ForgotPasswordForm />
    </Suspense>
  );
} 