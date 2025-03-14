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

interface VerificationEmailProps {
  verificationUrl: string;
  userName: string;
}

export const VerificationEmail = ({ verificationUrl, userName }: VerificationEmailProps) => {
  return (
    <Html>
      <Head />
      <Preview>Vérifiez votre adresse email pour CopHairstyle</Preview>
      <Body style={main}>
        <Container style={container}>
          <Heading style={h1}>Vérification de votre adresse email</Heading>
          <Text style={text}>
            Bonjour {userName},
          </Text>
          <Text style={text}>
            Merci d&apos;avoir créé un compte sur CopHairstyle. Pour activer votre compte et commencer à réserver vos courses, veuillez cliquer sur le bouton ci-dessous pour vérifier votre adresse email.
          </Text>
          <Link href={verificationUrl} style={button}>
            Vérifier mon adresse email
          </Link>
          <Text style={text}>
            Ce lien de vérification est valide pendant 24 heures. Si vous n&apos;avez pas créé de compte sur CopHairstyle, veuillez ignorer cet email.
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

export default VerificationEmail;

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