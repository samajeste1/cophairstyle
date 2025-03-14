import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/lib/utils/authOptions';
import dbConnect from '@/app/lib/dbConnect';
import mongoose from 'mongoose';
import { sendEmail } from '@/app/lib/email/index';
// Importer les modèles directement
import { User } from '@/app/models/User';
import Service from '@/app/models/Service';
import Booking from '@/app/models/Booking';

export async function POST(request: Request) {
  try {
    // Vérifier l'authentification
    const session = await getServerSession(authOptions);
    if (!session || !session.user.isStaff) {
      return NextResponse.json(
        { error: 'Non autorisé' },
        { status: 401 }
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

    await dbConnect();
    
    // Utiliser directement mongoose.model pour éviter les problèmes de type
    const BookingModel = mongoose.models.Booking;
    const UserModel = mongoose.models.User;
    const ServiceModel = mongoose.models.Service;
    
    const booking = await BookingModel.findOne({ _id: bookingId });

    if (!booking) {
      return NextResponse.json(
        { error: 'Réservation non trouvée' },
        { status: 404 }
      );
    }

    // Vérifier que la réservation est confirmée
    if (booking.status !== 'confirmed') {
      return NextResponse.json(
        { error: 'La réservation doit être confirmée pour être marquée comme terminée' },
        { status: 400 }
      );
    }

    // Attribuer les points de fidélité si la réservation a un userId et un serviceId
    if (booking.userId) {
      console.log('Attribution des points de fidélité...');
      console.log('Données de la réservation:', JSON.stringify({
        id: booking._id,
        userId: booking.userId,
        serviceId: booking.serviceId,
        serviceDetails: booking.serviceDetails
      }));
      
      try {
        const user = await UserModel.findOne({ _id: booking.userId });
        const service = booking.serviceDetails ? null : await ServiceModel.findOne({ _id: booking.serviceId });
        
        // Utiliser les points du service ou des détails du service
        const pointsToAdd = service ? service.points : (booking.serviceDetails?.points || 0);
        
        console.log('Utilisateur trouvé:', user ? 'Oui' : 'Non', user ? `(ID: ${user._id}, Email: ${user.email})` : '');
        console.log('Points à attribuer:', pointsToAdd);
        
        if (user && pointsToAdd > 0) {
          console.log(`Points actuels de l'utilisateur: ${user.points || 0}`);
          
          // Ajouter les points au total de l'utilisateur
          user.points = (user.points || 0) + pointsToAdd;
          console.log(`Nouveaux points de l'utilisateur: ${user.points}`);
          
          // Vérifier si l'historique des points existe, sinon le créer
          if (!user.pointsHistory) {
            user.pointsHistory = [];
            console.log('Création de l\'historique des points');
          }
          
          // Ajouter l'entrée dans l'historique des points
          const historyEntry = {
            date: new Date(),
            points: pointsToAdd,
            serviceId: booking.serviceId,
            serviceName: booking.serviceDetails?.name || (service ? service.name : 'Service inconnu'),
            bookingId: booking._id
          };
          console.log('Ajout dans l\'historique:', historyEntry);
          
          user.pointsHistory.push(historyEntry);
          await user.save();
          
          console.log(`Points attribués: ${pointsToAdd} à l'utilisateur ${user.email}`);
          console.log(`Nouveaux points totaux: ${user.points}`);
        } else {
          console.log('Impossible d\'attribuer les points: utilisateur non trouvé ou points à 0');
        }
      } catch (pointsError) {
        console.error('Erreur lors de l\'attribution des points:', pointsError);
      }
    } else {
      console.log('Pas de userId associé à cette réservation, aucun point attribué');
    }

    // Mettre à jour le statut de la réservation
    booking.status = 'completed';
    booking.completedAt = new Date();
    booking.completedBy = session.user.email;
    await booking.save();
    
    console.log('Réservation mise à jour avec succès:', booking._id);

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
      success: true,
      message: 'Réservation marquée comme terminée avec succès',
      booking: booking
    });
  } catch (error) {
    console.error('Erreur lors de la finalisation de la réservation:', error);
    return NextResponse.json(
      { error: 'Une erreur est survenue lors de la finalisation' },
      { status: 500 }
    );
  }
} 