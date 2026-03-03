// ============================================================================
// email/index.ts - Service d'envoi d'emails pour les réservations salon
// Ce fichier gère l'envoi d'emails spécifiques aux réservations de coiffure :
// - Confirmation de réservation (client + staff)
// - Test d'envoi d'email
// - Gestion des disponibilités après réservation/annulation
// Il utilise Nodemailer avec SMTP Gmail et les templates React Email.
// ============================================================================

// Importation de nodemailer pour l'envoi d'emails via SMTP
import nodemailer from 'nodemailer';
// Importation de la fonction render pour convertir les composants React en HTML
import { render } from '@react-email/render';
// Importation des templates d'emails React
import BookingConfirmationEmail from '@/app/components/emails/BookingConfirmation';
import DriverNotificationEmail from '@/app/components/emails/DriverNotification';
import HairSalonBookingConfirmationEmail from '@/app/components/emails/HairSalonBookingConfirmation';
import HairSalonStaffNotificationEmail from '@/app/components/emails/HairSalonStaffNotification';
import ServiceCompletedEmail from '@/app/components/emails/ServiceCompletedEmail';
// Importation de la fonction format de date-fns pour formater les dates
import { format } from 'date-fns';
// Importation des informations du salon (nom, adresse, téléphone)
import { salonInfo } from '../config/info';

// ============================================================================
// CRÉATION DU TRANSPORTEUR SMTP
// Le transporteur est créé de manière "lazy" (à la demande) via une fonction.
// Cela garantit que les variables d'environnement sont disponibles au moment
// de la création, ce qui est essentiel dans un environnement serverless.
// ============================================================================

/**
 * Crée et retourne un nouveau transporteur SMTP.
 * Si les identifiants Gmail ne sont pas configurés, utilise un transporteur
 * de test Ethereal qui capture les emails sans les envoyer réellement.
 *
 * @returns {nodemailer.Transporter} Le transporteur SMTP configuré
 */
const createTransporter = () => {
  // Log des paramètres de configuration pour le debugging
  console.log('Création du transporteur SMTP avec les paramètres suivants:');
  console.log(`- Host: ${process.env.EMAIL_SERVER_HOST || 'smtp.gmail.com'}`);
  console.log(`- Port: ${process.env.EMAIL_SERVER_PORT || '587'}`);
  console.log(`- Secure: ${process.env.EMAIL_SERVER_SECURE === 'true'}`);
  console.log(`- User: ${process.env.EMAIL_SERVER_USER}`);
  console.log(`- Password: ${process.env.EMAIL_SERVER_PASSWORD ? '******' : 'Non défini'}`);

  // Si aucune configuration email n'est fournie, utiliser Ethereal (service de test)
  if (!process.env.EMAIL_SERVER_USER || !process.env.EMAIL_SERVER_PASSWORD) {
    // Avertissement dans les logs
    console.log('⚠️ Aucune configuration email trouvée, utilisation du transporteur de test');
    // Retour d'un transporteur Ethereal (les emails ne sont pas réellement envoyés)
    return nodemailer.createTransport({
      // Serveur SMTP de test Ethereal
      host: 'smtp.ethereal.email',
      // Port standard pour TLS
      port: 587,
      // Pas de SSL direct
      secure: false,
      // Identifiants de test (non fonctionnels par défaut)
      auth: {
        user: 'ethereal.user@ethereal.email',
        pass: 'ethereal_pass',
      },
    });
  }

  // Création du transporteur SMTP réel avec les identifiants Gmail
  return nodemailer.createTransport({
    // Serveur SMTP (Gmail par défaut, configurable via EMAIL_SERVER_HOST)
    host: process.env.EMAIL_SERVER_HOST || 'smtp.gmail.com',
    // Port SMTP (587 par défaut pour TLS/STARTTLS)
    port: Number(process.env.EMAIL_SERVER_PORT || 587),
    // Mode sécurisé (false = STARTTLS, true = SSL direct)
    secure: process.env.EMAIL_SERVER_SECURE === 'true',
    // Identifiants d'authentification SMTP
    auth: {
      // Adresse email Gmail
      user: process.env.EMAIL_SERVER_USER,
      // Mot de passe d'application Gmail
      pass: process.env.EMAIL_SERVER_PASSWORD,
    },
    // Configuration TLS
    tls: {
      // Accepter les certificats auto-signés (utile en développement)
      rejectUnauthorized: false,
    },
    // Activer le mode debug pour voir les logs détaillés SMTP
    debug: true,
  });
};

