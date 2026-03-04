// ============================================================================
// sendEmail.ts - Service principal d'envoi d'emails via Nodemailer (SMTP Gmail)
// Ce fichier gère l'envoi de tous les emails transactionnels de l'application :
// - Vérification d'email à l'inscription
// - Réinitialisation de mot de passe
// - Confirmation de réservation
// - Notifications au staff
// ============================================================================

// Importation de la bibliothèque nodemailer pour l'envoi d'emails via le protocole SMTP
import nodemailer from 'nodemailer';
// Importation du template React pour l'email de confirmation de réservation (legacy VTC)
import BookingConfirmationEmail from '@/app/components/emails/BookingConfirmation';
// Importation du template React pour l'email envoyé après la fin d'un service
import ServiceCompletedEmail from '@/app/components/emails/ServiceCompletedEmail';
// Importation de la fonction render de React Email pour convertir les composants React en HTML brut
import { render } from '@react-email/render';
// Importation du template React pour la notification au chauffeur/staff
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
// Fonction fléchée qui crée un nouveau transporteur SMTP à chaque appel (pattern lazy)
const createTransporter = () => {
  // Récupération de l'adresse email SMTP depuis les variables d'environnement
  const user = process.env.EMAIL_SERVER_USER;
  // Récupération du mot de passe d'application Gmail depuis les variables d'environnement
  const pass = process.env.EMAIL_SERVER_PASSWORD;

  // Vérification que les deux identifiants SMTP sont bien définis
  if (!user || !pass) {
    // Affichage d'un message d'erreur si les identifiants manquent
    console.error(
      '❌ Variables d\'environnement EMAIL_SERVER_USER ou EMAIL_SERVER_PASSWORD manquantes.',
      'L\'envoi d\'email va échouer.'
    );
  }

  // Création et retour du transporteur SMTP avec la configuration pour Gmail
  return nodemailer.createTransport({
    // Adresse du serveur SMTP de Gmail
    host: 'smtp.gmail.com',
    // Port 587 pour la connexion TLS via STARTTLS (standard pour l'envoi sécurisé)
    port: 587,
    // false signifie utiliser STARTTLS (upgrade TLS après connexion initiale non chiffrée) au lieu de SSL direct
    secure: false,
    // Objet contenant les identifiants d'authentification SMTP
    auth: {
      // Adresse email Gmail utilisée pour l'authentification et l'envoi
      user: user,
      // Mot de passe d'application Gmail (généré dans les paramètres de sécurité Google)
      pass: pass,
    },
    // Configuration TLS pour la sécurité de la connexion
    tls: {
      // Désactivation de la vérification stricte des certificats (utile en développement avec certificats auto-signés)
      rejectUnauthorized: false,
    },
  });
};

// ============================================================================
// INTERFACE POUR LES OPTIONS D'EMAIL
// Définit la structure des données nécessaires pour envoyer un email
// ============================================================================

