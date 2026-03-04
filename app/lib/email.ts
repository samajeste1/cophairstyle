// Importation de la bibliothèque nodemailer pour l'envoi d'emails via le protocole SMTP
import nodemailer from 'nodemailer';
// Importation de la fonction render de React Email pour convertir les composants React en chaîne HTML
import { render } from '@react-email/render';
// Importation du template React pour l'email de confirmation de réservation (legacy VTC)
import BookingConfirmationEmail from '../components/emails/BookingConfirmation';
// Importation du template React pour la notification au chauffeur/staff (legacy VTC)
import DriverNotificationEmail from '../components/emails/DriverNotification';
// Importation du template React pour l'email de confirmation de réservation salon de coiffure
import HairSalonBookingConfirmationEmail from '../components/emails/HairSalonBookingConfirmation';
// Importation du template React pour la notification au staff du salon de coiffure
import HairSalonStaffNotificationEmail from '../components/emails/HairSalonStaffNotification';
// Importation du type TypeScript pour une réservation avec les données utilisateur associées
import { BookingWithUser } from '../types/booking';
// Importation de la fonction format de la bibliothèque date-fns pour formater les dates
import { format } from 'date-fns';
// Importation des informations du salon (nom, adresse, téléphone) depuis la configuration centralisée
import { salonInfo } from './config/info';

// Définition de l'interface TypeScript pour les options d'envoi d'email
interface EmailOptions {
  // Adresse email du destinataire (obligatoire)
  to: string;
  // Sujet / objet de l'email affiché dans la boîte de réception (obligatoire)
  subject: string;
  // Contenu HTML du corps de l'email (obligatoire)
  html: string;
  // Adresse de l'expéditeur (optionnel, une valeur par défaut sera utilisée si non fourni)
  from?: string;
}

// Fonction asynchrone exportée qui envoie un email avec les options fournies
export async function sendEmail({ to, subject, html, from }: EmailOptions) {
  // Récupération du serveur SMTP depuis les variables d'environnement avec fallback sur smtp.gmail.com
  const emailServerHost = process.env.EMAIL_SERVER_HOST || 'smtp.gmail.com';
  // Récupération de l'adresse email utilisée pour l'authentification SMTP
  const emailServerUser = process.env.EMAIL_SERVER_USER;
  // Récupération du mot de passe d'application Gmail pour l'authentification SMTP
  const emailServerPassword = process.env.EMAIL_SERVER_PASSWORD;

  // Vérification que les identifiants SMTP minimum sont définis
  if (!emailServerUser || !emailServerPassword) {
    // Affichage d'un message d'erreur détaillé dans la console si les identifiants manquent
    console.error('Configuration email minimale manquante. Vérifiez vos variables d\'environnement EMAIL_SERVER_USER et EMAIL_SERVER_PASSWORD.');
    // Lever une erreur pour interrompre l'envoi et notifier l'appelant
    throw new Error('Configuration email manquante');
  }

  // Construction de l'objet de configuration du transporteur SMTP
  const transportConfig = {
    // Adresse du serveur SMTP (Gmail par défaut)
    host: emailServerHost,
    // Port SMTP converti en nombre (587 par défaut pour TLS/STARTTLS)
    port: Number(process.env.EMAIL_SERVER_PORT || 587),
    // Mode sécurisé : true pour SSL direct (port 465), false pour STARTTLS (port 587)
    secure: process.env.EMAIL_SERVER_SECURE === 'true',
    // Objet contenant les identifiants d'authentification SMTP
    auth: {
      // Adresse email Gmail pour l'authentification
      user: emailServerUser,
      // Mot de passe d'application Gmail
      pass: emailServerPassword,
    },
  };

  // Affichage de la configuration du transporteur dans la console pour le debugging (sans le mot de passe)
  console.log('Configuration du transporteur email:', {
    // Serveur SMTP utilisé
    host: transportConfig.host,
    // Port SMTP utilisé
    port: transportConfig.port,
    // Mode sécurisé activé ou non
    secure: transportConfig.secure,
    // Affichage uniquement de l'adresse email (pas du mot de passe pour des raisons de sécurité)
    auth: { user: transportConfig.auth.user }
  });

  // Création du transporteur SMTP nodemailer avec la configuration définie ci-dessus
  const transporter = nodemailer.createTransport(transportConfig);

  // Construction de l'objet contenant les options de l'email à envoyer
  const mailOptions = {
    // Adresse de l'expéditeur avec fallback en cascade : from > EMAIL_FROM > valeur construite à partir de emailServerUser
    from: from || process.env.EMAIL_FROM || `CopHairstyle <${emailServerUser}>`,
    // Adresse du destinataire
    to,
    // Sujet de l'email
    subject,
    // Contenu HTML du corps de l'email
    html,
  };

  // Bloc try pour capturer les erreurs lors de l'envoi effectif de l'email
  try {
    // Affichage de l'adresse du destinataire dans la console pour le suivi
    console.log('Tentative d\'envoi d\'email à:', to);
    // Envoi de l'email via le transporteur SMTP et attente de la réponse
    const info = await transporter.sendMail(mailOptions);
    // Affichage de l'identifiant du message envoyé dans la console (confirmation de succès)
    console.log('Email envoyé avec succès:', info.messageId);
    // Retour des informations de l'email envoyé (messageId, envelope, etc.)
    return info;
  // Bloc catch pour gérer les erreurs d'envoi
  } catch (error) {
    // Affichage de l'erreur détaillée dans la console
    console.error('Erreur lors de l\'envoi de l\'email:', error);
    // Propagation de l'erreur vers l'appelant pour qu'il puisse la gérer
    throw error;
  }
}