// ============================================================================
// VÉRIFICATION DU TRANSPORTEUR SMTP
// Teste la connexion SMTP au démarrage pour détecter les erreurs de config
// ============================================================================

/**
 * Vérifie que la configuration SMTP est correcte en testant la connexion.
 * Utile au démarrage de l'application pour détecter les erreurs de config.
 *
 * @returns {Promise<nodemailer.Transporter | null>} Le transporteur vérifié ou null si erreur
 */
const verifyTransporter = async () => {
  try {
    // Création du transporteur SMTP
    const transporter = createTransporter();
    // Vérification de la connexion SMTP (test d'authentification)
    const verified = await transporter.verify();
    // Si la vérification réussit, log de confirmation
    if (verified) {
      console.log('✅ Serveur SMTP prêt à envoyer des emails');
    }
    // Retourne le transporteur vérifié
    return transporter;
  } catch (error) {
    // Log de l'erreur de configuration SMTP
    console.error('❌ Erreur de configuration SMTP:', error);
    // Retourne null pour indiquer que le transporteur n'est pas fonctionnel
    return null;
  }
};

// ============================================================================
// CRÉATION D'UN COMPTE DE TEST ETHEREAL
// Ethereal est un service de test qui capture les emails sans les envoyer
// Utile pour tester l'envoi d'emails en développement
// ============================================================================

/**
 * Crée un compte de test Ethereal pour tester l'envoi d'emails.
 * Les emails envoyés via ce compte sont capturés et consultables en ligne.
 *
 * @returns {Promise<object | null>} Le compte de test créé ou null si erreur
 */
export async function createTestAccount() {
  try {
    // Création d'un compte de test via l'API Ethereal
    const testAccount = await nodemailer.createTestAccount();
    // Log des identifiants du compte de test
    console.log('Compte de test Ethereal créé:');
    console.log(`- User: ${testAccount.user}`);
    console.log(`- Pass: ${testAccount.pass}`);
    console.log(`- SMTP Host: ${testAccount.smtp.host}`);
    console.log(`- SMTP Port: ${testAccount.smtp.port}`);
    // Retourne le compte de test
    return testAccount;
  } catch (error) {
    // Log de l'erreur
    console.error('Erreur lors de la création du compte de test:', error);
    // Retourne null en cas d'erreur
    return null;
  }
}

// ============================================================================
// INTERFACE POUR LES OPTIONS D'EMAIL
// ============================================================================

/** Interface définissant les paramètres requis pour envoyer un email */
interface EmailOptions {
  /** Adresse email du destinataire */
  to: string;
  /** Sujet/objet de l'email */
  subject: string;
  /** Contenu HTML de l'email */
  html: string;
  /** Adresse de l'expéditeur (optionnel) */
  from?: string;
}

// ============================================================================
// FONCTION GÉNÉRIQUE D'ENVOI D'EMAIL
// Utilisée par toutes les fonctions spécifiques de ce fichier
// ============================================================================

/**
 * Envoie un email via le transporteur SMTP.
 * Crée un nouveau transporteur à chaque appel pour garantir
 * que les variables d'environnement sont correctement lues.
 *
 * @param {EmailOptions} options - Les options de l'email
 * @returns {Promise<object | null>} Infos de l'email envoyé ou null si erreur
 */
