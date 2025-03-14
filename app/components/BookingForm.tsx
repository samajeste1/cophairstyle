'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import BookingCalendar from './BookingCalendar';
import PaymentMethodSelector from './payment/PaymentMethodSelector';

interface Service {
  _id: string;
  name: string;
  description: string;
  duration: number;
  price: number;
  category: string;
}

type PaymentMethod = 'card' | 'cash' | 'transfer';

export default function BookingForm() {
  const { data: session } = useSession();
  const router = useRouter();
  const [services, setServices] = useState<Service[]>([]);
  const [selectedService, setSelectedService] = useState<Service | null>(null);
  const [selectedDateTime, setSelectedDateTime] = useState<{
    date: string;
    startTime: string;
    endTime: string;
  } | null>(null);
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<PaymentMethod | null>(null);
  const [loading, setLoading] = useState(false);
  const [notes, setNotes] = useState('');

  useEffect(() => {
    fetchServices();
  }, []);

  const fetchServices = async () => {
    try {
      const response = await fetch('/api/services');
      if (!response.ok) throw new Error('Erreur lors du chargement des services');
      const data = await response.json();
      setServices(data);
    } catch (error) {
      toast.error('Impossible de charger les services');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!session?.user) {
      toast.error('Vous devez être connecté pour prendre rendez-vous');
      return;
    }
    if (!selectedService || !selectedDateTime) {
      toast.error('Veuillez sélectionner un service et un créneau horaire');
      return;
    }
    if (!selectedPaymentMethod) {
      toast.error('Veuillez sélectionner un mode de paiement');
      return;
    }
    
    // Vérification supplémentaire pour s'assurer que les valeurs sont bien définies
    if (!selectedDateTime.date || !selectedDateTime.startTime || !selectedDateTime.endTime) {
      toast.error('Veuillez sélectionner un créneau horaire valide');
      console.error('Créneau horaire invalide:', selectedDateTime);
      return;
    }

    // Déboguer les valeurs
    console.log('Données de réservation à envoyer:', {
      serviceId: selectedService._id,
      date: selectedDateTime.date,
      startTime: selectedDateTime.startTime,
      endTime: selectedDateTime.endTime,
      paymentMethod: selectedPaymentMethod
    });

    try {
      setLoading(true);
      
      // Créer la réservation
      const bookingResponse = await fetch('/api/bookings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          serviceId: selectedService._id,
          date: selectedDateTime.date,
          startTime: selectedDateTime.startTime,
          endTime: selectedDateTime.endTime,
          notes: notes,
          status: 'pending', // La réservation est créée avec le statut "en attente"
          paymentMethod: selectedPaymentMethod,
          paymentStatus: 'pending'
        }),
      });

      if (!bookingResponse.ok) {
        const error = await bookingResponse.json();
        throw new Error(error.message || 'Erreur lors de la création de la réservation');
      }

      const bookingData = await bookingResponse.json();
      const bookingId = bookingData._id;

      // Si le mode de paiement est par carte, rediriger vers Stripe
      if (selectedPaymentMethod === 'card') {
        // Créer une session de paiement Stripe
        const paymentResponse = await fetch('/api/payment/create-session', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            bookingId,
            serviceId: selectedService._id,
            serviceName: selectedService.name,
            price: selectedService.price,
            date: selectedDateTime.date,
            time: selectedDateTime.startTime,
            paymentMethod: selectedPaymentMethod
          }),
        });

        if (!paymentResponse.ok) {
          const error = await paymentResponse.json();
          throw new Error(error.message || 'Erreur lors de la création de la session de paiement');
        }

        const { sessionUrl } = await paymentResponse.json();
        
        // Rediriger vers la page de paiement Stripe
        window.location.href = sessionUrl;
      } else {
        // Pour les autres modes de paiement, rediriger vers la page de succès
        toast.success('Demande de réservation envoyée avec succès');
        router.push('/booking/success');
      }
    } catch (error) {
      if (error instanceof Error) {
        toast.error(error.message);
      } else {
        toast.error('Erreur lors de la création de la réservation');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleTimeSlotSelect = (date: string, startTime: string, endTime: string) => {
    setSelectedDateTime({ date, startTime, endTime });
  };

  return (
    <div className="max-w-4xl mx-auto p-6">
      <h1 className="text-2xl font-semibold mb-6">Prendre rendez-vous</h1>
      
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Sélection du service */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Choisissez un service
          </label>
          <select
            value={selectedService?._id || ''}
            onChange={(e) => {
              const service = services.find(s => s._id === e.target.value);
              setSelectedService(service || null);
            }}
            className="w-full p-2 border rounded-md"
            required
          >
            <option value="">Sélectionnez un service</option>
            {services.map((service) => (
              <option key={service._id} value={service._id}>
                {service.name} - {service.duration}min - {service.price}€
              </option>
            ))}
          </select>
        </div>

        {/* Description du service sélectionné */}
        {selectedService && (
          <div className="bg-white p-4 rounded-lg border border-gray-200 shadow-sm">
            <h3 className="font-medium text-lg mb-2">{selectedService.name}</h3>
            <p className="text-gray-600 mb-2">{selectedService.description}</p>
            <div className="flex justify-between text-sm text-gray-500">
              <span>Durée : {selectedService.duration} minutes</span>
              <span>Prix : {selectedService.price}€</span>
            </div>
          </div>
        )}

        {/* Calendrier des disponibilités */}
        {selectedService && (
          <div className="space-y-4">
            <h3 className="text-lg font-medium">Choisissez votre créneau</h3>
            <BookingCalendar
              onTimeSlotSelect={handleTimeSlotSelect}
              selectedService={selectedService}
            />
          </div>
        )}

        {/* Sélection du mode de paiement */}
        {selectedService && selectedDateTime && (
          <PaymentMethodSelector
            selectedMethod={selectedPaymentMethod}
            onSelect={setSelectedPaymentMethod}
          />
        )}

        {/* Notes pour le coiffeur */}
        {selectedService && selectedDateTime && selectedPaymentMethod && (
          <div className="space-y-4">
            <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
              <h3 className="font-medium text-lg mb-4">Résumé de votre réservation</h3>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-gray-600">Service :</span>
                  <span className="font-medium">{selectedService.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Date :</span>
                  <span className="font-medium">{new Date(selectedDateTime.date).toLocaleDateString('fr-FR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Horaire :</span>
                  <span className="font-medium">{selectedDateTime.startTime} - {selectedDateTime.endTime}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Prix :</span>
                  <span className="font-medium">{selectedService.price}€</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Paiement :</span>
                  <span className="font-medium">
                    {selectedPaymentMethod === 'card' && 'Carte bancaire'}
                    {selectedPaymentMethod === 'cash' && 'Espèces'}
                    {selectedPaymentMethod === 'transfer' && 'Virement bancaire'}
                  </span>
                </div>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Notes pour le coiffeur (optionnel)
              </label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full p-2 border rounded-md"
                rows={3}
                placeholder="Ex: préférences de coiffure, informations importantes..."
                maxLength={500}
              />
              <p className="text-sm text-gray-500 mt-1">
                {500 - notes.length} caractères restants
              </p>
            </div>
          </div>
        )}

        {/* Bouton de soumission */}
        <button
          type="submit"
          disabled={loading || !selectedService || !selectedDateTime || !selectedPaymentMethod}
          className={`w-full py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500
            ${(loading || !selectedService || !selectedDateTime || !selectedPaymentMethod) ? 'opacity-50 cursor-not-allowed' : ''}`}
        >
          {loading ? 'Envoi en cours...' : selectedPaymentMethod === 'card' ? 'Procéder au paiement' : 'Demander la réservation'}
        </button>

        {/* Message d'information */}
        <p className="text-sm text-gray-500 text-center mt-4">
          {selectedPaymentMethod === 'card' 
            ? 'Vous allez être redirigé vers une page de paiement sécurisée. Votre réservation sera confirmée automatiquement après le paiement.'
            : 'Votre demande sera examinée par le coiffeur qui la confirmera dans les plus brefs délais. Vous recevrez une notification par email une fois la réservation confirmée.'}
        </p>
      </form>
    </div>
  );
}