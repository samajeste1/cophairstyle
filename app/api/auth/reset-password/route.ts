import { NextResponse } from 'next/server';
import { resetPasswordSchema } from '@/app/lib/validation/auth';
import { hashPassword, isTokenExpired } from '@/app/lib/utils/auth-utils';
import clientPromise from '@/app/lib/mongodb/client';
import { DB_NAME } from '@/app/lib/config/database';

export async function POST(request: Request) {
  try {
    // Extraire les données du corps de la requête
    const body = await request.json();
    
    // Valider les données avec Zod
    const validationResult = resetPasswordSchema.safeParse(body);
    if (!validationResult.success) {
      return NextResponse.json(
        { error: 'Données invalides', details: validationResult.error.format() },
        { status: 400 }
      );
    }
    
    const { password, token } = validationResult.data;
    
    // Connexion à MongoDB
    const client = await clientPromise;
    const db = client.db(DB_NAME);
    
    // Trouver l'utilisateur avec ce token de réinitialisation
    const user = await db.collection('users').findOne({
      resetPasswordToken: token
    });
    
    if (!user) {
      return NextResponse.json(
        { error: 'Token invalide ou expiré' },
        { status: 400 }
      );
    }
    
    // Vérifier si le token est expiré
    if (isTokenExpired(user.resetPasswordExpires)) {
      return NextResponse.json(
        { error: 'Le lien de réinitialisation a expiré' },
        { status: 400 }
      );
    }
    
    // Hasher le nouveau mot de passe
    const hashedPassword = await hashPassword(password);
    
    // Mettre à jour l'utilisateur (nouveau mot de passe, supprimer le token)
    await db.collection('users').updateOne(
      { resetPasswordToken: token },
      { 
        $set: { 
          password: hashedPassword,
          updatedAt: new Date()
        },
        $unset: { 
          resetPasswordToken: "",
          resetPasswordExpires: ""
        }
      }
    );
    
    return NextResponse.json(
      { success: true, message: 'Mot de passe réinitialisé avec succès' },
      { status: 200 }
    );
    
  } catch (error) {
    console.error('Erreur lors de la réinitialisation du mot de passe:', error);
    return NextResponse.json(
      { error: 'Une erreur est survenue lors de la réinitialisation du mot de passe' },
      { status: 500 }
    );
  }
} 