export async function sendEmail({ to, subject, html, from }: EmailOptions) {
  try {
    // Log de la tentative d'envoi
    console.log(`📧 Tentative d'envoi d'email à ${to} avec le sujet "${subject}"`);

    // Création d'un nouveau transporteur pour chaque envoi
    const transporter = createTransporter();

    // Construction de l'adresse expéditeur avec fallback en cascade
    const emailFrom = from || process.env.EMAIL_FROM || `CopHairstyle <${process.env.EMAIL_SERVER_USER || 'noreply@cophairstyle.com'}>`;

    // Envoi de l'email via le transporteur SMTP
    const info = await transporter.sendMail({
      // Adresse de l'expéditeur
      from: emailFrom,
      // Adresse du destinataire
      to,
      // Sujet de l'email
      subject,
      // Contenu HTML
      html,
    });

    // Log de succès avec l'identifiant du message
    console.log('✅ Email envoyé avec succès:', info.messageId);

    // Si c'est un email de test Ethereal, afficher l'URL de prévisualisation
    if (info.messageId && info.messageId.includes('ethereal')) {
      console.log('📨 URL de prévisualisation:', nodemailer.getTestMessageUrl(info));
    }

    // Retourne les informations de l'email envoyé
    return info;
  } catch (error) {
    // Log de l'erreur
    console.error('❌ Erreur lors de l\'envoi de l\'email:', error);
    // Retourne null pour ne pas bloquer le processus appelant
    return null;
  }
}

// ============================================================================
// FONCTION DE TEST D'ENVOI D'EMAIL
// Permet de tester rapidement si la configuration SMTP fonctionne
// ============================================================================

/**
 * Teste l'envoi d'email en envoyant un email de test.
 * Si aucun identifiant SMTP n'est configuré, crée un compte Ethereal de test.
 *
 * @returns {Promise<boolean>} true si le test réussit, false sinon
 */
export async function testEmailSending() {
  try {
    // Log du début du test
    console.log('🧪 Test d\'envoi d\'email...');

    // Variable pour stocker le compte de test Ethereal (si nécessaire)
    let testAccount = null;

    // Si les identifiants SMTP ne sont pas configurés, créer un compte Ethereal
    if (!process.env.EMAIL_SERVER_USER || !process.env.EMAIL_SERVER_PASSWORD) {
      testAccount = await createTestAccount();
    }

    // Envoi d'un email de test
    const result = await sendEmail({
      // Envoi au staff ou à une adresse de test par défaut
      to: process.env.STAFF_EMAIL || 'test@example.com',
      // Sujet de l'email de test
      subject: 'Test d\'envoi d\'email depuis CopHairstyle',
      // Contenu HTML simple pour le test
      html: '<h1>Test d\'envoi d\'email</h1><p>Si vous recevez cet email, la configuration SMTP fonctionne correctement.</p>',
    });

    // Vérification du résultat
    if (result) {
      console.log('✅ Test d\'envoi d\'email réussi');
      return true;
    } else {
      console.error('❌ Test d\'envoi d\'email échoué');
      return false;
    }
  } catch (error) {
    // Log de l'erreur du test
    console.error('❌ Erreur lors du test d\'envoi d\'email:', error);
    return false;
  }
}

// ============================================================================
// ENVOI D'EMAILS DE CONFIRMATION POUR LES RÉSERVATIONS SALON
// Envoie un email de confirmation au client et une notification au staff
// ============================================================================

/**
 * Envoie les emails de confirmation pour une réservation au salon de coiffure.
 * Deux emails sont envoyés : un au client (confirmation) et un au staff (notification).
 *
 * @param {object} booking - Données complètes de la réservation
 * @returns {Promise<boolean>} true si l'email client a été envoyé, false sinon
 */
