// Importation de NextResponse pour gérer les réponses HTTP dans Next.js
import { NextResponse } from 'next/server';
// Importation de getServerSession depuis next-auth/next pour récupérer la session utilisateur côté serveur
import { getServerSession } from 'next-auth/next';
// Importation des options de configuration d'authentification NextAuth
import { authOptions } from '@/app/lib/utils/authOptions';
// Importation du client MongoDB amélioré avec des fonctionnalités supplémentaires
import { getEnhancedDbClient } from '@/app/lib/mongodb/enhancedClient';
// Importation de la fonction de recalcul des points de fidélité de l'utilisateur
import { recalculateUserPoints } from '@/app/lib/middleware/userDataSync';
// Importation de mongoose (non utilisé directement mais nécessaire pour l'initialisation des modèles)
import mongoose from 'mongoose';
// Importation de la fonction d'envoi d'emails générique
import { sendEmail } from '@/app/lib/email/index';
// Importation du modèle Mongoose pour les utilisateurs
import { User } from '@/app/models/User';
// Importation du modèle Mongoose pour les services
import Service from '@/app/models/Service';
// Importation du modèle Mongoose pour les réservations
import Booking from '@/app/models/Booking';
// Importation de ObjectId pour manipuler les identifiants MongoDB
import { ObjectId } from 'mongodb';

