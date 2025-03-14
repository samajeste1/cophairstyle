import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/lib/utils/authOptions';
import dbConnect from '@/app/lib/dbConnect';
import { User } from '@/app/models/User';
import mongoose from 'mongoose';

// GET /api/admin/make-admin - Donner les droits d'administrateur à l'utilisateur connecté
export async function GET(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user) {
      return NextResponse.json(
        { error: 'Non autorisé' },
        { status: 401 }
      );
    }
    
    // Vérifier si l'email est celui du staff
    const isStaffEmail = session.user.email === process.env.STAFF_EMAIL;
    
    if (!isStaffEmail) {
      return NextResponse.json(
        { error: 'Non autorisé - Vous n\'êtes pas un membre du staff' },
        { status: 403 }
      );
    }
    
    await dbConnect();
    
    // Trouver l'utilisateur par email
    const user = await (User as any).findOne({ email: session.user.email });
    
    if (!user) {
      return NextResponse.json(
        { error: 'Utilisateur non trouvé' },
        { status: 404 }
      );
    }
    
    // Mettre à jour le rôle de l'utilisateur
    user.role = 'admin';
    await user.save();
    
    return NextResponse.json({
      message: 'Droits d\'administrateur accordés avec succès',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });
  } catch (error) {
    console.error('Erreur lors de l\'attribution des droits d\'administrateur:', error);
    return NextResponse.json(
      { error: 'Erreur lors de l\'attribution des droits d\'administrateur' },
      { status: 500 }
    );
  }
} 