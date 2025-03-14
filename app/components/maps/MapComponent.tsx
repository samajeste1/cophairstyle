'use client';

import { useEffect, useState, useCallback } from 'react';
import { GoogleMap, useJsApiLoader, Marker, useLoadScript, DirectionsRenderer } from '@react-google-maps/api';
import { Libraries } from '@googlemaps/js-api-loader';
import { motion } from 'framer-motion';

interface MapComponentProps {
  pickupLocation?: google.maps.LatLngLiteral;
  dropoffLocation?: google.maps.LatLngLiteral;
  onPickupSelect?: (location: google.maps.LatLngLiteral) => void;
  onDropoffSelect?: (location: google.maps.LatLngLiteral) => void;
}

const defaultCenter = {
  lat: 48.8566, // Paris
  lng: 2.3522
};

const mapContainerStyle = {
  width: '100%',
  height: '300px'
};

// Définir les libraries comme un tableau constant de type Libraries
const libraries: Libraries = ['places', 'geometry'];

export default function MapComponent({
  pickupLocation,
  dropoffLocation,
  onPickupSelect,
  onDropoffSelect
}: MapComponentProps) {
  const { isLoaded } = useLoadScript({
    googleMapsApiKey: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || '',
    libraries
  });

  const [directions, setDirections] = useState<google.maps.DirectionsResult | null>(null);
  const [map, setMap] = useState<google.maps.Map | null>(null);
  const [mapCenter, setMapCenter] = useState<google.maps.LatLngLiteral>(defaultCenter);
  const [zoom, setZoom] = useState<number>(12);
  const [isRouteFetching, setIsRouteFetching] = useState(false);

  // Fonction pour calculer le tracé de l'itinéraire
  const calculateRoute = useCallback(() => {
    if (!pickupLocation || !dropoffLocation) return;

    setIsRouteFetching(true);
    const directionsService = new google.maps.DirectionsService();
    directionsService.route(
      {
        origin: pickupLocation,
        destination: dropoffLocation,
        travelMode: google.maps.TravelMode.DRIVING,
      },
      (result, status) => {
        setIsRouteFetching(false);
        if (status === google.maps.DirectionsStatus.OK && result) {
          setDirections(result);
        } else {
          console.error("Erreur lors du calcul de l'itinéraire:", status);
        }
      }
    );
  }, [pickupLocation, dropoffLocation]);

  // Ajuster la carte pour inclure tous les marqueurs
  const fitBoundsToMarkers = useCallback(() => {
    if (!map || !pickupLocation || !dropoffLocation) return;
    
    const bounds = new google.maps.LatLngBounds();
    bounds.extend(pickupLocation);
    bounds.extend(dropoffLocation);
    
    map.fitBounds(bounds);
    
    // Ajouter un peu de padding pour ne pas que les marqueurs soient trop près des bords
    const padding = { top: 50, right: 50, bottom: 50, left: 50 };
    map.fitBounds(bounds, padding);
  }, [map, pickupLocation, dropoffLocation]);

  // Mettre à jour le tracé quand les points changent
  useEffect(() => {
    if (isLoaded && pickupLocation && dropoffLocation) {
      calculateRoute();
    }
  }, [isLoaded, pickupLocation, dropoffLocation, calculateRoute]);

  // Définir la position centrale et le zoom en fonction des marqueurs
  useEffect(() => {
    if (pickupLocation && dropoffLocation) {
      // Si nous avons les deux points, on centre entre les deux
      const midLat = (pickupLocation.lat + dropoffLocation.lat) / 2;
      const midLng = (pickupLocation.lng + dropoffLocation.lng) / 2;
      setMapCenter({ lat: midLat, lng: midLng });
      
      // On ajustera le zoom avec fitBounds plus tard
    } else if (pickupLocation) {
      // Si on a seulement le point de départ
      setMapCenter(pickupLocation);
      setZoom(14);
    } else if (dropoffLocation) {
      // Si on a seulement le point d'arrivée
      setMapCenter(dropoffLocation);
      setZoom(14);
    } else {
      // Par défaut - Paris
      setMapCenter(defaultCenter);
      setZoom(12);
    }
  }, [pickupLocation, dropoffLocation]);

  const onMapLoad = useCallback((map: google.maps.Map) => {
    setMap(map);
    if (pickupLocation && dropoffLocation) {
      fitBoundsToMarkers();
    }
  }, [pickupLocation, dropoffLocation, fitBoundsToMarkers]);

  // Animation du Loading avec pulsation
  if (!isLoaded) {
    return (
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="w-full h-[300px] bg-gray-100 rounded-lg flex items-center justify-center"
      >
        <motion.div 
          animate={{ 
            scale: [1, 1.1, 1],
            opacity: [0.7, 1, 0.7]
          }}
          transition={{ 
            duration: 1.5,
            repeat: Infinity,
            ease: "easeInOut" 
          }}
          className="text-center"
        >
          <svg className="w-10 h-10 mx-auto mb-2 text-gray-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
          </svg>
          <div className="text-gray-500">Chargement de la carte...</div>
        </motion.div>
      </motion.div>
    );
  }

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
      className="w-full h-[300px] rounded-lg overflow-hidden shadow-sm relative"
    >
      <GoogleMap
        mapContainerStyle={mapContainerStyle}
        center={mapCenter}
        zoom={zoom}
        onLoad={onMapLoad}
        options={{
          zoomControl: true,
          streetViewControl: false,
          mapTypeControl: false,
          fullscreenControl: false,
          styles: [
            {
              featureType: "poi",
              elementType: "labels",
              stylers: [{ visibility: "off" }]
            }
          ]
        }}
      >
        {pickupLocation && !directions && (
          <Marker
            position={pickupLocation}
            icon={{
              url: "https://maps.google.com/mapfiles/ms/icons/green-dot.png",
              scaledSize: new google.maps.Size(40, 40)
            }}
            animation={google.maps.Animation.DROP}
            label={{
              text: "D",
              color: "white",
              fontWeight: "bold"
            }}
          />
        )}
        
        {dropoffLocation && !directions && (
          <Marker
            position={dropoffLocation}
            icon={{
              url: "https://maps.google.com/mapfiles/ms/icons/red-dot.png",
              scaledSize: new google.maps.Size(40, 40)
            }}
            animation={google.maps.Animation.DROP}
            label={{
              text: "A",
              color: "white",
              fontWeight: "bold"
            }}
          />
        )}
        
        {directions && (
          <DirectionsRenderer
            directions={directions}
            options={{
              suppressMarkers: false,
              polylineOptions: {
                strokeColor: "#FF0000",
                strokeOpacity: 0.8,
                strokeWeight: 5
              }
            }}
          />
        )}
      </GoogleMap>
      
      {/* Indicateur de chargement de l'itinéraire */}
      {isRouteFetching && (
        <div className="absolute inset-0 bg-black/20 flex items-center justify-center">
          <div className="bg-white rounded-lg p-3 shadow-lg">
            <svg className="animate-spin h-6 w-6 text-red-500 mx-auto" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            <div className="text-sm text-gray-700 mt-2">Calcul de l'itinéraire...</div>
          </div>
        </div>
      )}
    </motion.div>
  );
} 