export async function sendHairSalonBookingEmails(booking: any) {
  // Vérification que les données de réservation sont valides
  if (!booking || !booking.user || !booking.user.email) {
    console.error('❌ Données de réservation invalides pour l\'envoi d\'emails');
    return false;
  }

  // Log de préparation avec l'ID de la réservation
  console.log('📧 Préparation des emails pour la réservation:', booking._id);
  // Log des détails de la réservation pour le debugging
  console.log('📋 Détails de la réservation:', {
    id: booking._id,
    date: booking.date,
    startTime: booking.startTime,
    endTime: booking.endTime,
    service: booking.serviceDetails?.name,
    user: {
      name: booking.user.name,
      email: booking.user.email,
    },
  });

  try {
    // Génération d'un numéro de confirmation unique
    // Format: COPHAIRSTYLE-2026-abc123 (6 derniers caractères de l'ID)
    const confirmationNumber = `${salonInfo.name.toUpperCase().replace(/\s/g, '')}-${new Date().getFullYear()}-${booking._id.toString().slice(-6)}`;

    // ---- Envoi de l'email au client ----

    // Log de préparation de l'email client
    console.log('📧 Préparation de l\'email pour le client:', booking.user.email);

    // Génération du HTML de l'email client à partir du composant React
    const clientEmailHtml = render(
      HairSalonBookingConfirmationEmail({
        // Données de la réservation
        booking,
        // Nom du client (fallback: 'Client')
        customerName: booking.user.name || 'Client',
        // Email du client
        customerEmail: booking.user.email,
        // Nom du salon
        salonName: salonInfo.name,
        // Adresse du salon
        salonAddress: salonInfo.address,
        // Téléphone du salon (format d'affichage)
        salonPhone: salonInfo.phoneDisplay,
        // Numéro de confirmation unique
        confirmationNumber,
      })
    );

    // Envoi de l'email de confirmation au client
    const clientEmailResult = await sendEmail({
      // Adresse email du client
      to: booking.user.email,
      // Sujet avec la date et l'heure formatées
      subject: `Confirmation de votre rendez-vous - ${format(new Date(booking.date), 'dd/MM/yyyy')} à ${booking.startTime}`,
      // Contenu HTML généré par le template React
      html: await clientEmailHtml,
    });

    // ---- Envoi de la notification au staff ----

    // Récupération de l'adresse email du staff depuis les variables d'env
    const staffEmail = process.env.STAFF_EMAIL;
    // Variable pour stocker le résultat de l'envoi au staff
    let staffEmailResult = null;

    // Envoi de la notification au staff seulement si l'email est configuré
    if (staffEmail) {
      // Log de préparation de l'email staff
      console.log('📧 Préparation de l\'email pour le staff:', staffEmail);

      // Génération du HTML de l'email staff à partir du composant React
      const staffEmailHtml = render(
        HairSalonStaffNotificationEmail({
          // Données de la réservation
          booking,
          // Informations du client
          customer: {
            name: booking.user.name || 'Client',
            email: booking.user.email,
          },
        })
      );

      // Envoi de la notification au staff
      staffEmailResult = await sendEmail({
        // Adresse email du staff
        to: staffEmail,
        // Sujet avec la date et l'heure
        subject: `Nouvelle réservation - ${format(new Date(booking.date), 'dd/MM/yyyy')} à ${booking.startTime}`,
        // Contenu HTML
        html: await staffEmailHtml,
      });
    } else {
      // Avertissement si l'email du staff n'est pas configuré
      console.warn('⚠️ Email du staff non configuré, notification non envoyée');
    }

    // Considérer l'envoi comme réussi si au moins l'email client a été envoyé
    return !!clientEmailResult;
  } catch (error) {
    // Log de l'erreur complète
    console.error('❌ Erreur lors de l\'envoi des emails de réservation:', error);
    return false;
  }
}

// ============================================================================
// MISE À JOUR DES DISPONIBILITÉS APRÈS UNE RÉSERVATION
// Marque les créneaux horaires comme réservés dans la base de données
// ============================================================================

/**
 * Met à jour les disponibilités après une réservation réussie.
 * Marque les créneaux horaires chevauchant la réservation comme indisponibles.
 *
 * @param {object} booking - Données de la réservation (date, startTime, endTime, serviceDetails)
 * @returns {Promise<boolean>} true si les disponibilités ont été mises à jour, false sinon
 */
