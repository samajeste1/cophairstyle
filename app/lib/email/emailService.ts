// ============================================================================
// emailService.ts - Service d'envoi d'emails alternatif (configuration Gmail)
// Ce fichier utilise une configuration Gmail alternative avec les variables
// GMAIL_USER et GMAIL_APP_PASSWORD. Il est utilisé pour les confirmations
// de réservation avec un système de templates HTML personnalisés.
// ============================================================================

// Importation de la bibliothèque nodemailer qui permet d'envoyer des emails via le protocole SMTP
import nodemailer from 'nodemailer';
// Importation de la fonction qui génère le template HTML de confirmation de réservation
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
// Fonction fléchée qui crée et retourne un nouveau transporteur SMTP Gmail
const createTransporter = () => {
  // Création d'un transporteur nodemailer avec la configuration Gmail
  return nodemailer.createTransport({
    // Utilisation du service prédéfini 'gmail' qui configure automatiquement host et port SMTP
    service: 'gmail',
    // Objet contenant les identifiants d'authentification pour le serveur SMTP Gmail
    auth: {
      // Adresse Gmail utilisée pour l'envoi, récupérée depuis les variables d'environnement
      user: process.env.GMAIL_USER,
      // Mot de passe d'application Gmail (généré dans les paramètres de sécurité Google, différent du mot de passe du compte)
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
// Fonction asynchrone exportée qui envoie un email de confirmation de réservation au client
export async function sendBookingConfirmation(userEmail: string, customerName: string, booking: any) {
  // Bloc try pour capturer les erreurs potentielles lors de l'envoi
  try {
    // Affichage dans la console de l'adresse email du destinataire pour le suivi
    console.log('Tentative d\'envoi d\'email à:', userEmail);

    // Appel de la fonction de création du transporteur SMTP (création à la demande / lazy)
    const transporter = createTransporter();

    // Configuration des options de l'email à envoyer
    const mailOptions = {
      // Adresse de l'expéditeur : l'adresse Gmail de l'application récupérée depuis les variables d'environnement
      from: process.env.GMAIL_USER,
      // Adresse du destinataire : l'email du client passé en paramètre
      to: userEmail,
      // Sujet / objet de l'email affiché dans la boîte de réception du client
      subject: 'Confirmation de votre réservation',
      // Contenu HTML de l'email généré par le template avec les données de la réservation et le nom du client
      html: getBookingConfirmationTemplate({ booking, customerName }),
    };

    // Envoi effectif de l'email via le transporteur SMTP et attente de la réponse
    const info = await transporter.sendMail(mailOptions);

    // Affichage des informations de succès dans la console (identifiant du message, etc.)
    console.log('Email envoyé avec succès:', info);

    // Retour d'un objet indiquant le succès avec les informations détaillées de l'envoi
    return { success: true, info };
  // Bloc catch pour capturer et gérer les erreurs d'envoi
  } catch (error) {
    // Affichage de l'erreur dans la console pour le diagnostic
    console.error('Erreur envoi email:', error);
    // Propagation de l'erreur vers l'appelant pour qu'il puisse la gérer à son niveau
    throw error;
  }
}
