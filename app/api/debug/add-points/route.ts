import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/app/lib/utils/authOptions';
import dbConnect from '@/app/lib/dbConnect';
import mongoose from 'mongoose';
import { User } from '@/app/models/User';

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user) {
      return NextResponse.json(
        { error: 'Non autorisé' },
        { status: 401 }
      );
    }

    // Vérifier si l'utilisateur est un administrateur
    if (!(session.user as any).isStaff) {
      return NextResponse.json(
        { error: 'Accès restreint aux administrateurs' },
        { status: 403 }
      );
    }

    const { userId, points } = await request.json();

    if (!userId || !points) {
      return NextResponse.json(
        { error: 'userId et points sont requis' },
        { status: 400 }
      );
    }

    await dbConnect();

    // Récupérer l'utilisateur
    const UserModel = mongoose.models.User;
    const user = await UserModel.findById(userId);

    if (!user) {
      return NextResponse.json(
        { error: 'Utilisateur non trouvé' },
        { status: 404 }
      );
    }

    // Ajouter les points
    user.points = (user.points || 0) + points;

    // Sauvegarder les modifications
    await user.save();

    return NextResponse.json({
      success: true,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        points: user.points
      }
    });
  } catch (error) {
    console.error('Erreur lors de l\'ajout des points:', error);
    return NextResponse.json(
      { error: 'Une erreur est survenue lors de l\'ajout des points' },
      { status: 500 }
    );
  }
} 