export async function updateAvailabilityAfterBooking(booking: any) {
  try {
    // Importation dynamique de mongoose (nécessaire dans un contexte serverless)
    const mongoose = require('mongoose');
    // Récupération ou création du modèle Availability
    const Availability = mongoose.models.Availability || mongoose.model('Availability', require('@/app/models/Availability').schema);

    // Conversion de la date de réservation en objets Date pour début et fin de journée
    const date = new Date(booking.date);
    // Début de la journée (00:00:00.000)
    const dayStart = new Date(date);
    dayStart.setHours(0, 0, 0, 0);
    // Fin de la journée (23:59:59.999)
    const dayEnd = new Date(date);
    dayEnd.setHours(23, 59, 59, 999);

    // Recherche de la disponibilité pour cette date dans la base de données
    const availability = await Availability.findOne({
      date: {
        // Date supérieure ou égale au début de la journée
        $gte: dayStart,
        // Date inférieure à la fin de la journée
        $lt: dayEnd,
      },
    });

    // Si aucune disponibilité n'existe pour cette date, retourner false
    if (!availability) {
      console.log('Aucune disponibilité trouvée pour la date:', booking.date);
      return false;
    }

    /**
     * Convertit une heure au format "HH:MM" en nombre total de minutes.
     * Exemple: "14:30" => 870 (14*60 + 30)
     * @param {string} time - Heure au format "HH:MM"
     * @returns {number} Nombre total de minutes depuis minuit
     */
    const timeToMinutes = (time: string) => {
      // Séparation des heures et minutes, conversion en nombres
      const [hours, minutes] = time.split(':').map(Number);
      // Calcul du total en minutes
      return hours * 60 + minutes;
    };

    // Conversion de l'heure de début de la réservation en minutes
    const bookingStartMinutes = timeToMinutes(booking.startTime);

    // Calcul de l'heure de fin en minutes
    // Priorité à la durée du service si disponible, sinon utilise endTime
    let bookingEndMinutes;
    if (booking.serviceDetails && booking.serviceDetails.duration) {
      // Calcul à partir de la durée du service (en minutes)
      bookingEndMinutes = bookingStartMinutes + booking.serviceDetails.duration;
    } else {
      // Utilisation de l'heure de fin spécifiée dans la réservation
      bookingEndMinutes = timeToMinutes(booking.endTime);
    }

    // Log des détails de la mise à jour
    console.log(`Mise à jour des disponibilités pour la réservation: ${booking.startTime} à ${booking.endTime} (durée: ${booking.serviceDetails?.duration || 'non spécifiée'} minutes)`);
    console.log(`Plage horaire à bloquer: ${bookingStartMinutes} à ${bookingEndMinutes} minutes`);

    // Variable pour suivre si des créneaux ont été modifiés
    let updated = false;

    // Parcours de tous les créneaux horaires de la journée
    availability.timeSlots.forEach((slot: any) => {
      // Conversion des heures du créneau en minutes
      const slotStartMinutes = timeToMinutes(slot.startTime);
      const slotEndMinutes = timeToMinutes(slot.endTime);

      // Vérification si ce créneau chevauche la réservation
      const overlaps =
        // Chevauchement général (le créneau commence avant la fin ET finit après le début)
        (slotStartMinutes < bookingEndMinutes && slotEndMinutes > bookingStartMinutes) ||
        // Même heure de début exacte
        slotStartMinutes === bookingStartMinutes ||
        // Même heure de fin exacte
        slotEndMinutes === bookingEndMinutes;

      // Si le créneau chevauche, le marquer comme réservé
      if (overlaps) {
        console.log(`Créneau ${slot.startTime}-${slot.endTime} chevauche la réservation - marqué comme indisponible`);
        // Marquer le créneau comme réservé
        slot.isBooked = true;
        // Indiquer qu'au moins un créneau a été modifié
        updated = true;
      }
    });

    // Si des créneaux ont été modifiés, sauvegarder en base de données
    if (updated) {
      await availability.save();
      console.log('Disponibilités mises à jour après réservation pour la date:', booking.date);
      return true;
    }

    // Aucun créneau n'a été modifié
    return false;
  } catch (error) {
    // Log de l'erreur
    console.error('Erreur lors de la mise à jour des disponibilités:', error);
    return false;
  }
}

// ============================================================================
// LIBÉRATION DES DISPONIBILITÉS APRÈS UNE ANNULATION
// Remet les créneaux horaires comme disponibles dans la base de données
// ============================================================================

