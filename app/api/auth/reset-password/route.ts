// Importation de NextResponse pour construire les réponses HTTP de l'API
import { NextResponse } from 'next/server';
// Importation du schéma de validation Zod pour la réinitialisation du mot de passe (vérifie token + nouveau mot de passe)
import { resetPasswordSchema } from '@/app/lib/validation/auth';
// Importation de la fonction de hashage du mot de passe et de la vérification d'expiration du token
import { hashPassword, isTokenExpired } from '@/app/lib/utils/auth-utils';
// Importation de la promesse de connexion MongoDB (connexion partagée)
import clientPromise from '@/app/lib/mongodb/client';
// Importation du nom de la base de données depuis la configuration centralisée
import { DB_NAME } from '@/app/lib/config/database';

// Déclaration de la fonction asynchrone POST qui traite la réinitialisation du mot de passe
export async function POST(request: Request) {
  // Bloc try pour capturer toute erreur inattendue durant le traitement
  try {
    // Extraction et désérialisation des données JSON du corps de la requête
    const body = await request.json();

    // Validation des données (token et nouveau mot de passe) avec le schéma Zod
    const validationResult = resetPasswordSchema.safeParse(body);
    // Si la validation échoue (token manquant, mot de passe trop court, etc.), retourner une erreur
    if (!validationResult.success) {
      // Retour de la réponse d'erreur avec les détails de validation formatés
      return NextResponse.json(
        // Message d'erreur générique accompagné des détails de chaque champ invalide
        { error: 'Données invalides', details: validationResult.error.format() },
        // Code 400 = Bad Request (données envoyées par le client invalides)
        { status: 400 }
      );
    }

    // Déstructuration des données validées : le nouveau mot de passe et le token de réinitialisation
    const { password, token } = validationResult.data;

    // Connexion au client MongoDB via la promesse partagée
    const client = await clientPromise;
    // Sélection de la base de données du projet par son nom
    const db = client.db(DB_NAME);

    // Recherche de l'utilisateur possédant ce token de réinitialisation dans la collection 'users'
    const user = await db.collection('users').findOne({
      // Filtre : correspondance exacte du token de réinitialisation
      resetPasswordToken: token
    });

    // Si aucun utilisateur trouvé avec ce token, le token est invalide ou a déjà été utilisé
    if (!user) {
      // Retour d'une erreur indiquant que le token n'est pas valide
      return NextResponse.json(
        // Message d'erreur pour l'utilisateur
        { error: 'Token invalide ou expiré' },
        // Code 400 = Bad Request
        { status: 400 }
      );
    }

    // Vérification de l'expiration du token (durée de validité : 1 heure après génération)
    if (isTokenExpired(user.resetPasswordExpires)) {
      // Si le token a expiré, retourner une erreur spécifique
      return NextResponse.json(
        // Message indiquant que le lien de réinitialisation a expiré
        { error: 'Le lien de réinitialisation a expiré' },
        // Code 400 = Bad Request
        { status: 400 }
      );
    }

    // Hashage sécurisé du nouveau mot de passe avec l'algorithme scrypt + salt aléatoire
    const hashedPassword = await hashPassword(password);

    // Mise à jour du document utilisateur en base : nouveau mot de passe et suppression du token
    await db.collection('users').updateOne(
      // Filtre : cibler l'utilisateur par son token de réinitialisation
      { resetPasswordToken: token },
      {
        // Opérateur $set : mettre à jour les champs spécifiés
        $set: {
          // Remplacement du mot de passe par le nouveau mot de passe hashé
          password: hashedPassword,
          // Mise à jour de l'horodatage de dernière modification
          updatedAt: new Date()
        },
        // Opérateur $unset : supprimer les champs du token (nettoyage après utilisation)
        $unset: {
          // Suppression du token de réinitialisation (plus nécessaire)
          resetPasswordToken: "",
          // Suppression de la date d'expiration du token (plus nécessaire)
          resetPasswordExpires: ""
        }
      }
    );

    // Retour d'une réponse de succès indiquant que le mot de passe a été réinitialisé
    return NextResponse.json(
      // Message de confirmation pour l'utilisateur
      { success: true, message: 'Mot de passe réinitialisé avec succès' },
      // Code 200 = OK (opération réussie)
      { status: 200 }
    );

  } catch (error) {
    // Log de l'erreur complète dans la console serveur pour le debugging
    console.error('Erreur lors de la réinitialisation du mot de passe:', error);
    // Retour d'une erreur générique au client (ne pas exposer les détails techniques)
    return NextResponse.json(
      // Message d'erreur générique pour l'utilisateur
      { error: 'Une erreur est survenue lors de la réinitialisation du mot de passe' },
      // Code 500 = Internal Server Error (erreur inattendue côté serveur)
      { status: 500 }
    );
  }
}
