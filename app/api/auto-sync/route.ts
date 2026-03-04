// Importation de NextResponse pour créer des réponses HTTP standardisées
import { NextResponse } from 'next/server';
// Importation de getServerSession pour récupérer la session utilisateur côté serveur
import { getServerSession } from 'next-auth/next';
// Importation des options d'authentification NextAuth configurées pour l'application
import { authOptions } from '@/app/lib/utils/authOptions';
// Importation de la promesse de connexion au client MongoDB natif
import clientPromise from '@/app/lib/mongodb/client';
// Importation du nom de la base de données depuis la configuration centralisée
import { DB_NAME } from '@/app/lib/config/database';
// Importation de la fonction de synchronisation des données utilisateur
import { syncUserData } from '@/app/lib/middleware/userDataSync';
// Importation de ObjectId pour manipuler les identifiants MongoDB
import { ObjectId } from 'mongodb';

// Variable globale pour suivre si la synchronisation a déjà été effectuée (évite les doublons)
let hasSyncedData = false;

// Route POST /api/auto-sync - Synchronisation automatique des données utilisateur et recalcul des points
export async function POST() {
  try {
    // Vérifier si la synchronisation a déjà été effectuée pour éviter un double traitement
    if (hasSyncedData) {
      // Retourner un message indiquant que la synchronisation est ignorée car déjà faite
      return NextResponse.json({
        message: 'La synchronisation a déjà été effectuée pour cette session',
        status: 'skipped'
      });
    }

    // Obtenir une connexion au client MongoDB natif
    const client = await clientPromise;
    // Sélectionner la base de données par son nom
    const db = client.db(DB_NAME);

    // Étape 1 : Synchroniser les informations utilisateur entre les collections
    console.log('Synchronisation des données utilisateur...');
    // Appeler la fonction de synchronisation des données utilisateur
    await syncUserData(client);

    // Étape 2 : Recalculer les points de fidélité pour tous les utilisateurs
    console.log('Recalcul des points pour tous les utilisateurs...');

    // Récupérer tous les utilisateurs de la base de données
    const users = await db.collection('users').find({}).toArray();
    // Afficher le nombre d'utilisateurs trouvés dans la console
    console.log(`${users.length} utilisateurs trouvés`);

    // Réinitialiser les points et l'historique des points pour tous les utilisateurs à zéro
    await db.collection('users').updateMany(
      {},
      { $set: { points: 0, pointsHistory: [] } }
    );

    // Récupérer toutes les réservations ayant le statut "completed" (terminées)
    const completedBookings = await db.collection('bookings').find({
      status: 'completed'
    }).toArray();

    // Afficher le nombre de réservations complétées trouvées
    console.log(`${completedBookings.length} réservations complétées trouvées`);

    // Compteur pour le nombre d'utilisateurs mis à jour avec succès
    let updatedUsers = 0;
    // Compteur pour le nombre total de points attribués
    let totalPointsAdded = 0;

    // Parcourir chaque réservation complétée pour recalculer les points
    for (const booking of completedBookings) {
      try {
        // Vérifier si la réservation possède un userId et des points à attribuer
        if (!booking.userId || !booking.serviceDetails?.points) {
          // Afficher un message d'avertissement et ignorer cette réservation
          console.log(`Réservation ${booking._id} ignorée: userId ou points manquants`);
          // Passer à la réservation suivante
          continue;
        }

        // Convertir le userId en chaîne de caractères selon son type
        const userId = typeof booking.userId === 'string'
          ? booking.userId
          : booking.userId.toString();

        // Récupérer le nombre de points à attribuer depuis les détails du service
        const points = booking.serviceDetails.points;
        // Récupérer le nom du service depuis les détails du service
        const serviceName = booking.serviceDetails.name;

        try {
          // Construire la commande de mise à jour MongoDB pour incrémenter les points et ajouter à l'historique
          const updateCommand = {
            update: 'users',
            updates: [
              {
                // Cibler l'utilisateur par son ObjectId
                q: { _id: new ObjectId(userId) },
                u: {
                  // Incrémenter le compteur de points de l'utilisateur
                  $inc: { points: points },
                  // Ajouter une entrée dans l'historique des points
                  $push: {
                    pointsHistory: {
                      date: booking.completedAt || booking.updatedAt || new Date(),  // Date de complétion ou de mise à jour
                      points: points,                 // Nombre de points attribués
                      serviceId: booking.serviceId,   // Identifiant du service
                      serviceName: serviceName,       // Nom du service
                      bookingId: booking._id          // Identifiant de la réservation
                    }
                  }
                }
              }
            ]
          };

          // Exécuter la commande de mise à jour directement sur MongoDB
          const result = await db.command(updateCommand);

          // Vérifier si la mise à jour a effectivement modifié un document
          if (result.nModified > 0) {
            // Incrémenter le compteur d'utilisateurs mis à jour
            updatedUsers++;
            // Ajouter les points au total des points attribués
            totalPointsAdded += points;
            // Afficher un message de succès dans la console
            console.log(`${points} points attribués à l'utilisateur ${userId} pour le service ${serviceName}`);
          }
        } catch (updateError) {
          // Afficher l'erreur si la mise à jour des points échoue pour un utilisateur spécifique
          console.error(`Erreur lors de la mise à jour des points pour l'utilisateur ${userId}:`, updateError);
        }
      } catch (error) {
        // Afficher l'erreur si le traitement d'une réservation échoue
        console.error(`Erreur lors du traitement de la réservation ${booking._id}:`, error);
      }
    }

    // Marquer la synchronisation comme effectuée pour éviter les doublons
    hasSyncedData = true;

    // Retourner la réponse JSON avec le message de succès et les statistiques détaillées
    return NextResponse.json({
      message: 'Synchronisation automatique effectuée avec succès',
      status: 'success',
      stats: {
        users: users.length,                          // Nombre total d'utilisateurs
        completedBookings: completedBookings.length,  // Nombre de réservations complétées
        updatedUsers,                                 // Nombre d'utilisateurs mis à jour
        totalPointsAdded                              // Total de points attribués
      }
    });
  } catch (error) {
    // Afficher l'erreur dans la console en cas d'exception globale
    console.error('Erreur lors de la synchronisation automatique:', error);
    // Retourner une erreur 500 en cas de problème serveur
    return NextResponse.json(
      { error: 'Une erreur est survenue lors de la synchronisation automatique' },
      { status: 500 }
    );
  }
}