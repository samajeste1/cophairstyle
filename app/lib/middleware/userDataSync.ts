// Importation du client MongoDB et du type ObjectId pour les identifiants MongoDB
import { MongoClient, ObjectId } from 'mongodb';
// Importation du nom de la base de données depuis la configuration
import { DB_NAME } from '@/app/lib/config/database';

/**
 * Middleware pour synchroniser les informations utilisateur dans les réservations
 * et mettre à jour les points de fidélité
 */
// Fonction asynchrone qui synchronise les données utilisateur dans les réservations
export async function syncUserData(client: MongoClient) {
  // Bloc try-catch pour gérer les erreurs de synchronisation
  try {
    // Affichage d'un message de log pour indiquer le début de la synchronisation
    console.log('Synchronisation des données utilisateur...');

    // Récupération de la base de données spécifique via le nom configuré
    const db = client.db(DB_NAME);
    // Récupération de la collection des réservations
    const bookingsCollection = db.collection('bookings');
    // Récupération de la collection des utilisateurs
    const usersCollection = db.collection('users');

    // 1. Mettre à jour les informations utilisateur dans les réservations
    // Récupération de tous les utilisateurs de la base de données
    const users = await usersCollection.find({}).toArray();
    // Affichage du nombre d'utilisateurs trouvés
    console.log(`${users.length} utilisateurs trouvés pour la synchronisation`);

    // Compteur pour suivre le nombre de réservations mises à jour
    let updatedBookings = 0;

    // Parcours de chaque utilisateur pour synchroniser ses données dans les réservations
    for (const user of users) {
      // Mettre à jour toutes les réservations de cet utilisateur
      // Recherche par userId, userEmail, ou user.email pour couvrir tous les formats possibles
      const updateResult = await bookingsCollection.updateMany(
        {
          // Utilisation de l'opérateur $or pour chercher par différents critères
          $or: [
            // Recherche par identifiant utilisateur (format chaîne)
            { userId: user._id.toString() },
            // Recherche par email dans le champ userEmail
            { userEmail: user.email },
            // Recherche par email dans l'objet imbriqué user.email
            { 'user.email': user.email }
          ]
        },
        {
          // Mise à jour des champs avec les informations actuelles de l'utilisateur
          $set: {
            // Mise à jour de l'identifiant utilisateur
            userId: user._id.toString(),
            // Mise à jour de l'email utilisateur
            userEmail: user.email,
            // Mise à jour de l'objet user imbriqué avec les informations complètes
            user: {
              // Nom de l'utilisateur, 'Client' par défaut si non défini
              name: user.name || 'Client',
              // Email de l'utilisateur
              email: user.email,
              // Image de profil de l'utilisateur
              image: user.image
            }
          }
        }
      );

      // Incrémentation du compteur avec le nombre de documents modifiés
      updatedBookings += updateResult.modifiedCount;
    }

    // Affichage du nombre total de réservations mises à jour
    console.log(`${updatedBookings} réservations mises à jour avec les informations utilisateur`);

    // Retourne true pour indiquer que la synchronisation a réussi
    return true;
  } catch (error) {
    // Affichage de l'erreur dans la console en cas d'échec
    console.error('Erreur lors de la synchronisation des données utilisateur:', error);
    // Retourne false pour indiquer que la synchronisation a échoué
    return false;
  }
}

/**
 * Fonction pour recalculer les points de fidélité d'un utilisateur spécifique
 */
