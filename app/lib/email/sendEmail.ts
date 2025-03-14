import nodemailer from 'nodemailer';
import BookingConfirmationEmail from '@/app/components/emails/BookingConfirmation';
import ServiceCompletedEmail from '@/app/components/emails/ServiceCompletedEmail';
import { render } from '@react-email/render';
import DriverNotificationEmail from '@/app/components/emails/DriverNotification';

// Configuration pour Nodemailer avec Gmail
const transporter = nodemailer.createTransport({
  host: 'smtp.gmail.com',
  port: 587,
  secure: false, // TLS
  auth: {
    user: process.env.EMAIL_SERVER_USER,
    pass: process.env.EMAIL_SERVER_PASSWORD,
  },
  tls: {
    rejectUnauthorized: false // Accepter les certificats auto-signés
  }
});

// Vérifier la configuration au démarrage
transporter.verify(function(error, success) {
  if (error) {
    console.error('Erreur de configuration SMTP:', error);
  } else {
    console.log('Serveur SMTP prêt à envoyer des emails');
  }
});

// Interface pour les options d'email
interface EmailOptions {
  to: string;
  subject: string;
  html: string;
  from?: string;
}

// Fonction générique pour envoyer un email
export async function sendEmail({ to, subject, html, from }: EmailOptions) {
  try {
    console.log(`📧 Tentative d'envoi d'email à ${to} avec le sujet "${subject}"`);
    
    const emailFrom = from || process.env.EMAIL_FROM || `CopHairstyle <${process.env.EMAIL_SERVER_USER || 'noreply@cophairstyle.com'}>`;
    
    const info = await transporter.sendMail({
      from: emailFrom,
      to,
      subject,
      html,
    });

    console.log('✅ Email envoyé avec succès:', info.messageId);
    
    // Si c'est un compte de test Ethereal, afficher l'URL de prévisualisation
    if (info.messageId && info.messageId.includes('ethereal')) {
      console.log('📨 URL de prévisualisation:', nodemailer.getTestMessageUrl(info));
    }
    
    return info;
  } catch (error) {
    console.error('❌ Erreur lors de l\'envoi de l\'email:', error);
    // Ne pas propager l'erreur pour éviter de bloquer le processus
    return null;
  }
}

export async function sendBookingConfirmation(
  email: string,
  customerName: string,
  booking: any
) {
  console.log('Début de l\'envoi d\'email de confirmation de réservation à:', email);
  
  try {
    // Valider et nettoyer les données de réservation
    const validatedBooking = {
      _id: booking._id?.toString() || '',
      pickupAddress: booking.pickupAddress?.toString() || '',
      dropoffAddress: booking.dropoffAddress?.toString() || '',
      date: booking.date?.toString() || '',
      time: booking.time?.toString() || '',
      startTime: booking.startTime?.toString() || booking.time?.toString() || '',
      serviceDetails: booking.serviceDetails || {
        name: 'Service de transport',
        price: Number(booking.price) || 0,
        duration: 60
      },
      passengers: Number(booking.passengers) || 1,
      price: Number(booking.price) || 0,
      invoice: booking.invoice || null,
      notes: booking.notes || '',
      customerName: customerName,
      userEmail: email
    };

    console.log('Données de réservation validées:', validatedBooking);

    // Envoyer l'email au client
    const clientEmailHtml = await render(
      BookingConfirmationEmail({
        booking: validatedBooking,
        customerName: customerName?.toString() || 'Client'
      })
    );
    
    await sendEmail({
      to: email,
      subject: 'Confirmation de votre réservation VTC',
      html: clientEmailHtml,
    });

    // Envoyer l'email au chauffeur
    if (process.env.STAFF_EMAIL) {
      console.log('Envoi de la notification au chauffeur:', process.env.STAFF_EMAIL);
      
      const driverEmailHtml = await render(
        DriverNotificationEmail({
          booking: validatedBooking
        })
      );

      await sendEmail({
        to: process.env.STAFF_EMAIL,
        subject: 'Nouvelle réservation VTC à confirmer',
        html: driverEmailHtml,
      });

      console.log('Notification envoyée au chauffeur');
    } else {
      console.warn('STAFF_EMAIL non configuré, impossible d\'envoyer la notification au chauffeur');
    }

    return { success: true };
  } catch (error) {
    console.error('Erreur lors de l\'envoi des emails:', error);
    return { success: false, error };
  }
}

