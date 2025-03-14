'use client';

import { useState } from 'react';
import { CreditCardIcon, BanknotesIcon } from '@heroicons/react/24/outline';
import { FaPaypal } from 'react-icons/fa';

type PaymentMethod = 'card' | 'cash' | 'transfer';

interface PaymentMethodSelectorProps {
  onSelect: (method: PaymentMethod) => void;
  selectedMethod: PaymentMethod | null;
}

export default function PaymentMethodSelector({ onSelect, selectedMethod }: PaymentMethodSelectorProps) {
  const methods = [
    {
      id: 'card',
      name: 'Carte bancaire',
      description: 'Paiement sécurisé en ligne via Stripe',
      icon: CreditCardIcon,
      available: true,
    },
    {
      id: 'cash',
      name: 'Espèces',
      description: 'Paiement en espèces lors du rendez-vous',
      icon: BanknotesIcon,
      available: true,
    },
    {
      id: 'transfer',
      name: 'Virement bancaire',
      description: 'Paiement par virement bancaire',
      icon: FaPaypal,
      available: true,
    },
  ];

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-medium">Choisissez votre mode de paiement</h3>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {methods.map((method) => (
          <div
            key={method.id}
            className={`relative rounded-lg border p-4 ${method.available ? 'cursor-pointer' : 'cursor-not-allowed'} transition-all ${
              selectedMethod === method.id
                ? 'border-red-500 bg-red-50'
                : method.available 
                  ? 'border-gray-300 hover:border-gray-400' 
                  : 'border-gray-200 opacity-60'
            }`}
            onClick={() => method.available && onSelect(method.id as PaymentMethod)}
          >
            <div className="flex items-start">
              <div className="flex-shrink-0">
                {method.id === 'transfer' ? (
                  <FaPaypal className="h-6 w-6 text-gray-600" />
                ) : (
                  <method.icon className="h-6 w-6 text-gray-600" />
                )}
              </div>
              <div className="ml-3">
                <h4 className="text-sm font-medium text-gray-900">
                  {method.name}
                </h4>
                <p className="mt-1 text-xs text-gray-500">{method.description}</p>
              </div>
            </div>
            {selectedMethod === method.id && method.available && (
              <div className="absolute top-2 right-2 h-4 w-4 rounded-full bg-red-500"></div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
} 