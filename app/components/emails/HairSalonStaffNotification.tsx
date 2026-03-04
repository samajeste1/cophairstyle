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
// Importation de la fonction de formatage de date depuis date-fns
import { format } from 'date-fns';
// Importation de la locale française pour formater les dates en français
import { fr } from 'date-fns/locale';

// Interface TypeScript définissant la structure des propriétés attendues par le composant
interface EmailProps {
  // Objet contenant les informations de la réservation
  booking: {
    _id: string;           // Identifiant unique de la réservation
    date: string;          // Date de la réservation
    startTime: string;     // Heure de début du rendez-vous
    endTime: string;       // Heure de fin du rendez-vous
    serviceDetails: {      // Détails du service réservé
      name: string;        // Nom du service de coiffure
      duration: number;    // Durée du service en minutes
      price: number;       // Prix du service en euros
    };
    paymentMethod: string; // Méthode de paiement choisie
    status: string;        // Statut actuel de la réservation
    notes?: string;        // Notes supplémentaires du client (optionnel)
  };
  // Objet contenant les informations du client
  customer: {
    name: string;          // Nom complet du client
    email: string;         // Adresse email du client
    image?: string;        // Photo de profil du client (optionnel)
  };
}

// Composant principal de l'email de notification au personnel du salon
export default function HairSalonStaffNotificationEmail({
  booking,   // Données de la réservation passées en prop
  customer,  // Données du client passées en prop
}: EmailProps) {
  // Validation et sécurisation des données de la réservation
  // Protection contre les valeurs undefined ou null
  const safeBooking = {
    // Conversion sécurisée de l'identifiant en chaîne
    _id: booking._id?.toString() || '',
    // Conversion sécurisée de la date
    date: booking.date?.toString() || '',
    // Conversion sécurisée de l'heure de début
    startTime: booking.startTime?.toString() || '',
    // Conversion sécurisée de l'heure de fin
    endTime: booking.endTime?.toString() || '',
    // Sécurisation des détails du service
    serviceDetails: {
      // Nom du service sécurisé
      name: booking.serviceDetails?.name?.toString() || '',
      // Durée convertie en nombre, 0 par défaut
      duration: Number(booking.serviceDetails?.duration) || 0,
      // Prix converti en nombre, 0 par défaut
      price: Number(booking.serviceDetails?.price) || 0
    },
    // Méthode de paiement sécurisée
    paymentMethod: booking.paymentMethod?.toString() || '',
    // Statut sécurisé
    status: booking.status?.toString() || '',
    // Notes sécurisées (chaîne vide par défaut)
    notes: booking.notes?.toString() || ''
  };

  // Validation et sécurisation des données du client
  const safeCustomer = {
    // Nom du client sécurisé
    name: customer.name?.toString() || '',
    // Email du client sécurisé
    email: customer.email?.toString() || '',
    // Image de profil sécurisée (chaîne vide par défaut)
    image: customer.image?.toString() || ''
  };

  // Formatage de la date au format français lisible (ex: "lundi 15 janvier 2026")
  const formattedDate = format(
    new Date(safeBooking.date),      // Création d'un objet Date à partir de la chaîne
    "EEEE d MMMM yyyy",             // Format : jour de la semaine, numéro, mois, année
    { locale: fr }                    // Locale française pour les noms de jours et mois
  );

  // Traduction de la méthode de paiement en texte français lisible
  const paymentMethodText =
    safeBooking.paymentMethod === 'cash' ? 'Espèces' :              // Paiement en espèces
    safeBooking.paymentMethod === 'card' ? 'Carte bancaire' :       // Paiement par carte
    safeBooking.paymentMethod === 'paypal' ? 'PayPal' : 'Non spécifié';  // PayPal ou non spécifié

  // Rendu JSX du template d'email
  return (
    // Balise racine HTML de l'email
    <Html>
      {/* En-tête HTML de l'email (métadonnées) */}
      <Head />
      {/* Texte de prévisualisation affiché dans la liste des emails du client mail */}
      <Preview>Nouvelle demande de réservation - CopHairstyle</Preview>
      {/* Corps de l'email avec le style de fond principal */}
      <Body style={main}>
        {/* Conteneur principal centré avec fond blanc */}
        <Container style={container}>
          {/* Titre principal en rouge et centré */}
          <Heading style={h1}>Nouvelle demande de réservation</Heading>

          {/* Message d'introduction informant le personnel d'une nouvelle demande */}
          <Text style={text}>
            Un client a fait une demande de réservation pour un service de coiffure.
          </Text>

          {/* Section encadrée contenant tous les détails de la réservation */}
          <Section style={section}>
            {/* Sous-titre de la section des détails */}
            <Heading style={h2}>Détails de la réservation</Heading>
            {/* Affichage du nom et de l'email du client */}
            <Text style={detailText}>
              <strong>Client :</strong> {safeCustomer.name} ({safeCustomer.email})
            </Text>
            {/* Affichage du nom du service réservé */}
            <Text style={detailText}>
              <strong>Service :</strong> {safeBooking.serviceDetails.name}
            </Text>
            {/* Affichage de la date formatée en français */}
            <Text style={detailText}>
              <strong>Date :</strong> {formattedDate}
            </Text>
            {/* Affichage de la plage horaire (début - fin) */}
            <Text style={detailText}>
              <strong>Horaire :</strong> {safeBooking.startTime} - {safeBooking.endTime}
            </Text>
            {/* Affichage de la durée du service en minutes */}
            <Text style={detailText}>
              <strong>Durée :</strong> {safeBooking.serviceDetails.duration} minutes
            </Text>
            {/* Affichage du prix en euros */}
            <Text style={detailText}>
              <strong>Prix :</strong> {safeBooking.serviceDetails.price}€
            </Text>
            {/* Affichage de la méthode de paiement traduite */}
            <Text style={detailText}>
              <strong>Mode de paiement :</strong> {paymentMethodText}
            </Text>
            {/* Affichage conditionnel des notes du client si elles existent */}
            {safeBooking.notes && (
              <Text style={detailText}>
                <strong>Notes du client :</strong> {safeBooking.notes}
              </Text>
            )}
            {/* Affichage du numéro unique de réservation */}
            <Text style={detailText}>
              <strong>Numéro de réservation :</strong> {safeBooking._id}
            </Text>
          </Section>

          {/* Ligne de séparation horizontale entre les sections */}
          <Hr style={hr} />

          {/* Message invitant le personnel à se connecter au tableau de bord */}
          <Text style={text}>
            Connectez-vous au tableau de bord pour confirmer ou refuser cette réservation.
          </Text>

          {/* Bouton/lien centré pour accéder au tableau de bord */}
          <Text style={actionText}>
            {/* Lien vers le tableau de bord avec l'URL de l'application */}
            <a href={`${process.env.NEXT_PUBLIC_APP_URL}/dashboard`} style={actionLink}>
              Accéder au tableau de bord
            </a>
          </Text>

          {/* Ligne de séparation horizontale avant le pied de page */}
          <Hr style={hr} />

          {/* Pied de page avec les droits d'auteur et l'année courante */}
          <Text style={footer}>
            © {new Date().getFullYear()} CopHairstyle. Tous droits réservés.
          </Text>
        </Container>
      </Body>
    </Html>
  );
}

