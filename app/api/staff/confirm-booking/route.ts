// Importation des types NextRequest et NextResponse pour gérer les requêtes et réponses HTTP
import { NextRequest, NextResponse } from 'next/server';
// Importation de getServerSession pour récupérer la session utilisateur côté serveur
import { getServerSession } from 'next-auth';
// Importation des options de configuration d'authentification NextAuth
import { authOptions } from '@/app/lib/utils/authOptions';
// Importation de la fonction de connexion à la base de données MongoDB
import { connectToDatabase } from '@/app/lib/mongodb/index';
// Importation de ObjectId pour manipuler les identifiants MongoDB
import { ObjectId } from 'mongodb';
// Importation de la fonction d'envoi d'emails de changement de statut de réservation
import { sendBookingStatusEmail } from '@/app/lib/email/sendEmail';
// Importation de la fonction d'envoi d'emails générique
import { sendEmail } from '@/app/lib/email/index';
// Importation de la fonction de rendu des composants React Email en HTML
import { render } from '@react-email/render';
// Importation du template d'email de confirmation de réservation pour le client
import BookingConfirmationEmail from '@/app/components/emails/BookingConfirmation';
// Importation du template d'email de notification pour le staff
import StaffNotificationEmail from '@/app/components/emails/StaffNotification';

// Définition de l'interface TypeScript pour l'objet de mise à jour de la réservation
interface UpdateData {
  // Nouveau statut de la réservation
  status: string;
  // Date et heure de confirmation
  confirmedAt: Date;
  // Identifiant du staff qui a confirmé
  confirmedBy: string;
  // Date de dernière mise à jour
  updatedAt: Date;
  // Statut du paiement (optionnel, utilisé pour le paiement en espèces)
  paymentStatus?: string;
  // Date du paiement (optionnel, utilisé pour le paiement en espèces)
  paidAt?: Date;
}

// Définition de la fonction POST pour confirmer une réservation par le staff
export async function POST(req: NextRequest) {
  // Bloc try-catch pour gérer les erreurs potentielles
  try {
    // Vérifier l'authentification de l'utilisateur
    const session = await getServerSession(authOptions);
    // Si l'utilisateur n'est pas connecté, retourner une erreur 401 (non autorisé)
    if (!session?.user) {
      return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
    }

    // Vérifier que l'utilisateur connecté est un membre du staff
    if (!session.user.isStaff) {
      // Retourner une erreur 403 (accès refusé) si ce n'est pas un staff
      return NextResponse.json({ error: 'Accès refusé' }, { status: 403 });
    }

    // Extraire l'ID de réservation et l'option de confirmation de paiement depuis le corps de la requête
    const { bookingId, confirmPayment } = await req.json();
    // Vérifier que l'ID de réservation est présent
    if (!bookingId) {
      // Retourner une erreur 400 si l'ID est manquant
      return NextResponse.json({ error: 'ID de réservation manquant' }, { status: 400 });
    }

    // Établir la connexion à la base de données MongoDB
    const { db } = await connectToDatabase();

    // Rechercher la réservation dans la collection 'bookings' par son identifiant
    const booking = await db.collection('bookings').findOne({
      _id: new ObjectId(bookingId),
    });

    // Si la réservation n'est pas trouvée, retourner une erreur 404
    if (!booking) {
      return NextResponse.json({ error: 'Réservation non trouvée' }, { status: 404 });
    }

    // Vérifier si la réservation est déjà confirmée pour éviter les doublons
    if (booking.status === 'confirmed') {
      // Retourner un message indiquant que la réservation est déjà confirmée
      return NextResponse.json({ message: 'Réservation déjà confirmée' });
    }

    // Préparer les données de mise à jour pour la confirmation de la réservation
    const updateData: UpdateData = {
      // Passer le statut à "confirmed"
      status: 'confirmed',
      // Enregistrer la date et l'heure de confirmation
      confirmedAt: new Date(),
      // Enregistrer l'identifiant du staff qui confirme
      confirmedBy: session.user.id,
      // Enregistrer la date de dernière mise à jour
      updatedAt: new Date(),
    };

    // Si le paiement est en espèces et que le staff confirme la réception du paiement
    if (booking.paymentMethod === 'cash' && confirmPayment === true) {
      // Mettre à jour le statut du paiement à "paid" (payé)
      updateData.paymentStatus = 'paid';
      // Enregistrer la date du paiement en espèces
      updateData.paidAt = new Date();
    }

    // Mettre à jour la réservation dans la base de données avec les données préparées
    await db.collection('bookings').updateOne(
      // Filtrer par l'identifiant de la réservation
      { _id: new ObjectId(bookingId) },
      // Appliquer les modifications
      { $set: updateData }
    );

    // Envoyer un email de confirmation au client
    try {
      // Appeler la fonction d'envoi d'email de changement de statut avec le statut "confirmed"
      await sendBookingStatusEmail(booking, 'confirmed');
      // Afficher un message de succès dans la console
      console.log('Email de confirmation envoyé au client');
    } catch (emailError) {
      // En cas d'erreur d'envoi, l'afficher sans bloquer le processus
      console.error('Erreur lors de l\'envoi de l\'email au client:', emailError);
    }

    // Envoyer un email de notification au staff pour l'informer de la confirmation
    try {
      // Générer le HTML de l'email à partir du composant React StaffNotificationEmail
      const staffEmailHtml = await render(
        // Passer les données de la réservation au composant email
        StaffNotificationEmail({
          booking: {
            // Identifiant de la réservation converti en chaîne
            _id: booking._id.toString(),
            // Date de la réservation
            date: booking.date,
            // Heure de début
            startTime: booking.startTime,
            // Détails du service réservé
            serviceDetails: booking.serviceDetails,
            // Informations de l'utilisateur
            user: booking.user,
            // Mode de paiement choisi
            paymentMethod: booking.paymentMethod,
            // Statut du paiement mis à jour (ou le statut existant si non modifié)
            paymentStatus: updateData.paymentStatus || booking.paymentStatus
          }
        })
      );

      // Envoyer l'email de notification au staff via la fonction d'envoi générique
      await sendEmail({
        // Adresse email du staff (depuis les variables d'environnement ou adresse par défaut)
        to: process.env.STAFF_EMAIL || 'contact@cophairstyle.com',
        // Objet de l'email de notification
        subject: 'Réservation confirmée par le staff - Co\'phairstyle',
        // Contenu HTML généré par le composant React Email
        html: staffEmailHtml,
      });

      // Afficher un message de succès dans la console
      console.log('Email de notification envoyé au staff');
    } catch (emailError) {
      // En cas d'erreur d'envoi au staff, l'afficher sans bloquer le processus
      console.error('Erreur lors de l\'envoi de l\'email au staff:', emailError);
    }

    // Retourner une réponse de succès avec les détails de la confirmation
    return NextResponse.json({
      // Message de confirmation
      message: 'Réservation confirmée avec succès',
      // Indiquer si le paiement en espèces a également été confirmé
      paymentUpdated: booking.paymentMethod === 'cash' && confirmPayment === true
    });
  } catch (error) {
    // En cas d'erreur globale, afficher les détails dans la console du serveur
    console.error('Erreur lors de la confirmation de la réservation:', error);
    // Retourner une erreur 500 (erreur interne du serveur)
    return NextResponse.json(
      { error: 'Erreur lors de la confirmation de la réservation' },
      { status: 500 }
    );
  }
}
