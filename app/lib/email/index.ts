// ============================================================================
// email/index.ts - Service d'envoi d'emails pour les réservations salon
// Ce fichier gère l'envoi d'emails spécifiques aux réservations de coiffure :
// - Confirmation de réservation (client + staff)
// - Test d'envoi d'email
// - Gestion des disponibilités après réservation/annulation
// Il utilise Nodemailer avec SMTP Gmail et les templates React Email.
// ============================================================================

// Importation de la bibliothèque nodemailer pour l'envoi d'emails via le protocole SMTP
import nodemailer from 'nodemailer';
// Importation de la fonction render de React Email pour convertir les composants React en HTML brut
import { render } from '@react-email/render';
// Importation du template React pour l'email de confirmation de réservation (legacy VTC)
import BookingConfirmationEmail from '@/app/components/emails/BookingConfirmation';
// Importation du template React pour la notification au chauffeur/staff (legacy VTC)
import DriverNotificationEmail from '@/app/components/emails/DriverNotification';
// Importation du template React pour l'email de confirmation de réservation salon de coiffure
import HairSalonBookingConfirmationEmail from '@/app/components/emails/HairSalonBookingConfirmation';
// Importation du template React pour la notification au staff du salon de coiffure
import HairSalonStaffNotificationEmail from '@/app/components/emails/HairSalonStaffNotification';
// Importation du template React pour l'email envoyé après la fin d'un service
import ServiceCompletedEmail from '@/app/components/emails/ServiceCompletedEmail';
// Importation de la fonction format de la bibliothèque date-fns pour formater les dates en français
import { format } from 'date-fns';
// Importation des informations du salon (nom, adresse, téléphone) depuis la configuration centralisée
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
// Fonction fléchée qui crée un transporteur SMTP à chaque appel (pattern lazy)
const createTransporter = () => {
  // Affichage de l'en-tête du log de configuration pour le debugging
  console.log('Création du transporteur SMTP avec les paramètres suivants:');
  // Affichage du serveur SMTP utilisé (Gmail par défaut si non spécifié)
  console.log(`- Host: ${process.env.EMAIL_SERVER_HOST || 'smtp.gmail.com'}`);
  // Affichage du port SMTP utilisé (587 par défaut pour TLS/STARTTLS)
  console.log(`- Port: ${process.env.EMAIL_SERVER_PORT || '587'}`);
  // Affichage du mode sécurisé (true = SSL direct, false = STARTTLS)
  console.log(`- Secure: ${process.env.EMAIL_SERVER_SECURE === 'true'}`);
  // Affichage de l'adresse email utilisée pour l'authentification SMTP
  console.log(`- User: ${process.env.EMAIL_SERVER_USER}`);
  // Affichage masqué du mot de passe (affiche des étoiles si défini, sinon "Non défini")
  console.log(`- Password: ${process.env.EMAIL_SERVER_PASSWORD ? '******' : 'Non défini'}`);

  // Vérification si les identifiants SMTP sont configurés dans les variables d'environnement
  if (!process.env.EMAIL_SERVER_USER || !process.env.EMAIL_SERVER_PASSWORD) {
    // Affichage d'un avertissement indiquant l'utilisation du mode test
    console.log('⚠️ Aucune configuration email trouvée, utilisation du transporteur de test');
    // Création et retour d'un transporteur SMTP de test via le service Ethereal
    return nodemailer.createTransport({
      // Serveur SMTP de test Ethereal (capture les emails sans les envoyer)
      host: 'smtp.ethereal.email',
      // Port 587 standard pour la connexion TLS/STARTTLS
      port: 587,
      // Mode non sécurisé (pas de SSL direct, utilise STARTTLS)
      secure: false,
      // Identifiants de test par défaut (non fonctionnels, à remplacer par un vrai compte Ethereal)
      auth: {
        // Adresse email de test Ethereal
        user: 'ethereal.user@ethereal.email',
        // Mot de passe de test Ethereal
        pass: 'ethereal_pass',
      },
    });
  }

  // Création et retour du transporteur SMTP réel avec les identifiants Gmail configurés
  return nodemailer.createTransport({
    // Serveur SMTP : utilise EMAIL_SERVER_HOST si défini, sinon smtp.gmail.com par défaut
    host: process.env.EMAIL_SERVER_HOST || 'smtp.gmail.com',
    // Port SMTP : conversion en nombre, utilise EMAIL_SERVER_PORT si défini, sinon 587 par défaut
    port: Number(process.env.EMAIL_SERVER_PORT || 587),
    // Mode sécurisé : true pour SSL direct (port 465), false pour STARTTLS (port 587)
    secure: process.env.EMAIL_SERVER_SECURE === 'true',
    // Objet contenant les identifiants d'authentification SMTP
    auth: {
      // Adresse email Gmail pour l'authentification
      user: process.env.EMAIL_SERVER_USER,
      // Mot de passe d'application Gmail pour l'authentification
      pass: process.env.EMAIL_SERVER_PASSWORD,
    },
    // Configuration TLS pour la sécurité de la connexion
    tls: {
      // Désactivation de la vérification stricte des certificats (utile en développement avec certificats auto-signés)
      rejectUnauthorized: false,
    },
    // Activation du mode debug pour afficher les échanges SMTP détaillés dans la console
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
// Fonction fléchée asynchrone qui vérifie la connexion au serveur SMTP
const verifyTransporter = async () => {
  // Bloc try pour capturer les erreurs de connexion SMTP
  try {
    // Création d'un nouveau transporteur SMTP via la fonction lazy
    const transporter = createTransporter();
    // Test de la connexion SMTP : vérifie l'authentification et la disponibilité du serveur
    const verified = await transporter.verify();
    // Si la vérification a réussi (retourne true), afficher un message de confirmation
    if (verified) {
      // Message de succès indiquant que le serveur SMTP est prêt
      console.log('✅ Serveur SMTP prêt à envoyer des emails');
    }
    // Retour du transporteur vérifié et fonctionnel
    return transporter;
  // Bloc catch pour gérer les erreurs de connexion SMTP
  } catch (error) {
    // Affichage de l'erreur de configuration SMTP dans la console
    console.error('❌ Erreur de configuration SMTP:', error);
    // Retour de null pour indiquer que le transporteur n'est pas fonctionnel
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
// Fonction asynchrone exportée qui crée un compte de test Ethereal pour le développement
export async function createTestAccount() {
  // Bloc try pour capturer les erreurs lors de la création du compte de test
  try {
    // Appel de l'API Ethereal pour créer automatiquement un compte de test avec des identifiants temporaires
    const testAccount = await nodemailer.createTestAccount();
    // Affichage de l'en-tête du log avec les détails du compte créé
    console.log('Compte de test Ethereal créé:');
    // Affichage de l'adresse email du compte de test
    console.log(`- User: ${testAccount.user}`);
    // Affichage du mot de passe du compte de test
    console.log(`- Pass: ${testAccount.pass}`);
    // Affichage du serveur SMTP du compte de test
    console.log(`- SMTP Host: ${testAccount.smtp.host}`);
    // Affichage du port SMTP du compte de test
    console.log(`- SMTP Port: ${testAccount.smtp.port}`);
    // Retour de l'objet compte de test contenant toutes les informations de connexion
    return testAccount;
  // Bloc catch pour gérer les erreurs de création du compte
  } catch (error) {
    // Affichage de l'erreur dans la console
    console.error('Erreur lors de la création du compte de test:', error);
    // Retour de null en cas d'erreur
    return null;
  }
}

// ============================================================================
// INTERFACE POUR LES OPTIONS D'EMAIL
// ============================================================================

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
// Fonction asynchrone exportée qui envoie un email avec les options fournies
export async function sendEmail({ to, subject, html, from }: EmailOptions) {
  // Bloc try pour capturer les erreurs lors de l'envoi
  try {
    // Affichage d'un log de la tentative d'envoi avec le destinataire et le sujet
    console.log(`📧 Tentative d'envoi d'email à ${to} avec le sujet "${subject}"`);

    // Création d'un nouveau transporteur SMTP (pattern lazy pour les variables d'environnement)
    const transporter = createTransporter();

    // Construction de l'adresse expéditeur avec un système de fallback en cascade (from > EMAIL_FROM > valeur par défaut)
    const emailFrom = from || process.env.EMAIL_FROM || `CopHairstyle <${process.env.EMAIL_SERVER_USER || 'noreply@cophairstyle.com'}>`;

    // Envoi de l'email via le transporteur SMTP avec les options configurées
    const info = await transporter.sendMail({
      // Adresse de l'expéditeur (déterminée par le fallback ci-dessus)
      from: emailFrom,
      // Adresse du destinataire
      to,
      // Sujet de l'email
      subject,
      // Contenu HTML du corps de l'email
      html,
    });

    // Affichage d'un message de succès avec l'identifiant unique du message envoyé
    console.log('✅ Email envoyé avec succès:', info.messageId);

    // Vérification si l'email a été envoyé via un compte de test Ethereal (pour le développement)
    if (info.messageId && info.messageId.includes('ethereal')) {
      // Affichage de l'URL de prévisualisation Ethereal pour consulter l'email en ligne
      console.log('📨 URL de prévisualisation:', nodemailer.getTestMessageUrl(info));
    }

    // Retour des informations de l'email envoyé (messageId, etc.)
    return info;
  // Bloc catch pour gérer les erreurs d'envoi
  } catch (error) {
    // Affichage de l'erreur détaillée dans la console
    console.error('❌ Erreur lors de l\'envoi de l\'email:', error);
    // Retour de null pour ne pas bloquer le processus appelant (dégradation gracieuse)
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
// Fonction asynchrone exportée qui teste la configuration SMTP en envoyant un email de test
export async function testEmailSending() {
  // Bloc try pour capturer les erreurs lors du test
  try {
    // Affichage d'un message indiquant le début du test d'envoi
    console.log('🧪 Test d\'envoi d\'email...');

    // Variable pour stocker le compte de test Ethereal (utilisé si SMTP non configuré)
    let testAccount = null;

    // Vérification si les identifiants SMTP sont configurés dans les variables d'environnement
    if (!process.env.EMAIL_SERVER_USER || !process.env.EMAIL_SERVER_PASSWORD) {
      // Création d'un compte de test Ethereal si les identifiants SMTP ne sont pas définis
      testAccount = await createTestAccount();
    }

    // Envoi d'un email de test via la fonction sendEmail
    const result = await sendEmail({
      // Destinataire : l'adresse du staff si configurée, sinon une adresse de test par défaut
      to: process.env.STAFF_EMAIL || 'test@example.com',
      // Sujet de l'email de test pour identifier facilement le test dans la boîte de réception
      subject: 'Test d\'envoi d\'email depuis CopHairstyle',
      // Contenu HTML simple permettant de vérifier visuellement que l'email fonctionne
      html: '<h1>Test d\'envoi d\'email</h1><p>Si vous recevez cet email, la configuration SMTP fonctionne correctement.</p>',
    });

    // Vérification du résultat de l'envoi (non null = succès)
    if (result) {
      // Affichage d'un message de succès
      console.log('✅ Test d\'envoi d\'email réussi');
      // Retour true pour indiquer le succès du test
      return true;
    } else {
      // Affichage d'un message d'échec
      console.error('❌ Test d\'envoi d\'email échoué');
      // Retour false pour indiquer l'échec du test
      return false;
    }
  // Bloc catch pour gérer les erreurs du test
  } catch (error) {
    // Affichage de l'erreur du test dans la console
    console.error('❌ Erreur lors du test d\'envoi d\'email:', error);
    // Retour false pour indiquer l'échec du test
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
// Fonction asynchrone exportée qui envoie les emails de confirmation pour une réservation au salon
export async function sendHairSalonBookingEmails(booking: any) {
  // Vérification que les données de réservation contiennent un utilisateur avec un email valide
  if (!booking || !booking.user || !booking.user.email) {
    // Affichage d'une erreur si les données sont invalides
    console.error('❌ Données de réservation invalides pour l\'envoi d\'emails');
    // Retour false pour indiquer l'échec
    return false;
  }

  // Affichage de l'identifiant de la réservation pour le suivi dans les logs
  console.log('📧 Préparation des emails pour la réservation:', booking._id);
  // Affichage des détails de la réservation pour le debugging
  console.log('📋 Détails de la réservation:', {
    // Identifiant unique de la réservation
    id: booking._id,
    // Date du rendez-vous
    date: booking.date,
    // Heure de début du rendez-vous
    startTime: booking.startTime,
    // Heure de fin du rendez-vous
    endTime: booking.endTime,
    // Nom du service réservé
    service: booking.serviceDetails?.name,
    // Informations du client (nom et email)
    user: {
      name: booking.user.name,
      email: booking.user.email,
    },
  });

  // Bloc try pour capturer les erreurs lors de la génération et l'envoi des emails
  try {
    // Génération d'un numéro de confirmation unique composé du nom du salon, de l'année et des 6 derniers caractères de l'ID
    // Exemple de format : COPHAIRSTYLE-2026-abc123
    const confirmationNumber = `${salonInfo.name.toUpperCase().replace(/\s/g, '')}-${new Date().getFullYear()}-${booking._id.toString().slice(-6)}`;

    // ---- Envoi de l'email au client ----

    // Affichage de l'adresse email du client à qui l'email de confirmation sera envoyé
    console.log('📧 Préparation de l\'email pour le client:', booking.user.email);

    // Génération du contenu HTML de l'email client à partir du composant React HairSalonBookingConfirmationEmail
    const clientEmailHtml = render(
      // Appel du composant React avec toutes les propriétés nécessaires
      HairSalonBookingConfirmationEmail({
        // Objet complet de la réservation passé au template
        booking,
        // Nom du client avec fallback sur 'Client' si non défini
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
        confirmationNumber,
      })
    );

    // Envoi de l'email de confirmation au client via la fonction sendEmail
    const clientEmailResult = await sendEmail({
      // Adresse email du client destinataire
      to: booking.user.email,
      // Sujet de l'email avec la date formatée en français (jj/mm/aaaa) et l'heure de début
      subject: `Confirmation de votre rendez-vous - ${format(new Date(booking.date), 'dd/MM/yyyy')} à ${booking.startTime}`,
      // Contenu HTML de l'email (attente de la résolution de la promesse render)
      html: await clientEmailHtml,
    });

    // ---- Envoi de la notification au staff ----

    // Récupération de l'adresse email du staff depuis les variables d'environnement
    const staffEmail = process.env.STAFF_EMAIL;
    // Initialisation de la variable pour stocker le résultat de l'envoi au staff
    let staffEmailResult = null;

    // Vérification que l'adresse email du staff est configurée avant d'envoyer la notification
    if (staffEmail) {
      // Affichage de l'adresse email du staff pour le suivi
      console.log('📧 Préparation de l\'email pour le staff:', staffEmail);

      // Génération du contenu HTML de l'email staff à partir du composant React HairSalonStaffNotificationEmail
      const staffEmailHtml = render(
        // Appel du composant React avec les propriétés nécessaires pour la notification staff
        HairSalonStaffNotificationEmail({
          // Objet complet de la réservation
          booking,
          // Informations du client (nom et email) transmises au template
          customer: {
            name: booking.user.name || 'Client',
            email: booking.user.email,
          },
        })
      );

      // Envoi de la notification au staff via la fonction sendEmail
      staffEmailResult = await sendEmail({
        // Adresse email du staff destinataire
        to: staffEmail,
        // Sujet de la notification avec la date et l'heure de la réservation
        subject: `Nouvelle réservation - ${format(new Date(booking.date), 'dd/MM/yyyy')} à ${booking.startTime}`,
        // Contenu HTML de l'email (attente de la résolution de la promesse render)
        html: await staffEmailHtml,
      });
    // Si l'email du staff n'est pas configuré
    } else {
      // Affichage d'un avertissement dans la console
      console.warn('⚠️ Email du staff non configuré, notification non envoyée');
    }

    // Retour du résultat : true si l'email client a été envoyé (non null), false sinon
    return !!clientEmailResult;
  // Bloc catch pour gérer les erreurs lors de l'envoi des emails
  } catch (error) {
    // Affichage de l'erreur complète dans la console
    console.error('❌ Erreur lors de l\'envoi des emails de réservation:', error);
    // Retour false pour indiquer l'échec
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
// Fonction asynchrone exportée qui met à jour les créneaux de disponibilité après une réservation
export async function updateAvailabilityAfterBooking(booking: any) {
  // Bloc try pour capturer les erreurs lors de la mise à jour des disponibilités
  try {
    // Importation dynamique de mongoose (nécessaire dans un contexte serverless pour éviter les problèmes de chargement)
    const mongoose = require('mongoose');
    // Récupération du modèle Availability existant ou création d'un nouveau modèle à partir du schéma
    const Availability = mongoose.models.Availability || mongoose.model('Availability', require('@/app/models/Availability').schema);

    // Conversion de la date de réservation (chaîne) en objet Date JavaScript
    const date = new Date(booking.date);
    // Création d'un objet Date pour le début de la journée (00:00:00.000)
    const dayStart = new Date(date);
    // Mise à zéro des heures, minutes, secondes et millisecondes pour obtenir minuit
    dayStart.setHours(0, 0, 0, 0);
    // Création d'un objet Date pour la fin de la journée (23:59:59.999)
    const dayEnd = new Date(date);
    // Mise à 23:59:59.999 pour couvrir toute la journée
    dayEnd.setHours(23, 59, 59, 999);

    // Recherche dans MongoDB du document de disponibilité correspondant à la date de la réservation
    const availability = await Availability.findOne({
      // Filtre sur le champ date avec un intervalle couvrant toute la journée
      date: {
        // La date doit être supérieure ou égale au début de la journée
        $gte: dayStart,
        // La date doit être strictement inférieure à la fin de la journée
        $lt: dayEnd,
      },
    });

    // Vérification qu'un document de disponibilité a été trouvé pour cette date
    if (!availability) {
      // Affichage d'un message dans la console si aucune disponibilité n'existe
      console.log('Aucune disponibilité trouvée pour la date:', booking.date);
      // Retour false car il n'y a rien à mettre à jour
      return false;
    }

    /**
     * Convertit une heure au format "HH:MM" en nombre total de minutes.
     * Exemple: "14:30" => 870 (14*60 + 30)
     * @param {string} time - Heure au format "HH:MM"
     * @returns {number} Nombre total de minutes depuis minuit
     */
    // Fonction utilitaire locale qui convertit une heure "HH:MM" en nombre total de minutes depuis minuit
    const timeToMinutes = (time: string) => {
      // Séparation de la chaîne en heures et minutes par le séparateur ':', puis conversion en nombres
      const [hours, minutes] = time.split(':').map(Number);
      // Calcul et retour du nombre total de minutes (heures * 60 + minutes)
      return hours * 60 + minutes;
    };

    // Conversion de l'heure de début de la réservation en nombre de minutes depuis minuit
    const bookingStartMinutes = timeToMinutes(booking.startTime);

    // Déclaration de la variable pour stocker l'heure de fin en minutes
    let bookingEndMinutes;
    // Vérification si la durée du service est disponible dans les détails de la réservation
    if (booking.serviceDetails && booking.serviceDetails.duration) {
      // Calcul de l'heure de fin en ajoutant la durée du service (en minutes) à l'heure de début
      bookingEndMinutes = bookingStartMinutes + booking.serviceDetails.duration;
    // Si la durée du service n'est pas disponible, utiliser l'heure de fin de la réservation
    } else {
      // Conversion de l'heure de fin de la réservation en minutes
      bookingEndMinutes = timeToMinutes(booking.endTime);
    }

    // Affichage des détails de la plage horaire de la réservation pour le debugging
    console.log(`Mise à jour des disponibilités pour la réservation: ${booking.startTime} à ${booking.endTime} (durée: ${booking.serviceDetails?.duration || 'non spécifiée'} minutes)`);
    // Affichage de la plage horaire en minutes pour vérification
    console.log(`Plage horaire à bloquer: ${bookingStartMinutes} à ${bookingEndMinutes} minutes`);

    // Variable drapeau pour suivre si au moins un créneau a été modifié
    let updated = false;

    // Parcours de tous les créneaux horaires de la journée stockés dans le document de disponibilité
    availability.timeSlots.forEach((slot: any) => {
      // Conversion de l'heure de début du créneau en minutes
      const slotStartMinutes = timeToMinutes(slot.startTime);
      // Conversion de l'heure de fin du créneau en minutes
      const slotEndMinutes = timeToMinutes(slot.endTime);

      // Détermination si le créneau actuel chevauche la réservation (trois conditions possibles)
      const overlaps =
        // Condition 1 : chevauchement général (le créneau commence avant la fin de la réservation ET finit après le début)
        (slotStartMinutes < bookingEndMinutes && slotEndMinutes > bookingStartMinutes) ||
        // Condition 2 : le créneau commence exactement à la même heure que la réservation
        slotStartMinutes === bookingStartMinutes ||
        // Condition 3 : le créneau finit exactement à la même heure que la réservation
        slotEndMinutes === bookingEndMinutes;

      // Si le créneau chevauche la réservation, le marquer comme indisponible
      if (overlaps) {
        // Affichage d'un log indiquant quel créneau est marqué comme indisponible
        console.log(`Créneau ${slot.startTime}-${slot.endTime} chevauche la réservation - marqué comme indisponible`);
        // Mise à true du champ isBooked pour bloquer le créneau
        slot.isBooked = true;
        // Mise à true du drapeau pour indiquer qu'une modification a été effectuée
        updated = true;
      }
    });

    // Si au moins un créneau a été modifié, sauvegarder les changements en base de données
    if (updated) {
      // Sauvegarde du document de disponibilité modifié dans MongoDB
      await availability.save();
      // Affichage d'un message de confirmation de la mise à jour
      console.log('Disponibilités mises à jour après réservation pour la date:', booking.date);
      // Retour true pour indiquer le succès de la mise à jour
      return true;
    }

    // Retour false si aucun créneau n'a été modifié (pas de chevauchement trouvé)
    return false;
  // Bloc catch pour gérer les erreurs lors de la mise à jour
  } catch (error) {
    // Affichage de l'erreur dans la console
    console.error('Erreur lors de la mise à jour des disponibilités:', error);
    // Retour false pour indiquer l'échec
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
// Fonction asynchrone exportée qui libère les créneaux de disponibilité après une annulation
export async function releaseAvailabilityAfterCancellation(booking: any) {
  // Bloc try pour capturer les erreurs lors de la libération des créneaux
  try {
    // Importation dynamique de mongoose (nécessaire dans un contexte serverless)
    const mongoose = require('mongoose');
    // Récupération du modèle Availability existant ou création d'un nouveau modèle à partir du schéma
    const Availability = mongoose.models.Availability || mongoose.model('Availability', require('@/app/models/Availability').schema);

    // Conversion de la date de la réservation annulée en objet Date JavaScript
    const date = new Date(booking.date);
    // Création d'un objet Date pour le début de la journée (00:00:00.000)
    const dayStart = new Date(date);
    // Mise à zéro des heures pour obtenir le début exact de la journée
    dayStart.setHours(0, 0, 0, 0);
    // Création d'un objet Date pour la fin de la journée (23:59:59.999)
    const dayEnd = new Date(date);
    // Mise à 23:59:59.999 pour couvrir toute la journée
    dayEnd.setHours(23, 59, 59, 999);

    // Recherche dans MongoDB du document de disponibilité correspondant à la date de l'annulation
    const availability = await Availability.findOne({
      // Filtre sur le champ date avec un intervalle couvrant toute la journée
      date: {
        // La date doit être supérieure ou égale au début de la journée
        $gte: dayStart,
        // La date doit être strictement inférieure à la fin de la journée
        $lt: dayEnd,
      },
    });

    // Vérification qu'un document de disponibilité a été trouvé pour cette date
    if (!availability) {
      // Affichage d'un message si aucune disponibilité n'existe pour cette date
      console.log('Aucune disponibilité trouvée pour la date:', booking.date);
      // Retour false car il n'y a rien à libérer
      return false;
    }

    /**
     * Convertit une heure "HH:MM" en minutes depuis minuit.
     */
    // Fonction utilitaire locale qui convertit une heure "HH:MM" en nombre total de minutes
    const timeToMinutes = (time: string) => {
      // Séparation de la chaîne et conversion des parties en nombres
      const [hours, minutes] = time.split(':').map(Number);
      // Calcul et retour du total en minutes
      return hours * 60 + minutes;
    };

    // Conversion de l'heure de début de la réservation annulée en minutes
    const bookingStartMinutes = timeToMinutes(booking.startTime);

    // Déclaration de la variable pour l'heure de fin en minutes
    let bookingEndMinutes;
    // Vérification si la durée du service est disponible
    if (booking.serviceDetails && booking.serviceDetails.duration) {
      // Calcul de l'heure de fin à partir de la durée du service
      bookingEndMinutes = bookingStartMinutes + booking.serviceDetails.duration;
    // Si la durée n'est pas disponible, utiliser l'heure de fin de la réservation
    } else {
      // Conversion de l'heure de fin en minutes
      bookingEndMinutes = timeToMinutes(booking.endTime);
    }

    // Affichage des détails de la plage horaire à libérer pour le debugging
    console.log(`Libération des créneaux pour la réservation annulée: ${booking.startTime} à ${booking.endTime} (durée: ${booking.serviceDetails?.duration || 'non spécifiée'} minutes)`);
    // Affichage de la plage horaire en minutes
    console.log(`Plage horaire à libérer: ${bookingStartMinutes} à ${bookingEndMinutes} minutes`);

    // Variable drapeau pour suivre si au moins un créneau a été modifié
    let updated = false;

    // Parcours de tous les créneaux horaires de la journée
    availability.timeSlots.forEach((slot: any) => {
      // Conversion de l'heure de début du créneau en minutes
      const slotStartMinutes = timeToMinutes(slot.startTime);
      // Conversion de l'heure de fin du créneau en minutes
      const slotEndMinutes = timeToMinutes(slot.endTime);

      // Détermination si le créneau actuel chevauche la réservation annulée
      const overlaps =
        // Condition 1 : chevauchement général
        (slotStartMinutes < bookingEndMinutes && slotEndMinutes > bookingStartMinutes) ||
        // Condition 2 : même heure de début
        slotStartMinutes === bookingStartMinutes ||
        // Condition 3 : même heure de fin
        slotEndMinutes === bookingEndMinutes;

      // Si le créneau chevauche la réservation annulée, le remettre comme disponible
      if (overlaps) {
        // Affichage d'un log indiquant quel créneau est remis comme disponible
        console.log(`Créneau ${slot.startTime}-${slot.endTime} chevauche la réservation annulée - marqué comme disponible`);
        // Mise à false du champ isBooked pour rendre le créneau à nouveau disponible
        slot.isBooked = false;
        // Mise à true du drapeau pour indiquer qu'une modification a été effectuée
        updated = true;
      }
    });

    // Si au moins un créneau a été modifié, sauvegarder les changements en base de données
    if (updated) {
      // Sauvegarde du document de disponibilité modifié dans MongoDB
      await availability.save();
      // Affichage d'un message de confirmation de la mise à jour
      console.log('Disponibilités mises à jour après annulation pour la date:', booking.date);
      // Retour true pour indiquer le succès
      return true;
    }

    // Retour false si aucun créneau n'a été modifié
    return false;
  // Bloc catch pour gérer les erreurs lors de la libération
  } catch (error) {
    // Affichage de l'erreur dans la console
    console.error('Erreur lors de la mise à jour des disponibilités après annulation:', error);
    // Retour false pour indiquer l'échec
    return false;
  }
}

// ============================================================================
// NOTE: Les fonctions sendBookingConfirmation, sendBookingStatusEmail et
// sendServiceCompletedEmail de sendEmail.ts sont utilisées séparément.
// Ce fichier (index.ts) contient les fonctions spécifiques au salon de coiffure.
// ============================================================================
