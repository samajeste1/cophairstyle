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

    await dbConnect();

    // Récupérer l'utilisateur avec son historique de points
    // Utiliser le modèle importé directement
    const user = await (User as any).findOne({ email: session.user.email });

    if (!user) {
      return NextResponse.json(
        { error: 'Utilisateur non trouvé' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      points: user.points || 0,
      history: user.pointsHistory || []
    });
  } catch (error) {
    console.error('Erreur lors de la récupération de l\'historique des points:', error);
    return NextResponse.json(
      { error: 'Une erreur est survenue lors de la récupération de l\'historique des points' },
      { status: 500 }
    );
  }
} 