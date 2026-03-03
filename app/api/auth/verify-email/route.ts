// ============================================================================
// verify-email/route.ts - Route API de vérification d'adresse email
// Cette route est appelée lorsque l'utilisateur clique sur le lien de
// vérification reçu par email après son inscription.
// Elle vérifie le token, marque l'email comme vérifié et supprime le token.
// ============================================================================

// Importation de NextResponse pour construire les réponses HTTP
import { NextResponse } from 'next/server';
// Importation de la promesse de connexion MongoDB
import clientPromise from '@/app/lib/mongodb/client';
// Importation de ObjectId pour manipuler les identifiants MongoDB
import { ObjectId } from 'mongodb';
// Importation du nom de la base de données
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
export async function GET(request: Request) {
  try {
    // ---- ÉTAPE 1 : Extraction du token depuis l'URL ----

    // Création d'un objet URL pour parser les paramètres de requête
    const { searchParams } = new URL(request.url);
    // Récupération du token de vérification depuis les query params
    const token = searchParams.get('token');

    // Vérification que le token est bien présent dans l'URL
    if (!token) {
      return NextResponse.json(
        // Message d'erreur si le token est absent
        { error: 'Token manquant' },
        // Code 400 = Bad Request
        { status: 400 }
      );
    }

    // ---- ÉTAPE 2 : Connexion à la base de données ----

    // Connexion au client MongoDB via la promesse partagée
    const client = await clientPromise;
    // Sélection explicite de la base de données du projet
    const db = client.db(DB_NAME);

    // ---- ÉTAPE 3 : Recherche de l'utilisateur par token ----

    // Recherche de l'utilisateur ayant ce token de vérification en base
    const user = await db.collection('users').findOne({ verificationToken: token });

    // Si aucun utilisateur n'est trouvé, le token est invalide ou a déjà été utilisé
    if (!user) {
      return NextResponse.json(
        // Message d'erreur générique (ne pas révéler si le token a existé ou non)
        { error: 'Token invalide ou expiré' },
        // Code 400 = Bad Request
        { status: 400 }
      );
    }

    // ---- ÉTAPE 4 : Vérification si l'email est déjà vérifié ----

    // Si l'utilisateur a déjà vérifié son email, retourner un succès
    if (user.emailVerified) {
      return NextResponse.json(
        // Message informatif indiquant que l'email est déjà vérifié
        { message: 'Email déjà vérifié', verified: true },
        // Code 200 = OK
        { status: 200 }
      );
    }

    // ---- ÉTAPE 5 : Vérification de l'expiration du token ----

    // Vérifier si le token a expiré (durée de validité : 24 heures)
    // verificationTokenExpiry est défini lors de l'inscription
    if (user.verificationTokenExpiry && new Date(user.verificationTokenExpiry) < new Date()) {
      return NextResponse.json(
        // Message d'erreur indiquant que le token a expiré
        { error: 'Ce lien de vérification a expiré. Veuillez vous réinscrire ou demander un nouveau lien.' },
        // Code 400 = Bad Request
        { status: 400 }
      );
    }

    // ---- ÉTAPE 6 : Mise à jour de l'utilisateur en base de données ----

    // Log de la mise à jour pour le debugging
    console.log('Mise à jour du statut de vérification pour:', user.email);

    // Mise à jour de l'utilisateur dans la collection 'users'
    const updateResult = await db.collection('users').updateOne(
      // Filtre : trouver l'utilisateur par son _id MongoDB
      { _id: new ObjectId(user._id) },
      {
        // $set : définir la date de vérification de l'email
        $set: { emailVerified: new Date() },
        // $unset : supprimer le token et sa date d'expiration (plus nécessaires)
        $unset: {
          verificationToken: '',
          verificationTokenExpiry: '',
        },
      }
    );

    // Log du résultat de la mise à jour pour le debugging
    console.log('Résultat de la mise à jour:', updateResult);

    // ---- ÉTAPE 7 : Réponse de succès ----

    // Retourner une réponse de succès
    return NextResponse.json(
      {
        // Indicateur de succès
        success: true,
        // Indicateur que l'email est vérifié
        verified: true,
        // Message de confirmation
        message: 'Adresse email vérifiée avec succès',
      },
      // Code 200 = OK
      { status: 200 }
    );

  } catch (error) {
    // Log de l'erreur complète pour le debugging côté serveur
    console.error('Erreur lors de la vérification de l\'email:', error);

    // Retourner une erreur générique au client
    return NextResponse.json(
      { error: 'Une erreur est survenue lors de la vérification de l\'email' },
      // Code 500 = Internal Server Error
      { status: 500 }
    );
  }
}
