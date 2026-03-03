// ============================================================================
// sendEmail.ts - Service principal d'envoi d'emails via Nodemailer (SMTP Gmail)
// Ce fichier gère l'envoi de tous les emails transactionnels de l'application :
// - Vérification d'email à l'inscription
// - Réinitialisation de mot de passe
// - Confirmation de réservation
// - Notifications au staff
// ============================================================================

// Importation de nodemailer pour l'envoi d'emails via SMTP
import nodemailer from 'nodemailer';
// Importation des templates d'emails React pour les réservations
import BookingConfirmationEmail from '@/app/components/emails/BookingConfirmation';
// Importation du template d'email pour la fin de service
import ServiceCompletedEmail from '@/app/components/emails/ServiceCompletedEmail';
// Importation de la fonction render pour convertir les composants React en HTML
import { render } from '@react-email/render';
// Importation du template de notification chauffeur/staff
import DriverNotificationEmail from '@/app/components/emails/DriverNotification';

// ============================================================================
// CRÉATION DU TRANSPORTEUR SMTP
// IMPORTANT : Le transporteur est créé de manière "lazy" (à la demande) via
// une fonction, et NON au chargement du module. Cela garantit que les variables
// d'environnement sont bien disponibles au moment de la création, ce qui est
// essentiel dans un environnement serverless comme Next.js API Routes.
// ============================================================================

/**
 * Crée et retourne un transporteur SMTP configuré pour Gmail.
 * Le transporteur est recréé à chaque appel pour garantir que les
 * variables d'environnement sont correctement lues.
 * @returns {nodemailer.Transporter} Le transporteur SMTP configuré
 */
const createTransporter = () => {
  // Récupération des identifiants SMTP depuis les variables d'environnement
  const user = process.env.EMAIL_SERVER_USER;
  const pass = process.env.EMAIL_SERVER_PASSWORD;

  // Vérification que les identifiants SMTP sont bien configurés
  if (!user || !pass) {
    // Log d'avertissement si les identifiants manquent
    console.error(
      '❌ Variables d\'environnement EMAIL_SERVER_USER ou EMAIL_SERVER_PASSWORD manquantes.',
      'L\'envoi d\'email va échouer.'
    );
  }

  // Création et retour du transporteur SMTP avec la configuration Gmail
  return nodemailer.createTransport({
    // Serveur SMTP de Gmail
    host: 'smtp.gmail.com',
    // Port 587 pour TLS (STARTTLS) - port standard pour l'envoi sécurisé
    port: 587,
    // false = utiliser STARTTLS (upgrade TLS après connexion), pas SSL direct
    secure: false,
    // Identifiants d'authentification SMTP
    auth: {
      // Adresse Gmail utilisée pour l'envoi
      user: user,
      // Mot de passe d'application Gmail (pas le mot de passe du compte)
      pass: pass,
    },
    // Configuration TLS pour la connexion sécurisée
    tls: {
      // Accepter les certificats auto-signés (utile en développement)
      rejectUnauthorized: false,
    },
  });
};

// ============================================================================
// INTERFACE POUR LES OPTIONS D'EMAIL
// Définit la structure des données nécessaires pour envoyer un email
// ============================================================================

/** Interface définissant les paramètres requis pour envoyer un email */
interface EmailOptions {
  /** Adresse email du destinataire */
  to: string;
  /** Sujet/objet de l'email */
  subject: string;
  /** Contenu HTML de l'email (généré par les templates React) */
  html: string;
  /** Adresse de l'expéditeur (optionnel, utilise EMAIL_FROM par défaut) */
  from?: string;
}

// ============================================================================
// FONCTION GÉNÉRIQUE D'ENVOI D'EMAIL
// C'est la fonction centrale utilisée par toutes les routes de l'application
// pour envoyer des emails (inscription, réinitialisation, réservation, etc.)
// ============================================================================

/**
 * Envoie un email via le transporteur SMTP Gmail.
 * Cette fonction crée un nouveau transporteur à chaque appel pour garantir
 * que les variables d'environnement sont correctement lues.
 *
 * @param {EmailOptions} options - Les options de l'email (destinataire, sujet, contenu HTML)
 * @returns {Promise<object>} Les informations de l'email envoyé (messageId, etc.)
 * @throws {Error} Propage l'erreur si l'envoi échoue (pour que l'appelant puisse gérer)
 */
