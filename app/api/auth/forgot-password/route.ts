import { NextResponse } from 'next/server';
import { forgotPasswordSchema } from '@/app/lib/validation/auth';
import { generateToken, generateExpiryDate } from '@/app/lib/utils/auth-utils';
import { sendEmail } from '@/app/lib/email/sendEmail';
import { render } from '@react-email/render';
import ResetPasswordEmail from '@/app/components/emails/ResetPasswordEmail';
import clientPromise from '@/app/lib/mongodb/client';
import { DB_NAME } from '@/app/lib/config/database';

export async function POST(request: Request) {
  try {
    // Extraire les données du corps de la requête
    const body = await request.json();
    
    // Valider les données avec Zod
    const validationResult = forgotPasswordSchema.safeParse(body);
    if (!validationResult.success) {
      return NextResponse.json(
        { error: 'Données invalides', details: validationResult.error.format() },
        { status: 400 }
      );
    }
    
    const { email } = validationResult.data;
    
    // Connexion à MongoDB
    const client = await clientPromise;
    const db = client.db(DB_NAME);
    
    // Vérifier si l'utilisateur existe
    const user = await db.collection('users').findOne({ email });
    
    // Pour des raisons de sécurité, ne pas divulguer si l'email existe ou non
    if (!user) {
      // Retourner un succès même si l'utilisateur n'existe pas
      return NextResponse.json(
        { success: true, message: 'Si votre email est enregistré, vous recevrez un lien de réinitialisation.' },
        { status: 200 }
      );
    }
    
    // Générer un token de réinitialisation
    const resetToken = generateToken();
    const resetExpires = generateExpiryDate(1); // Expire dans 1 heure
    
    // Mettre à jour l'utilisateur avec le token
    await db.collection('users').updateOne(
      { email },
      { 
        $set: {
          resetPasswordToken: resetToken,
          resetPasswordExpires: resetExpires,
          updatedAt: new Date()
        }
      }
    );
    
    // Générer le lien de réinitialisation
    const resetUrl = `${process.env.NEXTAUTH_URL}/auth/reset-password?token=${resetToken}`;
    
    // Préparer et envoyer l'email de réinitialisation
    const emailHtml = await render(
      ResetPasswordEmail({
        resetUrl: resetUrl,
        userName: user.name
      })
    );
    
    await sendEmail({
      to: email,
      subject: 'Réinitialisation de votre mot de passe - CopHairstyle',
      html: emailHtml,
    });
    
    return NextResponse.json(
      { success: true, message: 'Si votre email est enregistré, vous recevrez un lien de réinitialisation.' },
      { status: 200 }
    );
    
  } catch (error) {
    console.error('Erreur lors de la demande de réinitialisation:', error);
    return NextResponse.json(
      { error: 'Une erreur est survenue lors de la demande de réinitialisation' },
      { status: 500 }
    );
  }
} 