// Fonction asynchrone exportée qui envoie les emails de confirmation pour une réservation (client + chauffeur)
export async function sendConfirmationEmail(booking: BookingWithUser) {
  // Bloc try pour capturer les erreurs lors de l'envoi des emails
  try {
    // Destructuration de l'objet user de la réservation pour extraire l'email et le nom du client
    const { email, name } = booking.user;

    // Génération du contenu HTML de l'email client à partir du composant React BookingConfirmationEmail
    const clientEmailHtml = await render(BookingConfirmationEmail({
      // Objet complet de la réservation passé au template
      booking,
      // Nom du client avec fallback sur 'Client' si non défini
      customerName: name || 'Client'
    }));

    // Envoi de l'email de confirmation au client
    await sendEmail({
      // Adresse email du client
      to: email,
      // Sujet de l'email de confirmation
      subject: 'Confirmation de votre réservation',
      // Contenu HTML généré par le template React
      html: clientEmailHtml,
    });

    // Affichage d'un message de confirmation dans la console avec l'adresse du client
    console.log('Email de confirmation envoyé au client:', email);

    // Génération du contenu HTML de l'email de notification pour le chauffeur/staff
    const driverEmailHtml = await render(DriverNotificationEmail({
      // Objet réservation casté en any pour compatibilité avec le template
      booking: booking as any
    }));

    // Envoi de la notification au chauffeur/staff via l'adresse définie dans STAFF_EMAIL
    await sendEmail({
      // Adresse email du staff (assertion non-null car vérifiée en amont)
      to: process.env.STAFF_EMAIL!,
      // Sujet de la notification pour le staff
      subject: 'Nouvelle demande de réservation',
      // Contenu HTML généré par le template React
      html: driverEmailHtml,
    });

    // Affichage d'un message de confirmation dans la console avec l'adresse du chauffeur
    console.log('Email de notification envoyé au chauffeur:', process.env.STAFF_EMAIL);
  // Bloc catch pour gérer les erreurs lors de l'envoi
  } catch (error) {
    // Affichage de l'erreur dans la console
    console.error('Erreur lors de l\'envoi des emails:', error);
    // Propagation de l'erreur vers l'appelant
    throw error;
  }
}

