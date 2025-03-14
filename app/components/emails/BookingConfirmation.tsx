import {
  Body,
  Container,
  Head,
  Heading,
  Hr,
  Html,
  Preview,
  Section,
  Text,
} from '@react-email/components';
import { format, parse } from 'date-fns';
import { fr } from 'date-fns/locale';

interface EmailProps {
  booking: {
    _id: string;
    date: string;
    startTime: string;
    serviceDetails?: {
      name: string;
      price: number;
      duration: number;
    };
  };
  customerName: string;
}

export default function BookingConfirmationEmail({
  booking,
  customerName,
}: EmailProps) {
  // Validation des données
  const safeBooking = {
    _id: booking._id?.toString() || '',
    date: booking.date?.toString() || '',
    startTime: booking.startTime?.toString() || '',
    serviceDetails: {
      name: booking.serviceDetails?.name || 'Service de coiffure',
      price: Number(booking.serviceDetails?.price) || 0,
      duration: Number(booking.serviceDetails?.duration) || 60
    }
  };

  // Formatage de la date
  const formattedDate = format(
    parse(safeBooking.date, 'yyyy-MM-dd', new Date()),
    "EEEE d MMMM yyyy",
    { locale: fr }
  );

  // Formatage de l'heure
  const formattedTime = safeBooking.startTime.replace(':', 'h');

  return (
    <Html>
      <Head />
      <Preview>Confirmation de votre rendez-vous chez CopHairstyle</Preview>
      <Body style={main}>
        <Container style={container}>
          <Heading style={h1}>Votre rendez-vous est confirmé !</Heading>
          
          <Text style={text}>
            Bonjour {customerName},
          </Text>
          
          <Text style={text}>
            Nous avons bien reçu votre réservation et votre paiement. Votre rendez-vous chez CopHairstyle est maintenant confirmé.
          </Text>

          <Section style={section}>
            <Heading style={h2}>Détails de votre rendez-vous</Heading>
            <Text style={detailText}>
              <strong>Date :</strong> {formattedDate}
            </Text>
            <Text style={detailText}>
              <strong>Heure :</strong> {formattedTime}
            </Text>
            <Text style={detailText}>
              <strong>Service :</strong> {safeBooking.serviceDetails.name}
            </Text>
            <Text style={detailText}>
              <strong>Durée :</strong> {safeBooking.serviceDetails.duration} minutes
            </Text>
            <Text style={detailText}>
              <strong>Prix :</strong> {safeBooking.serviceDetails.price}€
            </Text>
            <Text style={detailText}>
              <strong>Numéro de réservation :</strong> {safeBooking._id}
            </Text>
          </Section>

          <Hr style={hr} />

          <Text style={text}>
            Nous vous attendons avec impatience à notre salon situé au 123 rue de la Coiffure, 75000 Paris.
          </Text>

          <Text style={text}>
            Si vous avez besoin d'annuler ou de modifier votre rendez-vous, merci de nous contacter au moins 24 heures à l'avance au 01 23 45 67 89.
          </Text>

          <Text style={footer}>
            Merci de votre confiance,<br />
            L'équipe CopHairstyle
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