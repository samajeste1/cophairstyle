import { formatDateFR, formatTimeFR } from '@/app/lib/utils/dateFormatter';

export function getBookingConfirmationTemplate({ booking, customerName }: { booking: any, customerName: string }) {
  const formattedDate = new Date(`${booking.date}T${booking.time}`).toLocaleDateString('fr-FR', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });

  return `
    <!DOCTYPE html>
    <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { color: #1a237e; font-size: 24px; margin-bottom: 20px; }
          .details { background-color: #f5f5f5; padding: 20px; border-radius: 8px; margin: 20px 0; }
          .button { background-color: #1a237e; color: white; padding: 12px 20px; text-decoration: none; border-radius: 4px; display: inline-block; margin: 20px 0; }
          .footer { color: #666; font-size: 14px; margin-top: 40px; }
        </style>
      </head>
      <body>
        <div class="container">
          <h1 class="header">Confirmation de Réservation</h1>
          
          <p>Bonjour ${customerName},</p>
          
          <p>Nous avons bien reçu votre réservation. Voici les détails :</p>

          <div class="details">
            <h2>Détails du trajet :</h2>
            <p><strong>Départ :</strong> ${booking.pickupAddress}</p>
            <p><strong>Arrivée :</strong> ${booking.dropoffAddress}</p>
            <p><strong>Date et heure :</strong> ${formattedDate}</p>
            <p><strong>Nombre de passagers :</strong> ${booking.passengers}</p>
          </div>

          <p>Notre chauffeur vous contactera quelques heures avant le départ.</p>

          <a href="${process.env.NEXT_PUBLIC_BASE_URL}/booking/status" class="button">
            Suivre ma réservation
          </a>

          <p class="footer">
            Si vous avez des questions, n'hésitez pas à nous contacter.
          </p>
        </div>
      </body>
    </html>
  `;
} 