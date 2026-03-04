// Importation de NextResponse pour créer des réponses HTTP standardisées
import { NextResponse } from 'next/server';
// Importation de getServerSession pour récupérer la session utilisateur côté serveur
import { getServerSession } from 'next-auth';
// Importation des options d'authentification NextAuth configurées pour l'application
import { authOptions } from '@/app/lib/utils/authOptions';
// Importation de la fonction de connexion à la base de données MongoDB
import dbConnect from '@/app/lib/dbConnect';
// Importation du modèle User pour interagir avec la collection des utilisateurs
import { User } from '@/app/models/User';
// Importation de mongoose pour accéder aux fonctionnalités MongoDB
import mongoose from 'mongoose';

// Route GET /api/admin/make-admin - Attribuer les droits d'administrateur à l'utilisateur connecté
export async function GET(request: Request) {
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

    // Vérifier si l'email de l'utilisateur connecté correspond à l'email du staff défini dans les variables d'environnement
    const isStaffEmail = session.user.email === process.env.STAFF_EMAIL;

    // Si l'email ne correspond pas à celui du staff
    if (!isStaffEmail) {
      // Retourner une erreur 403 (accès interdit) car l'utilisateur n'est pas membre du staff
      return NextResponse.json(
        { error: 'Non autorisé - Vous n\'êtes pas un membre du staff' },
        { status: 403 }
      );
    }

    // Établir la connexion à la base de données MongoDB
    await dbConnect();

    // Rechercher l'utilisateur dans la base de données par son adresse email
    const user = await (User as any).findOne({ email: session.user.email });

    // Si l'utilisateur n'est pas trouvé dans la base de données
    if (!user) {
      // Retourner une erreur 404 indiquant que l'utilisateur n'existe pas
      return NextResponse.json(
        { error: 'Utilisateur non trouvé' },
        { status: 404 }
      );
    }

    // Mettre à jour le rôle de l'utilisateur en 'admin'
    user.role = 'admin';
    // Sauvegarder les modifications dans la base de données
    await user.save();

    // Retourner une réponse de succès avec les informations de l'utilisateur mis à jour
    return NextResponse.json({
      message: 'Droits d\'administrateur accordés avec succès',
      user: {
        id: user._id,        // Identifiant unique de l'utilisateur
        name: user.name,      // Nom de l'utilisateur
        email: user.email,    // Adresse email de l'utilisateur
        role: user.role       // Nouveau rôle de l'utilisateur (admin)
      }
    });
  } catch (error) {
    // Afficher l'erreur complète dans la console serveur pour le débogage
    console.error('Erreur lors de l\'attribution des droits d\'administrateur:', error);
    // Retourner une erreur 500 en cas de problème serveur inattendu
    return NextResponse.json(
      { error: 'Erreur lors de l\'attribution des droits d\'administrateur' },
      { status: 500 }
    );
  }
}