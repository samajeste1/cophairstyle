// Importation des composants React Email pour construire le template d'email HTML
import {
  Body,       // Composant pour le corps de l'email (<body>)
  Container,  // Composant conteneur centré avec largeur maximale
  Head,       // Composant pour l'en-tête HTML (<head>)
  Heading,    // Composant pour les titres (<h1>, <h2>, etc.)
  Html,       // Composant racine HTML de l'email (<html>)
  Preview,    // Composant pour le texte de prévisualisation dans la boîte de réception
  Text,       // Composant pour les paragraphes de texte (<p>)
  Section,    // Composant pour regrouper des éléments dans une section
  Row,        // Composant pour créer une ligne dans un tableau
  Column,     // Composant pour créer une colonne dans un tableau
} from '@react-email/components';
// Importation de la fonction de formatage de date depuis date-fns
import { format } from 'date-fns';
// Importation de la locale française pour formater les dates en français
import { fr } from 'date-fns/locale';

// Interface TypeScript définissant la structure des propriétés attendues par le composant
interface DriverNotificationEmailProps {
  // Objet contenant les informations de la réservation de course
  booking: {
    _id: string;            // Identifiant unique de la réservation
    pickupAddress: string;  // Adresse de prise en charge du client
    dropoffAddress: string; // Adresse de destination du client
    date: string;           // Date de la course
    time: string;           // Heure de la course
    passengers: number;     // Nombre de passagers
    price: number;          // Prix de la course en euros
    notes?: string;         // Notes supplémentaires du client (optionnel)
    customerName?: string;  // Nom du client (optionnel)
    userEmail?: string;     // Email du client (optionnel)
  };
}

// Composant principal de l'email de notification au chauffeur
export default function DriverNotificationEmail({ booking }: DriverNotificationEmailProps) {
  // Formatage de la date en format français lisible (ex: "lundi 15 janvier 2026")
  const formattedDate = format(new Date(booking.date), 'EEEE d MMMM yyyy', { locale: fr });

  // Rendu JSX du template d'email
  return (
    // Balise racine HTML de l'email
    <Html>
      {/* En-tête HTML de l'email (métadonnées) */}
      <Head />
      {/* Texte de prévisualisation affiché dans la liste des emails */}
      <Preview>Nouvelle réservation à confirmer</Preview>
      {/* Corps de l'email avec le style de fond principal */}
      <Body style={main}>
        {/* Conteneur principal centré avec fond blanc */}
        <Container style={container}>
          {/* Titre principal centré de l'email */}
          <Heading style={h1}>Nouvelle Réservation à Confirmer</Heading>

          {/* Section encadrée contenant les détails de la course */}
          <Section style={section}>
            {/* Sous-titre de la section des détails */}
            <Heading style={h2}>Détails de la Course</Heading>

            {/* Ligne affichant les informations du client */}
            <Row style={row}>
              <Column>
                {/* Libellé "Client" en gras */}
                <Text style={label}>Client :</Text>
                {/* Nom du client, ou "Non spécifié" si absent */}
                <Text style={text}>{booking.customerName || 'Non spécifié'}</Text>
                {/* Email du client, ou "Email non spécifié" si absent */}
                <Text style={text}>{booking.userEmail || 'Email non spécifié'}</Text>
              </Column>
            </Row>

            {/* Ligne affichant la date et l'heure de la course sur deux colonnes */}
            <Row style={row}>
              <Column>
                {/* Libellé "Date" en gras */}
                <Text style={label}>Date :</Text>
                {/* Date formatée en français */}
                <Text style={text}>{formattedDate}</Text>
              </Column>
              <Column>
                {/* Libellé "Heure" en gras */}
                <Text style={label}>Heure :</Text>
                {/* Heure de la course */}
                <Text style={text}>{booking.time}</Text>
              </Column>
            </Row>

            {/* Ligne affichant l'adresse de départ */}
            <Row style={row}>
              <Column>
                {/* Libellé "Départ" en gras */}
                <Text style={label}>Départ :</Text>
                {/* Adresse de prise en charge */}
                <Text style={text}>{booking.pickupAddress}</Text>
              </Column>
            </Row>

            {/* Ligne affichant l'adresse d'arrivée */}
            <Row style={row}>
              <Column>
                {/* Libellé "Arrivée" en gras */}
                <Text style={label}>Arrivée :</Text>
                {/* Adresse de destination */}
                <Text style={text}>{booking.dropoffAddress}</Text>
              </Column>
            </Row>

            {/* Ligne affichant le nombre de passagers et le prix sur deux colonnes */}
            <Row style={row}>
              <Column>
                {/* Libellé "Passagers" en gras */}
                <Text style={label}>Passagers :</Text>
                {/* Nombre de passagers */}
                <Text style={text}>{booking.passengers}</Text>
              </Column>
              <Column>
                {/* Libellé "Prix" en gras */}
                <Text style={label}>Prix :</Text>
                {/* Prix de la course en euros */}
                <Text style={text}>{booking.price}€</Text>
              </Column>
            </Row>

            {/* Affichage conditionnel des notes si elles existent */}
            {booking.notes && (
              // Ligne affichant les notes du client
              <Row style={row}>
                <Column>
                  {/* Libellé "Notes" en gras */}
                  <Text style={label}>Notes :</Text>
                  {/* Notes supplémentaires du client */}
                  <Text style={text}>{booking.notes}</Text>
                </Column>
              </Row>
            )}
          </Section>

          {/* Section contenant les instructions pour le chauffeur */}
          <Section style={section}>
            {/* Message invitant le chauffeur à se connecter au tableau de bord */}
            <Text style={text}>
              Veuillez vous connecter à votre tableau de bord pour confirmer ou refuser cette réservation.
            </Text>
            {/* Affichage de l'identifiant unique de la réservation */}
            <Text style={text}>
              ID de réservation : {booking._id}
            </Text>
          </Section>
        </Container>
      </Body>
    </Html>
  );
}

