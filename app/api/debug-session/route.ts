// Importation de NextResponse pour créer des réponses HTTP standardisées
import { NextResponse } from 'next/server';
// Importation de getServerSession pour récupérer la session utilisateur côté serveur
import { getServerSession } from 'next-auth';
// Importation des options d'authentification NextAuth configurées pour l'application
import { authOptions } from '@/app/lib/utils/authOptions';
// Importation de la fonction de connexion à la base de données MongoDB via Mongoose
import dbConnect from '@/app/lib/dbConnect';
// Importation du modèle User pour interagir avec la collection des utilisateurs
import { User } from '@/app/models/User';
// Importation de mongoose pour accéder aux fonctionnalités MongoDB
import mongoose from 'mongoose';

// Route GET /api/debug-session - Récupérer les informations de session et de l'utilisateur en base (debug)
export async function GET() {
  try {
    // Récupérer la session de l'utilisateur actuellement connecté
    const session = await getServerSession(authOptions);

    // Vérifier si un utilisateur est bien connecté
    if (!session?.user) {
      // Retourner une erreur 401 si aucune session utilisateur n'est trouvée
      return NextResponse.json({ error: 'Aucune session utilisateur trouvée' }, { status: 401 });
    }

    // Établir la connexion à la base de données MongoDB
    await dbConnect();

    // Rechercher l'utilisateur dans la base de données par son adresse email
    const user = await (User as any).findOne({ email: session.user.email });

    // Retourner les informations de session et de l'utilisateur en base de données
    return NextResponse.json({
      session: {
        user: session.user               // Informations de l'utilisateur depuis la session NextAuth
      },
      databaseUser: user ? {
        _id: user._id,                   // Identifiant unique de l'utilisateur en base
        name: user.name,                 // Nom de l'utilisateur
        email: user.email,               // Email de l'utilisateur
        role: user.role,                 // Rôle de l'utilisateur (admin, user, etc.)
        points: user.points,             // Points de fidélité de l'utilisateur
        createdAt: user.createdAt        // Date de création du compte
      } : null                            // Null si l'utilisateur n'est pas trouvé en base
    });
  } catch (error) {
    // Afficher l'erreur dans la console en cas d'exception
    console.error('Erreur lors de la récupération des informations de session:', error);
    // Retourner une erreur 500 en cas de problème serveur
    return NextResponse.json(
      { error: 'Erreur lors de la récupération des informations de session' },
      { status: 500 }
    );
  }
}