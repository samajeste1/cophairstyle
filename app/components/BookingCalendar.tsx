// Directive Next.js : ce composant s'exécute côté client (navigateur), pas côté serveur
'use client';

// Importation des hooks React : useState pour l'état local, useEffect pour les effets de bord
import { useState, useEffect } from 'react';
// Importation des fonctions utilitaires de date-fns : format pour formater les dates, addDays pour ajouter des jours, startOfWeek pour le début de semaine
import { format, addDays, startOfWeek } from 'date-fns';
// Importation de la locale française pour date-fns (noms des jours et mois en français)
import { fr } from 'date-fns/locale';
// Importation de toast (bibliothèque Sonner) pour afficher des notifications visuelles
import { toast } from 'sonner';

// Interface TypeScript définissant la structure d'un créneau horaire
interface TimeSlot {
  startTime: string;    // Heure de début du créneau (format 'HH:mm')
  endTime: string;      // Heure de fin du créneau (format 'HH:mm')
  isAvailable: boolean; // Indique si le créneau est disponible (true) ou non (false)
  isBooked: boolean;    // Indique si le créneau est déjà réservé (true) ou libre (false)
}

// Interface TypeScript définissant la structure des disponibilités pour une date donnée
interface Availability {
  date: string;          // Date au format 'yyyy-MM-dd'
  timeSlots: TimeSlot[]; // Liste des créneaux horaires pour cette date
}

// Interface TypeScript définissant la structure d'un service de coiffure
interface Service {
  _id: string;         // Identifiant unique MongoDB du service
  name: string;        // Nom du service
  description: string; // Description du service
  duration: number;    // Durée du service en minutes
  price: number;       // Prix du service en euros
  category: string;    // Catégorie du service
}

// Interface TypeScript définissant les propriétés (props) du composant BookingCalendar
interface BookingCalendarProps {
  onTimeSlotSelect: (date: string, startTime: string, endTime: string) => void; // Callback appelé quand un créneau est sélectionné
  selectedService?: Service; // Service optionnel sélectionné par l'utilisateur
}

