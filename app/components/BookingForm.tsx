// Directive Next.js : ce composant s'exécute côté client (navigateur), pas côté serveur
'use client';

// Importation des hooks React : useState pour l'état local, useEffect pour les effets de bord au montage
import { useState, useEffect } from 'react';
// Importation du hook useSession de NextAuth pour accéder aux données de la session utilisateur connecté
import { useSession } from 'next-auth/react';
// Importation du hook useRouter pour la navigation programmatique (redirection après réservation)
import { useRouter } from 'next/navigation';
// Importation de toast (bibliothèque Sonner) pour afficher des notifications visuelles à l'utilisateur
import { toast } from 'sonner';
// Importation de Framer Motion pour les animations d'entrée (fondu, glissement, échelle)
import { motion } from 'framer-motion';
// Importation des icônes Heroicons utilisées dans l'interface de réservation
import {
  CalendarDaysIcon,     // Icône de calendrier pour la section de choix de créneau
  ClockIcon,            // Icône d'horloge pour la durée du service
  CreditCardIcon,       // Icône de carte bancaire pour le paiement par carte
  BanknotesIcon,        // Icône de billets pour le paiement en espèces
  BuildingLibraryIcon,  // Icône de bâtiment pour le paiement par virement
  CheckCircleIcon,      // Icône de coche pour indiquer la sélection active
  StarIcon,             // Icône d'étoile pour le résumé de réservation
  ScissorsIcon,         // Icône de ciseaux pour la section de choix du service
  SparklesIcon          // Icône d'éclat pour le badge "Réservation Premium"
} from '@heroicons/react/24/outline';
// Importation des composants d'interface utilisateur shadcn/ui pour les cartes et la mise en page
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
// Importation du composant Button de shadcn/ui pour le bouton de soumission
import { Button } from '@/components/ui/button';
// Importation du composant Badge de shadcn/ui pour les étiquettes visuelles (PREMIUM, Réservation Premium)
import { Badge } from '@/components/ui/badge';
// Importation du composant Separator de shadcn/ui pour la ligne de séparation dans le résumé
import { Separator } from '@/components/ui/separator';
// Importation du composant BookingCalendar pour la sélection du créneau horaire
import BookingCalendar from './BookingCalendar';
// Importation du composant PaymentMethodSelector pour le choix du mode de paiement
import PaymentMethodSelector from './payment/PaymentMethodSelector';

// Définition de l'interface TypeScript pour un service de coiffure
interface Service {
  _id: string;         // Identifiant unique MongoDB du service
  name: string;        // Nom du service (ex: "Coupe homme")
  description: string; // Description détaillée du service
  duration: number;    // Durée du service en minutes
  price: number;       // Prix du service en euros
  category: string;    // Catégorie du service (ex: "coupe", "coloration")
}

// Définition du type pour les méthodes de paiement acceptées
type PaymentMethod = 'card' | 'cash' | 'transfer';

