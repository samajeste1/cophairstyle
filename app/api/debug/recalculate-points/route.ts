// Importation de NextResponse pour créer des réponses HTTP standardisées
import { NextResponse } from 'next/server';
// Importation de getServerSession pour récupérer la session utilisateur côté serveur
import { getServerSession } from 'next-auth/next';
// Importation des options d'authentification NextAuth configurées pour l'application
import { authOptions } from '@/app/lib/utils/authOptions';
// Importation de la fonction de connexion à la base de données MongoDB via Mongoose
import dbConnect from '@/app/lib/dbConnect';
// Importation de mongoose pour accéder aux modèles enregistrés
import mongoose from 'mongoose';

// Route POST /api/debug/recalculate-points - Recalculer les points de fidélité pour tous les utilisateurs
export async function POST() {
  try {
    // Récupérer la session de l'utilisateur actuellement connecté
    const session = await getServerSession(authOptions);

    // Vérifier si un utilisateur est bien connecté
    if (!session?.user) {
      // Retourner une erreur 401 si aucun utilisateur n'est connecté
      return NextResponse.json(
        { error: 'Non autorisé' },
        { status: 401 }
      );
    }

    // Vérifier si l'utilisateur connecté est membre du staff (administrateur)
    if (!(session.user as any).isStaff) {
      // Retourner une erreur 403 si l'utilisateur n'est pas administrateur
      return NextResponse.json(
        { error: 'Accès restreint aux administrateurs' },
        { status: 403 }
      );
    }

    // Établir la connexion à la base de données MongoDB
    await dbConnect();

    // Récupérer le modèle User depuis les modèles enregistrés de Mongoose
    const UserModel = mongoose.models.User;
    // Récupérer le modèle Booking depuis les modèles enregistrés de Mongoose
    const BookingModel = mongoose.models.Booking;

    // Récupérer toutes les réservations ayant le statut "completed" (terminées)
    const completedBookings = await BookingModel.find({ status: 'completed' });
    // Afficher le nombre de réservations complétées trouvées
    console.log(`Nombre de réservations complétées trouvées: ${completedBookings.length}`);

    // Réinitialiser les points et l'historique des points pour tous les utilisateurs
    await UserModel.updateMany({}, { $set: { points: 0, pointsHistory: [] } });
    // Confirmer la réinitialisation dans la console
    console.log('Points de fidélité réinitialisés pour tous les utilisateurs');

    // Objet pour stocker les résultats du recalcul (succès, erreurs, points par utilisateur)
    const results = {
      success: 0,          // Compteur de mises à jour réussies
      errors: 0,           // Compteur d'erreurs
      userPoints: {}       // Dictionnaire des points par userId
    };

    // Parcourir chaque réservation complétée pour recalculer les points
    for (const booking of completedBookings) {
      try {
        // Vérifier si la réservation possède un userId et des points à attribuer
        if (!booking.userId || !booking.serviceDetails?.points) {
          // Afficher un avertissement et ignorer cette réservation
          console.log(`Réservation ${booking._id} ignorée: userId ou points manquants`);
          // Passer à la réservation suivante
          continue;
        }

        // Convertir le userId en chaîne de caractères
        const userId = booking.userId.toString();
        // Récupérer le nombre de points à attribuer
        const points = booking.serviceDetails.points;
        // Récupérer le nom du service
        const serviceName = booking.serviceDetails.name;

        // Mettre à jour l'utilisateur : incrémenter les points et ajouter à l'historique
        const updateResult = await UserModel.findByIdAndUpdate(
          userId,
          {
            $inc: { points: points },                    // Incrémenter le compteur de points
            $push: {
              pointsHistory: {
                date: booking.completedAt || booking.updatedAt || new Date(),  // Date de complétion
                points: points,                           // Nombre de points attribués
                serviceId: booking.serviceId,             // Identifiant du service
                serviceName: serviceName,                 // Nom du service
                bookingId: booking._id                    // Identifiant de la réservation
              }
            }
          },
          { new: true }                                  // Retourner le document mis à jour
        );

        // Si la mise à jour a réussi (utilisateur trouvé et modifié)
        if (updateResult) {
          // Incrémenter le compteur de succès
          results.success++;
          // Accumuler les points pour cet utilisateur dans le dictionnaire
          results.userPoints[userId] = (results.userPoints[userId] || 0) + points;
          // Afficher un message de succès dans la console
          console.log(`Points attribués: ${points} à l'utilisateur ${userId} pour le service ${serviceName}`);
        } else {
          // Incrémenter le compteur d'erreurs si l'utilisateur n'est pas trouvé
          results.errors++;
          // Afficher un avertissement dans la console
          console.log(`Utilisateur ${userId} non trouvé`);
        }
      } catch (error) {
        // Incrémenter le compteur d'erreurs en cas d'exception
        results.errors++;
        // Afficher l'erreur détaillée pour cette réservation
        console.error(`Erreur lors du traitement de la réservation ${booking._id}:`, error);
      }
    }

    // Récupérer tous les utilisateurs avec leurs points mis à jour (uniquement les champs nécessaires)
    const users = await UserModel.find({}, 'name email points');

    // Retourner la réponse JSON avec le résumé du recalcul et la liste des utilisateurs
    return NextResponse.json({
      message: 'Recalcul des points terminé',
      stats: {
        totalBookings: completedBookings.length,   // Nombre total de réservations traitées
        success: results.success,                   // Nombre de mises à jour réussies
        errors: results.errors                      // Nombre d'erreurs rencontrées
      },
      users: users.map(user => ({
        id: user._id,                // Identifiant unique de l'utilisateur
        name: user.name,             // Nom de l'utilisateur
        email: user.email,           // Email de l'utilisateur
        points: user.points || 0     // Points de fidélité (0 par défaut)
      }))
    });
  } catch (error) {
    // Afficher l'erreur dans la console en cas d'exception globale
    console.error('Erreur lors du recalcul des points:', error);
    // Retourner une erreur 500 en cas de problème serveur
    return NextResponse.json(
      { error: 'Une erreur est survenue lors du recalcul des points' },
      { status: 500 }
    );
  }
}