export async function sendEmail({ to, subject, html, from }: EmailOptions) {
  // Log de la tentative d'envoi pour le debugging
  console.log(`📧 Tentative d'envoi d'email à ${to} avec le sujet "${subject}"`);

  // Création d'un nouveau transporteur SMTP à chaque envoi
  // Cela garantit que les variables d'environnement sont à jour
  const transporter = createTransporter();

  // Construction de l'adresse expéditeur avec fallback en cascade :
  // 1. Paramètre 'from' passé en argument
  // 2. Variable d'environnement EMAIL_FROM
  // 3. Valeur par défaut construite à partir de EMAIL_SERVER_USER
  const emailFrom =
    from ||
    process.env.EMAIL_FROM ||
    `CopHairstyle <${process.env.EMAIL_SERVER_USER || 'noreply@cophairstyle.com'}>`;

  // Envoi de l'email via le transporteur SMTP
  const info = await transporter.sendMail({
    // Adresse de l'expéditeur
    from: emailFrom,
    // Adresse du destinataire
    to,
    // Sujet de l'email
    subject,
    // Contenu HTML du corps de l'email
    html,
  });

  // Log de succès avec l'identifiant du message
  console.log('✅ Email envoyé avec succès:', info.messageId);

  // Si c'est un compte de test Ethereal, afficher l'URL de prévisualisation
  // Ethereal est un service de test qui capture les emails sans les envoyer
  if (info.messageId && info.messageId.includes('ethereal')) {
    console.log(
      '📨 URL de prévisualisation:',
      nodemailer.getTestMessageUrl(info)
    );
  }

  // Retourner les informations de l'email envoyé
  return info;
}

// ============================================================================
// ENVOI D'EMAIL DE CONFIRMATION DE RÉSERVATION (VTC - Legacy)
// Envoie un email de confirmation au client et une notification au chauffeur/staff
// ============================================================================

/**
 * Envoie les emails de confirmation de réservation VTC.
 * Envoie deux emails : un au client et un au staff/chauffeur.
 *
 * @param {string} email - Adresse email du client
 * @param {string} customerName - Nom du client
 * @param {object} booking - Données de la réservation
 * @returns {Promise<{success: boolean}>} Résultat de l'envoi
 */
export async function sendBookingConfirmation(
  email: string,
  customerName: string,
  booking: any
) {
  // Log du début de l'envoi
  console.log(
    "Début de l'envoi d'email de confirmation de réservation à:",
    email
  );

  try {
    // Validation et nettoyage des données de réservation
    // Cela évite les erreurs si certaines propriétés sont undefined
    const validatedBooking = {
      // Conversion de l'ID en string (peut être un ObjectId MongoDB)
      _id: booking._id?.toString() || '',
      // Adresse de prise en charge
      pickupAddress: booking.pickupAddress?.toString() || '',
      // Adresse de destination
      dropoffAddress: booking.dropoffAddress?.toString() || '',
      // Date de la réservation
      date: booking.date?.toString() || '',
      // Heure de la réservation
      time: booking.time?.toString() || '',
      // Heure de début (fallback sur time si startTime n'existe pas)
      startTime:
        booking.startTime?.toString() || booking.time?.toString() || '',
      // Détails du service (nom, prix, durée)
      serviceDetails: booking.serviceDetails || {
        name: 'Service de transport',
        price: Number(booking.price) || 0,
        duration: 60,
      },
      // Nombre de passagers (minimum 1)
      passengers: Number(booking.passengers) || 1,
      // Prix de la course
      price: Number(booking.price) || 0,
      // Facture associée (si existante)
      invoice: booking.invoice || null,
      // Notes ou instructions spéciales
      notes: booking.notes || '',
      // Nom du client
      customerName: customerName,
      // Email du client
      userEmail: email,
    };

    // Log des données validées pour le debugging
    console.log('Données de réservation validées:', validatedBooking);

    // Génération du HTML de l'email client à partir du composant React
    const clientEmailHtml = await render(
      BookingConfirmationEmail({
        booking: validatedBooking,
        customerName: customerName?.toString() || 'Client',
      })
    );

    // Envoi de l'email de confirmation au client
    await sendEmail({
      to: email,
      subject: 'Confirmation de votre réservation VTC',
      html: clientEmailHtml,
    });

    // Envoi de la notification au chauffeur/staff si l'email est configuré
    if (process.env.STAFF_EMAIL) {
      // Log de l'envoi au chauffeur
      console.log(
        'Envoi de la notification au chauffeur:',
        process.env.STAFF_EMAIL
      );

      // Génération du HTML de l'email staff à partir du composant React
      const driverEmailHtml = await render(
        DriverNotificationEmail({
          booking: validatedBooking,
        })
      );

      // Envoi de la notification au staff/chauffeur
      await sendEmail({
        to: process.env.STAFF_EMAIL,
        subject: 'Nouvelle réservation VTC à confirmer',
        html: driverEmailHtml,
      });

      // Confirmation de l'envoi au chauffeur
      console.log('Notification envoyée au chauffeur');
    } else {
      // Avertissement si STAFF_EMAIL n'est pas configuré dans .env
      console.warn(
        "STAFF_EMAIL non configuré, impossible d'envoyer la notification au chauffeur"
      );
    }

    // Retour succès
    return { success: true };
  } catch (error) {
    // Log de l'erreur en cas d'échec
    console.error("Erreur lors de l'envoi des emails:", error);
    // Retour échec avec l'erreur
    return { success: false, error };
  }
}