// Fonction asynchrone exportée qui envoie un email de changement de statut au client (confirmé ou annulé)
export async function sendBookingStatusEmail(booking: BookingWithUser, status: 'confirmed' | 'cancelled') {
  // Bloc try pour capturer les erreurs lors de l'envoi
  try {
    // Destructuration de l'objet user pour extraire l'email et le nom du client
    const { email, name } = booking.user;
    // Détermination du sujet de l'email selon le statut (confirmé ou annulé)
    const subject = status === 'confirmed'
      // Sujet pour une confirmation de réservation
      ? 'Votre réservation a été confirmée'
      // Sujet pour une annulation de réservation
      : 'Votre réservation a été annulée';

    // Construction du message principal de l'email selon le statut
    const message = status === 'confirmed'
      // Message pour une confirmation avec la date formatée en français (jj/mm/aaaa)
      ? `Votre réservation pour le ${format(new Date(booking.date), 'dd/MM/yyyy')} a été confirmée par notre chauffeur.`
      // Message pour une annulation avec la date formatée en français
      : `Votre réservation pour le ${format(new Date(booking.date), 'dd/MM/yyyy')} a malheureusement été annulée par notre chauffeur.`;

    // Envoi de l'email via la fonction sendEmail avec le contenu HTML inline
    await sendEmail({
      // Adresse email du client
      to: email,
      // Sujet de l'email (confirmé ou annulé)
      subject,
      // Contenu HTML inline de l'email avec styles CSS en ligne
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
          <!-- Titre de l'email reprenant le sujet -->
          <h1 style="color: #1a1a1a;">${subject}</h1>
          <!-- Message d'accueil personnalisé avec le nom du client -->
          <p style="color: #4a5568; font-size: 16px;">Bonjour ${name},</p>
          <!-- Message principal (confirmation ou annulation) -->
          <p style="color: #4a5568; font-size: 16px;">${message}</p>
          ${status === 'cancelled' ? `
            <!-- Message de remboursement affiché uniquement en cas d'annulation -->
            <p style="color: #4a5568; font-size: 16px;">Le montant de votre réservation vous sera remboursé dans les plus brefs délais.</p>
          ` : ''}
          <!-- Message invitant le client à contacter le salon pour toute question -->
          <p style="color: #4a5568; font-size: 16px;">Pour toute question, n'hésitez pas à nous contacter.</p>
          <!-- Signature de l'email avec le nom de l'équipe -->
          <p style="color: #718096; font-size: 14px; margin-top: 40px;">Cordialement,<br>L'équipe CopHairStyle</p>
        </div>
      `,
    });

    // Affichage d'un message de confirmation avec le statut et l'adresse du client
    console.log(`Email de ${status} envoyé au client:`, email);
  // Bloc catch pour gérer les erreurs
  } catch (error) {
    // Affichage de l'erreur dans la console
    console.error('Erreur lors de l\'envoi de l\'email de statut:', error);
    // Propagation de l'erreur vers l'appelant
    throw error;
  }
}

// Fonction asynchrone exportée qui envoie les emails de confirmation pour une réservation au salon de coiffure
export async function sendHairSalonBookingEmails(booking: any) {
  // Vérification que les données de réservation contiennent un utilisateur avec un email valide
  if (!booking || !booking.user || !booking.user.email) {
    // Affichage d'une erreur si les données sont invalides ou incomplètes
    console.error('Données de réservation invalides pour l\'envoi d\'emails');
    // Retour false pour indiquer l'échec
    return false;
  }

  // Affichage de l'identifiant de la réservation pour le suivi dans les logs
  console.log('Préparation des emails pour la réservation:', booking._id);

  // Bloc try pour capturer les erreurs lors de la génération et l'envoi des emails
  try {
    // Génération d'un numéro de confirmation unique : NOM_SALON-ANNEE-6_DERNIERS_CARACTERES_ID
    // Exemple : COPHAIRSTYLE-2026-abc123
    const confirmationNumber = `${salonInfo.name.toUpperCase().replace(/\s/g, '')}-${new Date().getFullYear()}-${booking._id.toString().slice(-6)}`;

    // Affichage de l'adresse email du client pour le suivi
    console.log('Préparation de l\'email pour le client:', booking.user.email);
    // Génération du contenu HTML de l'email client à partir du composant React HairSalonBookingConfirmationEmail
    const clientEmailHtml = await render(HairSalonBookingConfirmationEmail({
      // Objet complet de la réservation
      booking,
      // Nom du client avec fallback sur 'Client'
      customerName: booking.user.name || 'Client',
      // Adresse email du client
      customerEmail: booking.user.email,
      // Nom du salon récupéré depuis la configuration centralisée
      salonName: salonInfo.name,
      // Adresse physique du salon
      salonAddress: salonInfo.address,
      // Numéro de téléphone du salon au format d'affichage
      salonPhone: salonInfo.phoneDisplay,
      // Numéro de confirmation unique généré ci-dessus
      confirmationNumber
    }));

    // Envoi de l'email de confirmation au client
    await sendEmail({
      // Adresse email du client
      to: booking.user.email,
      // Sujet de l'email incluant le nom du salon
      subject: `Votre réservation chez ${salonInfo.name}`,
      // Contenu HTML généré par le template React
      html: clientEmailHtml,
    });

    // Affichage d'un message de confirmation de l'envoi au client
    console.log('Email de confirmation envoyé au client:', booking.user.email);

    // Vérification que l'adresse email du staff est définie dans les variables d'environnement
    if (!process.env.STAFF_EMAIL) {
      // Affichage d'une erreur si la variable STAFF_EMAIL n'est pas définie
      console.error('Email du staff non défini. Vérifiez la variable d\'environnement STAFF_EMAIL.');
      // Retour false car l'email au staff ne peut pas être envoyé
      return false;
    }

    // Affichage de l'adresse email du coiffeur/staff pour le suivi
    console.log('Préparation de l\'email pour le coiffeur:', process.env.STAFF_EMAIL);
    // Génération du contenu HTML de l'email de notification pour le staff/coiffeur
    const staffEmailHtml = await render(HairSalonStaffNotificationEmail({
      // Objet complet de la réservation
      booking,
      // Informations du client (objet user complet)
      customer: booking.user
    }));

    // Envoi de la notification au staff/coiffeur
    await sendEmail({
      // Adresse email du staff récupérée depuis les variables d'environnement
      to: process.env.STAFF_EMAIL,
      // Sujet de la notification incluant le nom du salon
      subject: `Nouvelle demande de réservation - ${salonInfo.name}`,
      // Contenu HTML généré par le template React
      html: staffEmailHtml,
    });

    // Affichage d'un message de confirmation de l'envoi au coiffeur
    console.log('Email de notification envoyé au coiffeur:', process.env.STAFF_EMAIL);

    // Retour true pour indiquer que tous les emails ont été envoyés avec succès
    return true;
  // Bloc catch pour gérer les erreurs
  } catch (error) {
    // Affichage de l'erreur dans la console
    console.error('Erreur lors de l\'envoi des emails de réservation:', error);
    // Retour false pour indiquer l'échec
    return false;
  }
}
