import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/lib/utils/authOptions';
import dbConnect from '@/app/lib/dbConnect';
import { User } from '@/app/models/User';
import mongoose from 'mongoose';

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user) {
      return NextResponse.json({ error: 'Aucune session utilisateur trouvée' }, { status: 401 });
    }
    
    await dbConnect();
    
    // Rechercher l'utilisateur dans la base de données
    const user = await (User as any).findOne({ email: session.user.email });
    
    return NextResponse.json({
      session: {
        user: session.user
      },
      databaseUser: user ? {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        points: user.points,
        createdAt: user.createdAt
      } : null
    });
  } catch (error) {
    console.error('Erreur lors de la récupération des informations de session:', error);
    return NextResponse.json(
      { error: 'Erreur lors de la récupération des informations de session' },
      { status: 500 }
    );
  }
} 