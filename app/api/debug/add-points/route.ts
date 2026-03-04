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
// Importation du modèle User pour interagir avec la collection des utilisateurs
import { User } from '@/app/models/User';

// Route POST /api/debug/add-points - Ajouter manuellement des points de fidélité à un utilisateur (debug/admin)
export async function POST(request: Request) {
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

    // Extraire l'userId et les points depuis le corps de la requête JSON
    const { userId, points } = await request.json();

    // Vérifier que les deux paramètres requis sont fournis
    if (!userId || !points) {
      // Retourner une erreur 400 si userId ou points sont manquants
      return NextResponse.json(
        { error: 'userId et points sont requis' },
        { status: 400 }
      );
    }

    // Établir la connexion à la base de données MongoDB
    await dbConnect();

    // Récupérer le modèle User depuis les modèles enregistrés de Mongoose
    const UserModel = mongoose.models.User;
    // Rechercher l'utilisateur dans la base de données par son identifiant
    const user = await UserModel.findById(userId);

    // Si l'utilisateur n'est pas trouvé dans la base de données
    if (!user) {
      // Retourner une erreur 404 indiquant que l'utilisateur n'existe pas
      return NextResponse.json(
        { error: 'Utilisateur non trouvé' },
        { status: 404 }
      );
    }

    // Ajouter les points au solde actuel de l'utilisateur (ou initialiser à 0 si undefined)
    user.points = (user.points || 0) + points;

    // Sauvegarder les modifications de l'utilisateur dans la base de données
    await user.save();

    // Retourner une réponse de succès avec les informations de l'utilisateur mis à jour
    return NextResponse.json({
      success: true,
      user: {
        id: user._id,          // Identifiant unique de l'utilisateur
        name: user.name,        // Nom de l'utilisateur
        email: user.email,      // Email de l'utilisateur
        points: user.points     // Nouveau solde de points de fidélité
      }
    });
  } catch (error) {
    // Afficher l'erreur dans la console en cas d'exception
    console.error('Erreur lors de l\'ajout des points:', error);
    // Retourner une erreur 500 en cas de problème serveur
    return NextResponse.json(
      { error: 'Une erreur est survenue lors de l\'ajout des points' },
      { status: 500 }
    );
  }
}