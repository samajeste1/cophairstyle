// ============================================================================
// VerificationEmail.tsx - Template d'email de vérification d'adresse
// Ce composant React Email génère le HTML de l'email envoyé à l'utilisateur
// après son inscription pour qu'il vérifie son adresse email.
// Il contient un bouton/lien de vérification avec une validité de 24 heures.
// ============================================================================

// Importation de React pour le JSX
import React from 'react';
// Importation des composants React Email pour construire l'email HTML
import {
  Body,       // Corps de l'email (équivalent de <body>)
  Container,  // Conteneur centré avec largeur maximale
  Head,       // En-tête HTML (métadonnées, styles)
  Heading,    // Titre (équivalent de <h1>-<h6>)
  Html,       // Racine HTML de l'email
  Link,       // Lien hypertexte (<a>)
  Preview,    // Texte de prévisualisation affiché dans la boîte de réception
  Text,       // Paragraphe de texte (<p>)
} from '@react-email/components';

// ============================================================================
// INTERFACE DES PROPRIETES DU COMPOSANT
// ============================================================================

/** Interface définissant les props requises par le composant VerificationEmail */
interface VerificationEmailProps {
  /** URL de vérification générée avec le token unique */
  verificationUrl: string;
  /** Nom de l'utilisateur pour personnaliser l'email */
  userName: string;
}

// ============================================================================
// COMPOSANT VERIFICATIONEMAIL
// Template de l'email de vérification envoyé après l'inscription
// ============================================================================

/**
 * Composant React Email qui génère le template HTML de l'email de vérification.
 * Cet email est envoyé automatiquement après l'inscription d'un utilisateur.
 *
 * @param {VerificationEmailProps} props - Les propriétés du composant
 * @returns {JSX.Element} Le template HTML de l'email
 */
export const VerificationEmail = ({ verificationUrl, userName }: VerificationEmailProps) => {
  // Rendu JSX du template d'email de vérification
  return (
    // Racine HTML de l'email
    <Html>
      {/* En-tête HTML (métadonnées de l'email) */}
      <Head />
      {/* Texte de prévisualisation visible dans la liste des emails du client mail */}
      <Preview>Vérifiez votre adresse email pour CopHairstyle</Preview>
      {/* Corps de l'email avec le style de fond gris clair */}
      <Body style={main}>
        {/* Conteneur principal centré avec fond blanc */}
        <Container style={container}>
          {/* Titre principal de l'email */}
          <Heading style={h1}>Vérification de votre adresse email</Heading>
          {/* Salutation personnalisée avec le nom de l'utilisateur */}
          <Text style={text}>
            Bonjour {userName},
          </Text>
          {/* Texte explicatif invitant à cliquer sur le bouton de vérification */}
          <Text style={text}>
            Merci d&apos;avoir créé un compte sur CopHairstyle. Pour activer votre compte et commencer à réserver vos rendez-vous, veuillez cliquer sur le bouton ci-dessous pour vérifier votre adresse email.
          </Text>
          {/* Bouton/lien de vérification pointant vers l'URL avec le token */}
          <Link href={verificationUrl} style={button}>
            Vérifier mon adresse email
          </Link>
          {/* Information sur la durée de validité du lien (24 heures) */}
          <Text style={text}>
            Ce lien de vérification est valide pendant 24 heures. Si vous n&apos;avez pas créé de compte sur CopHairstyle, veuillez ignorer cet email.
          </Text>
          {/* Signature de l'email */}
          <Text style={text}>
            Cordialement,<br />
            L&apos;équipe CopHairstyle
          </Text>
        </Container>
      </Body>
    </Html>
  );
};

// Exportation par défaut du composant pour l'import dans d'autres fichiers
export default VerificationEmail;

// ============================================================================
// STYLES CSS-IN-JS POUR L'EMAIL
// Les emails HTML ont des contraintes CSS spécifiques (pas de CSS externe,
// pas de flexbox/grid dans certains clients mail). Les styles inline sont
// la méthode la plus fiable pour le rendu cross-client.
// ============================================================================

/** Style du corps de l'email (fond gris clair, police système) */
const main = {
  // Couleur de fond gris clair
  backgroundColor: '#f5f5f5',
  // Police système (compatible tous les clients mail)
  fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
};

/** Style du conteneur principal (fond blanc, centré, coins arrondis) */
const container = {
  // Centrage horizontal automatique
  margin: '0 auto',
  // Espacement intérieur
  padding: '40px 20px',
  // Fond blanc
  backgroundColor: '#ffffff',
  // Coins arrondis
  borderRadius: '5px',
  // Largeur maximale de 600px (standard pour les emails)
  maxWidth: '600px',
};

/** Style du titre principal (h1) */
const h1 = {
  // Couleur du texte (gris foncé)
  color: '#333',
  // Taille de police
  fontSize: '24px',
  // Graisse du texte (gras)
  fontWeight: 'bold',
  // Marge inférieure
  marginBottom: '20px',
};

/** Style des paragraphes de texte */
const text = {
  // Couleur du texte (gris moyen)
  color: '#444',
  // Taille de police
  fontSize: '16px',
  // Hauteur de ligne (espacement vertical entre les lignes)
  lineHeight: '24px',
  // Marge inférieure
  marginBottom: '20px',
};

/** Style du bouton de vérification (CTA - Call To Action) */
const button = {
  // Couleur de fond rouge (couleur principale du salon)
  backgroundColor: '#e53e3e',
  // Coins très arrondis (forme de pilule)
  borderRadius: '50px',
  // Couleur du texte (blanc)
  color: '#fff',
  // Affichage en ligne-bloc pour respecter le padding
  display: 'inline-block',
  // Taille de police
  fontSize: '16px',
  // Graisse du texte (gras)
  fontWeight: 'bold',
  // Marge supérieure
  marginTop: '10px',
  // Marge inférieure
  marginBottom: '20px',
  // Espacement intérieur (vertical, horizontal)
  padding: '12px 20px',
  // Suppression du soulignement du lien
  textDecoration: 'none',
  // Centrage du texte (avec assertion de type pour TypeScript)
  textAlign: 'center' as const,
};
