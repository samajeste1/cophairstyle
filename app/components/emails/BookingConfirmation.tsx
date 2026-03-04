// Importation des composants React Email pour construire le template d'email HTML
import {
  Body,       // Composant pour le corps de l'email (<body>)
  Container,  // Composant conteneur centré avec largeur maximale
  Head,       // Composant pour l'en-tête HTML (<head>)
  Heading,    // Composant pour les titres (<h1>, <h2>, etc.)
  Hr,         // Composant pour une ligne de séparation horizontale (<hr>)
  Html,       // Composant racine HTML de l'email (<html>)
  Preview,    // Composant pour le texte de prévisualisation dans la boîte de réception
  Section,    // Composant pour regrouper des éléments dans une section
  Text,       // Composant pour les paragraphes de texte (<p>)
} from '@react-email/components';
// Importation des fonctions de formatage de date depuis date-fns
import { format, parse } from 'date-fns';
// Importation de la locale française pour formater les dates en français
import { fr } from 'date-fns/locale';

// Interface TypeScript définissant la structure des propriétés attendues par le composant
interface EmailProps {
  // Objet contenant les informations de la réservation
  booking: {
    _id: string;         // Identifiant unique de la réservation
    date: string;        // Date de la réservation au format 'yyyy-MM-dd'
    startTime: string;   // Heure de début du rendez-vous (ex: '14:30')
    serviceDetails?: {   // Détails du service réservé (optionnel)
      name: string;      // Nom du service de coiffure
      price: number;     // Prix du service en euros
      duration: number;  // Durée du service en minutes
    };
  };
  customerName: string;  // Nom du client qui a effectué la réservation
}

// Composant principal de l'email de confirmation de réservation
export default function BookingConfirmationEmail({
  booking,       // Données de la réservation passées en prop
  customerName,  // Nom du client passé en prop
}: EmailProps) {
  // Validation et sécurisation des données de la réservation
  // On utilise des valeurs par défaut au cas où certaines propriétés seraient manquantes
  const safeBooking = {
    // Conversion sécurisée de l'identifiant en chaîne de caractères
    _id: booking._id?.toString() || '',
    // Conversion sécurisée de la date en chaîne de caractères
    date: booking.date?.toString() || '',
    // Conversion sécurisée de l'heure de début en chaîne de caractères
    startTime: booking.startTime?.toString() || '',
    // Sécurisation des détails du service avec des valeurs par défaut
    serviceDetails: {
      // Nom du service, avec valeur par défaut si non spécifié
      name: booking.serviceDetails?.name || 'Service de coiffure',
      // Prix converti en nombre, 0 par défaut si non spécifié
      price: Number(booking.serviceDetails?.price) || 0,
      // Durée convertie en nombre, 60 minutes par défaut si non spécifiée
      duration: Number(booking.serviceDetails?.duration) || 60
    }
  };

  // Formatage de la date au format français lisible (ex: "lundi 15 janvier 2026")
  const formattedDate = format(
    // Analyse de la chaîne de date au format 'yyyy-MM-dd' pour créer un objet Date
    parse(safeBooking.date, 'yyyy-MM-dd', new Date()),
    // Format de sortie : jour de la semaine, numéro, mois en lettres, année
    "EEEE d MMMM yyyy",
    // Utilisation de la locale française pour les noms de jours et mois
    { locale: fr }
  );

  // Formatage de l'heure en remplaçant les deux-points par un 'h' (ex: '14:30' -> '14h30')
  const formattedTime = safeBooking.startTime.replace(':', 'h');

  // Rendu JSX du template d'email
  return (
    // Balise racine HTML de l'email
    <Html>
      {/* En-tête HTML de l'email (métadonnées) */}
      <Head />
      {/* Texte de prévisualisation affiché dans la liste des emails du client de messagerie */}
      <Preview>Confirmation de votre rendez-vous chez CopHairstyle</Preview>
      {/* Corps de l'email avec le style de fond principal */}
      <Body style={main}>
        {/* Conteneur principal centré avec fond blanc */}
        <Container style={container}>
          {/* Titre principal de l'email confirmant le rendez-vous */}
          <Heading style={h1}>Votre rendez-vous est confirmé !</Heading>

          {/* Salutation personnalisée avec le nom du client */}
          <Text style={text}>
            Bonjour {customerName},
          </Text>

          {/* Message de confirmation indiquant que la réservation et le paiement ont été reçus */}
          <Text style={text}>
            Nous avons bien reçu votre réservation et votre paiement. Votre rendez-vous chez CopHairstyle est maintenant confirmé.
          </Text>

          {/* Section encadrée contenant tous les détails du rendez-vous */}
          <Section style={section}>
            {/* Sous-titre de la section des détails */}
            <Heading style={h2}>Détails de votre rendez-vous</Heading>
            {/* Affichage de la date formatée du rendez-vous */}
            <Text style={detailText}>
              <strong>Date :</strong> {formattedDate}
            </Text>
            {/* Affichage de l'heure formatée du rendez-vous */}
            <Text style={detailText}>
              <strong>Heure :</strong> {formattedTime}
            </Text>
            {/* Affichage du nom du service réservé */}
            <Text style={detailText}>
              <strong>Service :</strong> {safeBooking.serviceDetails.name}
            </Text>
            {/* Affichage de la durée du service en minutes */}
            <Text style={detailText}>
              <strong>Durée :</strong> {safeBooking.serviceDetails.duration} minutes
            </Text>
            {/* Affichage du prix du service en euros */}
            <Text style={detailText}>
              <strong>Prix :</strong> {safeBooking.serviceDetails.price}€
            </Text>
            {/* Affichage du numéro unique de réservation */}
            <Text style={detailText}>
              <strong>Numéro de réservation :</strong> {safeBooking._id}
            </Text>
          </Section>

          {/* Ligne de séparation horizontale entre les sections */}
          <Hr style={hr} />

          {/* Message indiquant l'adresse du salon */}
          <Text style={text}>
            Nous vous attendons avec impatience à notre salon situé au 123 rue de la Coiffure, 75000 Paris.
          </Text>

          {/* Message indiquant la politique d'annulation et le numéro de contact */}
          <Text style={text}>
            Si vous avez besoin d'annuler ou de modifier votre rendez-vous, merci de nous contacter au moins 24 heures à l'avance au 01 23 45 67 89.
          </Text>

          {/* Pied de page avec le message de remerciement et la signature de l'équipe */}
          <Text style={footer}>
            Merci de votre confiance,<br />
            L'équipe CopHairstyle
          </Text>
        </Container>
      </Body>
    </Html>
  );
}

