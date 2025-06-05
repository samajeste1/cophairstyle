import nodemailer from 'nodemailer';
import { render } from '@react-email/render';
import BookingConfirmationEmail from '@/app/components/emails/BookingConfirmation';
import DriverNotificationEmail from '@/app/components/emails/DriverNotification';
import HairSalonBookingConfirmationEmail from '@/app/components/emails/HairSalonBookingConfirmation';
import HairSalonStaffNotificationEmail from '@/app/components/emails/HairSalonStaffNotification';
import ServiceCompletedEmail from '@/app/components/emails/ServiceCompletedEmail';
import { format } from 'date-fns';
import { salonInfo } from '../config/info';

// Configuration pour Nodemailer avec Gmail
const createTransporter = () => {
  console.log('Création du transporteur SMTP avec les paramètres suivants:');
  console.log(`- Host: ${process.env.EMAIL_SERVER_HOST || 'smtp.gmail.com'}`);
  console.log(`- Port: ${process.env.EMAIL_SERVER_PORT || '587'}`);
  console.log(`- Secure: ${process.env.EMAIL_SERVER_SECURE === 'true'}`);
  console.log(`- User: ${process.env.EMAIL_SERVER_USER}`);
  console.log(`- Password: ${process.env.EMAIL_SERVER_PASSWORD ? '******' : 'Non défini'}`);
  
  // Utiliser un transporteur de test en développement si aucune configuration n'est fournie
  if (!process.env.EMAIL_SERVER_USER || !process.env.EMAIL_SERVER_PASSWORD) {
    console.log('⚠️ Aucune configuration email trouvée, utilisation du transporteur de test');
    return nodemailer.createTransport({
      host: 'smtp.ethereal.email',
      port: 587,
      secure: false,
      auth: {
        user: 'ethereal.user@ethereal.email',
        pass: 'ethereal_pass',
      },
    });
  }
  
  return nodemailer.createTransport({
    host: process.env.EMAIL_SERVER_HOST || 'smtp.gmail.com',
    port: Number(process.env.EMAIL_SERVER_PORT || 587),
    secure: process.env.EMAIL_SERVER_SECURE === 'true',
    auth: {
      user: process.env.EMAIL_SERVER_USER,
      pass: process.env.EMAIL_SERVER_PASSWORD,
    },
    tls: {
      rejectUnauthorized: false // Accepter les certificats auto-signés
    },
    debug: true, // Activer le mode debug pour voir les logs détaillés
  });
};

// Vérifier la configuration au démarrage
const verifyTransporter = async () => {
  try {
    const transporter = createTransporter();
    const verified = await transporter.verify();
    if (verified) {
      console.log('✅ Serveur SMTP prêt à envoyer des emails');
    }
    return transporter;
  } catch (error) {
    console.error('❌ Erreur de configuration SMTP:', error);
    return null;
  }
};

// Créer un compte de test Ethereal pour les tests d'envoi d'email
export async function createTestAccount() {
  try {
    const testAccount = await nodemailer.createTestAccount();
    console.log('Compte de test Ethereal créé:');
    console.log(`- User: ${testAccount.user}`);
    console.log(`- Pass: ${testAccount.pass}`);
    console.log(`- SMTP Host: ${testAccount.smtp.host}`);
    console.log(`- SMTP Port: ${testAccount.smtp.port}`);
    
    return testAccount;
  } catch (error) {
    console.error('Erreur lors de la création du compte de test:', error);
    return null;
  }
}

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
    
    // Créer un nouveau transporteur pour chaque envoi
    const transporter = createTransporter();
    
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

// Fonction pour tester l'envoi d'email
export async function testEmailSending() {
  try {
    console.log('🧪 Test d\'envoi d\'email...');
    
    // Créer un compte de test si nécessaire
    let testAccount = null;
    if (!process.env.EMAIL_SERVER_USER || !process.env.EMAIL_SERVER_PASSWORD) {
      testAccount = await createTestAccount();
    }
    
    const result = await sendEmail({
      to: process.env.STAFF_EMAIL || 'test@example.com',
      subject: 'Test d\'envoi d\'email depuis CopHairstyle',
      html: '<h1>Test d\'envoi d\'email</h1><p>Si vous recevez cet email, la configuration SMTP fonctionne correctement.</p>',
    });
    
    if (result) {
      console.log('✅ Test d\'envoi d\'email réussi');
      return true;
    } else {
      console.error('❌ Test d\'envoi d\'email échoué');
      return false;
    }
  } catch (error) {
    console.error('❌ Erreur lors du test d\'envoi d\'email:', error);
    return false;
  }
}

