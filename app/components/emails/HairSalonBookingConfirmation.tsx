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
  Row,
  Column,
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
  };
  customerName: string;
  customerEmail: string;
  salonName: string;
  salonAddress: string;
  salonPhone: string;
  confirmationNumber: string;
}

const baseUrl = process.env.VERCEL_URL
  ? `https://${process.env.VERCEL_URL}`
  : 'http://localhost:3000';

export default function HairSalonBookingConfirmationEmail({
  booking,
  customerName,
  customerEmail,
  salonName,
  salonAddress,
  salonPhone,
  confirmationNumber,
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
    status: booking.status?.toString() || ''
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

  // Formatage du statut
  const statusText = 
    safeBooking.status === 'pending' ? 'En attente de confirmation' :
    safeBooking.status === 'confirmed' ? 'Confirmée' :
    safeBooking.status === 'cancelled' ? 'Annulée' : 'Non spécifié';

  return (
    <Html>
      <Head />
      <Preview>Votre réservation chez {salonName}</Preview>
      <Body style={main}>
        <Container style={container}>
          <Heading style={h1}>Réservation chez {salonName}</Heading>
          
          <Text style={text}>
            Bonjour {customerName},
          </Text>
          
          <Text style={text}>
            {safeBooking.status === 'pending' 
              ? "Nous avons bien reçu votre demande de réservation. Elle est actuellement en attente de confirmation par notre coiffeur. Vous recevrez un email dès que celle-ci sera confirmée."
              : safeBooking.status === 'confirmed'
              ? "Votre réservation a été confirmée par notre coiffeur. Nous vous attendons à l'heure indiquée."
              : "Votre réservation a été enregistrée."}
          </Text>

          <Section style={section}>
            <Heading style={h2}>Détails de votre réservation</Heading>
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
            <Text style={detailText}>
              <strong>Statut :</strong> {statusText}
            </Text>
            <Text style={detailText}>
              <strong>Numéro de réservation :</strong> {safeBooking._id}
            </Text>
          </Section>

          <Section style={informationTable}>
            <Row style={informationTableRow}>
              <Column style={informationTableColumn}>
                <Text style={informationTableLabel}>Adresse du salon</Text>
                <Text style={informationTableValue}>{salonAddress}</Text>
              </Column>
            </Row>
            
            <Row style={informationTableRow}>
              <Column style={informationTableColumn}>
                <Text style={informationTableLabel}>Téléphone</Text>
                <Text style={informationTableValue}>{salonPhone}</Text>
              </Column>
            </Row>
          </Section>

          <Section style={codeBox}>
            <Text style={confirmationTitle}>Numéro de confirmation</Text>
            <Text style={confirmationCode}>{confirmationNumber}</Text>
          </Section>

          <Hr style={hr} />

          {safeBooking.status === 'pending' ? (
            <Text style={text}>
              Notre coiffeur examinera votre demande dans les plus brefs délais. Vous serez notifié(e) par email de la confirmation ou du refus de votre réservation.
            </Text>
          ) : safeBooking.status === 'confirmed' ? (
            <Text style={text}>
              Nous vous attendons au salon à l'heure indiquée. Si vous avez besoin de modifier ou d'annuler votre réservation, veuillez nous contacter au moins 24 heures à l'avance.
            </Text>
          ) : null}

          <Text style={text}>
            Si vous avez des questions ou besoin d'informations supplémentaires, n'hésitez pas à nous contacter.
          </Text>

          <Text style={text}>
            À bientôt chez {salonName} !
          </Text>

          <Hr style={hr} />

          <Text style={footer}>
            © {new Date().getFullYear()} {salonName}. Tous droits réservés.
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

const footer = {
  color: '#a0aec0',
  fontSize: '14px',
  margin: '20px 0',
  textAlign: 'center' as const,
};

const informationTable = {
  backgroundColor: '#f9f9f9',
  padding: '20px',
  borderRadius: '5px',
  margin: '20px 0',
};

const informationTableRow = {
  margin: '8px 0',
};

const informationTableColumn = {
  width: '50%',
};

const informationTableLabel = {
  color: '#4a5568',
  fontSize: '16px',
  fontWeight: 'bold',
};

const informationTableValue = {
  color: '#4a5568',
  fontSize: '16px',
};

const codeBox = {
  backgroundColor: '#f9f9f9',
  padding: '20px',
  borderRadius: '5px',
  margin: '20px 0',
};

const confirmationTitle = {
  color: '#4a5568',
  fontSize: '16px',
  fontWeight: 'bold',
  margin: '8px 0',
};

const confirmationCode = {
  color: '#4a5568',
  fontSize: '16px',
}; 