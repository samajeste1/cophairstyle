// Importation des composants React Email pour construire le template d'email HTML
import {
  Body,       // Composant pour le corps de l'email (<body>)
  Container,  // Composant conteneur centré avec largeur maximale
  Head,       // Composant pour l'en-tête HTML (<head>)
  Heading,    // Composant pour les titres (<h1>, <h2>, etc.)
  Hr,         // Composant pour une ligne de séparation horizontale (<hr>)
  Html,       // Composant racine HTML de l'email (<html>)
  Link,       // Composant pour les liens hypertexte (<a>)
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
  // Objet contenant les informations de la réservation/course terminée
  booking: {
    _id: string;            // Identifiant unique de la réservation
    pickupAddress: string;  // Adresse de prise en charge
    dropoffAddress: string; // Adresse de destination
    date: string;           // Date de la course
    time: string;           // Heure de la course
    price: number;          // Prix de la course en euros
  };
  customerName: string;     // Nom du client
}

// Composant principal de l'email envoyé après la fin d'un service/trajet
export default function ServiceCompletedEmail({
  booking,       // Données de la réservation/course passées en prop
  customerName,  // Nom du client passé en prop
}: EmailProps) {
  // Formatage de la date et de l'heure au format français lisible
  // (ex: "15 janvier 2026 à 14h30")
  const formattedDate = format(
    // Création d'un objet Date en combinant la date et l'heure (format ISO)
    new Date(`${booking.date}T${booking.time}`),
    // Format de sortie : jour, mois en lettres, année à heure
    "d MMMM yyyy 'à' HH'h'mm",
    // Locale française pour les noms de mois
    { locale: fr }
  );

  // Construction de l'URL de base depuis les variables d'environnement ou localhost par défaut
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000';
  // Construction de l'URL de la page d'avis pour cette réservation
  const reviewUrl = `${baseUrl}/review/${booking._id}`;
  // Construction de l'URL de la page des factures du client
  const invoiceUrl = `${baseUrl}/account/invoices`;

  // Rendu JSX du template d'email
  return (
    // Balise racine HTML de l'email
    <Html>
      {/* En-tête HTML de l'email (métadonnées) */}
      <Head />
      {/* Texte de prévisualisation invitant le client à donner son avis */}
      <Preview>Merci pour votre confiance ! Comment s'est passé votre trajet ?</Preview>
      {/* Corps de l'email avec le style de fond principal */}
      <Body style={main}>
        {/* Conteneur principal centré avec fond blanc */}
        <Container style={container}>
          {/* Titre principal indiquant que le trajet est terminé */}
          <Heading style={h1}>Votre trajet est terminé</Heading>

          {/* Salutation personnalisée avec le nom du client */}
          <Text style={text}>
            Bonjour {customerName},
          </Text>

          {/* Message de remerciement et demande d'avis */}
          <Text style={text}>
            Nous espérons que votre trajet du {formattedDate} s'est bien passé. Votre avis est très important pour nous et nous aide à améliorer continuellement nos services.
          </Text>

          {/* Section encadrée contenant les détails du trajet */}
          <Section style={section}>
            {/* Sous-titre de la section des détails */}
            <Heading style={h2}>Détails du trajet</Heading>
            {/* Affichage de l'adresse de départ */}
            <Text style={detailText}>
              <strong>De :</strong> {booking.pickupAddress}
            </Text>
            {/* Affichage de l'adresse d'arrivée */}
            <Text style={detailText}>
              <strong>À :</strong> {booking.dropoffAddress}
            </Text>
            {/* Affichage du montant en euros */}
            <Text style={detailText}>
              <strong>Montant :</strong> {booking.price}€
            </Text>
          </Section>

          {/* Section contenant le bouton pour laisser un avis */}
          <Section style={buttonContainer}>
            {/* Bouton principal violet pour laisser un avis */}
            <Link href={reviewUrl} style={button}>
              Laisser un avis
            </Link>
          </Section>

          {/* Ligne de séparation horizontale */}
          <Hr style={hr} />

          {/* Message indiquant la disponibilité de la facture */}
          <Text style={text}>
            Votre facture est disponible dans votre espace client. Vous pouvez la consulter et la télécharger à tout moment.
          </Text>

          {/* Section contenant le bouton secondaire pour voir la facture */}
          <Section style={buttonContainer}>
            {/* Bouton secondaire gris pour accéder à la facture */}
            <Link href={invoiceUrl} style={secondaryButton}>
              Voir ma facture
            </Link>
          </Section>

          {/* Pied de page avec message de remerciement et signature */}
          <Text style={footer}>
            Merci de votre confiance et à bientôt !<br />
            L'équipe CopHairStyle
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
  backgroundColor: '#f6f9fc',  // Couleur de fond gris-bleu clair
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
  lineHeight: '1.4',       // Hauteur de ligne
  margin: '20px 0 10px',  // Marge supérieure 20px, inférieure 10px
};

// Style des paragraphes de texte standard
const text = {
  color: '#4a5568',        // Couleur de texte gris moyen
  fontSize: '16px',        // Taille de police standard
  lineHeight: '1.6',       // Hauteur de ligne confortable pour la lecture
  margin: '0 0 15px',     // Marge inférieure de 15px
};

// Style des textes de détail (hérite du style text avec marge réduite)
const detailText = {
  ...text,                 // Héritage de tous les styles de texte standard
  margin: '0 0 10px',     // Marge inférieure réduite à 10px pour un espacement plus compact
};

// Style des sections encadrées
const section = {
  backgroundColor: '#f8fafc',  // Fond gris très clair pour distinguer la section
  padding: '20px',             // Espacement intérieur de 20px
  borderRadius: '5px',        // Coins légèrement arrondis
  margin: '20px 0',           // Marges verticales de 20px
};

// Style du conteneur des boutons (centré)
const buttonContainer = {
  textAlign: 'center' as const,  // Centrage du bouton (assertion TypeScript)
  margin: '30px 0',              // Marges verticales de 30px
};

// Style du bouton principal (CTA - Call To Action) en violet
const button = {
  backgroundColor: '#4F46E5',          // Fond violet (couleur indigo)
  borderRadius: '5px',                // Coins légèrement arrondis
  color: '#fff',                       // Texte blanc
  display: 'inline-block',            // Affichage en ligne-bloc pour respecter le padding
  fontSize: '16px',                    // Taille de police standard
  fontWeight: 'bold',                  // Texte en gras
  padding: '12px 24px',              // Espacement intérieur (vertical 12px, horizontal 24px)
  textDecoration: 'none',            // Suppression du soulignement du lien
  textAlign: 'center' as const,      // Centrage du texte (assertion TypeScript)
};

// Style du bouton secondaire (hérite du bouton principal avec fond gris)
const secondaryButton = {
  ...button,                           // Héritage de tous les styles du bouton principal
  backgroundColor: '#475569',          // Fond gris ardoise (couleur secondaire)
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