// Fonction asynchrone qui recalcule les points de fidélité pour un utilisateur donné
export async function recalculateUserPoints(client: MongoClient, userId: string) {
  // Bloc try-catch pour gérer les erreurs de recalcul
  try {
    // Affichage d'un message de log pour indiquer le début du recalcul
    console.log(`Recalcul des points pour l'utilisateur ${userId}...`);

    // Récupération de la base de données spécifique
    const db = client.db(DB_NAME);
    // Récupération de la collection des réservations
    const bookingsCollection = db.collection('bookings');
    // Récupération de la collection des utilisateurs
    const usersCollection = db.collection('users');

    // Réinitialiser les points et l'historique des points pour cet utilisateur
    // Mise à jour de l'utilisateur : remise à zéro des points et de l'historique
    await usersCollection.updateOne(
      // Filtre : recherche par ObjectId de l'utilisateur
      { _id: new ObjectId(userId) },
      // Mise à jour : points à 0 et historique des points vide
      { $set: { points: 0, pointsHistory: [] } }
    );

    // Récupérer toutes les réservations complétées de cet utilisateur
    const completedBookings = await bookingsCollection.find({
      // Filtre par identifiant utilisateur
      userId: userId,
      // Filtre par statut : uniquement les réservations terminées
      status: 'completed'
    }).toArray(); // Conversion du curseur en tableau

    // Affichage du nombre de réservations complétées trouvées
    console.log(`${completedBookings.length} réservations complétées trouvées pour l'utilisateur`);

    // Compteur pour suivre le total des points ajoutés
    let totalPointsAdded = 0;

    // Recalculer les points pour chaque réservation complétée
    // Parcours de chaque réservation terminée
    for (const booking of completedBookings) {
      // Vérifier si la réservation a des points à attribuer
      // Ignorer les réservations sans détails de service ou sans points
      if (!booking.serviceDetails?.points) {
        // Affichage d'un message indiquant que la réservation est ignorée
        console.log(`Réservation ${booking._id} ignorée: points manquants`);
        // Passer à la réservation suivante
        continue;
      }

      // Récupération du nombre de points à attribuer depuis les détails du service
      const points = booking.serviceDetails.points;
      // Récupération du nom du service pour l'historique
      const serviceName = booking.serviceDetails.name;

      // Bloc try-catch interne pour gérer les erreurs individuelles de mise à jour
      try {
        // Utiliser la commande directe de MongoDB pour éviter les problèmes de typage
        // Construction de la commande de mise à jour MongoDB
        const updateCommand = {
          // Nom de la commande : update sur la collection 'users'
          update: 'users',
          // Tableau des opérations de mise à jour
          updates: [
            {
              // Filtre : recherche par ObjectId de l'utilisateur
              q: { _id: new ObjectId(userId) },
              // Opérations de mise à jour
              u: {
                // Incrémentation du compteur de points
                $inc: { points: points },
                // Ajout d'une entrée dans l'historique des points
                $push: {
                  // Nouvel élément dans le tableau pointsHistory
                  pointsHistory: {
                    // Date de l'attribution des points (date de complétion, de mise à jour, ou date actuelle)
                    date: booking.completedAt || booking.updatedAt || new Date(),
                    // Nombre de points attribués
                    points: points,
                    // Identifiant du service associé
                    serviceId: booking.serviceId,
                    // Nom du service pour l'affichage
                    serviceName: serviceName,
                    // Identifiant de la réservation associée
                    bookingId: booking._id
                  }
                }
              }
            }
          ]
        };

        // Exécution de la commande de mise à jour directement sur la base de données
        await db.command(updateCommand);
        // Incrémentation du compteur total de points ajoutés
        totalPointsAdded += points;
      } catch (updateError) {
        // Affichage de l'erreur pour cette réservation spécifique
        console.error(`Erreur lors de la mise à jour des points pour la réservation ${booking._id}:`, updateError);
      }
    }

    // Récupérer les points mis à jour
    // Requête pour vérifier les points actuels de l'utilisateur après recalcul
    const updatedUser = await usersCollection.findOne(
      // Filtre : recherche par ObjectId de l'utilisateur
      { _id: new ObjectId(userId) },
      // Projection : récupérer uniquement les champs name, email et points
      { projection: { name: 1, email: 1, points: 1 } }
    );

    // Affichage du nombre total de points attribués à l'utilisateur
    console.log(`${totalPointsAdded} points attribués à l'utilisateur ${updatedUser?.name || userId}`);
    // Affichage du nouveau total de points de l'utilisateur
    console.log(`Nouveaux points totaux: ${updatedUser?.points || 0}`);

    // Retourne true pour indiquer que le recalcul a réussi
    return true;
  } catch (error) {
    // Affichage de l'erreur dans la console en cas d'échec global
    console.error(`Erreur lors du recalcul des points pour l'utilisateur ${userId}:`, error);
    // Retourne false pour indiquer que le recalcul a échoué
    return false;
  }
}
