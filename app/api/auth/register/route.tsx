import { NextResponse } from 'next/server';
import { registerSchema } from '@/app/lib/validation/auth';
import { generateToken, hashPassword } from '@/app/lib/utils/auth-utils';
import { sendEmail } from '@/app/lib/email/sendEmail';
import { render } from '@react-email/render';
import VerificationEmail from '@/app/components/emails/VerificationEmail';
import clientPromise from '@/app/lib/mongodb/client';
import { DB_NAME } from '@/app/lib/config/database';

export async function POST(request: Request) {
  try {
    // Extraire les données du corps de la requête
    const body = await request.json();
    
    // Valider les données avec Zod
    const validationResult = registerSchema.safeParse(body);
    
    if (!validationResult.success) {
      return NextResponse.json(
        { error: validationResult.error.errors[0].message },
        { status: 400 }
      );
    }
    
    const { name, email, password } = validationResult.data;
    
    // Vérifier si l'email existe déjà
    const client = await clientPromise;
    const db = client.db(DB_NAME);
    const usersCollection = db.collection('users');
    
    // Vérifier si c'est un email staff
    if (email === process.env.STAFF_EMAIL) {
      return NextResponse.json(
        { error: 'Cet email est réservé' },
        { status: 400 }
      );
    }
    
    const existingUser = await usersCollection.findOne({ email });
    if (existingUser) {
      return NextResponse.json(
        { error: 'Cet email est déjà utilisé' },
        { status: 400 }
      );
    }
    
    // Hasher le mot de passe
    const hashedPassword = await hashPassword(password);
    
    // Créer un token de vérification
    const verificationToken = generateToken();
    
    // Enregistrer l'utilisateur dans la base de données
    const result = await usersCollection.insertOne({
      name,
      email,
      password: hashedPassword,
      emailVerified: null,
      verificationToken,
      verificationTokenExpiry: new Date(Date.now() + 24 * 60 * 60 * 1000), // 24 heures
      createdAt: new Date(),
    });
    
    console.log('Utilisateur créé avec succès:', result.insertedId);
    
    // Générer le lien de vérification
    const verificationUrl = `${process.env.NEXTAUTH_URL}/auth/verify-email?token=${verificationToken}`;
    
    // Préparer et envoyer l'email de vérification
    const emailHtml = await render(
      <VerificationEmail verificationUrl={verificationUrl} userName={name} />
    );
    
    await sendEmail({
      to: email,
      subject: 'Vérifiez votre adresse email',
      html: emailHtml,
    });
    
    return NextResponse.json(
      { message: 'Inscription réussie! Veuillez vérifier votre email pour activer votre compte.' },
      { status: 201 }
    );
    
  } catch (error) {
    console.error('Erreur lors de l\'inscription:', error);
    return NextResponse.json(
      { error: 'Une erreur est survenue lors de l\'inscription' },
      { status: 500 }
    );
  }
} 