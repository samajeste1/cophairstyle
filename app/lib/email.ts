import nodemailer from 'nodemailer';
import { render } from '@react-email/render';
import BookingConfirmationEmail from '../components/emails/BookingConfirmation';
import DriverNotificationEmail from '../components/emails/DriverNotification';
import HairSalonBookingConfirmationEmail from '../components/emails/HairSalonBookingConfirmation';
import HairSalonStaffNotificationEmail from '../components/emails/HairSalonStaffNotification';
import { BookingWithUser } from '../types/booking';
import { format } from 'date-fns';
import { salonInfo } from './config/info';

interface EmailOptions {
  to: string;
  subject: string;
  html: string;
  from?: string;
}

export async function sendEmail({ to, subject, html, from }: EmailOptions) {
  // Utiliser des valeurs par défaut si les variables d'environnement sont manquantes
  const emailServerHost = process.env.EMAIL_SERVER_HOST || 'smtp.gmail.com';
  const emailServerUser = process.env.EMAIL_SERVER_USER;
  const emailServerPassword = process.env.EMAIL_SERVER_PASSWORD;
  
  // Vérifier les informations d'authentification minimales
  if (!emailServerUser || !emailServerPassword) {
    console.error('Configuration email minimale manquante. Vérifiez vos variables d\'environnement EMAIL_SERVER_USER et EMAIL_SERVER_PASSWORD.');
    throw new Error('Configuration email manquante');
  }

  const transportConfig = {
    host: emailServerHost,
    port: Number(process.env.EMAIL_SERVER_PORT || 587),
    secure: process.env.EMAIL_SERVER_SECURE === 'true',
    auth: {
      user: emailServerUser,
      pass: emailServerPassword,
    },
  };

  console.log('Configuration du transporteur email:', {
    host: transportConfig.host,
    port: transportConfig.port,
    secure: transportConfig.secure,
    auth: { user: transportConfig.auth.user }
  });

  const transporter = nodemailer.createTransport(transportConfig);

  const mailOptions = {
    from: from || process.env.EMAIL_FROM || `CopHairstyle <${emailServerUser}>`,
    to,
    subject,
    html,
  };

  try {
    console.log('Tentative d\'envoi d\'email à:', to);
    const info = await transporter.sendMail(mailOptions);
    console.log('Email envoyé avec succès:', info.messageId);
    return info;
  } catch (error) {
    console.error('Erreur lors de l\'envoi de l\'email:', error);
    throw error;
  }
}

export async function sendConfirmationEmail(booking: BookingWithUser) {
  try {
    const { email, name } = booking.user;
    
    // Générer le HTML pour le client
    const clientEmailHtml = await render(BookingConfirmationEmail({
      booking,
      customerName: name || 'Client'
    }));

    // Envoyer l'email au client
    await sendEmail({
      to: email,
      subject: 'Confirmation de votre réservation',
      html: clientEmailHtml,
    });

    console.log('Email de confirmation envoyé au client:', email);

    // Envoyer l'email au chauffeur
    const driverEmailHtml = await render(DriverNotificationEmail({
      booking: booking as any
    }));

    await sendEmail({
      to: process.env.STAFF_EMAIL!,
      subject: 'Nouvelle demande de réservation',
      html: driverEmailHtml,
    });

    console.log('Email de notification envoyé au chauffeur:', process.env.STAFF_EMAIL);
  } catch (error) {
    console.error('Erreur lors de l\'envoi des emails:', error);
    throw error;
  }
}

// Fonction pour envoyer un email de confirmation au client
export async function sendBookingStatusEmail(booking: BookingWithUser, status: 'confirmed' | 'cancelled') {
  try {
    const { email, name } = booking.user;
    const subject = status === 'confirmed' 
      ? 'Votre réservation a été confirmée' 
      : 'Votre réservation a été annulée';
    
    const message = status === 'confirmed'
      ? `Votre réservation pour le ${format(new Date(booking.date), 'dd/MM/yyyy')} a été confirmée par notre chauffeur.`
      : `Votre réservation pour le ${format(new Date(booking.date), 'dd/MM/yyyy')} a malheureusement été annulée par notre chauffeur.`;

    await sendEmail({
      to: email,
      subject,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
          <h1 style="color: #1a1a1a;">${subject}</h1>
          <p style="color: #4a5568; font-size: 16px;">Bonjour ${name},</p>
          <p style="color: #4a5568; font-size: 16px;">${message}</p>
          ${status === 'cancelled' ? `
            <p style="color: #4a5568; font-size: 16px;">Le montant de votre réservation vous sera remboursé dans les plus brefs délais.</p>
          ` : ''}
          <p style="color: #4a5568; font-size: 16px;">Pour toute question, n'hésitez pas à nous contacter.</p>
          <p style="color: #718096; font-size: 14px; margin-top: 40px;">Cordialement,<br>L'équipe CopHairStyle</p>
        </div>
      `,
    });

    console.log(`Email de ${status} envoyé au client:`, email);
  } catch (error) {
    console.error('Erreur lors de l\'envoi de l\'email de statut:', error);
    throw error;
  }
}

// Fonction pour envoyer des emails de confirmation pour les réservations de salon de coiffure
export async function sendHairSalonBookingEmails(booking: any) {
  if (!booking || !booking.user || !booking.user.email) {
    console.error('Données de réservation invalides pour l\'envoi d\'emails');
    return false;
  }

  console.log('Préparation des emails pour la réservation:', booking._id);
  
  try {
    // Générer un numéro de confirmation unique
    const confirmationNumber = `${salonInfo.name.toUpperCase().replace(/\s/g, '')}-${new Date().getFullYear()}-${booking._id.toString().slice(-6)}`;

    // Envoyer l'email au client
    console.log('Préparation de l\'email pour le client:', booking.user.email);
    const clientEmailHtml = await render(HairSalonBookingConfirmationEmail({
      booking,
      customerName: booking.user.name || 'Client',
      customerEmail: booking.user.email,
      salonName: salonInfo.name,
      salonAddress: salonInfo.address,
      salonPhone: salonInfo.phoneDisplay,
      confirmationNumber
    }));

    await sendEmail({
      to: booking.user.email,
      subject: `Votre réservation chez ${salonInfo.name}`,
      html: clientEmailHtml,
    });

    console.log('Email de confirmation envoyé au client:', booking.user.email);

    // Vérifier que l'email du staff est défini
    if (!process.env.STAFF_EMAIL) {
      console.error('Email du staff non défini. Vérifiez la variable d\'environnement STAFF_EMAIL.');
      return false;
    }

    // Envoyer l'email au coiffeur
    console.log('Préparation de l\'email pour le coiffeur:', process.env.STAFF_EMAIL);
    const staffEmailHtml = await render(HairSalonStaffNotificationEmail({
      booking,
      customer: booking.user
    }));

    await sendEmail({
      to: process.env.STAFF_EMAIL,
      subject: `Nouvelle demande de réservation - ${salonInfo.name}`,
      html: staffEmailHtml,
    });

    console.log('Email de notification envoyé au coiffeur:', process.env.STAFF_EMAIL);
    
    return true;
  } catch (error) {
    console.error('Erreur lors de l\'envoi des emails de réservation:', error);
    return false;
  }
} 