// ============================================================================
// ENVOI D'EMAIL DE STATUT DE RÉSERVATION (CONFIRMATION/ANNULATION)
// Envoie un email au client pour l'informer du changement de statut
// ============================================================================

/**
 * Envoie un email informant le client du changement de statut de sa réservation.
 *
 * @param {object} booking - Données de la réservation
 * @param {'confirmed' | 'cancelled'} status - Nouveau statut de la réservation
 * @returns {Promise<{success: boolean}>} Résultat de l'envoi
 */
export async function sendBookingStatusEmail(
  booking: any,
  status: 'confirmed' | 'cancelled'
) {
  // Log du début de l'envoi avec le statut
  console.log(
    `📧 Début de l'envoi d'email de ${status} à:`,
    booking.userEmail || booking.user?.email
  );

  try {
    // Variables pour le sujet et le contenu HTML de l'email
    let subject = '';
    let html = '';

    // Construction du contenu selon le statut
    if (status === 'confirmed') {
      // Email de confirmation de réservation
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
      // Email d'annulation de réservation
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

    // Récupération de l'adresse email du destinataire (deux formats possibles)
    const emailTo = booking.userEmail || booking.user?.email;

    // Vérification que l'adresse email existe
    if (!emailTo) {
      // Log d'erreur si aucune adresse email trouvée
      console.error("❌ Aucune adresse email trouvée pour l'envoi");
      // Retour échec
      return { success: false, error: 'Aucune adresse email trouvée' };
    }

    // Envoi de l'email via la fonction sendEmail centralisée
    const result = await sendEmail({
      to: emailTo,
      subject,
      html,
    });

    // Vérification du résultat de l'envoi
    if (result) {
      // Log de succès
      console.log(
        `✅ Email de ${status} envoyé avec succès à:`,
        emailTo
      );
      return { success: true };
    } else {
      // Log d'échec
      console.error(`❌ Échec de l'envoi de l'email de ${status}`);
      return { success: false, error: "Échec de l'envoi de l'email" };
    }
  } catch (error) {
    // Log de l'erreur complète
    console.error(
      `❌ Erreur lors de l'envoi de l'email de ${status}:`,
      error
    );
    // Retour échec avec l'erreur
    return { success: false, error };
  }
}

// ============================================================================
// ENVOI D'EMAIL DE FIN DE SERVICE
// Envoie un email au client après la fin d'une prestation
// ============================================================================

/**
 * Envoie un email au client après la fin du service pour recueillir son avis.
 *
 * @param {string} email - Adresse email du client
 * @param {string} customerName - Nom du client
 * @param {object} booking - Données de la réservation terminée
 * @returns {Promise<{success: boolean, data?: object}>} Résultat de l'envoi
 */
export async function sendServiceCompletedEmail(
  email: string,
  customerName: string,
  booking: any
) {
  // Log du début de l'envoi
  console.log("Début de l'envoi d'email de fin de service à:", email);

  try {
    // Validation et nettoyage des données de réservation
    const validatedBooking = {
      // ID de la réservation converti en string
      _id: booking._id?.toString() || '',
      // Adresse de prise en charge
      pickupAddress: booking.pickupAddress?.toString() || '',
      // Adresse de destination
      dropoffAddress: booking.dropoffAddress?.toString() || '',
      // Date de la réservation
      date: booking.date?.toString() || '',
      // Heure de la réservation
      time: booking.time?.toString() || '',
      // Prix de la course
      price: Number(booking.price) || 0,
    };

    // Log des données validées
    console.log('Données de réservation validées:', validatedBooking);

    // Génération du HTML de l'email à partir du composant React
    const emailHtml = await render(
      ServiceCompletedEmail({
        booking: validatedBooking,
        customerName: customerName?.toString() || 'Client',
      })
    );

    // Envoi de l'email via la fonction centralisée
    const result = await sendEmail({
      to: email,
      subject: "Comment s'est passé votre trajet ?",
      html: emailHtml,
    });

    // Log de succès
    console.log('Email de fin de service envoyé avec succès:', result);
    // Retour succès avec les données de l'envoi
    return { success: true, data: result };
  } catch (error) {
    // Log de l'erreur
    console.error(
      "Erreur lors de l'envoi de l'email de fin de service:",
      error
    );
    // Retour échec avec l'erreur
    return { success: false, error };
  }
}
