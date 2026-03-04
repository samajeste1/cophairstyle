// Directive Next.js indiquant que ce composant s'exécute côté client (navigateur)
'use client';

// Importation des hooks useEffect, useState et useCallback pour gérer les effets, l'état et les fonctions mémorisées
import { useEffect, useState, useCallback } from 'react';
// Importation des composants Google Maps : carte, chargeur, marqueur et rendu d'itinéraire
import { GoogleMap, useJsApiLoader, Marker, useLoadScript, DirectionsRenderer } from '@react-google-maps/api';
// Importation du type Libraries pour typer les bibliothèques Google Maps à charger
import { Libraries } from '@googlemaps/js-api-loader';
// Importation du composant motion de framer-motion pour les animations
import { motion } from 'framer-motion';

// Définition de l'interface TypeScript pour les propriétés du composant MapComponent
interface MapComponentProps {
  // Coordonnées optionnelles du point de départ (latitude et longitude)
  pickupLocation?: google.maps.LatLngLiteral;
  // Coordonnées optionnelles du point d'arrivée (latitude et longitude)
  dropoffLocation?: google.maps.LatLngLiteral;
  // Fonction de rappel optionnelle appelée quand l'utilisateur sélectionne un point de départ
  onPickupSelect?: (location: google.maps.LatLngLiteral) => void;
  // Fonction de rappel optionnelle appelée quand l'utilisateur sélectionne un point d'arrivée
  onDropoffSelect?: (location: google.maps.LatLngLiteral) => void;
}

// Coordonnées par défaut : centre de Paris
const defaultCenter = {
  lat: 48.8566, // Latitude de Paris
  lng: 2.3522   // Longitude de Paris
};

// Style du conteneur de la carte (largeur 100%, hauteur 300px)
const mapContainerStyle = {
  width: '100%',
  height: '300px'
};

// Définition des bibliothèques Google Maps à charger comme un tableau constant
const libraries: Libraries = ['places', 'geometry'];

