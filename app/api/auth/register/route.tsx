// ============================================================================
// register/route.tsx - Route API d'inscription des utilisateurs
// Cette route gère le processus complet d'inscription :
// 1. Validation des données du formulaire (nom, email, mot de passe)
// 2. Vérification de l'unicité de l'email dans la base de données
// 3. Hashage sécurisé du mot de passe (scrypt + salt)
// 4. Création de l'utilisateur en base de données MongoDB
// ============================================================================

// Importation de NextResponse pour construire les réponses HTTP de l'API
import { NextResponse } from 'next/server';
// Importation du schéma de validation Zod pour l'inscription
import { registerSchema } from '@/app/lib/validation/auth';
// Importation des utilitaires d'authentification (hashage du mot de passe)
import { hashPassword } from '@/app/lib/utils/auth-utils';
// Importation de la promesse de connexion MongoDB
import clientPromise from '@/app/lib/mongodb/client';
// Importation du nom de la base de données
import { DB_NAME } from '@/app/lib/config/database';

// ============================================================================
// HANDLER POST - Inscription d'un nouvel utilisateur
// Méthode: POST /api/auth/register
// Body attendu: { name: string, email: string, password: string, confirmPassword: string }
// ============================================================================

/**
 * Gère la requête POST d'inscription d'un nouvel utilisateur.
 * Valide les données, crée l'utilisateur en BDD (email vérifié automatiquement).
 *
 * @param {Request} request - La requête HTTP entrante
 * @returns {NextResponse} Réponse JSON avec le résultat de l'inscription
 */
export async function POST(request: Request) {
  try {
    // ---- ÉTAPE 1 : Extraction et validation des données ----

    // Extraction des données JSON du corps de la requête
    const body = await request.json();

    // Validation des données avec le schéma Zod (nom, email, mot de passe, confirmation)
    // safeParse retourne un objet { success, data, error } sans lever d'exception
    const validationResult = registerSchema.safeParse(body);

    // Si la validation échoue, retourner le premier message d'erreur
    if (!validationResult.success) {
      return NextResponse.json(
        // Retourne le message d'erreur du premier champ invalide
        { error: validationResult.error.errors[0].message },
        // Code 400 = Bad Request (données invalides)
        { status: 400 }
      );
    }

    // Extraction des données validées (name, email, password)
    const { name, email, password } = validationResult.data;

    // ---- ÉTAPE 2 : Vérification de l'unicité de l'email ----

    // Connexion au client MongoDB via la promesse partagée
    const client = await clientPromise;
    // Sélection de la base de données du projet
    const db = client.db(DB_NAME);
    // Référence à la collection 'users'
    const usersCollection = db.collection('users');

    // Vérification que l'email n'est pas celui réservé au staff
    if (email === process.env.STAFF_EMAIL) {
      return NextResponse.json(
        // Message d'erreur générique pour ne pas révéler que c'est un email staff
        { error: 'Cet email est réservé' },
        // Code 400 = Bad Request
        { status: 400 }
      );
    }

    // Recherche d'un utilisateur existant avec le même email
    const existingUser = await usersCollection.findOne({ email });

    // Si un utilisateur existe déjà avec cet email, rejeter l'inscription
    if (existingUser) {
      return NextResponse.json(
        { error: 'Cet email est déjà utilisé' },
        // Code 400 = Bad Request
        { status: 400 }
      );
    }

    // ---- ÉTAPE 3 : Sécurisation du mot de passe ----

    // Hashage du mot de passe avec l'algorithme scrypt + salt aléatoire
    // Format du hash: "salt:hash" (stocké en base de données)
    const hashedPassword = await hashPassword(password);

    // ---- ÉTAPE 4 : Création de l'utilisateur en base de données ----

    // Insertion du nouvel utilisateur dans la collection 'users'
    // L'email est marqué comme vérifié immédiatement (pas de vérification par email)
    const result = await usersCollection.insertOne({
      // Nom complet de l'utilisateur
      name,
      // Adresse email (sera utilisée comme identifiant de connexion)
      email,
      // Mot de passe hashé (jamais stocké en clair)
      password: hashedPassword,
      // Email vérifié automatiquement à l'inscription
      emailVerified: new Date(),
      // Date de création du compte
      createdAt: new Date(),
    });

    // Log de confirmation de la création de l'utilisateur avec son ID MongoDB
    console.log('✅ Utilisateur créé avec succès:', result.insertedId);

    // ---- ÉTAPE 5 : Réponse de succès ----

    // Retourner une réponse de succès avec un message d'information
    return NextResponse.json(
      {
        // Message de succès affiché à l'utilisateur
        message: 'Inscription réussie! Vous pouvez maintenant vous connecter.',
      },
      // Code 201 = Created (ressource créée avec succès)
      { status: 201 }
    );

  } catch (error) {
    // Log de l'erreur complète pour le debugging côté serveur
    console.error('Erreur lors de l\'inscription:', error);

    // Retourner une erreur générique au client (ne pas exposer les détails techniques)
    return NextResponse.json(
      { error: 'Une erreur est survenue lors de l\'inscription' },
      // Code 500 = Internal Server Error
      { status: 500 }
    );
  }
}