// Style principal du corps de l'email
const main = {
  backgroundColor: '#f6f9fc',  // Couleur de fond gris clair
  fontFamily:                   // Police système compatible avec tous les clients mail
    '-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,"Helvetica Neue",Ubuntu,sans-serif',
};

// Style du conteneur principal de l'email
const container = {
  backgroundColor: '#ffffff',  // Fond blanc pour le contenu
  margin: '0 auto',           // Centrage horizontal automatique
  padding: '40px 20px',       // Espacement intérieur (haut/bas 40px, gauche/droite 20px)
  borderRadius: '5px',        // Coins légèrement arrondis
  maxWidth: '600px',          // Largeur maximale standard pour les emails
};

// Style du titre principal (h1)
const h1 = {
  color: '#1a1a1a',        // Couleur de texte quasi noire
  fontSize: '24px',        // Taille de police du titre
  fontWeight: '600',       // Graisse semi-bold
  lineHeight: '1.4',       // Hauteur de ligne pour l'espacement vertical
  margin: '0 0 20px',     // Marge inférieure de 20px
};

// Style du sous-titre (h2)
const h2 = {
  color: '#2d3748',        // Couleur de texte gris foncé
  fontSize: '20px',        // Taille de police du sous-titre
  fontWeight: '600',       // Graisse semi-bold
  lineHeight: '1.4',       // Hauteur de ligne pour l'espacement vertical
  margin: '20px 0 10px',  // Marge supérieure 20px, inférieure 10px
};

// Style des paragraphes de texte standard
const text = {
  color: '#4a5568',        // Couleur de texte gris moyen
  fontSize: '16px',        // Taille de police standard
  lineHeight: '1.6',       // Hauteur de ligne confortable pour la lecture
  margin: '0 0 15px',     // Marge inférieure de 15px entre les paragraphes
};

// Style des textes de détail (hérite du style text avec une marge réduite)
const detailText = {
  ...text,                 // Héritage de tous les styles de texte standard
  margin: '0 0 10px',     // Marge inférieure réduite à 10px pour un espacement plus compact
};

// Style de la section encadrée des détails
const section = {
  backgroundColor: '#f8fafc',  // Fond gris très clair pour distinguer la section
  padding: '20px',             // Espacement intérieur uniforme de 20px
  borderRadius: '5px',        // Coins légèrement arrondis
  margin: '20px 0',           // Marges verticales de 20px
};

// Style de la ligne de séparation horizontale
const hr = {
  borderColor: '#e2e8f0',  // Couleur de la bordure gris clair
  margin: '20px 0',        // Marges verticales de 20px
};

// Style du pied de page de l'email
const footer = {
  color: '#718096',        // Couleur de texte gris plus clair que le texte principal
  fontSize: '14px',        // Taille de police réduite pour le pied de page
  lineHeight: '1.5',       // Hauteur de ligne
  margin: '20px 0 0',     // Marge supérieure de 20px uniquement
};
