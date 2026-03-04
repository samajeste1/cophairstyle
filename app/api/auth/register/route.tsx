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
// Importation du schéma de validation Zod pour l'inscription (vérifie nom, email, mot de passe, confirmation)
import { registerSchema } from '@/app/lib/validation/auth';
// Importation de la fonction de hashage sécurisé du mot de passe (algorithme scrypt avec salt)
import { hashPassword } from '@/app/lib/utils/auth-utils';
// Importation de la promesse de connexion MongoDB (connexion partagée entre les requêtes)
import clientPromise from '@/app/lib/mongodb/client';
// Importation du nom de la base de données défini dans la configuration centralisée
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
// Déclaration de la fonction asynchrone POST qui traite les inscriptions
export async function POST(request: Request) {
  // Bloc try pour capturer toute erreur inattendue durant le processus d'inscription
  try {
    // ---- ÉTAPE 1 : Extraction et validation des données ----

    // Extraction et désérialisation des données JSON envoyées dans le corps de la requête
    const body = await request.json();

    // Validation des données avec le schéma Zod (nom, email, mot de passe, confirmation du mot de passe)
    // safeParse retourne un objet { success, data, error } sans lever d'exception en cas d'échec
    const validationResult = registerSchema.safeParse(body);

    // Si la validation échoue (données manquantes, format incorrect, etc.), retourner une erreur
    if (!validationResult.success) {
      // Construction de la réponse d'erreur avec le premier message d'erreur Zod
      return NextResponse.json(
        // Retourne le message d'erreur du premier champ invalide (le plus pertinent)
        { error: validationResult.error.errors[0].message },
        // Code 400 = Bad Request (les données envoyées par le client sont invalides)
        { status: 400 }
      );
    }

    // Déstructuration des données validées : nom, email et mot de passe
    const { name, email, password } = validationResult.data;

    // ---- ÉTAPE 2 : Vérification de l'unicité de l'email ----

    // Connexion au client MongoDB via la promesse partagée (réutilise la connexion existante)
    const client = await clientPromise;
    // Sélection de la base de données du projet par son nom
    const db = client.db(DB_NAME);
    // Obtention d'une référence à la collection 'users' pour les opérations à venir
    const usersCollection = db.collection('users');

    // Vérification que l'email n'est pas celui réservé au personnel du salon (variable d'environnement)
    if (email === process.env.STAFF_EMAIL) {
      // Retour d'une erreur si quelqu'un tente de s'inscrire avec l'email du staff
      return NextResponse.json(
        // Message d'erreur générique pour ne pas révéler que c'est un email staff protégé
        { error: 'Cet email est réservé' },
        // Code 400 = Bad Request
        { status: 400 }
      );
    }

    // Recherche dans la base de données d'un utilisateur existant avec le même email
    const existingUser = await usersCollection.findOne({ email });

    // Si un utilisateur existe déjà avec cet email, rejeter l'inscription (email unique)
    if (existingUser) {
      // Retour d'une erreur informant que l'email est déjà pris
      return NextResponse.json(
        // Message indiquant que l'email est déjà utilisé par un autre compte
        { error: 'Cet email est déjà utilisé' },
        // Code 400 = Bad Request
        { status: 400 }
      );
    }

    // ---- ÉTAPE 3 : Sécurisation du mot de passe ----

    // Hashage du mot de passe avec l'algorithme scrypt + un salt aléatoire
    // Le résultat est une chaîne au format "salt:hash" stockée en base de données
    const hashedPassword = await hashPassword(password);

    // ---- ÉTAPE 4 : Création de l'utilisateur en base de données ----

    // Insertion du nouvel utilisateur dans la collection 'users' de MongoDB
    // L'email est marqué comme vérifié immédiatement (pas de processus de vérification par email)
    const result = await usersCollection.insertOne({
      // Nom complet de l'utilisateur (affiché dans l'interface et les emails)
      name,
      // Adresse email (sert d'identifiant unique pour la connexion)
      email,
      // Mot de passe hashé de manière sécurisée (jamais stocké en clair en base)
      password: hashedPassword,
      // Date de vérification de l'email, définie immédiatement (inscription sans vérification email)
      emailVerified: new Date(),
      // Horodatage de la création du compte utilisateur
      createdAt: new Date(),
    });

    // Log de confirmation dans la console serveur avec l'identifiant MongoDB du nouvel utilisateur
    console.log('✅ Utilisateur créé avec succès:', result.insertedId);

    // ---- ÉTAPE 5 : Réponse de succès ----

    // Retourner une réponse de succès au client avec un message de confirmation
    return NextResponse.json(
      {
        // Message de succès informant l'utilisateur qu'il peut maintenant se connecter
        message: 'Inscription réussie! Vous pouvez maintenant vous connecter.',
      },
      // Code 201 = Created (la ressource utilisateur a été créée avec succès)
      { status: 201 }
    );

  } catch (error) {
    // Log de l'erreur complète dans la console serveur pour faciliter le debugging
    console.error('Erreur lors de l\'inscription:', error);

    // Retourner une erreur générique au client (ne pas exposer les détails techniques internes)
    return NextResponse.json(
      // Message d'erreur générique pour ne pas révéler d'informations sensibles sur le serveur
      { error: 'Une erreur est survenue lors de l\'inscription' },
      // Code 500 = Internal Server Error (erreur inattendue côté serveur)
      { status: 500 }
    );
  }
}
