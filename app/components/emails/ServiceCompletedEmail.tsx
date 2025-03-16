import {
  Body,
  Container,
  Head,
  Heading,
  Hr,
  Html,
  Link,
  Preview,
  Section,
  Text,
} from '@react-email/components';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

interface EmailProps {
  booking: {
    _id: string;
    pickupAddress: string;
    dropoffAddress: string;
    date: string;
    time: string;
    price: number;
  };
  customerName: string;
}

export default function ServiceCompletedEmail({
  booking,
  customerName,
}: EmailProps) {
  // Formatage de la date
  const formattedDate = format(
    new Date(`${booking.date}T${booking.time}`),
    "d MMMM yyyy 'à' HH'h'mm",
    { locale: fr }
  );

  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000';
  const reviewUrl = `${baseUrl}/review/${booking._id}`;
  const invoiceUrl = `${baseUrl}/account/invoices`;

  return (
    <Html>
      <Head />
      <Preview>Merci pour votre confiance ! Comment s'est passé votre trajet ?</Preview>
      <Body style={main}>
        <Container style={container}>
          <Heading style={h1}>Votre trajet est terminé</Heading>
          
          <Text style={text}>
            Bonjour {customerName},
          </Text>
          
          <Text style={text}>
            Nous espérons que votre trajet du {formattedDate} s'est bien passé. Votre avis est très important pour nous et nous aide à améliorer continuellement nos services.
          </Text>

          <Section style={section}>
            <Heading style={h2}>Détails du trajet</Heading>
            <Text style={detailText}>
              <strong>De :</strong> {booking.pickupAddress}
            </Text>
            <Text style={detailText}>
              <strong>À :</strong> {booking.dropoffAddress}
            </Text>
            <Text style={detailText}>
              <strong>Montant :</strong> {booking.price}€
            </Text>
          </Section>

          <Section style={buttonContainer}>
            <Link href={reviewUrl} style={button}>
              Laisser un avis
            </Link>
          </Section>

          <Hr style={hr} />

          <Text style={text}>
            Votre facture est disponible dans votre espace client. Vous pouvez la consulter et la télécharger à tout moment.
          </Text>

          <Section style={buttonContainer}>
            <Link href={invoiceUrl} style={secondaryButton}>
              Voir ma facture
            </Link>
          </Section>

          <Text style={footer}>
            Merci de votre confiance et à bientôt !<br />
            L'équipe CopHairStyle
          </Text>
        </Container>
      </Body>
    </Html>
  );
}

const main = {
  backgroundColor: '#f6f9fc',
  fontFamily:
    '-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,"Helvetica Neue",Ubuntu,sans-serif',
};

const container = {
  backgroundColor: '#ffffff',
  margin: '0 auto',
  padding: '40px 20px',
  borderRadius: '5px',
  maxWidth: '600px',
};

const h1 = {
  color: '#1a1a1a',
  fontSize: '24px',
  fontWeight: '600',
  lineHeight: '1.4',
  margin: '0 0 20px',
};

const h2 = {
  color: '#2d3748',
  fontSize: '20px',
  fontWeight: '600',
  lineHeight: '1.4',
  margin: '20px 0 10px',
};

const text = {
  color: '#4a5568',
  fontSize: '16px',
  lineHeight: '1.6',
  margin: '0 0 15px',
};

const detailText = {
  ...text,
  margin: '0 0 10px',
};

const section = {
  backgroundColor: '#f8fafc',
  padding: '20px',
  borderRadius: '5px',
  margin: '20px 0',
};

const buttonContainer = {
  textAlign: 'center' as const,
  margin: '30px 0',
};

const button = {
  backgroundColor: '#4F46E5',
  borderRadius: '5px',
  color: '#fff',
  display: 'inline-block',
  fontSize: '16px',
  fontWeight: 'bold',
  padding: '12px 24px',
  textDecoration: 'none',
  textAlign: 'center' as const,
};

const secondaryButton = {
  ...button,
  backgroundColor: '#475569',
};

const hr = {
  borderColor: '#e2e8f0',
  margin: '20px 0',
};

const footer = {
  color: '#718096',
  fontSize: '14px',
  lineHeight: '1.5',
  margin: '20px 0 0',
}; 