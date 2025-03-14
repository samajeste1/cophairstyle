import { NextResponse } from 'next/server';
import clientPromise from '@/app/lib/mongodb/client';
import { ObjectId } from 'mongodb';
import { DB_NAME } from '@/app/lib/config/database';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const token = searchParams.get('token');
    
    if (!token) {
      return NextResponse.json(
        { error: 'Token manquant' },
        { status: 400 }
      );
    }
    
    // Connexion à MongoDB
    const client = await clientPromise;
    // Spécifier explicitement la base de données
    const db = client.db(DB_NAME);
    
    // Trouver l'utilisateur avec ce token de vérification
    const user = await db.collection('users').findOne({ verificationToken: token });
    
    if (!user) {
      return NextResponse.json(
        { error: 'Token invalide ou expiré' },
        { status: 400 }
      );
    }
    
    // Si l'email est déjà vérifié
    if (user.emailVerified) {
      return NextResponse.json(
        { message: 'Email déjà vérifié', verified: true },
        { status: 200 }
      );
    }
    
    console.log('Mise à jour du statut de vérification pour:', user.email);
    
    // Mettre à jour l'utilisateur (email vérifié, supprimer le token)
    const updateResult = await db.collection('users').updateOne(
      { _id: new ObjectId(user._id) },
      { 
        $set: { emailVerified: new Date() },
        $unset: { verificationToken: "" }
      }
    );
    
    console.log('Résultat de la mise à jour:', updateResult);
    
    return NextResponse.json(
      { success: true, verified: true, message: 'Adresse email vérifiée avec succès' },
      { status: 200 }
    );
    
  } catch (error) {
    console.error('Erreur lors de la vérification de l\'email:', error);
    return NextResponse.json(
      { error: 'Une erreur est survenue lors de la vérification de l\'email' },
      { status: 500 }
    );
  }
} 