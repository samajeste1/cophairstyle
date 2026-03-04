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
  Row,        // Composant pour créer une ligne dans un tableau
  Column,     // Composant pour créer une colonne dans un tableau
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
    paymentMethod: string; // Méthode de paiement choisie (card, cash, paypal)
    status: string;        // Statut de la réservation (pending, confirmed, cancelled)
  };
  customerName: string;        // Nom du client
  customerEmail: string;       // Adresse email du client
  salonName: string;           // Nom du salon de coiffure
  salonAddress: string;        // Adresse physique du salon
  salonPhone: string;          // Numéro de téléphone du salon
  confirmationNumber: string;  // Numéro de confirmation unique de la réservation
}

// Construction de l'URL de base selon l'environnement (production Vercel ou développement local)
const baseUrl = process.env.VERCEL_URL
  ? `https://${process.env.VERCEL_URL}`   // En production : utilise l'URL Vercel avec HTTPS
  : 'http://localhost:3000';               // En développement local : utilise localhost sur le port 3000

// Composant principal de l'email de confirmation de réservation du salon de coiffure
export default function HairSalonBookingConfirmationEmail({
  booking,              // Données de la réservation
  customerName,         // Nom du client
  customerEmail,        // Email du client
  salonName,            // Nom du salon
  salonAddress,         // Adresse du salon
  salonPhone,           // Téléphone du salon
  confirmationNumber,   // Numéro de confirmation
}: EmailProps) {
  // Validation et sécurisation des données de la réservation
  // On utilise des valeurs par défaut au cas où certaines propriétés seraient manquantes ou undefined
  const safeBooking = {
    // Conversion sécurisée de l'identifiant en chaîne de caractères
    _id: booking._id?.toString() || '',
    // Conversion sécurisée de la date en chaîne de caractères
    date: booking.date?.toString() || '',
    // Conversion sécurisée de l'heure de début
    startTime: booking.startTime?.toString() || '',
    // Conversion sécurisée de l'heure de fin
    endTime: booking.endTime?.toString() || '',
    // Sécurisation des détails du service avec valeurs par défaut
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
    // Statut de la réservation sécurisé
    status: booking.status?.toString() || ''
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

  // Traduction du statut de la réservation en texte français lisible
  const statusText =
    safeBooking.status === 'pending' ? 'En attente de confirmation' :  // Réservation en attente
    safeBooking.status === 'confirmed' ? 'Confirmée' :                 // Réservation confirmée
    safeBooking.status === 'cancelled' ? 'Annulée' : 'Non spécifié';  // Réservation annulée ou non spécifié

  // Rendu JSX du template d'email
  return (
    // Balise racine HTML de l'email
    <Html>
      {/* En-tête HTML de l'email (métadonnées) */}
      <Head />
      {/* Texte de prévisualisation avec le nom du salon */}
      <Preview>Votre réservation chez {salonName}</Preview>
      {/* Corps de l'email avec le style de fond principal */}
      <Body style={main}>
        {/* Conteneur principal centré avec fond blanc */}
        <Container style={container}>
          {/* Titre principal avec le nom du salon */}
          <Heading style={h1}>Réservation chez {salonName}</Heading>

          {/* Salutation personnalisée avec le nom du client */}
          <Text style={text}>
            Bonjour {customerName},
          </Text>

          {/* Message conditionnel selon le statut de la réservation */}
          <Text style={text}>
            {safeBooking.status === 'pending'
              ? "Nous avons bien reçu votre demande de réservation. Elle est actuellement en attente de confirmation par notre coiffeur. Vous recevrez un email dès que celle-ci sera confirmée."
              : safeBooking.status === 'confirmed'
              ? "Votre réservation a été confirmée par notre coiffeur. Nous vous attendons à l'heure indiquée."
              : "Votre réservation a été enregistrée."}
          </Text>

          {/* Section encadrée contenant tous les détails de la réservation */}
          <Section style={section}>
            {/* Sous-titre de la section des détails */}
            <Heading style={h2}>Détails de votre réservation</Heading>
            {/* Affichage du nom du service réservé */}
            <Text style={detailText}>
              <strong>Service :</strong> {safeBooking.serviceDetails.name}
            </Text>
            {/* Affichage de la date formatée */}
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
            {/* Affichage du statut de la réservation traduit */}
            <Text style={detailText}>
              <strong>Statut :</strong> {statusText}
            </Text>
            {/* Affichage du numéro unique de réservation */}
            <Text style={detailText}>
              <strong>Numéro de réservation :</strong> {safeBooking._id}
            </Text>
          </Section>

          {/* Section tableau contenant les informations pratiques du salon */}
          <Section style={informationTable}>
            {/* Ligne affichant l'adresse du salon */}
            <Row style={informationTableRow}>
              <Column style={informationTableColumn}>
                {/* Libellé de l'adresse */}
                <Text style={informationTableLabel}>Adresse du salon</Text>
                {/* Valeur de l'adresse du salon */}
                <Text style={informationTableValue}>{salonAddress}</Text>
              </Column>
            </Row>

            {/* Ligne affichant le numéro de téléphone du salon */}
            <Row style={informationTableRow}>
              <Column style={informationTableColumn}>
                {/* Libellé du téléphone */}
                <Text style={informationTableLabel}>Téléphone</Text>
                {/* Valeur du numéro de téléphone */}
                <Text style={informationTableValue}>{salonPhone}</Text>
              </Column>
            </Row>
          </Section>

          {/* Section affichant le numéro de confirmation en évidence */}
          <Section style={codeBox}>
            {/* Titre du numéro de confirmation */}
            <Text style={confirmationTitle}>Numéro de confirmation</Text>
            {/* Le numéro de confirmation lui-même */}
            <Text style={confirmationCode}>{confirmationNumber}</Text>
          </Section>

          {/* Ligne de séparation horizontale */}
          <Hr style={hr} />

          {/* Message conditionnel selon le statut, avec instructions supplémentaires */}
          {safeBooking.status === 'pending' ? (
            // Message si la réservation est en attente de confirmation
            <Text style={text}>
              Notre coiffeur examinera votre demande dans les plus brefs délais. Vous serez notifié(e) par email de la confirmation ou du refus de votre réservation.
            </Text>
          ) : safeBooking.status === 'confirmed' ? (
            // Message si la réservation est confirmée
            <Text style={text}>
              Nous vous attendons au salon à l'heure indiquée. Si vous avez besoin de modifier ou d'annuler votre réservation, veuillez nous contacter au moins 24 heures à l'avance.
            </Text>
          ) : null}

          {/* Message générique invitant à contacter le salon en cas de questions */}
          <Text style={text}>
            Si vous avez des questions ou besoin d'informations supplémentaires, n'hésitez pas à nous contacter.
          </Text>

          {/* Message de conclusion avec le nom du salon */}
          <Text style={text}>
            À bientôt chez {salonName} !
          </Text>

          {/* Ligne de séparation horizontale avant le pied de page */}
          <Hr style={hr} />

          {/* Pied de page avec les droits d'auteur et l'année courante */}
          <Text style={footer}>
            © {new Date().getFullYear()} {salonName}. Tous droits réservés.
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

// Style du pied de page centré
const footer = {
  color: '#a0aec0',                    // Couleur de texte gris clair
  fontSize: '14px',                    // Taille de police réduite
  margin: '20px 0',                   // Marges verticales de 20px
  textAlign: 'center' as const,       // Centrage du texte (assertion TypeScript)
};

// Style du tableau d'informations (adresse et téléphone)
const informationTable = {
  backgroundColor: '#f9f9f9',  // Fond gris très clair
  padding: '20px',             // Espacement intérieur de 20px
  borderRadius: '5px',        // Coins légèrement arrondis
  margin: '20px 0',           // Marges verticales de 20px
};

// Style des lignes du tableau d'informations
const informationTableRow = {
  margin: '8px 0',  // Marges verticales de 8px entre chaque ligne
};

// Style des colonnes du tableau d'informations
const informationTableColumn = {
  width: '50%',  // Chaque colonne occupe 50% de la largeur
};

// Style des libellés dans le tableau d'informations
const informationTableLabel = {
  color: '#4a5568',        // Couleur de texte gris moyen
  fontSize: '16px',        // Taille de police standard
  fontWeight: 'bold',      // Texte en gras pour distinguer les libellés
};

// Style des valeurs dans le tableau d'informations
const informationTableValue = {
  color: '#4a5568',        // Couleur de texte gris moyen
  fontSize: '16px',        // Taille de police standard
};

// Style de la boîte contenant le numéro de confirmation
const codeBox = {
  backgroundColor: '#f9f9f9',  // Fond gris très clair
  padding: '20px',             // Espacement intérieur de 20px
  borderRadius: '5px',        // Coins légèrement arrondis
  margin: '20px 0',           // Marges verticales de 20px
};

// Style du titre du numéro de confirmation
const confirmationTitle = {
  color: '#4a5568',        // Couleur de texte gris moyen
  fontSize: '16px',        // Taille de police standard
  fontWeight: 'bold',      // Texte en gras
  margin: '8px 0',        // Marges verticales de 8px
};

// Style du numéro de confirmation
const confirmationCode = {
  color: '#4a5568',        // Couleur de texte gris moyen
  fontSize: '16px',        // Taille de police standard
};