// Exportation par défaut du composant MapComponent avec déstructuration des props
export default function MapComponent({
  pickupLocation,
  dropoffLocation,
  onPickupSelect,
  onDropoffSelect
}: MapComponentProps) {
  // Chargement du script Google Maps avec la clé API depuis les variables d'environnement
  const { isLoaded } = useLoadScript({
    // Clé API Google Maps depuis les variables d'environnement publiques
    googleMapsApiKey: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || '',
    // Bibliothèques additionnelles à charger (places et geometry)
    libraries
  });

  // État pour stocker le résultat de l'itinéraire calculé
  const [directions, setDirections] = useState<google.maps.DirectionsResult | null>(null);
  // État pour stocker la référence à l'instance de la carte Google Maps
  const [map, setMap] = useState<google.maps.Map | null>(null);
  // État pour le centre actuel de la carte (Paris par défaut)
  const [mapCenter, setMapCenter] = useState<google.maps.LatLngLiteral>(defaultCenter);
  // État pour le niveau de zoom de la carte (12 par défaut)
  const [zoom, setZoom] = useState<number>(12);
  // État indiquant si un calcul d'itinéraire est en cours
  const [isRouteFetching, setIsRouteFetching] = useState(false);

  // Fonction mémorisée pour calculer le tracé de l'itinéraire entre deux points
  const calculateRoute = useCallback(() => {
    // Ne rien faire si l'un des deux points n'est pas défini
    if (!pickupLocation || !dropoffLocation) return;

    // Activation de l'indicateur de chargement de l'itinéraire
    setIsRouteFetching(true);
    // Création d'une instance du service de directions Google Maps
    const directionsService = new google.maps.DirectionsService();
    // Appel au service de calcul d'itinéraire
    directionsService.route(
      {
        // Point de départ
        origin: pickupLocation,
        // Point d'arrivée
        destination: dropoffLocation,
        // Mode de transport : en voiture
        travelMode: google.maps.TravelMode.DRIVING,
      },
      // Fonction de rappel avec le résultat et le statut
      (result, status) => {
        // Désactivation de l'indicateur de chargement
        setIsRouteFetching(false);
        // Vérification du succès du calcul
        if (status === google.maps.DirectionsStatus.OK && result) {
          // Stockage du résultat de l'itinéraire dans l'état
          setDirections(result);
        } else {
          // Affichage de l'erreur dans la console en cas d'échec
          console.error("Erreur lors du calcul de l'itinéraire:", status);
        }
      }
    );
  }, [pickupLocation, dropoffLocation]); // Dépendances : recalculer si les points changent

  // Fonction mémorisée pour ajuster la vue de la carte afin d'inclure tous les marqueurs
  const fitBoundsToMarkers = useCallback(() => {
    // Ne rien faire si la carte ou les marqueurs ne sont pas définis
    if (!map || !pickupLocation || !dropoffLocation) return;

    // Création d'un objet de limites géographiques
    const bounds = new google.maps.LatLngBounds();
    // Ajout du point de départ aux limites
    bounds.extend(pickupLocation);
    // Ajout du point d'arrivée aux limites
    bounds.extend(dropoffLocation);

    // Ajustement de la vue de la carte pour inclure les deux points
    map.fitBounds(bounds);

    // Définition du padding (marge intérieure) en pixels pour ne pas coller aux bords
    const padding = { top: 50, right: 50, bottom: 50, left: 50 };
    // Application du padding lors de l'ajustement des limites
    map.fitBounds(bounds, padding);
  }, [map, pickupLocation, dropoffLocation]); // Dépendances : carte et coordonnées

  // Effet pour recalculer le tracé quand les points de départ ou d'arrivée changent
  useEffect(() => {
    // Calcul de l'itinéraire uniquement si le script est chargé et les deux points sont définis
    if (isLoaded && pickupLocation && dropoffLocation) {
      calculateRoute();
    }
  }, [isLoaded, pickupLocation, dropoffLocation, calculateRoute]); // Dépendances

  // Effet pour mettre à jour le centre de la carte et le zoom selon les marqueurs
  useEffect(() => {
    if (pickupLocation && dropoffLocation) {
      // Si les deux points sont définis, centrer la carte entre les deux
      const midLat = (pickupLocation.lat + dropoffLocation.lat) / 2;
      const midLng = (pickupLocation.lng + dropoffLocation.lng) / 2;
      // Mise à jour du centre de la carte
      setMapCenter({ lat: midLat, lng: midLng });

      // Le zoom sera ajusté automatiquement par fitBounds ultérieurement
    } else if (pickupLocation) {
      // Si seul le point de départ est défini, centrer dessus
      setMapCenter(pickupLocation);
      // Zoom plus proche pour un seul point
      setZoom(14);
    } else if (dropoffLocation) {
      // Si seul le point d'arrivée est défini, centrer dessus
      setMapCenter(dropoffLocation);
      // Zoom plus proche pour un seul point
      setZoom(14);
    } else {
      // Par défaut : centrer sur Paris
      setMapCenter(defaultCenter);
      // Zoom standard pour la vue de Paris
      setZoom(12);
    }
  }, [pickupLocation, dropoffLocation]); // Dépendances : mise à jour quand les points changent

  // Fonction de rappel mémorisée appelée quand la carte est chargée et prête
  const onMapLoad = useCallback((map: google.maps.Map) => {
    // Stockage de la référence à l'instance de la carte
    setMap(map);
    // Ajustement des limites si les deux points sont déjà définis
    if (pickupLocation && dropoffLocation) {
      fitBoundsToMarkers();
    }
  }, [pickupLocation, dropoffLocation, fitBoundsToMarkers]); // Dépendances

  // Affichage de l'animation de chargement si le script Google Maps n'est pas encore chargé
  if (!isLoaded) {
    return (
      // Conteneur de chargement avec animation d'apparition en fondu
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        // Fond gris clair avec coins arrondis et centrage du contenu
        className="w-full h-[300px] bg-gray-100 rounded-lg flex items-center justify-center"
      >
        {/* Animation de pulsation pour l'indicateur de chargement */}
        <motion.div
          // Animation de pulsation : variation de taille et d'opacité
          animate={{
            scale: [1, 1.1, 1],
            opacity: [0.7, 1, 0.7]
          }}
          // Configuration de la boucle d'animation infinie
          transition={{
            duration: 1.5,
            repeat: Infinity,
            ease: "easeInOut"
          }}
          className="text-center"
        >
          {/* Icône SVG de carte */}
          <svg className="w-10 h-10 mx-auto mb-2 text-gray-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
          </svg>
          {/* Texte de chargement */}
          <div className="text-gray-500">Chargement de la carte...</div>
        </motion.div>
      </motion.div>
    );
  }

  // Rendu principal de la carte Google Maps
  return (
    // Conteneur animé avec coins arrondis et ombre
    <motion.div
      // Animation d'apparition en fondu
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
      // Conteneur relatif pour les éléments superposés (overlay de chargement)
      className="w-full h-[300px] rounded-lg overflow-hidden shadow-sm relative"
    >
      {/* Composant GoogleMap principal */}
      <GoogleMap
        // Style du conteneur de la carte
        mapContainerStyle={mapContainerStyle}
        // Centre de la carte
        center={mapCenter}
        // Niveau de zoom
        zoom={zoom}
        // Fonction appelée quand la carte est prête
        onLoad={onMapLoad}
        // Options de configuration de la carte
        options={{
          // Activation du contrôle de zoom
          zoomControl: true,
          // Désactivation de Street View
          streetViewControl: false,
          // Désactivation du sélecteur de type de carte
          mapTypeControl: false,
          // Désactivation du bouton plein écran
          fullscreenControl: false,
          // Styles personnalisés pour masquer les labels des points d'intérêt
          styles: [
            {
              featureType: "poi",          // Points d'intérêt
              elementType: "labels",       // Uniquement les labels
              stylers: [{ visibility: "off" }] // Masquer les labels
            }
          ]
        }}
      >
        {/* Marqueur du point de départ : affiché seulement si défini et pas d'itinéraire tracé */}
        {pickupLocation && !directions && (
          <Marker
            // Position du marqueur
            position={pickupLocation}
            // Icône personnalisée verte pour le point de départ
            icon={{
              url: "https://maps.google.com/mapfiles/ms/icons/green-dot.png",
              scaledSize: new google.maps.Size(40, 40) // Taille de l'icône 40x40 pixels
            }}
            // Animation de chute lors de l'apparition
            animation={google.maps.Animation.DROP}
            // Label "D" pour "Départ" affiché sur le marqueur
            label={{
              text: "D",
              color: "white",
              fontWeight: "bold"
            }}
          />
        )}

        {/* Marqueur du point d'arrivée : affiché seulement si défini et pas d'itinéraire tracé */}
        {dropoffLocation && !directions && (
          <Marker
            // Position du marqueur
            position={dropoffLocation}
            // Icône personnalisée rouge pour le point d'arrivée
            icon={{
              url: "https://maps.google.com/mapfiles/ms/icons/red-dot.png",
              scaledSize: new google.maps.Size(40, 40) // Taille de l'icône 40x40 pixels
            }}
            // Animation de chute lors de l'apparition
            animation={google.maps.Animation.DROP}
            // Label "A" pour "Arrivée" affiché sur le marqueur
            label={{
              text: "A",
              color: "white",
              fontWeight: "bold"
            }}
          />
        )}

        {/* Rendu de l'itinéraire si un résultat de direction est disponible */}
        {directions && (
          <DirectionsRenderer
            // Données de l'itinéraire calculé
            directions={directions}
            // Options de rendu de l'itinéraire
            options={{
              // Afficher les marqueurs par défaut du rendu de directions
              suppressMarkers: false,
              // Style de la ligne de l'itinéraire
              polylineOptions: {
                strokeColor: "#FF0000",    // Couleur rouge
                strokeOpacity: 0.8,        // Légèrement transparente
                strokeWeight: 5            // Épaisseur de 5 pixels
              }
            }}
          />
        )}
      </GoogleMap>

      {/* Indicateur de chargement superposé pendant le calcul de l'itinéraire */}
      {isRouteFetching && (
        // Overlay semi-transparent noir couvrant toute la carte
        <div className="absolute inset-0 bg-black/20 flex items-center justify-center">
          {/* Carte blanche avec spinner et texte */}
          <div className="bg-white rounded-lg p-3 shadow-lg">
            {/* Spinner SVG animé en rouge */}
            <svg className="animate-spin h-6 w-6 text-red-500 mx-auto" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              {/* Cercle de fond du spinner */}
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              {/* Arc animé du spinner */}
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            {/* Texte de chargement de l'itinéraire */}
            <div className="text-sm text-gray-700 mt-2">Calcul de l'itinéraire...</div>
          </div>
        </div>
      )}
    </motion.div>
  );
}
