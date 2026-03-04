// Directive Next.js : ce composant s'exécute côté client (navigateur), pas côté serveur
'use client';

// Importation du hook useEffect pour exécuter un effet de bord au montage du composant
import { useEffect } from 'react';

// Composant de synchronisation automatique - déclenche une synchronisation côté serveur au chargement de l'application
export default function AutoSync() {
  // Effet de bord exécuté une seule fois au montage du composant (tableau de dépendances vide)
  useEffect(() => {
    // Fonction asynchrone interne pour déclencher la synchronisation automatique via l'API
    const triggerAutoSync = async () => {
      try {
        // Envoi d'une requête POST à l'API de synchronisation automatique
        const response = await fetch('/api/auto-sync', {
          method: 'POST',                          // Méthode HTTP POST pour déclencher la synchronisation
          headers: {
            'Content-Type': 'application/json',    // En-tête indiquant le type de contenu JSON
          },
        });

        // Vérifier si la réponse est OK (status 200-299)
        if (response.ok) {
          // Log de succès dans la console du navigateur
          console.log('Synchronisation automatique déclenchée avec succès');
        } else {
          // Log d'erreur si la réponse indique un échec
          console.error('Erreur lors du déclenchement de la synchronisation automatique');
        }
      } catch (error) {
        // Log de l'erreur réseau ou autre exception dans la console
        console.error('Erreur lors de la requête de synchronisation:', error);
      }
    };

    // Appel immédiat de la fonction de synchronisation au montage du composant
    triggerAutoSync();
  }, []); // Tableau de dépendances vide : l'effet ne s'exécute qu'une seule fois au montage

  // Ce composant ne rend rien visuellement (composant invisible) - il sert uniquement à déclencher la synchronisation
  return null;
}
