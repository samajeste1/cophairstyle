// ============================================================================
// emailService.ts - Service d'envoi d'emails alternatif (configuration Gmail)
// Ce fichier utilise une configuration Gmail alternative avec les variables
// GMAIL_USER et GMAIL_APP_PASSWORD. Il est utilisé pour les confirmations
// de réservation avec un système de templates HTML personnalisés.
// ============================================================================

// Importation de nodemailer pour l'envoi d'emails via SMTP
import nodemailer from 'nodemailer';
// Importation du template HTML de confirmation de réservation
import { getBookingConfirmationTemplate } from './templates/bookingConfirmation';

// ============================================================================
// CRÉATION DU TRANSPORTEUR SMTP (GMAIL)
// Utilise le service 'gmail' de nodemailer qui préconfigure automatiquement
// le host (smtp.gmail.com) et le port (465 SSL ou 587 TLS).
// IMPORTANT : Créé de manière lazy pour garantir la disponibilité des env vars.
// ============================================================================

/**
 * Crée un transporteur SMTP configuré pour Gmail.
 * Utilise les variables d'environnement GMAIL_USER et GMAIL_APP_PASSWORD.
 *
 * @returns {nodemailer.Transporter} Le transporteur SMTP configuré
 */
const createTransporter = () => {
  return nodemailer.createTransport({
    // Utilisation du service Gmail (configuration SMTP préconfigurée)
    service: 'gmail',
    // Identifiants d'authentification
    auth: {
      // Adresse Gmail pour l'envoi
      user: process.env.GMAIL_USER,
      // Mot de passe d'application Gmail (pas le mot de passe du compte)
      pass: process.env.GMAIL_APP_PASSWORD,
    },
  });
};

// ============================================================================
// ENVOI D'EMAIL DE CONFIRMATION DE RÉSERVATION
// Utilise un template HTML personnalisé pour les confirmations de réservation
// ============================================================================

/**
 * Envoie un email de confirmation de réservation au client.
 * Utilise un template HTML personnalisé généré par getBookingConfirmationTemplate.
 *
 * @param {string} userEmail - Adresse email du client
 * @param {string} customerName - Nom du client
 * @param {object} booking - Données de la réservation
 * @returns {Promise<{success: boolean, info?: object}>} Résultat de l'envoi
 * @throws {Error} Propage l'erreur si l'envoi échoue
 */
export async function sendBookingConfirmation(userEmail: string, customerName: string, booking: any) {
  try {
    // Log de la tentative d'envoi
    console.log('Tentative d\'envoi d\'email à:', userEmail);

    // Création du transporteur SMTP à la demande
    const transporter = createTransporter();

    // Configuration des options de l'email
    const mailOptions = {
      // Adresse de l'expéditeur (Gmail de l'application)
      from: process.env.GMAIL_USER,
      // Adresse du destinataire (le client)
      to: userEmail,
      // Sujet de l'email
      subject: 'Confirmation de votre réservation',
      // Contenu HTML généré par le template
      html: getBookingConfirmationTemplate({ booking, customerName }),
    };

    // Envoi de l'email via le transporteur SMTP
    const info = await transporter.sendMail(mailOptions);

    // Log de succès avec les détails de l'envoi
    console.log('Email envoyé avec succès:', info);

    // Retour succès avec les informations de l'envoi
    return { success: true, info };
  } catch (error) {
    // Log de l'erreur
    console.error('Erreur envoi email:', error);
    // Propager l'erreur pour que l'appelant puisse la gérer
    throw error;
  }
}