// Style principal du corps de l'email
const main = {
  backgroundColor: '#f6f9fc',  // Couleur de fond gris clair
  fontFamily: '-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,"Helvetica Neue",Ubuntu,sans-serif',  // Police système
};

// Style du conteneur principal de l'email
const container = {
  backgroundColor: '#ffffff',  // Fond blanc pour le contenu
  margin: '0 auto',           // Centrage horizontal automatique
  padding: '20px 0 48px',     // Espacement intérieur (haut 20px, bas 48px)
  marginBottom: '64px',       // Marge inférieure de 64px
};

// Style des sections encadrées
const section = {
  padding: '24px',             // Espacement intérieur de 24px
  border: 'solid 1px #dedede', // Bordure grise fine de 1px
  borderRadius: '5px',        // Coins légèrement arrondis
  margin: '20px',             // Marges extérieures de 20px
};

// Style du titre principal (h1) centré
const h1 = {
  color: '#1d1c1d',                    // Couleur de texte quasi noire
  fontSize: '36px',                    // Grande taille de police pour le titre
  fontWeight: '700',                   // Graisse bold (gras)
  margin: '30px 20px',                // Marges verticales 30px, horizontales 20px
  padding: '0',                        // Pas d'espacement intérieur
  textAlign: 'center' as const,       // Centrage du texte (assertion TypeScript pour le type literal)
};

// Style du sous-titre (h2)
const h2 = {
  color: '#1d1c1d',        // Couleur de texte quasi noire
  fontSize: '24px',        // Taille de police du sous-titre
  fontWeight: '600',       // Graisse semi-bold
  margin: '0 0 20px',     // Marge inférieure de 20px uniquement
};

// Style des libellés (texte en gras pour les intitulés)
const label = {
  color: '#1d1c1d',        // Couleur de texte quasi noire
  fontSize: '16px',        // Taille de police standard
  fontWeight: '600',       // Graisse semi-bold pour distinguer les libellés
  margin: '8px 0',        // Marges verticales de 8px
};

// Style du texte standard
const text = {
  color: '#484848',        // Couleur de texte gris foncé
  fontSize: '16px',        // Taille de police standard
  margin: '8px 0 24px',   // Marge supérieure 8px, inférieure 24px
};

// Style des lignes de tableau (rows)
const row = {
  margin: '8px 0',        // Marges verticales de 8px entre chaque ligne
};