// Fonction pour envoyer des emails de confirmation pour les réservations de salon de coiffure
export async function sendHairSalonBookingEmails(booking: any) {
  if (!booking || !booking.user || !booking.user.email) {
    console.error('❌ Données de réservation invalides pour l\'envoi d\'emails');
    return false;
  }

  console.log('📧 Préparation des emails pour la réservation:', booking._id);
  console.log('📋 Détails de la réservation:', {
    id: booking._id,
    date: booking.date,
    startTime: booking.startTime,
    endTime: booking.endTime,
    service: booking.serviceDetails?.name,
    user: {
      name: booking.user.name,
      email: booking.user.email
    }
  });
  
  try {
    // Générer un numéro de confirmation unique
    const confirmationNumber = `${salonInfo.name.toUpperCase().replace(/\s/g, '')}-${new Date().getFullYear()}-${booking._id.toString().slice(-6)}`;

    // Envoyer l'email au client
    console.log('📧 Préparation de l\'email pour le client:', booking.user.email);
    const clientEmailHtml = render(HairSalonBookingConfirmationEmail({
      booking,
      customerName: booking.user.name || 'Client',
      customerEmail: booking.user.email,
      salonName: salonInfo.name,
      salonAddress: salonInfo.address,
      salonPhone: salonInfo.phoneDisplay,
      confirmationNumber
    }));

    const clientEmailResult = await sendEmail({
      to: booking.user.email,
      subject: `Confirmation de votre rendez-vous - ${format(new Date(booking.date), 'dd/MM/yyyy')} à ${booking.startTime}`,
      html: await clientEmailHtml,
    });

    // Envoyer l'email au staff
    const staffEmail = process.env.STAFF_EMAIL;
    let staffEmailResult = null;
    
    if (staffEmail) {
      console.log('📧 Préparation de l\'email pour le staff:', staffEmail);
      const staffEmailHtml = render(HairSalonStaffNotificationEmail({
        booking,
        customer: {
          name: booking.user.name || 'Client',
          email: booking.user.email
        }
      }));

      staffEmailResult = await sendEmail({
        to: staffEmail,
        subject: `Nouvelle réservation - ${format(new Date(booking.date), 'dd/MM/yyyy')} à ${booking.startTime}`,
        html: await staffEmailHtml,
      });
    } else {
      console.warn('⚠️ Email du staff non configuré, notification non envoyée');
    }

    // Considérer l'envoi comme réussi si au moins l'email client a été envoyé
    return !!clientEmailResult;
  } catch (error) {
    console.error('❌ Erreur lors de l\'envoi des emails de réservation:', error);
    return false;
  }
}

// Fonction pour mettre à jour les disponibilités après une réservation réussie
export async function updateAvailabilityAfterBooking(booking: any) {
  try {
    // Importer les modèles nécessaires
    const mongoose = require('mongoose');
    const Availability = mongoose.models.Availability || mongoose.model('Availability', require('@/app/models/Availability').schema);
    
    // Convertir la date en début et fin de journée
    const date = new Date(booking.date);
    const dayStart = new Date(date);
    dayStart.setHours(0, 0, 0, 0);
    
    const dayEnd = new Date(date);
    dayEnd.setHours(23, 59, 59, 999);
    
    // Récupérer la disponibilité pour cette date
    const availability = await Availability.findOne({
      date: {
        $gte: dayStart,
        $lt: dayEnd
      }
    });
    
    if (!availability) {
      console.log('Aucune disponibilité trouvée pour la date:', booking.date);
      return false;
    }
    
    // Fonction pour convertir une heure au format HH:MM en minutes
    const timeToMinutes = (time: string) => {
      const [hours, minutes] = time.split(':').map(Number);
      return hours * 60 + minutes;
    };
    
    // Récupérer les minutes de début et de fin de la réservation
    const bookingStartMinutes = timeToMinutes(booking.startTime);
    
    // Utiliser la durée du service pour calculer l'heure de fin réelle
    // Si la durée du service est disponible dans serviceDetails, l'utiliser
    // Sinon, utiliser l'heure de fin spécifiée dans la réservation
    let bookingEndMinutes;
    if (booking.serviceDetails && booking.serviceDetails.duration) {
      bookingEndMinutes = bookingStartMinutes + booking.serviceDetails.duration;
    } else {
      bookingEndMinutes = timeToMinutes(booking.endTime);
    }
    
    console.log(`Mise à jour des disponibilités pour la réservation: ${booking.startTime} à ${booking.endTime} (durée: ${booking.serviceDetails?.duration || 'non spécifiée'} minutes)`);
    console.log(`Plage horaire à bloquer: ${bookingStartMinutes} à ${bookingEndMinutes} minutes`);
    
    // Mettre à jour les créneaux qui se chevauchent avec la réservation
    let updated = false;
    
    availability.timeSlots.forEach((slot: any) => {
      const slotStartMinutes = timeToMinutes(slot.startTime);
      const slotEndMinutes = timeToMinutes(slot.endTime);
      
      // Vérifier si ce créneau chevauche la réservation
      const overlaps = (
        (slotStartMinutes < bookingEndMinutes && slotEndMinutes > bookingStartMinutes) || // Chevauchement général
        (slotStartMinutes === bookingStartMinutes) || // Même heure de début
        (slotEndMinutes === bookingEndMinutes) // Même heure de fin
      );
      
      if (overlaps) {
        console.log(`Créneau ${slot.startTime}-${slot.endTime} chevauche la réservation - marqué comme indisponible`);
        slot.isBooked = true;
        updated = true;
      }
    });
    
    if (updated) {
      await availability.save();
      console.log('Disponibilités mises à jour après réservation pour la date:', booking.date);
      return true;
    }
    
    return false;
  } catch (error) {
    console.error('Erreur lors de la mise à jour des disponibilités:', error);
    return false;
  }
}

