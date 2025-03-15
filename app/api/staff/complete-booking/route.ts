import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/app/lib/utils/authOptions';
import { getEnhancedDbClient } from '@/app/lib/mongodb/enhancedClient';
import { recalculateUserPoints } from '@/app/lib/middleware/userDataSync';
import mongoose from 'mongoose';
import { sendEmail } from '@/app/lib/email/index';
// Importer les modèles directement
import { User } from '@/app/models/User';
import Service from '@/app/models/Service';
import Booking from '@/app/models/Booking';
import { ObjectId } from 'mongodb';

export async function POST(request: Request) {
  try {
    // Vérifier l'authentification
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.email) {
      return NextResponse.json(
        { error: 'Non autorisé' },
        { status: 401 }
      );
    }

    // Vérifier que l'utilisateur est un staff
    if (!(session.user as any).isStaff) {
      return NextResponse.json(
        { error: 'Accès restreint au personnel' },
        { status: 403 }
      );
    }

    // Récupérer l'ID de la réservation
    const { bookingId } = await request.json();
    
    if (!bookingId) {
      return NextResponse.json(
        { error: 'ID de réservation manquant' },
        { status: 400 }
      );
    }

    // Établir la connexion à la base de données
    const client = await getEnhancedDbClient();
    const db = client.db();
    
    // Utiliser directement la collection MongoDB au lieu du modèle Mongoose
    const bookingsCollection = db.collection('bookings');
    
    // Récupérer la réservation
    const booking = await bookingsCollection.findOne({ _id: new ObjectId(bookingId) });
    
    if (!booking) {
      return NextResponse.json(
        { error: 'Réservation non trouvée' },
        { status: 404 }
      );
    }

    // Vérifier si la réservation est déjà complétée
    if (booking.status === 'completed') {
      return NextResponse.json(
        { error: 'Cette réservation est déjà marquée comme terminée' },
        { status: 400 }
      );
    }

    // Attribuer les points de fidélité si la réservation a un userId
    if (booking.userId) {
      console.log('Attribution des points de fidélité...');
      
      try {
        // Utiliser notre fonction de recalcul des points
        await recalculateUserPoints(client, booking.userId.toString());
        console.log('Points de fidélité recalculés avec succès');
      } catch (pointsError) {
        console.error('Erreur lors de l\'attribution des points:', pointsError);
      }
    } else {
      console.log('Pas de userId associé à cette réservation, aucun point attribué');
    }

    // Mettre à jour le statut de la réservation
    const now = new Date();
    const updateResult = await bookingsCollection.updateOne(
      { _id: new ObjectId(bookingId) },
      { 
        $set: {
          status: 'completed',
          completedAt: now,
          completedBy: session.user.email,
          updatedAt: now
        } 
      }
    );
    
    if (updateResult.modifiedCount === 0) {
      return NextResponse.json(
        { error: 'Impossible de mettre à jour la réservation' },
        { status: 500 }
      );
    }
    
    console.log('Réservation mise à jour avec succès:', bookingId);

    // Envoyer l'email de fin de service au client
    try {
      // Utiliser les données correctes de l'utilisateur
      const userEmail = booking.user?.email || booking.userEmail;
      const userName = booking.user?.name || booking.userName || 'Client';
      
      if (userEmail) {
        // Utiliser directement sendEmail pour plus de simplicité
        await sendEmail({
          to: userEmail,
          subject: 'Merci pour votre visite chez Co\'phairstyle',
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
        console.log('Email de fin de service envoyé à:', userEmail);
      } else {
        console.warn('Aucune adresse email trouvée pour l\'envoi de l\'email de fin de service');
      }
    } catch (error) {
      console.error('Erreur lors de l\'envoi de l\'email de fin de service:', error);
      // Ne pas bloquer le processus si l'email échoue
    }

    return NextResponse.json({
      message: 'Réservation marquée comme terminée avec succès',
      booking: {
        _id: bookingId,
        status: 'completed',
        completedAt: now
      }
    });
  } catch (error) {
    console.error('Erreur lors de la complétion de la réservation:', error);
    return NextResponse.json(
      { error: 'Une erreur est survenue lors de la complétion de la réservation' },
      { status: 500 }
    );
  }
} 