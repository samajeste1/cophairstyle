import {
  Body,
  Container,
  Head,
  Heading,
  Html,
  Preview,
  Text,
  Section,
  Row,
  Column,
} from '@react-email/components';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

interface DriverNotificationEmailProps {
  booking: {
    _id: string;
    pickupAddress: string;
    dropoffAddress: string;
    date: string;
    time: string;
    passengers: number;
    price: number;
    notes?: string;
    customerName?: string;
    userEmail?: string;
  };
}

export default function DriverNotificationEmail({ booking }: DriverNotificationEmailProps) {
  const formattedDate = format(new Date(booking.date), 'EEEE d MMMM yyyy', { locale: fr });

  return (
    <Html>
      <Head />
      <Preview>Nouvelle réservation VTC à confirmer</Preview>
      <Body style={main}>
        <Container style={container}>
          <Heading style={h1}>Nouvelle Réservation à Confirmer</Heading>
          
          <Section style={section}>
            <Heading style={h2}>Détails de la Course</Heading>
            
            <Row style={row}>
              <Column>
                <Text style={label}>Client :</Text>
                <Text style={text}>{booking.customerName || 'Non spécifié'}</Text>
                <Text style={text}>{booking.userEmail || 'Email non spécifié'}</Text>
              </Column>
            </Row>

            <Row style={row}>
              <Column>
                <Text style={label}>Date :</Text>
                <Text style={text}>{formattedDate}</Text>
              </Column>
              <Column>
                <Text style={label}>Heure :</Text>
                <Text style={text}>{booking.time}</Text>
              </Column>
            </Row>

            <Row style={row}>
              <Column>
                <Text style={label}>Départ :</Text>
                <Text style={text}>{booking.pickupAddress}</Text>
              </Column>
            </Row>

            <Row style={row}>
              <Column>
                <Text style={label}>Arrivée :</Text>
                <Text style={text}>{booking.dropoffAddress}</Text>
              </Column>
            </Row>

            <Row style={row}>
              <Column>
                <Text style={label}>Passagers :</Text>
                <Text style={text}>{booking.passengers}</Text>
              </Column>
              <Column>
                <Text style={label}>Prix :</Text>
                <Text style={text}>{booking.price}€</Text>
              </Column>
            </Row>

            {booking.notes && (
              <Row style={row}>
                <Column>
                  <Text style={label}>Notes :</Text>
                  <Text style={text}>{booking.notes}</Text>
                </Column>
              </Row>
            )}
          </Section>

          <Section style={section}>
            <Text style={text}>
              Veuillez vous connecter à votre tableau de bord pour confirmer ou refuser cette réservation.
            </Text>
            <Text style={text}>
              ID de réservation : {booking._id}
            </Text>
          </Section>
        </Container>
      </Body>
    </Html>
  );
}

const main = {
  backgroundColor: '#f6f9fc',
  fontFamily: '-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,"Helvetica Neue",Ubuntu,sans-serif',
};

const container = {
  backgroundColor: '#ffffff',
  margin: '0 auto',
  padding: '20px 0 48px',
  marginBottom: '64px',
};

const section = {
  padding: '24px',
  border: 'solid 1px #dedede',
  borderRadius: '5px',
  margin: '20px',
};

const h1 = {
  color: '#1d1c1d',
  fontSize: '36px',
  fontWeight: '700',
  margin: '30px 20px',
  padding: '0',
  textAlign: 'center' as const,
};

const h2 = {
  color: '#1d1c1d',
  fontSize: '24px',
  fontWeight: '600',
  margin: '0 0 20px',
};

const label = {
  color: '#1d1c1d',
  fontSize: '16px',
  fontWeight: '600',
  margin: '8px 0',
};

const text = {
  color: '#484848',
  fontSize: '16px',
  margin: '8px 0 24px',
};

const row = {
  margin: '8px 0',
}; 