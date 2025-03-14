'use client';

import { Suspense } from 'react';
import { RegisterForm } from '@/app/components/RegisterForm';
import { Metadata } from 'next';

export default function RegisterPage() {
  return (
    <Suspense fallback={<div>Chargement...</div>}>
      <RegisterForm />
    </Suspense>
  );
} 