// Fonction pour libérer les créneaux après l'annulation d'une réservation
export async function releaseAvailabilityAfterCancellation(booking: any) {
  try {
    // Importer les modèles nécessaires
    const mongoose = require('mongoose');
    const Availability = mongoose.models.Availability || mongoose.model('Availability', require('@/app/models/Availability').schema);
    
    // Convertir la date en début et fin de journée
    const date = new Date(booking.date);
    const dayStart = new Date(date);
    dayStart.setHours(0, 0, 0, 0);
    
    const dayEnd = new Date(date);
    dayEnd.setHours(23, 59, 59, 999);
    
    // Récupérer la disponibilité pour cette date
    const availability = await Availability.findOne({
      date: {
        $gte: dayStart,
        $lt: dayEnd
      }
    });
    
    if (!availability) {
      console.log('Aucune disponibilité trouvée pour la date:', booking.date);
      return false;
    }
    
    // Fonction pour convertir une heure au format HH:MM en minutes
    const timeToMinutes = (time: string) => {
      const [hours, minutes] = time.split(':').map(Number);
      return hours * 60 + minutes;
    };
    
    // Récupérer les minutes de début et de fin de la réservation
    const bookingStartMinutes = timeToMinutes(booking.startTime);
    
    // Utiliser la durée du service pour calculer l'heure de fin réelle
    // Si la durée du service est disponible dans serviceDetails, l'utiliser
    // Sinon, utiliser l'heure de fin spécifiée dans la réservation
    let bookingEndMinutes;
    if (booking.serviceDetails && booking.serviceDetails.duration) {
      bookingEndMinutes = bookingStartMinutes + booking.serviceDetails.duration;
    } else {
      bookingEndMinutes = timeToMinutes(booking.endTime);
    }
    
    console.log(`Libération des créneaux pour la réservation annulée: ${booking.startTime} à ${booking.endTime} (durée: ${booking.serviceDetails?.duration || 'non spécifiée'} minutes)`);
    console.log(`Plage horaire à libérer: ${bookingStartMinutes} à ${bookingEndMinutes} minutes`);
    
    // Mettre à jour les créneaux qui se chevauchent avec la réservation
    let updated = false;
    
    availability.timeSlots.forEach((slot: any) => {
      const slotStartMinutes = timeToMinutes(slot.startTime);
      const slotEndMinutes = timeToMinutes(slot.endTime);
      
      // Vérifier si ce créneau chevauche la réservation
      const overlaps = (
        (slotStartMinutes < bookingEndMinutes && slotEndMinutes > bookingStartMinutes) || // Chevauchement général
        (slotStartMinutes === bookingStartMinutes) || // Même heure de début
        (slotEndMinutes === bookingEndMinutes) // Même heure de fin
      );
      
      if (overlaps) {
        console.log(`Créneau ${slot.startTime}-${slot.endTime} chevauche la réservation annulée - marqué comme disponible`);
        slot.isBooked = false;
        updated = true;
      }
    });
    
    if (updated) {
      await availability.save();
      console.log('Disponibilités mises à jour après annulation pour la date:', booking.date);
      return true;
    }
    
    return false;
  } catch (error) {
    console.error('Erreur lors de la mise à jour des disponibilités après annulation:', error);
    return false;
  }
}

// Exporter toutes les fonctions de sendEmail.ts
export * from './sendEmail'; 