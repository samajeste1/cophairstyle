// Directive Next.js indiquant que ce composant s'exécute côté client (navigateur)
'use client';

// Importation du hook useState de React pour gérer l'état local du composant
import { useState } from 'react';
// Importation des icônes Heroicons pour la carte bancaire et les billets
import { CreditCardIcon, BanknotesIcon } from '@heroicons/react/24/outline';
// Importation de l'icône PayPal depuis react-icons
import { FaPaypal } from 'react-icons/fa';

// Type TypeScript définissant les méthodes de paiement possibles
type PaymentMethod = 'card' | 'cash' | 'transfer';

// Interface TypeScript définissant les propriétés attendues par le composant
interface PaymentMethodSelectorProps {
  onSelect: (method: PaymentMethod) => void;  // Fonction callback appelée quand une méthode est sélectionnée
  selectedMethod: PaymentMethod | null;         // Méthode actuellement sélectionnée (ou null si aucune)
}

// Composant principal du sélecteur de méthode de paiement
export default function PaymentMethodSelector({ onSelect, selectedMethod }: PaymentMethodSelectorProps) {
  // Tableau définissant les trois méthodes de paiement disponibles avec leurs propriétés
  const methods = [
    {
      id: 'card',                                              // Identifiant unique : carte bancaire
      name: 'Carte bancaire',                                  // Nom affiché à l'utilisateur
      description: 'Paiement sécurisé en ligne via Stripe',   // Description de la méthode
      icon: CreditCardIcon,                                    // Icône de carte bancaire (Heroicons)
      available: true,                                         // Méthode disponible pour la sélection
    },
    {
      id: 'cash',                                              // Identifiant unique : espèces
      name: 'Espèces',                                        // Nom affiché à l'utilisateur
      description: 'Paiement en espèces lors du rendez-vous', // Description de la méthode
      icon: BanknotesIcon,                                     // Icône de billets (Heroicons)
      available: true,                                         // Méthode disponible pour la sélection
    },
    {
      id: 'transfer',                                          // Identifiant unique : virement bancaire
      name: 'Virement bancaire',                               // Nom affiché à l'utilisateur
      description: 'Paiement par virement bancaire',           // Description de la méthode
      icon: FaPaypal,                                          // Icône PayPal (react-icons)
      available: true,                                         // Méthode disponible pour la sélection
    },
  ];

  // Rendu JSX du sélecteur de méthode de paiement
  return (
    // Conteneur principal avec espacement vertical entre les éléments
    <div className="space-y-4">
      {/* Titre du sélecteur de méthode de paiement */}
      <h3 className="text-lg font-medium">Choisissez votre mode de paiement</h3>
      {/* Grille de cartes : 1 colonne sur mobile, 3 colonnes sur écrans moyens et plus */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {/* Boucle sur chaque méthode de paiement pour générer une carte */}
        {methods.map((method) => (
          // Carte individuelle pour chaque méthode de paiement
          <div
            key={method.id}  // Clé unique React pour l'optimisation du rendu
            // Classes CSS dynamiques : bordure, curseur et fond changent selon la sélection et la disponibilité
            className={`relative rounded-lg border p-4 ${method.available ? 'cursor-pointer' : 'cursor-not-allowed'} transition-all ${
              selectedMethod === method.id
                ? 'border-red-500 bg-red-50'          // Style si sélectionné : bordure rouge, fond rouge clair
                : method.available
                  ? 'border-gray-300 hover:border-gray-400'  // Style si disponible : bordure grise avec effet de survol
                  : 'border-gray-200 opacity-60'             // Style si indisponible : bordure claire et opacité réduite
            }`}
            // Appel de la fonction onSelect au clic seulement si la méthode est disponible
            onClick={() => method.available && onSelect(method.id as PaymentMethod)}
          >
            {/* Conteneur flex pour aligner l'icône et le texte horizontalement */}
            <div className="flex items-start">
              {/* Conteneur de l'icône qui ne rétrécit pas */}
              <div className="flex-shrink-0">
                {/* Affichage conditionnel de l'icône : FaPaypal pour le virement, sinon l'icône Heroicons */}
                {method.id === 'transfer' ? (
                  // Icône PayPal pour la méthode virement bancaire
                  <FaPaypal className="h-6 w-6 text-gray-600" />
                ) : (
                  // Icône Heroicons (CreditCard ou Banknotes) pour les autres méthodes
                  <method.icon className="h-6 w-6 text-gray-600" />
                )}
              </div>
              {/* Conteneur du texte (nom et description) avec marge à gauche */}
              <div className="ml-3">
                {/* Nom de la méthode de paiement en gras */}
                <h4 className="text-sm font-medium text-gray-900">
                  {method.name}
                </h4>
                {/* Description de la méthode de paiement en texte plus petit et gris */}
                <p className="mt-1 text-xs text-gray-500">{method.description}</p>
              </div>
            </div>
            {/* Indicateur visuel de sélection : point rouge en haut à droite si la méthode est sélectionnée */}
            {selectedMethod === method.id && method.available && (
              // Petit cercle rouge positionné en absolu en haut à droite de la carte
              <div className="absolute top-2 right-2 h-4 w-4 rounded-full bg-red-500"></div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
