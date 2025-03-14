import React from 'react';
import {
  Body,
  Container,
  Head,
  Heading,
  Html,
  Link,
  Preview,
  Text,
} from '@react-email/components';

export interface ResetPasswordEmailProps {
  resetUrl: string;
  userName: string;
}

export const ResetPasswordEmail = ({ resetUrl, userName }: ResetPasswordEmailProps) => {
  return (
    <Html>
      <Head />
      <Preview>Réinitialisation de votre mot de passe CopHairstyle</Preview>
      <Body style={main}>
        <Container style={container}>
          <Heading style={h1}>Réinitialisation de votre mot de passe</Heading>
          <Text style={text}>
            Bonjour {userName},
          </Text>
          <Text style={text}>
            Vous avez demandé la réinitialisation de votre mot de passe pour votre compte CopHairstyle. Cliquez sur le bouton ci-dessous pour définir un nouveau mot de passe.
          </Text>
          <Link href={resetUrl} style={button}>
            Réinitialiser mon mot de passe
          </Link>
          <Text style={text}>
            Ce lien de réinitialisation expirera dans 1 heure.
          </Text>
          <Text style={text}>
            Si vous n&apos;avez pas demandé la réinitialisation de votre mot de passe, veuillez ignorer cet email ou contacter notre support si vous avez des inquiétudes.
          </Text>
          <Text style={text}>
            Cordialement,<br />
            L&apos;équipe CopHairstyle
          </Text>
        </Container>
      </Body>
    </Html>
  );
};

export default ResetPasswordEmail;

// Styles
const main = {
  backgroundColor: '#f5f5f5',
  fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
};

const container = {
  margin: '0 auto',
  padding: '40px 20px',
  backgroundColor: '#ffffff',
  borderRadius: '5px',
  maxWidth: '600px',
};

const h1 = {
  color: '#333',
  fontSize: '24px',
  fontWeight: 'bold',
  marginBottom: '20px',
};

const text = {
  color: '#444',
  fontSize: '16px',
  lineHeight: '24px',
  marginBottom: '20px',
};

const button = {
  backgroundColor: '#e53e3e',
  borderRadius: '50px',
  color: '#fff',
  display: 'inline-block',
  fontSize: '16px',
  fontWeight: 'bold',
  marginTop: '10px',
  marginBottom: '20px',
  padding: '12px 20px',
  textDecoration: 'none',
  textAlign: 'center' as const,
}; 