// ============================================================================
// STYLES CSS-IN-JS POUR L'EMAIL
// ============================================================================

// Style principal du corps de l'email
const main = {
  backgroundColor: '#f5f5f5',          // Couleur de fond gris clair
  fontFamily: 'Arial, sans-serif',     // Police Arial avec repli sur sans-serif
};

// Style du conteneur principal de l'email
const container = {
  margin: '0 auto',           // Centrage horizontal automatique
  padding: '20px',            // Espacement intérieur de 20px
  backgroundColor: '#ffffff', // Fond blanc pour le contenu
  maxWidth: '600px',          // Largeur maximale standard pour les emails
};

// Style du titre principal (h1) en rouge et centré
const h1 = {
  color: '#e53e3e',                    // Couleur rouge (couleur principale du salon)
  fontSize: '24px',                    // Taille de police du titre
  fontWeight: 'bold',                  // Texte en gras
  margin: '30px 0',                   // Marges verticales de 30px
  padding: '0',                        // Pas d'espacement intérieur
  textAlign: 'center' as const,       // Centrage du texte (assertion TypeScript)
};

// Style du sous-titre (h2)
const h2 = {
  color: '#1a202c',        // Couleur de texte gris très foncé
  fontSize: '20px',        // Taille de police du sous-titre
  fontWeight: 'bold',      // Texte en gras
  margin: '20px 0',       // Marges verticales de 20px
  padding: '0',            // Pas d'espacement intérieur
};

// Style des paragraphes de texte standard
const text = {
  color: '#4a5568',        // Couleur de texte gris moyen
  fontSize: '16px',        // Taille de police standard
  lineHeight: '24px',      // Hauteur de ligne de 24px
  margin: '16px 0',       // Marges verticales de 16px
};

// Style des textes de détail avec marge réduite
const detailText = {
  color: '#4a5568',        // Couleur de texte gris moyen
  fontSize: '16px',        // Taille de police standard
  lineHeight: '24px',      // Hauteur de ligne de 24px
  margin: '8px 0',        // Marges verticales réduites à 8px
};

// Style des sections encadrées
const section = {
  backgroundColor: '#f9f9f9',  // Fond gris très clair
  padding: '20px',             // Espacement intérieur de 20px
  borderRadius: '5px',        // Coins légèrement arrondis
  margin: '20px 0',           // Marges verticales de 20px
};

// Style de la ligne de séparation horizontale
const hr = {
  borderColor: '#e2e8f0',  // Couleur de la bordure gris clair
  margin: '20px 0',        // Marges verticales de 20px
};

// Style du conteneur du bouton d'action centré
const actionText = {
  textAlign: 'center' as const,  // Centrage du texte/bouton (assertion TypeScript)
  margin: '30px 0',              // Marges verticales de 30px
};

// Style du bouton/lien d'action (CTA - Call To Action)
const actionLink = {
  backgroundColor: '#e53e3e',     // Fond rouge (couleur principale du salon)
  color: '#ffffff',                // Texte blanc
  padding: '12px 20px',          // Espacement intérieur (vertical 12px, horizontal 20px)
  borderRadius: '5px',           // Coins légèrement arrondis
  textDecoration: 'none',        // Suppression du soulignement du lien
  fontWeight: 'bold',            // Texte en gras
  display: 'inline-block',       // Affichage en ligne-bloc pour respecter le padding
};

// Style du pied de page centré
const footer = {
  color: '#a0aec0',                    // Couleur de texte gris clair
  fontSize: '14px',                    // Taille de police réduite
  margin: '20px 0',                   // Marges verticales de 20px
  textAlign: 'center' as const,       // Centrage du texte (assertion TypeScript)
};
