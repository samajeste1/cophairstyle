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
    user: {
      name: string;
      email: string;
      phone?: string;
    };
    paymentMethod: string;
    paymentStatus: string;
  };
}

export default function StaffNotificationEmail({
  booking,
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
    },
    user: {
      name: booking.user?.name || 'Client',
      email: booking.user?.email || 'Non spécifié',
      phone: booking.user?.phone || 'Non spécifié'
    },
    paymentMethod: booking.paymentMethod || 'Non spécifié',
    paymentStatus: booking.paymentStatus || 'pending'
  };

  // Formatage de la date
  const formattedDate = format(
    parse(safeBooking.date, 'yyyy-MM-dd', new Date()),
    "EEEE d MMMM yyyy",
    { locale: fr }
  );

  // Formatage de l'heure
  const formattedTime = safeBooking.startTime.replace(':', 'h');

  // Formatage du statut de paiement
  const paymentStatusText = {
    'paid': 'Payé',
    'pending': 'En attente',
    'failed': 'Échoué'
  }[safeBooking.paymentStatus] || safeBooking.paymentStatus;

  // Formatage de la méthode de paiement
  const paymentMethodText = {
    'card': 'Carte bancaire',
    'cash': 'Espèces',
    'transfer': 'Virement bancaire'
  }[safeBooking.paymentMethod] || safeBooking.paymentMethod;

  return (
    <Html>
      <Head />
      <Preview>Nouvelle réservation chez CopHairstyle</Preview>
      <Body style={main}>
        <Container style={container}>
          <Heading style={h1}>Nouvelle réservation</Heading>
          
          <Text style={text}>
            Une nouvelle réservation a été effectuée chez CopHairstyle.
          </Text>

          <Section style={section}>
            <Heading style={h2}>Détails du rendez-vous</Heading>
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
              <strong>Méthode de paiement :</strong> {paymentMethodText}
            </Text>
            <Text style={detailText}>
              <strong>Statut du paiement :</strong> {paymentStatusText}
            </Text>
            <Text style={detailText}>
              <strong>Numéro de réservation :</strong> {safeBooking._id}
            </Text>
          </Section>

          <Hr style={hr} />

          <Section style={section}>
            <Heading style={h2}>Informations client</Heading>
            <Text style={detailText}>
              <strong>Nom :</strong> {safeBooking.user.name}
            </Text>
            <Text style={detailText}>
              <strong>Email :</strong> {safeBooking.user.email}
            </Text>
            <Text style={detailText}>
              <strong>Téléphone :</strong> {safeBooking.user.phone}
            </Text>
          </Section>

          <Text style={text}>
            Connectez-vous au tableau de bord pour gérer cette réservation.
          </Text>

          <Text style={footer}>
            Notification automatique - CopHairstyle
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