// Définition de l'interface TypeScript pour les options d'envoi d'email
interface EmailOptions {
  // Adresse email du destinataire (obligatoire)
  to: string;
  // Sujet / objet de l'email (obligatoire)
  subject: string;
  // Contenu HTML du corps de l'email, généré par les templates React (obligatoire)
  html: string;
  // Adresse de l'expéditeur (optionnel, utilise EMAIL_FROM par défaut si non fourni)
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
// Fonction asynchrone exportée qui envoie un email avec les options fournies
export async function sendEmail({ to, subject, html, from }: EmailOptions) {
  // Affichage d'un log de la tentative d'envoi avec le destinataire et le sujet pour le debugging
  console.log(`📧 Tentative d'envoi d'email à ${to} avec le sujet "${subject}"`);

  // Création d'un nouveau transporteur SMTP à chaque appel (pattern lazy pour les variables d'environnement)
  const transporter = createTransporter();

  // Construction de l'adresse expéditeur avec un système de fallback en cascade :
  // 1. Le paramètre 'from' passé en argument (priorité maximale)
  // 2. La variable d'environnement EMAIL_FROM
  // 3. Une valeur par défaut construite à partir de EMAIL_SERVER_USER
  const emailFrom =
    from ||
    process.env.EMAIL_FROM ||
    `CopHairstyle <${process.env.EMAIL_SERVER_USER || 'noreply@cophairstyle.com'}>`;

  // Envoi de l'email via le transporteur SMTP avec les options configurées
  const info = await transporter.sendMail({
    // Adresse de l'expéditeur déterminée par le fallback ci-dessus
    from: emailFrom,
    // Adresse du destinataire de l'email
    to,
    // Sujet de l'email affiché dans la boîte de réception
    subject,
    // Contenu HTML du corps de l'email
    html,
  });

  // Affichage d'un message de succès avec l'identifiant unique du message envoyé
  console.log('✅ Email envoyé avec succès:', info.messageId);

  // Vérification si l'email a été envoyé via un compte de test Ethereal (environnement de développement)
  // Ethereal est un service qui capture les emails sans les envoyer réellement
  if (info.messageId && info.messageId.includes('ethereal')) {
    // Affichage de l'URL de prévisualisation Ethereal pour consulter l'email capturé en ligne
    console.log(
      '📨 URL de prévisualisation:',
      nodemailer.getTestMessageUrl(info)
    );
  }

  // Retour des informations de l'email envoyé (messageId, envelope, etc.)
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
// Fonction asynchrone exportée qui envoie les emails de confirmation pour une réservation VTC
export async function sendBookingConfirmation(
  // Adresse email du client destinataire
  email: string,
  // Nom du client pour personnaliser l'email
  customerName: string,
  // Objet contenant toutes les données de la réservation
  booking: any
) {
  // Affichage dans la console de l'adresse email à qui la confirmation sera envoyée
  console.log(
    "Début de l'envoi d'email de confirmation de réservation à:",
    email
  );

  // Bloc try pour capturer les erreurs lors de l'envoi
  try {
    // Validation et nettoyage des données de réservation pour éviter les erreurs si certaines propriétés sont undefined
    const validatedBooking = {
      // Conversion de l'ID MongoDB (ObjectId) en chaîne de caractères, avec fallback sur chaîne vide
      _id: booking._id?.toString() || '',
      // Adresse de prise en charge du client, convertie en chaîne avec fallback
      pickupAddress: booking.pickupAddress?.toString() || '',
      // Adresse de destination du client, convertie en chaîne avec fallback
      dropoffAddress: booking.dropoffAddress?.toString() || '',
      // Date de la réservation, convertie en chaîne avec fallback
      date: booking.date?.toString() || '',
      // Heure de la réservation, convertie en chaîne avec fallback
      time: booking.time?.toString() || '',
      // Heure de début : utilise startTime si disponible, sinon time comme fallback
      startTime:
        booking.startTime?.toString() || booking.time?.toString() || '',
      // Détails du service : utilise les détails existants ou des valeurs par défaut
      serviceDetails: booking.serviceDetails || {
        // Nom du service par défaut
        name: 'Service de transport',
        // Prix par défaut converti en nombre, fallback sur 0
        price: Number(booking.price) || 0,
        // Durée par défaut en minutes
        duration: 60,
      },
      // Nombre de passagers converti en nombre, minimum 1
      passengers: Number(booking.passengers) || 1,
      // Prix de la course converti en nombre, fallback sur 0
      price: Number(booking.price) || 0,
      // Référence de la facture associée si elle existe, sinon null
      invoice: booking.invoice || null,
      // Notes ou instructions spéciales du client, chaîne vide par défaut
      notes: booking.notes || '',
      // Nom du client passé en paramètre de la fonction
      customerName: customerName,
      // Adresse email du client passée en paramètre de la fonction
      userEmail: email,
    };

    // Affichage des données validées dans la console pour le debugging
    console.log('Données de réservation validées:', validatedBooking);

    // Génération du contenu HTML de l'email client à partir du composant React BookingConfirmationEmail
    const clientEmailHtml = await render(
      // Appel du composant React avec les données validées de la réservation
      BookingConfirmationEmail({
        // Objet réservation validé et nettoyé
        booking: validatedBooking,
        // Nom du client avec fallback sur 'Client' si non défini
        customerName: customerName?.toString() || 'Client',
      })
    );

    // Envoi de l'email de confirmation au client via la fonction sendEmail
    await sendEmail({
      // Adresse email du client
      to: email,
      // Sujet de l'email de confirmation
      subject: 'Confirmation de votre réservation VTC',
      // Contenu HTML généré par le template React
      html: clientEmailHtml,
    });

    // Vérification si l'adresse email du staff/chauffeur est configurée dans les variables d'environnement
    if (process.env.STAFF_EMAIL) {
      // Affichage de l'adresse email du chauffeur pour le suivi
      console.log(
        'Envoi de la notification au chauffeur:',
        process.env.STAFF_EMAIL
      );

      // Génération du contenu HTML de l'email de notification staff à partir du composant React
      const driverEmailHtml = await render(
        // Appel du composant React DriverNotificationEmail avec les données validées
        DriverNotificationEmail({
          // Objet réservation validé passé au template
          booking: validatedBooking,
        })
      );

      // Envoi de la notification au staff/chauffeur
      await sendEmail({
        // Adresse email du staff récupérée depuis les variables d'environnement
        to: process.env.STAFF_EMAIL,
        // Sujet de la notification pour le chauffeur
        subject: 'Nouvelle réservation VTC à confirmer',
        // Contenu HTML généré par le template React
        html: driverEmailHtml,
      });

      // Affichage d'un message de confirmation de l'envoi au chauffeur
      console.log('Notification envoyée au chauffeur');
    // Si l'adresse email du staff n'est pas configurée
    } else {
      // Affichage d'un avertissement indiquant que la notification au chauffeur n'a pas été envoyée
      console.warn(
        "STAFF_EMAIL non configuré, impossible d'envoyer la notification au chauffeur"
      );
    }

    // Retour d'un objet indiquant le succès de l'opération
    return { success: true };
  // Bloc catch pour capturer les erreurs lors de l'envoi des emails
  } catch (error) {
    // Affichage de l'erreur dans la console pour le diagnostic
    console.error("Erreur lors de l'envoi des emails:", error);
    // Retour d'un objet indiquant l'échec avec les détails de l'erreur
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
// Fonction asynchrone exportée qui envoie un email de changement de statut au client
export async function sendBookingStatusEmail(
  // Objet contenant les données de la réservation
  booking: any,
  // Statut de la réservation : 'confirmed' (confirmée) ou 'cancelled' (annulée)
  status: 'confirmed' | 'cancelled'
) {
  // Affichage du type de statut et de l'adresse email du destinataire pour le suivi
  console.log(
    `📧 Début de l'envoi d'email de ${status} à:`,
    // Récupération de l'email : deux formats possibles selon la structure des données
    booking.userEmail || booking.user?.email
  );

  // Bloc try pour capturer les erreurs lors de l'envoi
  try {
    // Déclaration de la variable pour le sujet de l'email (initialisée vide)
    let subject = '';
    // Déclaration de la variable pour le contenu HTML de l'email (initialisée vide)
    let html = '';

    // Construction du contenu de l'email selon le statut de la réservation
    if (status === 'confirmed') {
      // Sujet de l'email pour une confirmation
      subject = 'Votre réservation a été confirmée';
      // Contenu HTML de l'email de confirmation avec les détails de la réservation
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
    // Si le statut est 'cancelled' (annulation)
    } else {
      // Sujet de l'email pour une annulation
      subject = 'Votre réservation a été annulée';
      // Contenu HTML de l'email d'annulation avec les détails de la réservation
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

    // Récupération de l'adresse email du destinataire (supporte deux formats de données différents)
    const emailTo = booking.userEmail || booking.user?.email;

    // Vérification que l'adresse email du destinataire a bien été trouvée
    if (!emailTo) {
      // Affichage d'un message d'erreur si aucune adresse email n'est disponible
      console.error("❌ Aucune adresse email trouvée pour l'envoi");
      // Retour d'un objet indiquant l'échec avec un message d'erreur descriptif
      return { success: false, error: 'Aucune adresse email trouvée' };
    }

    // Envoi de l'email via la fonction sendEmail centralisée
    const result = await sendEmail({
      // Adresse du destinataire
      to: emailTo,
      // Sujet de l'email (confirmé ou annulé)
      subject,
      // Contenu HTML du corps de l'email
      html,
    });

    // Vérification que l'envoi a réussi (result non null)
    if (result) {
      // Affichage d'un message de succès avec le statut et l'adresse du destinataire
      console.log(
        `✅ Email de ${status} envoyé avec succès à:`,
        emailTo
      );
      // Retour d'un objet indiquant le succès
      return { success: true };
    // Si l'envoi a échoué (result est null)
    } else {
      // Affichage d'un message d'erreur dans la console
      console.error(`❌ Échec de l'envoi de l'email de ${status}`);
      // Retour d'un objet indiquant l'échec avec un message d'erreur
      return { success: false, error: "Échec de l'envoi de l'email" };
    }
  // Bloc catch pour gérer les erreurs imprévues
  } catch (error) {
    // Affichage de l'erreur complète dans la console
    console.error(
      `❌ Erreur lors de l'envoi de l'email de ${status}:`,
      error
    );
    // Retour d'un objet indiquant l'échec avec les détails de l'erreur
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
// Fonction asynchrone exportée qui envoie un email de fin de service au client
export async function sendServiceCompletedEmail(
  // Adresse email du client destinataire
  email: string,
  // Nom du client pour personnaliser l'email
  customerName: string,
  // Objet contenant les données de la réservation terminée
  booking: any
) {
  // Affichage dans la console de l'adresse email du destinataire pour le suivi
  console.log("Début de l'envoi d'email de fin de service à:", email);

  // Bloc try pour capturer les erreurs lors de l'envoi
  try {
    // Validation et nettoyage des données de réservation pour éviter les erreurs avec des propriétés undefined
    const validatedBooking = {
      // ID de la réservation converti en chaîne, avec fallback sur chaîne vide
      _id: booking._id?.toString() || '',
      // Adresse de prise en charge convertie en chaîne avec fallback
      pickupAddress: booking.pickupAddress?.toString() || '',
      // Adresse de destination convertie en chaîne avec fallback
      dropoffAddress: booking.dropoffAddress?.toString() || '',
      // Date de la réservation convertie en chaîne avec fallback
      date: booking.date?.toString() || '',
      // Heure de la réservation convertie en chaîne avec fallback
      time: booking.time?.toString() || '',
      // Prix de la course converti en nombre, fallback sur 0
      price: Number(booking.price) || 0,
    };

    // Affichage des données validées dans la console pour le debugging
    console.log('Données de réservation validées:', validatedBooking);

    // Génération du contenu HTML de l'email à partir du composant React ServiceCompletedEmail
    const emailHtml = await render(
      // Appel du composant React avec les données validées
      ServiceCompletedEmail({
        // Objet réservation validé et nettoyé
        booking: validatedBooking,
        // Nom du client avec fallback sur 'Client' si non défini
        customerName: customerName?.toString() || 'Client',
      })
    );

    // Envoi de l'email via la fonction sendEmail centralisée
    const result = await sendEmail({
      // Adresse email du client destinataire
      to: email,
      // Sujet de l'email demandant un retour sur l'expérience
      subject: "Comment s'est passé votre trajet ?",
      // Contenu HTML généré par le template React
      html: emailHtml,
    });

    // Affichage d'un message de succès avec les détails de l'envoi
    console.log('Email de fin de service envoyé avec succès:', result);
    // Retour d'un objet indiquant le succès avec les données de l'envoi
    return { success: true, data: result };
  // Bloc catch pour capturer les erreurs lors de l'envoi
  } catch (error) {
    // Affichage de l'erreur dans la console pour le diagnostic
    console.error(
      "Erreur lors de l'envoi de l'email de fin de service:",
      error
    );
    // Retour d'un objet indiquant l'échec avec les détails de l'erreur
    return { success: false, error };
  }
}
