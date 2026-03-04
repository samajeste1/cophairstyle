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
// Déclaration de la fonction asynchrone POST qui traite les demandes de réinitialisation de mot de passe
export async function POST(request: Request) {
  // Bloc try pour capturer toute erreur inattendue durant le traitement
  try {
    // ---- ÉTAPE 1 : Extraction et validation des données ----

    // Extraction des données JSON du corps de la requête HTTP
    const body = await request.json();

    // Validation de l'email avec le schéma Zod (vérifie le format et les contraintes)
    const validationResult = forgotPasswordSchema.safeParse(body);

    // Si la validation échoue, retourner les détails de l'erreur au client
    if (!validationResult.success) {
      // Construction de la réponse d'erreur avec les détails de validation Zod
      return NextResponse.json(
        // Message d'erreur avec les détails de validation Zod formatés
        { error: 'Données invalides', details: validationResult.error.format() },
        // Code 400 = Bad Request (données invalides envoyées par le client)
        { status: 400 }
      );
    }

    // Extraction de l'email validé depuis le résultat de la validation
    const { email } = validationResult.data;

    // ---- ÉTAPE 2 : Recherche de l'utilisateur en base de données ----

    // Connexion au client MongoDB via la promesse partagée (réutilise la connexion existante)
    const client = await clientPromise;
    // Sélection de la base de données du projet via le nom défini dans la configuration
    const db = client.db(DB_NAME);

    // Recherche de l'utilisateur par email dans la collection 'users' de MongoDB
    const user = await db.collection('users').findOne({ email });

    // SÉCURITÉ : Si l'utilisateur n'existe pas, retourner quand même un succès
    // Cela empêche l'énumération d'emails (un attaquant ne peut pas deviner
    // quels emails sont enregistrés en testant différentes adresses)
    if (!user) {
      // Retour d'une réponse de succès identique à celle envoyée quand l'email existe
      return NextResponse.json(
        // Message volontairement vague pour ne pas révéler si l'email existe en base
        { success: true, message: 'Si votre email est enregistré, vous recevrez un lien de réinitialisation.' },
        // Code 200 = OK (même réponse que si l'email existe pour des raisons de sécurité)
        { status: 200 }
      );
    }

    // ---- ÉTAPE 3 : Génération du token de réinitialisation ----

    // Génération d'un token aléatoire cryptographiquement sécurisé (32 bytes en hexadécimal)
    const resetToken = generateToken();
    // Génération de la date d'expiration du token : 1 heure à partir de maintenant
    const resetExpires = generateExpiryDate(1);

    // ---- ÉTAPE 4 : Sauvegarde du token en base de données ----

    // Mise à jour du document utilisateur avec le token de réinitialisation et sa date d'expiration
    await db.collection('users').updateOne(
      // Filtre : cibler l'utilisateur par son adresse email
      { email },
      {
        // Opérateur $set : définir ou mettre à jour les champs spécifiés
        $set: {
          // Token de réinitialisation (sera vérifié lors de la soumission du nouveau mot de passe)
          resetPasswordToken: resetToken,
          // Date d'expiration du token (1 heure après génération)
          resetPasswordExpires: resetExpires,
          // Horodatage de la dernière modification du document
          updatedAt: new Date(),
        },
      }
    );

    // ---- ÉTAPE 5 : Envoi de l'email de réinitialisation ----

    // Construction de l'URL complète de réinitialisation avec le token en paramètre de requête
    const resetUrl = `${process.env.NEXTAUTH_URL}/auth/reset-password?token=${resetToken}`;

    // Rendu du composant React Email en chaîne HTML statique pour l'envoi par email
    const emailHtml = await render(
      // Appel du composant ResetPasswordEmail avec les props nécessaires
      ResetPasswordEmail({
        // URL de réinitialisation que l'utilisateur cliquera dans l'email
        resetUrl: resetUrl,
        // Nom de l'utilisateur pour personnaliser le contenu de l'email
        userName: user.name,
      })
    );

    // Envoi effectif de l'email de réinitialisation via le service d'envoi centralisé (Nodemailer + Gmail SMTP)
    await sendEmail({
      // Adresse email du destinataire (l'utilisateur qui a demandé la réinitialisation)
      to: email,
      // Objet/sujet de l'email envoyé
      subject: 'Réinitialisation de votre mot de passe - CopHairstyle',
      // Contenu HTML de l'email généré par le template React Email
      html: emailHtml,
    });

    // ---- ÉTAPE 6 : Réponse de succès ----

    // Retourner un message de succès (identique à la réponse quand l'email n'existe pas)
    return NextResponse.json(
      // Message de succès volontairement vague (protection anti-énumération)
      { success: true, message: 'Si votre email est enregistré, vous recevrez un lien de réinitialisation.' },
      // Code 200 = OK (requête traitée avec succès)
      { status: 200 }
    );

  } catch (error) {
    // Log de l'erreur complète dans la console serveur pour le debugging
    console.error('Erreur lors de la demande de réinitialisation:', error);

    // Retourner une erreur générique au client (ne pas exposer les détails techniques)
    return NextResponse.json(
      // Message d'erreur générique pour ne pas révéler d'informations sensibles
      { error: 'Une erreur est survenue lors de la demande de réinitialisation' },
      // Code 500 = Internal Server Error (erreur côté serveur)
      { status: 500 }
    );
  }
}
