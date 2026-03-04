// Importation de React pour le support JSX
import React from 'react';
// Importation des composants React Email pour construire le template d'email HTML
import {
  Body,       // Composant pour le corps de l'email (<body>)
  Container,  // Composant conteneur centré avec largeur maximale
  Head,       // Composant pour l'en-tête HTML (<head>)
  Heading,    // Composant pour les titres (<h1>, <h2>, etc.)
  Html,       // Composant racine HTML de l'email (<html>)
  Link,       // Composant pour les liens hypertexte (<a>)
  Preview,    // Composant pour le texte de prévisualisation dans la boîte de réception
  Text,       // Composant pour les paragraphes de texte (<p>)
} from '@react-email/components';

// Interface TypeScript exportée définissant les propriétés attendues par le composant
export interface ResetPasswordEmailProps {
  resetUrl: string;  // URL de réinitialisation du mot de passe contenant le token unique
  userName: string;  // Nom de l'utilisateur pour personnaliser l'email
}

// Composant principal de l'email de réinitialisation du mot de passe
// Exporté en tant qu'expression de constante pour permettre l'export nommé et par défaut
export const ResetPasswordEmail = ({ resetUrl, userName }: ResetPasswordEmailProps) => {
  // Rendu JSX du template d'email
  return (
    // Balise racine HTML de l'email
    <Html>
      {/* En-tête HTML de l'email (métadonnées) */}
      <Head />
      {/* Texte de prévisualisation affiché dans la liste des emails du client de messagerie */}
      <Preview>Réinitialisation de votre mot de passe CopHairstyle</Preview>
      {/* Corps de l'email avec le style de fond principal gris clair */}
      <Body style={main}>
        {/* Conteneur principal centré avec fond blanc et coins arrondis */}
        <Container style={container}>
          {/* Titre principal de l'email */}
          <Heading style={h1}>Réinitialisation de votre mot de passe</Heading>
          {/* Salutation personnalisée avec le nom de l'utilisateur */}
          <Text style={text}>
            Bonjour {userName},
          </Text>
          {/* Message explicatif indiquant la raison de cet email */}
          <Text style={text}>
            Vous avez demandé la réinitialisation de votre mot de passe pour votre compte CopHairstyle. Cliquez sur le bouton ci-dessous pour définir un nouveau mot de passe.
          </Text>
          {/* Bouton/lien de réinitialisation pointant vers l'URL avec le token */}
          <Link href={resetUrl} style={button}>
            Réinitialiser mon mot de passe
          </Link>
          {/* Information sur la durée de validité du lien (1 heure) */}
          <Text style={text}>
            Ce lien de réinitialisation expirera dans 1 heure.
          </Text>
          {/* Message de sécurité au cas où l'utilisateur n'a pas fait la demande */}
          <Text style={text}>
            Si vous n&apos;avez pas demandé la réinitialisation de votre mot de passe, veuillez ignorer cet email ou contacter notre support si vous avez des inquiétudes.
          </Text>
          {/* Signature de l'email avec formule de politesse */}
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
export default ResetPasswordEmail;

// ============================================================================
// STYLES CSS-IN-JS POUR L'EMAIL
// ============================================================================

// Style principal du corps de l'email
const main = {
  backgroundColor: '#f5f5f5',  // Couleur de fond gris clair
  fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',  // Police système compatible
};

// Style du conteneur principal de l'email
const container = {
  margin: '0 auto',           // Centrage horizontal automatique
  padding: '40px 20px',       // Espacement intérieur (haut/bas 40px, gauche/droite 20px)
  backgroundColor: '#ffffff', // Fond blanc pour le contenu
  borderRadius: '5px',        // Coins légèrement arrondis
  maxWidth: '600px',          // Largeur maximale standard pour les emails
};

// Style du titre principal (h1)
const h1 = {
  color: '#333',           // Couleur de texte gris foncé
  fontSize: '24px',        // Taille de police du titre
  fontWeight: 'bold',      // Texte en gras
  marginBottom: '20px',   // Marge inférieure de 20px
};

// Style des paragraphes de texte standard
const text = {
  color: '#444',           // Couleur de texte gris moyen-foncé
  fontSize: '16px',        // Taille de police standard
  lineHeight: '24px',      // Hauteur de ligne de 24px pour la lisibilité
  marginBottom: '20px',   // Marge inférieure de 20px entre les paragraphes
};

// Style du bouton de réinitialisation (CTA - Call To Action)
const button = {
  backgroundColor: '#e53e3e',          // Fond rouge (couleur principale du salon)
  borderRadius: '50px',               // Coins très arrondis (forme de pilule)
  color: '#fff',                       // Texte blanc
  display: 'inline-block',            // Affichage en ligne-bloc pour respecter le padding
  fontSize: '16px',                    // Taille de police standard
  fontWeight: 'bold',                  // Texte en gras pour le bouton
  marginTop: '10px',                  // Marge supérieure de 10px
  marginBottom: '20px',              // Marge inférieure de 20px
  padding: '12px 20px',              // Espacement intérieur (vertical 12px, horizontal 20px)
  textDecoration: 'none',            // Suppression du soulignement du lien
  textAlign: 'center' as const,      // Centrage du texte (assertion TypeScript pour le type literal)
};
