import nodemailer from 'nodemailer';
import { getBookingConfirmationTemplate } from './templates/bookingConfirmation';

// Créer le transporteur SMTP
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.GMAIL_USER,
    pass: process.env.GMAIL_APP_PASSWORD
  }
});

// Vérifier la configuration au démarrage
transporter.verify(function(error, success) {
  if (error) {
    console.log('Erreur de configuration SMTP:', error);
  } else {
    console.log('Serveur SMTP prêt à envoyer des emails');
  }
});

export async function sendBookingConfirmation(userEmail: string, customerName: string, booking: any) {
  try {
    console.log('Tentative d\'envoi d\'email à:', userEmail);

    const mailOptions = {
      from: process.env.GMAIL_USER,
      to: userEmail,
      subject: 'Confirmation de votre réservation VTC',
      html: getBookingConfirmationTemplate({ booking, customerName }),
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('Email envoyé avec succès:', info);
    return { success: true, info };
  } catch (error) {
    console.error('Erreur envoi email:', error);
    throw error;
  }
} 