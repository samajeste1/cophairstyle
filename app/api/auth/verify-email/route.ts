// ============================================================================
// verify-email/route.ts - Route API de vérification d'adresse email
// Cette route est appelée lorsque l'utilisateur clique sur le lien de
// vérification reçu par email après son inscription.
// Elle vérifie le token, marque l'email comme vérifié et supprime le token.
// ============================================================================

// Importation de NextResponse pour construire les réponses HTTP de l'API
import { NextResponse } from 'next/server';
// Importation de la promesse de connexion MongoDB (connexion partagée entre requêtes)
import clientPromise from '@/app/lib/mongodb/client';
// Importation de ObjectId pour manipuler les identifiants MongoDB natifs (format BSON)
import { ObjectId } from 'mongodb';
// Importation du nom de la base de données depuis la configuration centralisée
import { DB_NAME } from '@/app/lib/config/database';

// ============================================================================
// HANDLER GET - Vérification de l'email via token
// Méthode: GET /api/auth/verify-email?token=<token>
// Le token est passé en paramètre d'URL (query string)
// ============================================================================

/**
 * Gère la requête GET de vérification d'email.
 * Vérifie le token, contrôle son expiration, et marque l'email comme vérifié.
 *
 * @param {Request} request - La requête HTTP entrante avec le token en query string
 * @returns {NextResponse} Réponse JSON avec le résultat de la vérification
 */
// Déclaration de la fonction asynchrone GET qui traite les vérifications d'email
export async function GET(request: Request) {
  // Bloc try pour capturer toute erreur inattendue durant le traitement
  try {
    // ---- ÉTAPE 1 : Extraction du token depuis l'URL ----

    // Création d'un objet URL pour parser l'URL de la requête et accéder aux paramètres de requête
    const { searchParams } = new URL(request.url);
    // Récupération de la valeur du paramètre 'token' depuis les query params de l'URL
    const token = searchParams.get('token');

    // Vérification que le token est bien présent dans l'URL (paramètre obligatoire)
    if (!token) {
      // Retour d'une erreur si le paramètre token est absent de l'URL
      return NextResponse.json(
        // Message d'erreur indiquant que le token est manquant
        { error: 'Token manquant' },
        // Code 400 = Bad Request (paramètre obligatoire absent)
        { status: 400 }
      );
    }

    // ---- ÉTAPE 2 : Connexion à la base de données ----

    // Connexion au client MongoDB via la promesse partagée (réutilise la connexion existante)
    const client = await clientPromise;
    // Sélection explicite de la base de données du projet par son nom
    const db = client.db(DB_NAME);

    // ---- ÉTAPE 3 : Recherche de l'utilisateur par token ----

    // Recherche de l'utilisateur ayant ce token de vérification dans la collection 'users'
    const user = await db.collection('users').findOne({ verificationToken: token });

    // Si aucun utilisateur n'est trouvé, le token est invalide ou a déjà été consommé
    if (!user) {
      // Retour d'une erreur générique (ne pas révéler si le token a existé ou non)
      return NextResponse.json(
        // Message d'erreur indiquant que le token est invalide ou expiré
        { error: 'Token invalide ou expiré' },
        // Code 400 = Bad Request
        { status: 400 }
      );
    }

    // ---- ÉTAPE 4 : Vérification si l'email est déjà vérifié ----

    // Vérification que l'utilisateur n'a pas déjà vérifié son email (évite les traitements inutiles)
    if (user.emailVerified) {
      // Retour d'un succès avec un message informatif si l'email est déjà vérifié
      return NextResponse.json(
        // Message indiquant que l'email a déjà été vérifié précédemment
        { message: 'Email déjà vérifié', verified: true },
        // Code 200 = OK
        { status: 200 }
      );
    }

    // ---- ÉTAPE 5 : Vérification de l'expiration du token ----

    // Vérifier si le token a expiré en comparant la date d'expiration avec la date actuelle
    // Le token de vérification a une durée de validité de 24 heures définie à l'inscription
    if (user.verificationTokenExpiry && new Date(user.verificationTokenExpiry) < new Date()) {
      // Si la date d'expiration est dans le passé, le token n'est plus valide
      return NextResponse.json(
        // Message d'erreur invitant l'utilisateur à se réinscrire ou demander un nouveau lien
        { error: 'Ce lien de vérification a expiré. Veuillez vous réinscrire ou demander un nouveau lien.' },
        // Code 400 = Bad Request (token expiré)
        { status: 400 }
      );
    }

    // ---- ÉTAPE 6 : Mise à jour de l'utilisateur en base de données ----

    // Log dans la console serveur pour tracer la mise à jour (aide au debugging)
    console.log('Mise à jour du statut de vérification pour:', user.email);

    // Mise à jour du document utilisateur dans la collection 'users' de MongoDB
    const updateResult = await db.collection('users').updateOne(
      // Filtre : cibler l'utilisateur par son identifiant MongoDB unique (_id)
      { _id: new ObjectId(user._id) },
      {
        // Opérateur $set : définir la date de vérification de l'email à maintenant
        $set: { emailVerified: new Date() },
        // Opérateur $unset : supprimer le token et sa date d'expiration (nettoyage après vérification)
        $unset: {
          // Suppression du token de vérification (consommé, plus nécessaire)
          verificationToken: '',
          // Suppression de la date d'expiration du token (plus nécessaire)
          verificationTokenExpiry: '',
        },
      }
    );

    // Log du résultat de la mise à jour MongoDB pour vérifier que l'opération a réussi
    console.log('Résultat de la mise à jour:', updateResult);

    // ---- ÉTAPE 7 : Réponse de succès ----

    // Retourner une réponse de succès confirmant la vérification de l'email
    return NextResponse.json(
      {
        // Indicateur booléen de succès de l'opération
        success: true,
        // Indicateur booléen que l'email est maintenant vérifié
        verified: true,
        // Message de confirmation lisible par l'utilisateur
        message: 'Adresse email vérifiée avec succès',
      },
      // Code 200 = OK (opération réussie)
      { status: 200 }
    );

  } catch (error) {
    // Log de l'erreur complète dans la console serveur pour faciliter le debugging
    console.error('Erreur lors de la vérification de l\'email:', error);

    // Retourner une erreur générique au client (ne pas exposer les détails techniques)
    return NextResponse.json(
      // Message d'erreur générique pour l'utilisateur
      { error: 'Une erreur est survenue lors de la vérification de l\'email' },
      // Code 500 = Internal Server Error (erreur inattendue côté serveur)
      { status: 500 }
    );
  }
}