// Composant principal du calendrier de réservation exporté par défaut
export default function BookingCalendar({ onTimeSlotSelect, selectedService }: BookingCalendarProps) {
  // État de la semaine actuellement affichée : initialisé au lundi de la semaine en cours
  const [currentWeek, setCurrentWeek] = useState(startOfWeek(new Date(), { weekStartsOn: 1 }));
  // État contenant les données de disponibilité récupérées depuis l'API pour la semaine affichée
  const [availability, setAvailability] = useState<Availability[]>([]);
  // État de chargement : true pendant le chargement des disponibilités depuis l'API
  const [loading, setLoading] = useState(true);
  // État du créneau horaire actuellement sélectionné par l'utilisateur (null si aucun)
  const [selectedSlot, setSelectedSlot] = useState<{ date: string; startTime: string; endTime: string } | null>(null);

  // Effet de bord : recharger les disponibilités chaque fois que la semaine affichée change
  useEffect(() => {
    fetchAvailability();
  }, [currentWeek]); // Se re-déclenche quand currentWeek est modifié

  // Fonction asynchrone pour récupérer les disponibilités de la semaine depuis l'API
  const fetchAvailability = async () => {
    try {
      // Activer l'indicateur de chargement
      setLoading(true);
      // Générer un tableau des 7 dates de la semaine au format 'yyyy-MM-dd'
      const weekDates = Array.from({ length: 7 }, (_, i) =>
        format(addDays(currentWeek, i), 'yyyy-MM-dd')
      );

      // Appel GET à l'API des disponibilités avec les dates en paramètre (séparées par des virgules)
      const response = await fetch(`/api/availability?dates=${weekDates.join(',')}`);

      // Si la réponse n'est pas OK, lever une erreur
      if (!response.ok) {
        throw new Error('Erreur lors du chargement des disponibilités');
      }

      // Parsing de la réponse JSON
      const data = await response.json();

      // Formater les données reçues pour garantir la cohérence des formats
      const formattedData = data.map((item: any) => ({
        ...item,
        // Reformater la date pour éviter les problèmes de fuseau horaire
        date: format(new Date(item.date), 'yyyy-MM-dd'),
        // S'assurer que les booléens sont bien des booléens (pas des strings ou numbers)
        timeSlots: item.timeSlots.map((slot: any) => ({
          ...slot,
          isAvailable: Boolean(slot.isAvailable), // Conversion explicite en booléen
          isBooked: Boolean(slot.isBooked)         // Conversion explicite en booléen
        }))
      }));

      // Mise à jour de l'état avec les disponibilités formatées
      setAvailability(formattedData);
    } catch (error) {
      // En cas d'erreur, afficher une notification toast
      toast.error('Impossible de charger les disponibilités');
    } finally {
      // Désactiver l'indicateur de chargement dans tous les cas
      setLoading(false);
    }
  };

  // Fonction pour générer la liste de tous les créneaux horaires de la journée (de 9h00 à 18h30)
  const generateTimeSlots = () => {
    // Tableau pour stocker les créneaux générés
    const slots = [];
    // Boucle sur les heures de 9h à 18h
    for (let hour = 9; hour < 19; hour++) {
      // Pour chaque heure, créer deux créneaux : à 00 minutes et à 30 minutes
      for (let minute of [0, 30]) {
        // Formater l'heure au format 'HH:mm' avec zéros de remplissage
        slots.push(
          `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`
        );
      }
    }
    // Retourner le tableau de créneaux générés
    return slots;
  };

  // Fonction appelée quand l'utilisateur clique sur un créneau horaire
  const handleTimeSlotClick = (date: string, startTime: string, endTime: string) => {
    // Mettre à jour l'état du créneau sélectionné (pas de désélection possible, toujours mise à jour)
    setSelectedSlot({ date, startTime, endTime });
    // Appeler le callback du parent pour transmettre la sélection
    onTimeSlotSelect(date, startTime, endTime);
  };

  // Fonction utilitaire pour déterminer les classes CSS d'un créneau horaire selon son état
  const getTimeSlotStyle = (timeSlot: TimeSlot | undefined, isSelected: boolean) => {
    // Pendant le chargement : style grisé et curseur interdit
    if (loading) {
      return 'opacity-50 cursor-not-allowed bg-gray-100';
    }
    // Si le créneau n'existe pas, n'est pas disponible ou est déjà réservé : grisé et désactivé
    if (!timeSlot || !timeSlot.isAvailable || timeSlot.isBooked) {
      return 'bg-gray-100 cursor-not-allowed opacity-50';
    }
    // Si le créneau est sélectionné : fond rouge, texte blanc, légèrement agrandi
    if (isSelected) {
      return 'bg-red-500 text-white cursor-pointer transform scale-105 transition-all';
    }
    // Créneau disponible par défaut : fond vert clair avec effet de survol
    return 'bg-green-100 hover:bg-green-200 cursor-pointer transform hover:scale-105 transition-all';
  };

  // Fonction utilitaire pour déterminer le texte d'info-bulle (title) d'un créneau horaire
  const getTimeSlotTitle = (timeSlot: TimeSlot | undefined) => {
    // Pendant le chargement
    if (loading) return 'Chargement...';
    // Créneau non disponible
    if (!timeSlot || !timeSlot.isAvailable) return 'Créneau non disponible';
    // Créneau déjà réservé
    if (timeSlot.isBooked) return 'Créneau déjà réservé';
    // Créneau disponible et cliquable
    return 'Cliquez pour sélectionner ce créneau';
  };

  // Fonction utilitaire pour vérifier si un créneau est sélectionnable (disponible et non réservé)
  const isSlotSelectable = (timeSlot: TimeSlot | undefined) => {
    // Le créneau doit exister, être disponible et ne pas être réservé
    return timeSlot && timeSlot.isAvailable && !timeSlot.isBooked;
  };

  // Rendu du composant calendrier de réservation
  return (
    // Conteneur principal avec espacement vertical de 24px
    <div className="space-y-6">
      {/* Carte blanche avec ombre et coins arrondis contenant le calendrier */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        {/* Conteneur avec padding de 24px */}
        <div className="p-6">
          {/* En-tête du calendrier avec titre et boutons de navigation entre semaines */}
          <div className="flex justify-between items-center mb-6">
            {/* Titre de la section */}
            <h2 className="text-lg font-semibold">Choisissez un créneau</h2>
            {/* Boutons de navigation entre semaines */}
            <div className="flex space-x-4">
              {/* Bouton pour aller à la semaine précédente (-7 jours) */}
              <button
                onClick={() => setCurrentWeek(prev => addDays(prev, -7))}
                className="px-4 py-2 text-gray-600 hover:text-gray-800"
                disabled={loading} // Désactivé pendant le chargement
              >
                Semaine précédente
              </button>
              {/* Bouton pour aller à la semaine suivante (+7 jours) */}
              <button
                onClick={() => setCurrentWeek(prev => addDays(prev, 7))}
                className="px-4 py-2 text-gray-600 hover:text-gray-800"
                disabled={loading} // Désactivé pendant le chargement
              >
                Semaine suivante
              </button>
            </div>
          </div>

          {/* Conteneur avec scroll horizontal pour les petits écrans */}
          <div className="overflow-x-auto">
            {/* Tableau des disponibilités de la semaine */}
            <table className="min-w-full">
              {/* En-tête du tableau avec les jours de la semaine */}
              <thead>
                <tr>
                  {/* Première colonne fixe (sticky) : label "Horaire" */}
                  <th className="px-6 py-3 bg-gray-50 text-left text-xs font-medium text-gray-500 uppercase tracking-wider sticky left-0 z-10">
                    Horaire
                  </th>
                  {/* Colonnes des 7 jours de la semaine avec date formatée en français */}
                  {Array.from({ length: 7 }, (_, i) => (
                    <th
                      key={i}
                      className="px-6 py-3 bg-gray-50 text-center text-xs font-medium text-gray-500 uppercase tracking-wider"
                    >
                      {/* Format : "Lun. 15 mars" en français */}
                      {format(addDays(currentWeek, i), 'EEE d MMM', { locale: fr })}
                    </th>
                  ))}
                </tr>
              </thead>
              {/* Corps du tableau : une ligne par créneau horaire */}
              <tbody className="bg-white divide-y divide-gray-200">
                {/* Boucle sur chaque créneau horaire généré (9h00 à 18h30) */}
                {generateTimeSlots().map((time) => (
                  // Ligne du tableau avec effet de survol
                  <tr key={time} className="hover:bg-gray-50">
                    {/* Première cellule fixe (sticky) : affichage de l'heure */}
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 sticky left-0 bg-white z-10">
                      {time}
                    </td>
                    {/* Cellules des 7 jours : chaque cellule contient un bouton de créneau */}
                    {Array.from({ length: 7 }, (_, i) => {
                      // Calculer la date de ce jour (début de semaine + i jours)
                      const date = format(addDays(currentWeek, i), 'yyyy-MM-dd');
                      // Trouver les données de disponibilité pour cette date
                      const dayAvailability = availability.find(a => a.date === date);
                      // Trouver le créneau horaire spécifique dans les données de disponibilité
                      const timeSlot = dayAvailability?.timeSlots.find(
                        slot => slot.startTime === time
                      );
                      // Vérifier si ce créneau est actuellement sélectionné par l'utilisateur
                      const isSelected = selectedSlot?.date === date && selectedSlot?.startTime === time;

                      return (
                        // Cellule du tableau contenant le bouton du créneau
                        <td key={`${date}-${time}`} className="px-6 py-4 whitespace-nowrap text-center">
                          {/* Bouton du créneau horaire avec type="button" pour éviter la soumission du formulaire parent */}
                          <button
                            type="button"
                            onClick={() => isSlotSelectable(timeSlot) && handleTimeSlotClick(date, time, timeSlot!.endTime)}
                            disabled={!isSlotSelectable(timeSlot)} // Désactivé si le créneau n'est pas sélectionnable
                            className={`w-full h-8 rounded-lg shadow-sm ${getTimeSlotStyle(timeSlot, isSelected)}`}
                            title={getTimeSlotTitle(timeSlot)} // Info-bulle au survol
                          >
                            {/* Texte accessible uniquement aux lecteurs d'écran */}
                            <span className="sr-only">{getTimeSlotTitle(timeSlot)}</span>
                          </button>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