/**
 * Libère les créneaux horaires après l'annulation d'une réservation.
 * Remet les créneaux chevauchant la réservation annulée comme disponibles.
 *
 * @param {object} booking - Données de la réservation annulée
 * @returns {Promise<boolean>} true si les disponibilités ont été mises à jour, false sinon
 */
export async function releaseAvailabilityAfterCancellation(booking: any) {
  try {
    // Importation dynamique de mongoose
    const mongoose = require('mongoose');
    // Récupération ou création du modèle Availability
    const Availability = mongoose.models.Availability || mongoose.model('Availability', require('@/app/models/Availability').schema);

    // Conversion de la date en début et fin de journée
    const date = new Date(booking.date);
    // Début de la journée (00:00:00.000)
    const dayStart = new Date(date);
    dayStart.setHours(0, 0, 0, 0);
    // Fin de la journée (23:59:59.999)
    const dayEnd = new Date(date);
    dayEnd.setHours(23, 59, 59, 999);

    // Recherche de la disponibilité pour cette date
    const availability = await Availability.findOne({
      date: {
        $gte: dayStart,
        $lt: dayEnd,
      },
    });

    // Si aucune disponibilité n'existe, retourner false
    if (!availability) {
      console.log('Aucune disponibilité trouvée pour la date:', booking.date);
      return false;
    }

    /**
     * Convertit une heure "HH:MM" en minutes depuis minuit.
     */
    const timeToMinutes = (time: string) => {
      const [hours, minutes] = time.split(':').map(Number);
      return hours * 60 + minutes;
    };

    // Conversion de l'heure de début en minutes
    const bookingStartMinutes = timeToMinutes(booking.startTime);

    // Calcul de l'heure de fin en minutes (priorité à la durée du service)
    let bookingEndMinutes;
    if (booking.serviceDetails && booking.serviceDetails.duration) {
      bookingEndMinutes = bookingStartMinutes + booking.serviceDetails.duration;
    } else {
      bookingEndMinutes = timeToMinutes(booking.endTime);
    }

    // Log des détails de la libération
    console.log(`Libération des créneaux pour la réservation annulée: ${booking.startTime} à ${booking.endTime} (durée: ${booking.serviceDetails?.duration || 'non spécifiée'} minutes)`);
    console.log(`Plage horaire à libérer: ${bookingStartMinutes} à ${bookingEndMinutes} minutes`);

    // Variable pour suivre si des créneaux ont été modifiés
    let updated = false;

    // Parcours de tous les créneaux horaires de la journée
    availability.timeSlots.forEach((slot: any) => {
      // Conversion des heures du créneau en minutes
      const slotStartMinutes = timeToMinutes(slot.startTime);
      const slotEndMinutes = timeToMinutes(slot.endTime);

      // Vérification du chevauchement avec la réservation annulée
      const overlaps =
        (slotStartMinutes < bookingEndMinutes && slotEndMinutes > bookingStartMinutes) ||
        slotStartMinutes === bookingStartMinutes ||
        slotEndMinutes === bookingEndMinutes;

      // Si le créneau chevauche, le marquer comme disponible
      if (overlaps) {
        console.log(`Créneau ${slot.startTime}-${slot.endTime} chevauche la réservation annulée - marqué comme disponible`);
        // Remettre le créneau comme disponible
        slot.isBooked = false;
        // Indiquer qu'au moins un créneau a été modifié
        updated = true;
      }
    });

    // Si des créneaux ont été modifiés, sauvegarder en base de données
    if (updated) {
      await availability.save();
      console.log('Disponibilités mises à jour après annulation pour la date:', booking.date);
      return true;
    }

    // Aucun créneau n'a été modifié
    return false;
  } catch (error) {
    // Log de l'erreur
    console.error('Erreur lors de la mise à jour des disponibilités après annulation:', error);
    return false;
  }
}

// ============================================================================
// NOTE: Les fonctions sendBookingConfirmation, sendBookingStatusEmail et
// sendServiceCompletedEmail de sendEmail.ts sont utilisées séparément.
// Ce fichier (index.ts) contient les fonctions spécifiques au salon de coiffure.
// ============================================================================
