'use client';

import { useEffect } from 'react';

export default function AutoSync() {
  useEffect(() => {
    const triggerAutoSync = async () => {
      try {
        // Appeler l'API pour déclencher la synchronisation
        const response = await fetch('/api/auto-sync', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
        });
        
        if (response.ok) {
          console.log('Synchronisation automatique déclenchée avec succès');
        } else {
          console.error('Erreur lors du déclenchement de la synchronisation automatique');
        }
      } catch (error) {
        console.error('Erreur lors de la requête de synchronisation:', error);
      }
    };
    
    // Déclencher la synchronisation au chargement du composant
    triggerAutoSync();
  }, []);
  
  // Ce composant ne rend rien visuellement
  return null;
} 