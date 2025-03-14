import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/app/lib/utils/authOptions';
import dbConnect from '@/app/lib/dbConnect';
import mongoose from 'mongoose';
import { User } from '@/app/models/User';

export async function GET() {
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

    await dbConnect();

    // Récupérer tous les utilisateurs avec leurs points
    const UserModel = mongoose.models.User;
    const users = await UserModel.find({}, 'name email points');

    return NextResponse.json({
      users: users.map(user => ({
        id: user._id,
        name: user.name,
        email: user.email,
        points: user.points || 0
      }))
    });
  } catch (error) {
    console.error('Erreur lors de la récupération des utilisateurs:', error);
    return NextResponse.json(
      { error: 'Une erreur est survenue lors de la récupération des utilisateurs' },
      { status: 500 }
    );
  }
} 