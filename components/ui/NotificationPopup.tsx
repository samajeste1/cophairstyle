'use client';

import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface NotificationPopupProps {
  isVisible: boolean;
  type: 'contact' | 'newsletter';
  onClose: () => void;
}

export default function NotificationPopup({ isVisible, type, onClose }: NotificationPopupProps) {
  useEffect(() => {
    if (isVisible) {
      const timer = setTimeout(() => {
        onClose();
      }, 5000); // Auto-fermeture après 5 secondes

      return () => clearTimeout(timer);
    }
  }, [isVisible, onClose]);

  const getContent = () => {
    switch (type) {
      case 'contact':
        return {
          title: 'Message envoyé !',
          message: 'Votre message a été envoyé avec succès. Nous vous répondrons dans les plus brefs délais.',
          icon: '✓'
        };
      case 'newsletter':
        return {
          title: 'Inscription réussie !',
          message: 'Vous êtes maintenant inscrit à notre newsletter. Merci !',
          icon: '📧'
        };
      default:
        return {
          title: 'Succès !',
          message: 'Opération réalisée avec succès.',
          icon: '✓'
        };
    }
  };

  const content = getContent();

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 0, y: -50 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -50 }}
          className="fixed top-4 right-4 z-50 bg-green-500 text-white p-4 rounded-lg shadow-lg max-w-sm"
        >
          <div className="flex items-start space-x-3">
            <div className="text-2xl">{content.icon}</div>
            <div className="flex-1">
              <h4 className="font-semibold text-lg">{content.title}</h4>
              <p className="text-sm opacity-90">{content.message}</p>
            </div>
            <button
              onClick={onClose}
              className="text-white hover:text-gray-200 transition-colors"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
} 