// Définition de la fonction POST pour marquer une réservation comme terminée
export async function POST(request: Request) {
  // Bloc try-catch pour gérer les erreurs potentielles
  try {
    // Vérifier l'authentification de l'utilisateur
    const session = await getServerSession(authOptions);

    // Vérifier que l'utilisateur est connecté et possède une adresse email
    if (!session?.user?.email) {
      // Retourner une erreur 401 si l'utilisateur n'est pas authentifié
      return NextResponse.json(
        { error: 'Non autorisé' },
        { status: 401 }
      );
    }

    // Vérifier que l'utilisateur connecté est un membre du staff
    if (!(session.user as any).isStaff) {
      // Retourner une erreur 403 si l'utilisateur n'est pas du personnel
      return NextResponse.json(
        { error: 'Accès restreint au personnel' },
        { status: 403 }
      );
    }

    // Extraire l'ID de la réservation depuis le corps de la requête JSON
    const { bookingId } = await request.json();

    // Vérifier que l'ID de réservation est présent
    if (!bookingId) {
      // Retourner une erreur 400 si l'ID est manquant
      return NextResponse.json(
        { error: 'ID de réservation manquant' },
        { status: 400 }
      );
    }

    // Établir la connexion à la base de données via le client MongoDB amélioré
    const client = await getEnhancedDbClient();
    // Sélectionner la base de données par défaut
    const db = client.db();

    // Accéder directement à la collection 'bookings' de MongoDB (sans passer par Mongoose)
    const bookingsCollection = db.collection('bookings');

    // Rechercher la réservation dans la collection par son identifiant
    const booking = await bookingsCollection.findOne({ _id: new ObjectId(bookingId) });

    // Si la réservation n'est pas trouvée, retourner une erreur 404
    if (!booking) {
      return NextResponse.json(
        { error: 'Réservation non trouvée' },
        { status: 404 }
      );
    }

    // Vérifier si la réservation est déjà marquée comme terminée
    if (booking.status === 'completed') {
      // Retourner une erreur 400 si la réservation est déjà complétée
      return NextResponse.json(
        { error: 'Cette réservation est déjà marquée comme terminée' },
        { status: 400 }
      );
    }

    // Si la réservation est associée à un utilisateur, attribuer les points de fidélité
    if (booking.userId) {
      // Afficher un message de début d'attribution des points
      console.log('Attribution des points de fidélité...');

      // Bloc try-catch pour ne pas bloquer le processus si l'attribution des points échoue
      try {
        // Recalculer les points de fidélité de l'utilisateur en fonction de ses réservations
        await recalculateUserPoints(client, booking.userId.toString());
        // Afficher un message de succès dans la console
        console.log('Points de fidélité recalculés avec succès');
      } catch (pointsError) {
        // En cas d'erreur, l'afficher dans la console sans interrompre le flux
        console.error('Erreur lors de l\'attribution des points:', pointsError);
      }
    } else {
      // Si aucun utilisateur n'est associé, afficher un message informatif
      console.log('Pas de userId associé à cette réservation, aucun point attribué');
    }

    // Créer un objet Date pour la date actuelle
    const now = new Date();
    // Mettre à jour le statut de la réservation à "completed" dans la base de données
    const updateResult = await bookingsCollection.updateOne(
      // Filtrer par l'identifiant de la réservation
      { _id: new ObjectId(bookingId) },
      {
        $set: {
          // Passer le statut à "completed" (terminée)
          status: 'completed',
          // Enregistrer la date et l'heure de complétion
          completedAt: now,
          // Enregistrer l'email du staff qui a marqué la réservation comme terminée
          completedBy: session.user.email,
          // Enregistrer la date de dernière mise à jour
          updatedAt: now
        }
      }
    );

    // Vérifier que la mise à jour a bien été effectuée
    if (updateResult.modifiedCount === 0) {
      // Retourner une erreur 500 si aucun document n'a été modifié
      return NextResponse.json(
        { error: 'Impossible de mettre à jour la réservation' },
        { status: 500 }
      );
    }

    // Afficher un message de succès dans la console
    console.log('Réservation mise à jour avec succès:', bookingId);

    // Envoyer un email de remerciement au client après la fin du service
    try {
      // Récupérer l'email de l'utilisateur depuis les données de la réservation
      const userEmail = booking.user?.email || booking.userEmail;
      // Récupérer le nom de l'utilisateur, avec "Client" comme valeur par défaut
      const userName = booking.user?.name || booking.userName || 'Client';

      // Vérifier qu'une adresse email est disponible pour l'envoi
      if (userEmail) {
        // Envoyer l'email de remerciement via la fonction d'envoi générique
        await sendEmail({
          // Destinataire de l'email
          to: userEmail,
          // Objet de l'email
          subject: 'Merci pour votre visite chez Co\'phairstyle',
          // Contenu HTML de l'email de remerciement
          html: `
            <h1>Merci pour votre visite</h1>
            <p>Bonjour ${userName},</p>
            <p>Nous vous remercions d'avoir choisi CopHairstyle pour votre coiffure.</p>
            <p>Nous espérons que vous êtes satisfait(e) de votre service et nous serions ravis de vous revoir bientôt.</p>
            <p>N'hésitez pas à nous laisser un avis ou à nous contacter si vous avez des questions.</p>
            <p>À bientôt !</p>
            <p>L'équipe CopHairstyle</p>
          `,
        });
        // Afficher un message de confirmation dans la console
        console.log('Email de fin de service envoyé à:', userEmail);
      } else {
        // Avertir si aucune adresse email n'est trouvée
        console.warn('Aucune adresse email trouvée pour l\'envoi de l\'email de fin de service');
      }
    } catch (error) {
      // En cas d'erreur d'envoi d'email, l'afficher sans bloquer le processus
      console.error('Erreur lors de l\'envoi de l\'email de fin de service:', error);
      // Ne pas bloquer le processus si l'email échoue
    }

    // Retourner une réponse de succès avec les détails de la réservation mise à jour
    return NextResponse.json({
      // Message de confirmation
      message: 'Réservation marquée comme terminée avec succès',
      // Détails de la réservation mise à jour
      booking: {
        // Identifiant de la réservation
        _id: bookingId,
        // Nouveau statut de la réservation
        status: 'completed',
        // Date et heure de complétion
        completedAt: now
      }
    });
  } catch (error) {
    // En cas d'erreur globale, afficher les détails dans la console du serveur
    console.error('Erreur lors de la complétion de la réservation:', error);
    // Retourner une erreur 500 (erreur interne du serveur)
    return NextResponse.json(
      { error: 'Une erreur est survenue lors de la complétion de la réservation' },
      { status: 500 }
    );
  }
}