// Composant principal du formulaire de réservation exporté par défaut
export default function BookingForm() {
  // Récupération de la session utilisateur via NextAuth (contient les infos de l'utilisateur connecté)
  const { data: session } = useSession();
  // Hook de navigation pour les redirections programmatiques (vers la page de succès)
  const router = useRouter();
  // État contenant la liste des services disponibles récupérés depuis l'API
  const [services, setServices] = useState<Service[]>([]);
  // État du service sélectionné par l'utilisateur (null si aucun service choisi)
  const [selectedService, setSelectedService] = useState<Service | null>(null);
  // État du créneau horaire sélectionné : date, heure de début et heure de fin
  const [selectedDateTime, setSelectedDateTime] = useState<{
    date: string;      // Date au format 'yyyy-MM-dd'
    startTime: string; // Heure de début au format 'HH:mm'
    endTime: string;   // Heure de fin au format 'HH:mm'
  } | null>(null);
  // État de la méthode de paiement sélectionnée (null si aucune méthode choisie)
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<PaymentMethod | null>(null);
  // État de chargement : true pendant la création de la réservation (spinner sur le bouton)
  const [loading, setLoading] = useState(false);
  // État des notes personnalisées optionnelles pour le coiffeur
  const [notes, setNotes] = useState('');

  // Effet de bord au montage du composant : charger la liste des services depuis l'API
  useEffect(() => {
    fetchServices();
  }, []); // Tableau de dépendances vide = exécuté une seule fois au montage

  // Fonction asynchrone pour récupérer la liste des services depuis l'API
  const fetchServices = async () => {
    try {
      // Appel GET à l'API des services
      const response = await fetch('/api/services');
      // Si la réponse n'est pas OK, lever une erreur
      if (!response.ok) throw new Error('Erreur lors du chargement des services');
      // Parsing de la réponse JSON
      const data = await response.json();
      // Mise à jour de l'état avec la liste des services récupérés
      setServices(data);
    } catch (error) {
      // En cas d'erreur, afficher une notification toast
      toast.error('Impossible de charger les services');
    }
  };

  // Fonction asynchrone pour gérer la soumission du formulaire de réservation
  const handleSubmit = async (e: React.FormEvent) => {
    // Empêcher le rechargement de la page
    e.preventDefault();
    // Vérifier que l'utilisateur est connecté avant de continuer
    if (!session?.user) {
      toast.error('Vous devez être connecté pour prendre rendez-vous');
      return;
    }
    // Vérifier qu'un service et un créneau ont été sélectionnés
    if (!selectedService || !selectedDateTime) {
      toast.error('Veuillez sélectionner un service et un créneau horaire');
      return;
    }
    // Vérifier qu'une méthode de paiement a été sélectionnée
    if (!selectedPaymentMethod) {
      toast.error('Veuillez sélectionner un mode de paiement');
      return;
    }

    // Vérifier que les champs date, startTime et endTime sont bien remplis
    if (!selectedDateTime.date || !selectedDateTime.startTime || !selectedDateTime.endTime) {
      toast.error('Veuillez sélectionner un créneau horaire valide');
      // Log des données invalides pour le debug
      console.error('Créneau horaire invalide:', selectedDateTime);
      return;
    }

    try {
      // Activer l'indicateur de chargement sur le bouton de soumission
      setLoading(true);

      // Envoi de la requête POST à l'API de réservation pour créer une nouvelle réservation
      const bookingResponse = await fetch('/api/bookings', {
        method: 'POST', // Méthode HTTP POST pour la création
        headers: {
          'Content-Type': 'application/json', // Corps en JSON
        },
        // Corps de la requête avec toutes les données de la réservation
        body: JSON.stringify({
          serviceId: selectedService._id,        // ID du service choisi
          date: selectedDateTime.date,           // Date de la réservation
          startTime: selectedDateTime.startTime, // Heure de début
          endTime: selectedDateTime.endTime,     // Heure de fin
          notes: notes,                          // Notes personnalisées optionnelles
          status: 'pending',                     // Statut initial : en attente
          paymentMethod: selectedPaymentMethod,  // Méthode de paiement choisie
          paymentStatus: 'pending'               // Statut du paiement : en attente
        }),
      });

      // Si la création de la réservation échoue, lever une erreur
      if (!bookingResponse.ok) {
        const errorData = await bookingResponse.json();
        throw new Error(errorData.error || 'Erreur lors de la création de la réservation');
      }

      // Parsing de la réponse JSON contenant les données de la réservation créée
      const bookingData = await bookingResponse.json();
      // Extraction de l'identifiant unique de la réservation créée
      const bookingId = bookingData._id;

      // Si le paiement est par carte, créer une session Stripe et rediriger
      if (selectedPaymentMethod === 'card') {
        // Envoi de la requête POST pour créer une session de paiement Stripe
        const paymentResponse = await fetch('/api/payment/create-session', {
          method: 'POST', // Méthode HTTP POST
          headers: {
            'Content-Type': 'application/json', // Corps en JSON
          },
          // Données nécessaires pour créer la session de paiement Stripe
          body: JSON.stringify({
            bookingId,                           // ID de la réservation associée
            serviceId: selectedService._id,      // ID du service
            serviceName: selectedService.name,    // Nom du service (affiché dans Stripe)
            price: selectedService.price,         // Prix du service
            date: selectedDateTime.date,          // Date de la réservation
            time: selectedDateTime.startTime,     // Heure de la réservation
            paymentMethod: selectedPaymentMethod  // Méthode de paiement
          }),
        });

        // Si la création de la session Stripe échoue, lever une erreur
        if (!paymentResponse.ok) {
          const errorData = await paymentResponse.json();
          throw new Error(errorData.error || 'Erreur lors de la création de la session de paiement');
        }

        // Extraire l'URL de la session Stripe depuis la réponse
        const { sessionUrl } = await paymentResponse.json();
        // Rediriger l'utilisateur vers la page de paiement Stripe
        window.location.href = sessionUrl;
      } else {
        // Pour les paiements en espèces ou par virement, pas de redirection Stripe
        toast.success('Demande de réservation envoyée avec succès');
        // Rediriger vers la page de succès de réservation
        router.push('/booking/success');
      }
    } catch (error) {
      // Gestion des erreurs : afficher le message approprié
      if (error instanceof Error) {
        toast.error(error.message);
      } else {
        toast.error('Erreur lors de la création de la réservation');
      }
    } finally {
      // Désactiver l'indicateur de chargement dans tous les cas
      setLoading(false);
    }
  };

  // Fonction appelée quand l'utilisateur sélectionne un créneau horaire dans le calendrier
  const handleTimeSlotSelect = (date: string, startTime: string, endTime: string) => {
    // Mettre à jour l'état du créneau sélectionné avec les trois paramètres
    setSelectedDateTime({ date, startTime, endTime });
  };

  // Fonction utilitaire pour retourner l'icône correspondant à une méthode de paiement
  const getPaymentMethodIcon = (method: PaymentMethod) => {
    switch (method) {
      case 'card':
        // Icône de carte bancaire pour le paiement par carte
        return <CreditCardIcon className="w-5 h-5" />;
      case 'cash':
        // Icône de billets pour le paiement en espèces
        return <BanknotesIcon className="w-5 h-5" />;
      case 'transfer':
        // Icône de bâtiment bancaire pour le paiement par virement
        return <BuildingLibraryIcon className="w-5 h-5" />;
      default:
        // Pas d'icône si la méthode n'est pas reconnue
        return null;
    }
  };

  // Fonction utilitaire pour retourner le libellé en français d'une méthode de paiement
  const getPaymentMethodLabel = (method: PaymentMethod) => {
    switch (method) {
      case 'card':
        return 'Carte bancaire';   // Libellé pour le paiement par carte
      case 'cash':
        return 'Espèces';          // Libellé pour le paiement en espèces
      case 'transfer':
        return 'Virement bancaire'; // Libellé pour le paiement par virement
      default:
        return '';                  // Chaîne vide si méthode non reconnue
    }
  };

  // Rendu du composant de formulaire de réservation
  return (
    // Conteneur principal pleine page avec fond gris clair
    <div className="min-h-screen bg-gray-50">
      {/* Section héro : bandeau d'en-tête avec titre et description de la page */}
      <div className="relative py-20 px-4">
        {/* Fond dégradé subtil du gris vers le blanc */}
        <div className="absolute inset-0 bg-gradient-to-br from-gray-100 via-white to-gray-100"></div>
        {/* Conteneur centré avec largeur maximale de 896px */}
        <div className="relative max-w-4xl mx-auto text-center">
          {/* Animation d'entrée du contenu héro : fondu + glissement vers le haut */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}      // État initial : invisible, décalé vers le bas
            animate={{ opacity: 1, y: 0 }}        // État final : visible, position normale
            transition={{ duration: 0.8 }}         // Durée de l'animation : 800 millisecondes
          >
            {/* Badge "Réservation Premium" avec dégradé doré et icône d'éclat */}
            <Badge className="mb-6 bg-gradient-to-r from-secondary to-accent text-black font-semibold px-6 py-2">
              <SparklesIcon className="w-4 h-4 mr-2" />
              Réservation Premium
            </Badge>
            {/* Titre principal avec dégradé de texte et typographie serif */}
            <h1 className="text-5xl md:text-6xl font-serif font-bold mb-6 bg-gradient-to-r from-gray-900 via-secondary to-accent bg-clip-text text-transparent">
              Réservez Votre
              {/* Deuxième ligne du titre en couleur secondaire */}
              <span className="block text-secondary">Expérience Unique</span>
            </h1>
            {/* Sous-titre descriptif avec largeur maximale pour la lisibilité */}
            <p className="text-xl text-gray-600 max-w-2xl mx-auto leading-relaxed">
              Choisissez votre service premium et réservez votre créneau pour une expérience de coiffure d'exception
            </p>
          </motion.div>
        </div>
      </div>

      {/* Conteneur principal du formulaire avec largeur maximale de 1152px et padding */}
      <div className="max-w-6xl mx-auto px-4 pb-20">
        {/* Formulaire de réservation avec espacement vertical de 32px entre les sections */}
        <form onSubmit={handleSubmit} className="space-y-8">

          {/* =====================================================================
              SECTION 1 : Sélection du service de coiffure
              ===================================================================== */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}       // Animation d'entrée : fondu + glissement
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }} // Délai de 200ms pour un effet séquentiel
          >
            {/* Carte contenant la liste des services disponibles */}
            <Card className="bg-white border-gray-200 shadow-lg">
              {/* En-tête de la carte avec icône de ciseaux, titre et description */}
              <CardHeader>
                <CardTitle className="flex items-center text-2xl text-gray-900">
                  <ScissorsIcon className="w-6 h-6 mr-3 text-secondary" />
                  Choisissez Votre Service Premium
                </CardTitle>
                <CardDescription className="text-gray-600">
                  Sélectionnez le service qui correspond à vos attentes
                </CardDescription>
              </CardHeader>
              {/* Contenu de la carte : liste des services ou spinner de chargement */}
              <CardContent className="space-y-4">
                {/* Affichage conditionnel : spinner si aucun service chargé, sinon liste */}
                {services.length === 0 ? (
                  // Spinner de chargement centré avec message
                  <div className="text-center py-8">
                    <div className="animate-spin w-8 h-8 border-2 border-secondary border-t-transparent rounded-full mx-auto mb-4"></div>
                    <p className="text-gray-600">Chargement des services...</p>
                  </div>
                ) : (
                  // Grille de cartes de services
                  <div className="grid gap-4">
                    {/* Boucle sur chaque service pour créer une carte cliquable */}
                    {services.map((service) => (
                      // Carte de service animée avec effet de survol et clic
                      <motion.div
                        key={service._id}                    // Clé unique React basée sur l'ID MongoDB
                        whileHover={{ scale: 1.02 }}         // Agrandissement léger au survol
                        whileTap={{ scale: 0.98 }}           // Rétrécissement léger au clic
                        className={`p-6 rounded-xl border-2 transition-all duration-300 cursor-pointer ${
                          // Style conditionnel : bordure dorée si sélectionné, gris sinon
                          selectedService?._id === service._id
                            ? 'border-secondary bg-secondary/10 shadow-gold'
                            : 'border-gray-200 hover:border-secondary/50 bg-white hover:shadow-md'
                        }`}
                        onClick={() => setSelectedService(service)} // Sélectionner ce service au clic
                      >
                        {/* Conteneur flex pour aligner le contenu et l'icône de sélection */}
                        <div className="flex items-center justify-between">
                          {/* Détails du service : nom, badge, description, durée et prix */}
                          <div className="flex-1">
                            {/* Ligne du nom du service avec badge PREMIUM */}
                            <div className="flex items-center space-x-3 mb-2">
                              <h3 className="text-xl font-semibold text-gray-900">{service.name}</h3>
                              <Badge className="bg-secondary/20 text-secondary border-secondary/30">
                                PREMIUM
                              </Badge>
                            </div>
                            {/* Description du service */}
                            <p className="text-gray-600 mb-3">{service.description}</p>
                            {/* Durée et prix du service */}
                            <div className="flex items-center space-x-6 text-sm">
                              {/* Durée avec icône d'horloge */}
                              <div className="flex items-center text-gray-500">
                                <ClockIcon className="w-4 h-4 mr-1" />
                                {service.duration} min
                              </div>
                              {/* Prix en euros avec style doré */}
                              <div className="flex items-center text-secondary font-semibold">
                                <span className="text-2xl">{service.price}€</span>
                              </div>
                            </div>
                          </div>
                          {/* Icône de coche affichée uniquement si ce service est sélectionné */}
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

          {/* =====================================================================
              SECTION 2 : Calendrier des disponibilités (affiché après sélection d'un service)
              ===================================================================== */}
          {selectedService && (
            // Animation d'entrée séquentielle avec délai de 400ms
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.4 }}
            >
              {/* Carte contenant le calendrier de réservation */}
              <Card className="bg-white border-gray-200 shadow-lg">
                {/* En-tête avec icône de calendrier */}
                <CardHeader>
                  <CardTitle className="flex items-center text-2xl text-gray-900">
                    <CalendarDaysIcon className="w-6 h-6 mr-3 text-secondary" />
                    Choisissez Votre Créneau
                  </CardTitle>
                  <CardDescription className="text-gray-600">
                    Sélectionnez la date et l'heure qui vous conviennent
                  </CardDescription>
                </CardHeader>
                {/* Contenu : composant BookingCalendar avec le service sélectionné */}
                <CardContent>
                  <BookingCalendar
                    onTimeSlotSelect={handleTimeSlotSelect}  // Callback quand un créneau est choisi
                    selectedService={selectedService}        // Service sélectionné pour filtrer les disponibilités
                  />
                </CardContent>
              </Card>
            </motion.div>
          )}

          {/* =====================================================================
              SECTION 3 : Sélection du mode de paiement (affiché après sélection du créneau)
              ===================================================================== */}
          {selectedService && selectedDateTime && (
            // Animation d'entrée séquentielle avec délai de 600ms
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.6 }}
            >
              {/* Carte contenant les options de paiement */}
              <Card className="bg-white border-gray-200 shadow-lg">
                {/* En-tête avec icône de carte de crédit */}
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
                  {/* Grille responsive des 3 méthodes de paiement : 1 colonne mobile, 3 colonnes desktop */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {/* Boucle sur les 3 méthodes de paiement disponibles */}
                    {(['card', 'cash', 'transfer'] as PaymentMethod[]).map((method) => (
                      // Carte cliquable pour chaque méthode de paiement avec animation
                      <motion.div
                        key={method}                          // Clé unique React
                        whileHover={{ scale: 1.02 }}          // Agrandissement léger au survol
                        whileTap={{ scale: 0.98 }}            // Rétrécissement léger au clic
                        className={`p-4 rounded-xl border-2 transition-all duration-300 cursor-pointer ${
                          // Style conditionnel : bordure dorée si sélectionné, gris sinon
                          selectedPaymentMethod === method
                            ? 'border-secondary bg-secondary/10 shadow-gold'
                            : 'border-gray-200 hover:border-secondary/50 bg-white hover:shadow-md'
                        }`}
                        onClick={() => setSelectedPaymentMethod(method)} // Sélectionner cette méthode au clic
                      >
                        {/* Conteneur flex pour l'icône, le libellé et la coche de sélection */}
                        <div className="flex items-center space-x-3">
                          {/* Conteneur de l'icône avec couleur conditionnelle selon la sélection */}
                          <div className={`p-2 rounded-lg ${
                            selectedPaymentMethod === method ? 'bg-secondary text-black' : 'bg-gray-100 text-secondary'
                          }`}>
                            {/* Icône correspondant à la méthode de paiement */}
                            {getPaymentMethodIcon(method)}
                          </div>
                          {/* Libellé de la méthode de paiement en français */}
                          <span className="font-medium text-gray-900">{getPaymentMethodLabel(method)}</span>
                          {/* Icône de coche affichée uniquement si cette méthode est sélectionnée */}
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

          {/* =====================================================================
              SECTION 4 : Résumé de la réservation et notes (affiché quand tout est sélectionné)
              ===================================================================== */}
          {selectedService && selectedDateTime && selectedPaymentMethod && (
            // Animation d'entrée séquentielle avec délai de 800ms
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.8 }}
              className="space-y-6"
            >
              {/* Carte de résumé de la réservation avec toutes les informations */}
              <Card className="bg-white border-gray-200 shadow-lg">
                {/* En-tête avec icône d'étoile */}
                <CardHeader>
                  <CardTitle className="flex items-center text-2xl text-gray-900">
                    <StarIcon className="w-6 h-6 mr-3 text-secondary" />
                    Résumé de Votre Réservation Premium
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Grille 2 colonnes pour afficher les détails de la réservation */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Colonne gauche : service, date et horaire */}
                    <div className="space-y-4">
                      {/* Ligne : nom du service sélectionné */}
                      <div className="flex justify-between items-center">
                        <span className="text-gray-600">Service :</span>
                        <span className="font-semibold text-gray-900">{selectedService.name}</span>
                      </div>
                      {/* Ligne : date formatée en français (ex: "lundi 15 mars 2026") */}
                      <div className="flex justify-between items-center">
                        <span className="text-gray-600">Date :</span>
                        <span className="font-semibold text-gray-900">
                          {new Date(selectedDateTime.date).toLocaleDateString('fr-FR', {
                            weekday: 'long',   // Jour de la semaine en toutes lettres
                            year: 'numeric',   // Année en chiffres
                            month: 'long',     // Mois en toutes lettres
                            day: 'numeric'     // Jour en chiffres
                          })}
                        </span>
                      </div>
                      {/* Ligne : plage horaire (début - fin) */}
                      <div className="flex justify-between items-center">
                        <span className="text-gray-600">Horaire :</span>
                        <span className="font-semibold text-gray-900">
                          {selectedDateTime.startTime} - {selectedDateTime.endTime}
                        </span>
                      </div>
                    </div>
                    {/* Colonne droite : durée, mode de paiement et prix total */}
                    <div className="space-y-4">
                      {/* Ligne : durée du service en minutes */}
                      <div className="flex justify-between items-center">
                        <span className="text-gray-600">Durée :</span>
                        <span className="font-semibold text-gray-900">{selectedService.duration} minutes</span>
                      </div>
                      {/* Ligne : méthode de paiement choisie */}
                      <div className="flex justify-between items-center">
                        <span className="text-gray-600">Paiement :</span>
                        <span className="font-semibold text-gray-900">{getPaymentMethodLabel(selectedPaymentMethod)}</span>
                      </div>
                      {/* Séparateur horizontal */}
                      <Separator className="bg-gray-200" />
                      {/* Ligne : prix total en gros caractères avec couleur secondaire */}
                      <div className="flex justify-between items-center">
                        <span className="text-gray-600">Prix Total :</span>
                        <span className="text-3xl font-bold text-secondary">{selectedService.price}€</span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Carte pour les notes personnalisées optionnelles destinées au coiffeur */}
              <Card className="bg-white border-gray-200 shadow-lg">
                <CardHeader>
                  {/* Titre de la section notes */}
                  <CardTitle className="text-xl text-gray-900">Notes Personnalisées</CardTitle>
                  {/* Description de la section notes */}
                  <CardDescription className="text-gray-500">
                    Partagez vos préférences ou informations importantes (optionnel)
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {/* Zone de texte pour saisir les notes (max 500 caractères) */}
                  <textarea
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="w-full h-32 resize-none border-2 border-gray-200 rounded-xl p-4 focus:border-secondary focus:outline-none transition-colors bg-white text-gray-900"
                    placeholder="Ex: préférences de coiffure, allergies, demandes spéciales..."
                    maxLength={500}
                  />
                  {/* Compteur de caractères restants */}
                  <p className="text-sm text-gray-500 mt-2">
                    {500 - notes.length} caractères restants
                  </p>
                </CardContent>
              </Card>

              {/* Section du bouton de soumission centrée */}
              <div className="text-center">
                {/* Bouton de soumission avec style doré, désactivé pendant le chargement */}
                <Button
                  type="submit"
                  disabled={loading}
                  className="btn-gold text-lg px-12 py-4 h-auto"
                >
                  {/* Affichage conditionnel : spinner pendant le chargement, ou icône + texte selon le mode de paiement */}
                  {loading ? (
                    // Spinner et texte "Traitement en cours..." pendant la soumission
                    <div className="flex items-center space-x-2">
                      <div className="animate-spin w-5 h-5 border-2 border-black border-t-transparent rounded-full"></div>
                      <span>Traitement en cours...</span>
                    </div>
                  ) : (
                    // Bouton normal avec icône et texte adaptés au mode de paiement
                    <div className="flex items-center space-x-2">
                      {selectedPaymentMethod === 'card' ? (
                        <>
                          {/* Icône de carte et texte pour le paiement par carte */}
                          <CreditCardIcon className="w-5 h-5" />
                          <span>Procéder au Paiement</span>
                        </>
                      ) : (
                        <>
                          {/* Icône de coche et texte pour les autres modes de paiement */}
                          <CheckCircleIcon className="w-5 h-5" />
                          <span>Confirmer la Réservation</span>
                        </>
                      )}
                    </div>
                  )}
                </Button>

                {/* Texte informatif sous le bouton, adapté selon le mode de paiement choisi */}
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
