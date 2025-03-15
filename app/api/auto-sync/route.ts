import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/app/lib/utils/authOptions';
import clientPromise from '@/app/lib/mongodb/client';
import { DB_NAME } from '@/app/lib/config/database';
import { syncUserData } from '@/app/lib/middleware/userDataSync';
import { ObjectId } from 'mongodb';

// Variable pour suivre si la synchronisation a été effectuée
let hasSyncedData = false;

export async function POST() {
  try {
    // Vérifier si la synchronisation a déjà été effectuée
    if (hasSyncedData) {
      return NextResponse.json({
        message: 'La synchronisation a déjà été effectuée pour cette session',
        status: 'skipped'
      });
    }
    
    // Obtenir une connexion à la base de données
    const client = await clientPromise;
    const db = client.db(DB_NAME);
    
    // 1. Synchroniser les informations utilisateur
    console.log('Synchronisation des données utilisateur...');
    await syncUserData(client);
    
    // 2. Recalculer les points pour tous les utilisateurs
    console.log('Recalcul des points pour tous les utilisateurs...');
    
    // Récupérer tous les utilisateurs
    const users = await db.collection('users').find({}).toArray();
    console.log(`${users.length} utilisateurs trouvés`);
    
    // Réinitialiser les points et l'historique des points pour tous les utilisateurs
    await db.collection('users').updateMany(
      {},
      { $set: { points: 0, pointsHistory: [] } }
    );
    
    // Récupérer toutes les réservations complétées
    const completedBookings = await db.collection('bookings').find({
      status: 'completed'
    }).toArray();
    
    console.log(`${completedBookings.length} réservations complétées trouvées`);
    
    // Recalculer les points pour chaque réservation complétée
    let updatedUsers = 0;
    let totalPointsAdded = 0;
    
    for (const booking of completedBookings) {
      try {
        // Vérifier si la réservation a un userId et des points à attribuer
        if (!booking.userId || !booking.serviceDetails?.points) {
          console.log(`Réservation ${booking._id} ignorée: userId ou points manquants`);
          continue;
        }
        
        const userId = typeof booking.userId === 'string' 
          ? booking.userId 
          : booking.userId.toString();
        
        const points = booking.serviceDetails.points;
        const serviceName = booking.serviceDetails.name;
        
        try {
          // Utiliser la commande directe de MongoDB pour éviter les problèmes de typage
          const updateCommand = {
            update: 'users',
            updates: [
              {
                q: { _id: new ObjectId(userId) },
                u: {
                  $inc: { points: points },
                  $push: {
                    pointsHistory: {
                      date: booking.completedAt || booking.updatedAt || new Date(),
                      points: points,
                      serviceId: booking.serviceId,
                      serviceName: serviceName,
                      bookingId: booking._id
                    }
                  }
                }
              }
            ]
          };
          
          const result = await db.command(updateCommand);
          
          if (result.nModified > 0) {
            updatedUsers++;
            totalPointsAdded += points;
            console.log(`${points} points attribués à l'utilisateur ${userId} pour le service ${serviceName}`);
          }
        } catch (updateError) {
          console.error(`Erreur lors de la mise à jour des points pour l'utilisateur ${userId}:`, updateError);
        }
      } catch (error) {
        console.error(`Erreur lors du traitement de la réservation ${booking._id}:`, error);
      }
    }
    
    // Marquer la synchronisation comme effectuée
    hasSyncedData = true;
    
    return NextResponse.json({
      message: 'Synchronisation automatique effectuée avec succès',
      status: 'success',
      stats: {
        users: users.length,
        completedBookings: completedBookings.length,
        updatedUsers,
        totalPointsAdded
      }
    });
  } catch (error) {
    console.error('Erreur lors de la synchronisation automatique:', error);
    return NextResponse.json(
      { error: 'Une erreur est survenue lors de la synchronisation automatique' },
      { status: 500 }
    );
  }
} 