export async function sendBookingStatusEmail(booking: any, status: 'confirmed' | 'cancelled') {
  console.log(`📧 Début de l'envoi d'email de ${status} à:`, booking.userEmail || booking.user?.email);
  
  try {
    let subject = '';
    let html = '';
    
    if (status === 'confirmed') {
      subject = 'Votre réservation a été confirmée';
      html = `
        <h1>Réservation Confirmée</h1>
        <p>Bonjour,</p>
        <p>Votre réservation a été confirmée. Voici les détails :</p>
        <div>
          <p><strong>Date :</strong> ${booking.date}</p>
          <p><strong>Heure :</strong> ${booking.startTime}</p>
          <p><strong>Service :</strong> ${booking.serviceDetails?.name || 'Non spécifié'}</p>
        </div>
        <p>Nous vous attendons au salon!</p>
      `;
    } else {
      subject = 'Votre réservation a été annulée';
      html = `
        <h1>Réservation Annulée</h1>
        <p>Bonjour,</p>
        <p>Nous sommes désolés de vous informer que votre réservation a dû être annulée.</p>
        <div>
          <p><strong>Date :</strong> ${booking.date}</p>
          <p><strong>Heure :</strong> ${booking.startTime}</p>
          <p><strong>Service :</strong> ${booking.serviceDetails?.name || 'Non spécifié'}</p>
        </div>
        <p>N'hésitez pas à nous contacter pour plus d'informations ou pour réserver un nouveau rendez-vous.</p>
      `;
    }

    // Utiliser la fonction sendEmail centralisée
    const emailTo = booking.userEmail || booking.user?.email;
    if (!emailTo) {
      console.error('❌ Aucune adresse email trouvée pour l\'envoi');
      return { success: false, error: 'Aucune adresse email trouvée' };
    }
    
    const result = await sendEmail({
      to: emailTo,
      subject,
      html,
    });

    if (result) {
      console.log(`✅ Email de ${status} envoyé avec succès à:`, emailTo);
      return { success: true };
    } else {
      console.error(`❌ Échec de l'envoi de l'email de ${status}`);
      return { success: false, error: 'Échec de l\'envoi de l\'email' };
    }
  } catch (error) {
    console.error(`❌ Erreur lors de l'envoi de l'email de ${status}:`, error);
    return { success: false, error };
  }
}

export async function sendServiceCompletedEmail(
  email: string,
  customerName: string,
  booking: any
) {
  console.log('Début de l\'envoi d\'email de fin de service à:', email);
  
  try {
    // Valider et nettoyer les données de réservation
    const validatedBooking = {
      _id: booking._id?.toString() || '',
      pickupAddress: booking.pickupAddress?.toString() || '',
      dropoffAddress: booking.dropoffAddress?.toString() || '',
      date: booking.date?.toString() || '',
      time: booking.time?.toString() || '',
      price: Number(booking.price) || 0
    };

    console.log('Données de réservation validées:', validatedBooking);

    // Générer le HTML avec le composant React
    const emailHtml = await render(
      ServiceCompletedEmail({
        booking: validatedBooking,
        customerName: customerName?.toString() || 'Client'
      })
    );
    
    // Envoyer l'email
    const result = await sendEmail({
      to: email,
      subject: 'Comment s\'est passé votre trajet ?',
      html: emailHtml,
    });

    console.log('Email de fin de service envoyé avec succès:', result);
    return { success: true, data: result };
  } catch (error) {
    console.error('Erreur lors de l\'envoi de l\'email de fin de service:', error);
    return { success: false, error };
  }
} 