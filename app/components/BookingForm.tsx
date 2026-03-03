'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { motion } from 'framer-motion';
import { 
  CalendarDaysIcon, 
  ClockIcon, 
  CreditCardIcon,
  BanknotesIcon,
  BuildingLibraryIcon,
  CheckCircleIcon,
  StarIcon,
  ScissorsIcon,
  SparklesIcon
} from '@heroicons/react/24/outline';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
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
    
    if (!selectedDateTime.date || !selectedDateTime.startTime || !selectedDateTime.endTime) {
      toast.error('Veuillez sélectionner un créneau horaire valide');
      console.error('Créneau horaire invalide:', selectedDateTime);
      return;
    }

    try {
      setLoading(true);
      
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
          status: 'pending',
          paymentMethod: selectedPaymentMethod,
          paymentStatus: 'pending'
        }),
      });

      if (!bookingResponse.ok) {
        const errorData = await bookingResponse.json();
        throw new Error(errorData.error || 'Erreur lors de la création de la réservation');
      }

      const bookingData = await bookingResponse.json();
      const bookingId = bookingData._id;

      if (selectedPaymentMethod === 'card') {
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
          const errorData = await paymentResponse.json();
          throw new Error(errorData.error || 'Erreur lors de la création de la session de paiement');
        }

        const { sessionUrl } = await paymentResponse.json();
        window.location.href = sessionUrl;
      } else {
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

  const getPaymentMethodIcon = (method: PaymentMethod) => {
    switch (method) {
      case 'card':
        return <CreditCardIcon className="w-5 h-5" />;
      case 'cash':
        return <BanknotesIcon className="w-5 h-5" />;
      case 'transfer':
        return <BuildingLibraryIcon className="w-5 h-5" />;
      default:
        return null;
    }
  };

  const getPaymentMethodLabel = (method: PaymentMethod) => {
    switch (method) {
      case 'card':
        return 'Carte bancaire';
      case 'cash':
        return 'Espèces';
      case 'transfer':
        return 'Virement bancaire';
      default:
        return '';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <div className="relative py-20 px-4">
        <div className="absolute inset-0 bg-gradient-to-br from-gray-100 via-white to-gray-100"></div>
        <div className="relative max-w-4xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <Badge className="mb-6 bg-gradient-to-r from-secondary to-accent text-black font-semibold px-6 py-2">
              <SparklesIcon className="w-4 h-4 mr-2" />
              Réservation Premium
            </Badge>
            <h1 className="text-5xl md:text-6xl font-serif font-bold mb-6 bg-gradient-to-r from-gray-900 via-secondary to-accent bg-clip-text text-transparent">
              Réservez Votre
              <span className="block text-secondary">Expérience Unique</span>
            </h1>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto leading-relaxed">
              Choisissez votre service premium et réservez votre créneau pour une expérience de coiffure d'exception
            </p>
          </motion.div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 pb-20">
        <form onSubmit={handleSubmit} className="space-y-8">
          
          {/* Sélection du service */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            <Card className="bg-white border-gray-200 shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center text-2xl text-gray-900">
                  <ScissorsIcon className="w-6 h-6 mr-3 text-secondary" />
                  Choisissez Votre Service Premium
                </CardTitle>
                <CardDescription className="text-gray-600">
                  Sélectionnez le service qui correspond à vos attentes
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {services.length === 0 ? (
                  <div className="text-center py-8">
                    <div className="animate-spin w-8 h-8 border-2 border-secondary border-t-transparent rounded-full mx-auto mb-4"></div>
                    <p className="text-gray-600">Chargement des services...</p>
                  </div>
                ) : (
                  <div className="grid gap-4">
                    {services.map((service) => (
                      <motion.div
                        key={service._id}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        className={`p-6 rounded-xl border-2 transition-all duration-300 cursor-pointer ${
                          selectedService?._id === service._id
                            ? 'border-secondary bg-secondary/10 shadow-gold'
                            : 'border-gray-200 hover:border-secondary/50 bg-white hover:shadow-md'
                        }`}
                        onClick={() => setSelectedService(service)}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex-1">
                            <div className="flex items-center space-x-3 mb-2">
                              <h3 className="text-xl font-semibold text-gray-900">{service.name}</h3>
                              <Badge className="bg-secondary/20 text-secondary border-secondary/30">
                                PREMIUM
                              </Badge>
                            </div>
                            <p className="text-gray-600 mb-3">{service.description}</p>
                            <div className="flex items-center space-x-6 text-sm">
                              <div className="flex items-center text-gray-500">
                                <ClockIcon className="w-4 h-4 mr-1" />
                                {service.duration} min
                              </div>
                              <div className="flex items-center text-secondary font-semibold">
                                <span className="text-2xl">{service.price}€</span>
                              </div>
                            </div>
                          </div>
                          {selectedService?._id === service._id && (
                            <CheckCircleIcon className="w-8 h-8 text-secondary flex-shrink-0" />
                          )}
                        </div>
                      </motion.div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>

          {/* Calendrier des disponibilités */}
          {selectedService && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.4 }}
            >
              <Card className="bg-white border-gray-200 shadow-lg">
                <CardHeader>
                  <CardTitle className="flex items-center text-2xl text-gray-900">
                    <CalendarDaysIcon className="w-6 h-6 mr-3 text-secondary" />
                    Choisissez Votre Créneau
                  </CardTitle>
                  <CardDescription className="text-gray-600">
                    Sélectionnez la date et l'heure qui vous conviennent
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <BookingCalendar
                    onTimeSlotSelect={handleTimeSlotSelect}
                    selectedService={selectedService}
                  />
                </CardContent>
              </Card>
            </motion.div>
          )}

          {/* Sélection du mode de paiement */}
          {selectedService && selectedDateTime && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.6 }}
            >
              <Card className="bg-white border-gray-200 shadow-lg">
                <CardHeader>
                  <CardTitle className="flex items-center text-2xl text-gray-900">
                    <CreditCardIcon className="w-6 h-6 mr-3 text-secondary" />
                    Mode de Paiement
                  </CardTitle>
                  <CardDescription className="text-gray-600">
                    Choisissez votre méthode de paiement préférée
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {(['card', 'cash', 'transfer'] as PaymentMethod[]).map((method) => (
                      <motion.div
                        key={method}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        className={`p-4 rounded-xl border-2 transition-all duration-300 cursor-pointer ${
                          selectedPaymentMethod === method
                            ? 'border-secondary bg-secondary/10 shadow-gold'
                            : 'border-gray-200 hover:border-secondary/50 bg-white hover:shadow-md'
                        }`}
                        onClick={() => setSelectedPaymentMethod(method)}
                      >
                        <div className="flex items-center space-x-3">
                          <div className={`p-2 rounded-lg ${
                            selectedPaymentMethod === method ? 'bg-secondary text-black' : 'bg-gray-100 text-secondary'
                          }`}>
                            {getPaymentMethodIcon(method)}
                          </div>
                          <span className="font-medium text-gray-900">{getPaymentMethodLabel(method)}</span>
                          {selectedPaymentMethod === method && (
                            <CheckCircleIcon className="w-5 h-5 text-secondary ml-auto" />
                          )}
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}

          {/* Résumé et notes */}
          {selectedService && selectedDateTime && selectedPaymentMethod && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.8 }}
              className="space-y-6"
            >
              {/* Résumé de la réservation */}
              <Card className="bg-white border-gray-200 shadow-lg">
                <CardHeader>
                  <CardTitle className="flex items-center text-2xl text-gray-900">
                    <StarIcon className="w-6 h-6 mr-3 text-secondary" />
                    Résumé de Votre Réservation Premium
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-4">
                      <div className="flex justify-between items-center">
                        <span className="text-gray-600">Service :</span>
                        <span className="font-semibold text-gray-900">{selectedService.name}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-gray-600">Date :</span>
                        <span className="font-semibold text-gray-900">
                          {new Date(selectedDateTime.date).toLocaleDateString('fr-FR', { 
                            weekday: 'long', 
                            year: 'numeric', 
                            month: 'long', 
                            day: 'numeric' 
                          })}
                        </span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-gray-600">Horaire :</span>
                        <span className="font-semibold text-gray-900">
                          {selectedDateTime.startTime} - {selectedDateTime.endTime}
                        </span>
                      </div>
                    </div>
                    <div className="space-y-4">
                      <div className="flex justify-between items-center">
                        <span className="text-gray-600">Durée :</span>
                        <span className="font-semibold text-gray-900">{selectedService.duration} minutes</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-gray-600">Paiement :</span>
                        <span className="font-semibold text-gray-900">{getPaymentMethodLabel(selectedPaymentMethod)}</span>
                      </div>
                      <Separator className="bg-gray-200" />
                      <div className="flex justify-between items-center">
                        <span className="text-gray-600">Prix Total :</span>
                        <span className="text-3xl font-bold text-secondary">{selectedService.price}€</span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Notes pour le coiffeur */}
              <Card className="bg-white border-gray-200 shadow-lg">
                <CardHeader>
                  <CardTitle className="text-xl text-gray-900">Notes Personnalisées</CardTitle>
                  <CardDescription className="text-gray-500">
                    Partagez vos préférences ou informations importantes (optionnel)
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <textarea
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="w-full h-32 resize-none border-2 border-gray-200 rounded-xl p-4 focus:border-secondary focus:outline-none transition-colors bg-white text-gray-900"
                    placeholder="Ex: préférences de coiffure, allergies, demandes spéciales..."
                    maxLength={500}
                  />
                  <p className="text-sm text-gray-500 mt-2">
                    {500 - notes.length} caractères restants
                  </p>
                </CardContent>
              </Card>

              {/* Bouton de soumission */}
              <div className="text-center">
                <Button
                  type="submit"
                  disabled={loading}
                  className="btn-gold text-lg px-12 py-4 h-auto"
                >
                  {loading ? (
                    <div className="flex items-center space-x-2">
                      <div className="animate-spin w-5 h-5 border-2 border-black border-t-transparent rounded-full"></div>
                      <span>Traitement en cours...</span>
                    </div>
                  ) : (
                    <div className="flex items-center space-x-2">
                      {selectedPaymentMethod === 'card' ? (
                        <>
                          <CreditCardIcon className="w-5 h-5" />
                          <span>Procéder au Paiement</span>
                        </>
                      ) : (
                        <>
                          <CheckCircleIcon className="w-5 h-5" />
                          <span>Confirmer la Réservation</span>
                        </>
                      )}
                    </div>
                  )}
                </Button>

                <p className="text-sm text-gray-600 mt-4 max-w-2xl mx-auto">
                  {selectedPaymentMethod === 'card' 
                    ? 'Vous allez être redirigé vers une page de paiement sécurisée. Votre réservation sera confirmée automatiquement après le paiement.'
                    : 'Votre demande sera examinée par notre équipe qui la confirmera dans les plus brefs délais. Vous recevrez une notification par email une fois la réservation confirmée.'}
                </p>
              </div>
            </motion.div>
          )}
        </form>
      </div>
    </div>
  );
}