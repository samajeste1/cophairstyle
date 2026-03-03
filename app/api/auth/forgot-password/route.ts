// ============================================================================
// forgot-password/route.ts - Route API de demande de réinitialisation de mot de passe
// Cette route gère le processus de demande de réinitialisation :
// 1. Validation de l'adresse email fournie
// 2. Recherche de l'utilisateur en base de données
// 3. Génération d'un token de réinitialisation (32 bytes hex)
// 4. Sauvegarde du token avec une expiration d'1 heure
// 5. Envoi d'un email avec le lien de réinitialisation
// SÉCURITÉ : La réponse est identique que l'email existe ou non (anti-énumération)
// ============================================================================

// Importation de NextResponse pour construire les réponses HTTP
import { NextResponse } from 'next/server';
// Importation du schéma de validation Zod pour la demande de réinitialisation
import { forgotPasswordSchema } from '@/app/lib/validation/auth';
// Importation des utilitaires : génération de token et date d'expiration
import { generateToken, generateExpiryDate } from '@/app/lib/utils/auth-utils';
// Importation de la fonction d'envoi d'email centralisée
import { sendEmail } from '@/app/lib/email/sendEmail';
// Importation de la fonction render pour convertir les composants React en HTML
import { render } from '@react-email/render';
// Importation du template d'email de réinitialisation de mot de passe
import ResetPasswordEmail from '@/app/components/emails/ResetPasswordEmail';
// Importation de la promesse de connexion MongoDB
import clientPromise from '@/app/lib/mongodb/client';
// Importation du nom de la base de données
import { DB_NAME } from '@/app/lib/config/database';

// ============================================================================
// HANDLER POST - Demande de réinitialisation de mot de passe
// Méthode: POST /api/auth/forgot-password
// Body attendu: { email: string }
// ============================================================================

/**
 * Gère la requête POST de demande de réinitialisation de mot de passe.
 * Génère un token, le sauvegarde en BDD et envoie un email de réinitialisation.
 * Pour des raisons de sécurité, retourne toujours un succès (même si l'email n'existe pas).
 *
 * @param {Request} request - La requête HTTP entrante
 * @returns {NextResponse} Réponse JSON avec un message de succès
 */
export async function POST(request: Request) {
  try {
    // ---- ÉTAPE 1 : Extraction et validation des données ----

    // Extraction des données JSON du corps de la requête
    const body = await request.json();

    // Validation de l'email avec le schéma Zod (forgotPasswordSchema)
    const validationResult = forgotPasswordSchema.safeParse(body);

    // Si la validation échoue, retourner les détails de l'erreur
    if (!validationResult.success) {
      return NextResponse.json(
        // Message d'erreur avec les détails de validation Zod
        { error: 'Données invalides', details: validationResult.error.format() },
        // Code 400 = Bad Request
        { status: 400 }
      );
    }

    // Extraction de l'email validé
    const { email } = validationResult.data;

    // ---- ÉTAPE 2 : Recherche de l'utilisateur en base de données ----

    // Connexion au client MongoDB
    const client = await clientPromise;
    // Sélection de la base de données du projet
    const db = client.db(DB_NAME);

    // Recherche de l'utilisateur par email dans la collection 'users'
    const user = await db.collection('users').findOne({ email });

    // SÉCURITÉ : Si l'utilisateur n'existe pas, retourner quand même un succès
    // Cela empêche l'énumération d'emails (un attaquant ne peut pas deviner
    // quels emails sont enregistrés en testant différentes adresses)
    if (!user) {
      return NextResponse.json(
        { success: true, message: 'Si votre email est enregistré, vous recevrez un lien de réinitialisation.' },
        // Code 200 = OK (même réponse que si l'email existe)
        { status: 200 }
      );
    }

    // ---- ÉTAPE 3 : Génération du token de réinitialisation ----

    // Génération d'un token aléatoire de 32 bytes en hexadécimal
    const resetToken = generateToken();
    // Génération de la date d'expiration : 1 heure à partir de maintenant
    const resetExpires = generateExpiryDate(1);

    // ---- ÉTAPE 4 : Sauvegarde du token en base de données ----

    // Mise à jour de l'utilisateur avec le token de réinitialisation
    await db.collection('users').updateOne(
      // Filtre : trouver l'utilisateur par email
      { email },
      {
        // $set : définir les nouveaux champs
        $set: {
          // Token de réinitialisation (sera vérifié lors du reset)
          resetPasswordToken: resetToken,
          // Date d'expiration du token (1 heure)
          resetPasswordExpires: resetExpires,
          // Date de dernière modification
          updatedAt: new Date(),
        },
      }
    );

    // ---- ÉTAPE 5 : Envoi de l'email de réinitialisation ----

    // Construction de l'URL de réinitialisation avec le token en paramètre
    const resetUrl = `${process.env.NEXTAUTH_URL}/auth/reset-password?token=${resetToken}`;

    // Rendu du composant React Email en HTML statique
    const emailHtml = await render(
      ResetPasswordEmail({
        // URL de réinitialisation avec le token
        resetUrl: resetUrl,
        // Nom de l'utilisateur pour personnaliser l'email
        userName: user.name,
      })
    );

    // Envoi de l'email de réinitialisation via la fonction centralisée
    await sendEmail({
      // Adresse du destinataire
      to: email,
      // Sujet de l'email
      subject: 'Réinitialisation de votre mot de passe - CopHairstyle',
      // Contenu HTML généré par le template React
      html: emailHtml,
    });

    // ---- ÉTAPE 6 : Réponse de succès ----

    // Retourner un message de succès (identique que l'email existe ou non)
    return NextResponse.json(
      { success: true, message: 'Si votre email est enregistré, vous recevrez un lien de réinitialisation.' },
      // Code 200 = OK
      { status: 200 }
    );

  } catch (error) {
    // Log de l'erreur complète pour le debugging côté serveur
    console.error('Erreur lors de la demande de réinitialisation:', error);

    // Retourner une erreur générique au client
    return NextResponse.json(
      { error: 'Une erreur est survenue lors de la demande de réinitialisation' },
      // Code 500 = Internal Server Error
      { status: 500 }
    );
  }
}
