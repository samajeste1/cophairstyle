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

// Route GET /api/debug/users - Récupérer la liste de tous les utilisateurs avec leurs points (debug/admin)
export async function GET() {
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
    // Récupérer tous les utilisateurs avec uniquement les champs nom, email et points
    const users = await UserModel.find({}, 'name email points');

    // Retourner la liste des utilisateurs formatée en JSON
    return NextResponse.json({
      users: users.map(user => ({
        id: user._id,                // Identifiant unique de l'utilisateur
        name: user.name,             // Nom de l'utilisateur
        email: user.email,           // Email de l'utilisateur
        points: user.points || 0     // Points de fidélité (0 par défaut si non défini)
      }))
    });
  } catch (error) {
    // Afficher l'erreur dans la console en cas d'exception
    console.error('Erreur lors de la récupération des utilisateurs:', error);
    // Retourner une erreur 500 en cas de problème serveur
    return NextResponse.json(
      { error: 'Une erreur est survenue lors de la récupération des utilisateurs' },
      { status: 500 }
    );
  }
}