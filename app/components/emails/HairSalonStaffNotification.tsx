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
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

interface EmailProps {
  booking: {
    _id: string;
    date: string;
    startTime: string;
    endTime: string;
    serviceDetails: {
      name: string;
      duration: number;
      price: number;
    };
    paymentMethod: string;
    status: string;
    notes?: string;
  };
  customer: {
    name: string;
    email: string;
    image?: string;
  };
}

export default function HairSalonStaffNotificationEmail({
  booking,
  customer,
}: EmailProps) {
  // Validation des données
  const safeBooking = {
    _id: booking._id?.toString() || '',
    date: booking.date?.toString() || '',
    startTime: booking.startTime?.toString() || '',
    endTime: booking.endTime?.toString() || '',
    serviceDetails: {
      name: booking.serviceDetails?.name?.toString() || '',
      duration: Number(booking.serviceDetails?.duration) || 0,
      price: Number(booking.serviceDetails?.price) || 0
    },
    paymentMethod: booking.paymentMethod?.toString() || '',
    status: booking.status?.toString() || '',
    notes: booking.notes?.toString() || ''
  };

  const safeCustomer = {
    name: customer.name?.toString() || '',
    email: customer.email?.toString() || '',
    image: customer.image?.toString() || ''
  };

  // Formatage de la date
  const formattedDate = format(
    new Date(safeBooking.date),
    "EEEE d MMMM yyyy",
    { locale: fr }
  );

  // Formatage du mode de paiement
  const paymentMethodText = 
    safeBooking.paymentMethod === 'cash' ? 'Espèces' :
    safeBooking.paymentMethod === 'card' ? 'Carte bancaire' :
    safeBooking.paymentMethod === 'paypal' ? 'PayPal' : 'Non spécifié';

  return (
    <Html>
      <Head />
      <Preview>Nouvelle demande de réservation - CopHairstyle</Preview>
      <Body style={main}>
        <Container style={container}>
          <Heading style={h1}>Nouvelle demande de réservation</Heading>
          
          <Text style={text}>
            Un client a fait une demande de réservation pour un service de coiffure.
          </Text>

          <Section style={section}>
            <Heading style={h2}>Détails de la réservation</Heading>
            <Text style={detailText}>
              <strong>Client :</strong> {safeCustomer.name} ({safeCustomer.email})
            </Text>
            <Text style={detailText}>
              <strong>Service :</strong> {safeBooking.serviceDetails.name}
            </Text>
            <Text style={detailText}>
              <strong>Date :</strong> {formattedDate}
            </Text>
            <Text style={detailText}>
              <strong>Horaire :</strong> {safeBooking.startTime} - {safeBooking.endTime}
            </Text>
            <Text style={detailText}>
              <strong>Durée :</strong> {safeBooking.serviceDetails.duration} minutes
            </Text>
            <Text style={detailText}>
              <strong>Prix :</strong> {safeBooking.serviceDetails.price}€
            </Text>
            <Text style={detailText}>
              <strong>Mode de paiement :</strong> {paymentMethodText}
            </Text>
            {safeBooking.notes && (
              <Text style={detailText}>
                <strong>Notes du client :</strong> {safeBooking.notes}
              </Text>
            )}
            <Text style={detailText}>
              <strong>Numéro de réservation :</strong> {safeBooking._id}
            </Text>
          </Section>

          <Hr style={hr} />

          <Text style={text}>
            Connectez-vous au tableau de bord pour confirmer ou refuser cette réservation.
          </Text>

          <Text style={actionText}>
            <a href={`${process.env.NEXT_PUBLIC_APP_URL}/dashboard`} style={actionLink}>
              Accéder au tableau de bord
            </a>
          </Text>

          <Hr style={hr} />

          <Text style={footer}>
            © {new Date().getFullYear()} CopHairstyle. Tous droits réservés.
          </Text>
        </Container>
      </Body>
    </Html>
  );
}

// Styles
const main = {
  backgroundColor: '#f5f5f5',
  fontFamily: 'Arial, sans-serif',
};

const container = {
  margin: '0 auto',
  padding: '20px',
  backgroundColor: '#ffffff',
  maxWidth: '600px',
};

const h1 = {
  color: '#e53e3e',
  fontSize: '24px',
  fontWeight: 'bold',
  margin: '30px 0',
  padding: '0',
  textAlign: 'center' as const,
};

const h2 = {
  color: '#1a202c',
  fontSize: '20px',
  fontWeight: 'bold',
  margin: '20px 0',
  padding: '0',
};

const text = {
  color: '#4a5568',
  fontSize: '16px',
  lineHeight: '24px',
  margin: '16px 0',
};

const detailText = {
  color: '#4a5568',
  fontSize: '16px',
  lineHeight: '24px',
  margin: '8px 0',
};

const section = {
  backgroundColor: '#f9f9f9',
  padding: '20px',
  borderRadius: '5px',
  margin: '20px 0',
};

const hr = {
  borderColor: '#e2e8f0',
  margin: '20px 0',
};

const actionText = {
  textAlign: 'center' as const,
  margin: '30px 0',
};

const actionLink = {
  backgroundColor: '#e53e3e',
  color: '#ffffff',
  padding: '12px 20px',
  borderRadius: '5px',
  textDecoration: 'none',
  fontWeight: 'bold',
  display: 'inline-block',
};

const footer = {
  color: '#a0aec0',
  fontSize: '14px',
  margin: '20px 0',
  textAlign: 'center' as const,
}; 