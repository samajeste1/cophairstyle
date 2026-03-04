// Importation de NextResponse pour gérer les réponses HTTP dans Next.js
import { NextResponse } from 'next/server';
// Importation de getServerSession pour récupérer la session utilisateur côté serveur
import { getServerSession } from 'next-auth';
// Importation des options de configuration d'authentification NextAuth
import { authOptions } from '@/app/lib/utils/authOptions';
// Importation de la fonction de connexion à la base de données via Mongoose
import dbConnect from '@/app/lib/dbConnect';
// Importation du modèle Mongoose pour les services de coiffure
import Service from '@/app/models/Service';
// Importation de mongoose pour vérifier l'état de la connexion et accéder aux collections
import mongoose from 'mongoose';

// Fonction utilitaire pour vérifier si l'utilisateur connecté est un membre du staff
async function isAuthorized() {
  // Récupérer la session de l'utilisateur depuis NextAuth
  const session = await getServerSession(authOptions);
  // Afficher la session complète dans la console pour le débogage
  console.log("Session complète dans isAuthorized:", JSON.stringify(session, null, 2));
  // Afficher l'email de l'utilisateur connecté
  console.log("Email de l'utilisateur:", session?.user?.email);
  // Afficher l'email du staff attendu (depuis les variables d'environnement)
  console.log("Email staff attendu:", process.env.STAFF_EMAIL);
  // Afficher la valeur du champ isStaff de l'utilisateur
  console.log("isStaff:", session?.user?.isStaff);
  // Retourner true si l'utilisateur est un membre du staff, false sinon
  return session?.user?.isStaff === true;
}

// Définition de la fonction GET pour récupérer tous les services (GET /api/services)
export async function GET() {
  // Bloc try-catch pour gérer les erreurs potentielles
  try {
    // Afficher un message de tentative de connexion dans la console
    console.log('Tentative de connexion à la base de données...');
    // Établir la connexion à la base de données MongoDB via Mongoose
    await dbConnect();
    // Afficher un message de succès de connexion
    console.log('Connexion à la base de données réussie');

    // Vérifier l'état actuel de la connexion Mongoose (0=déconnecté, 1=connecté, etc.)
    const state = mongoose.connection.readyState;
    // Dictionnaire de correspondance entre les codes d'état et leur description en français
    const stateMap = {
      0: 'déconnecté',
      1: 'connecté',
      2: 'connexion en cours',
      3: 'déconnexion en cours'
    };
    // Afficher l'état de la connexion dans la console
    console.log('État de la connexion MongoDB:', stateMap[state]);

    // Afficher un message de récupération des services
    console.log('Récupération de tous les services...');
    // Récupérer tous les services depuis la base de données (sans filtre) et les convertir en objets JS simples
    const allServices = await (Service as any).find({}).lean();
    // Afficher tous les services trouvés dans la console pour le débogage
    console.log('Tous les services trouvés:', JSON.stringify(allServices, null, 2));

    // Récupérer la liste de toutes les collections disponibles dans la base de données
    const collections = await mongoose.connection.db.listCollections().toArray();
    // Afficher les noms des collections disponibles
    console.log('Collections disponibles:', collections.map(c => c.name));

    // Vérifier si aucun service n'a été trouvé
    if (allServices.length === 0) {
      // Afficher un avertissement dans la console
      console.log('Aucun service trouvé dans la base de données');
      // Vérifier si la collection "services" existe dans la base de données
      const serviceCollection = collections.find(c => c.name === 'services');
      // Si la collection n'existe pas, afficher un message d'information
      if (!serviceCollection) {
        console.log('La collection "services" n\'existe pas dans la base de données');
      }
    }

    // Retourner la liste de tous les services en réponse JSON
    return NextResponse.json(allServices);
  } catch (error) {
    // En cas d'erreur, afficher les détails dans la console du serveur
    console.error('Erreur détaillée lors de la récupération des services:', error);

    // Vérifier si l'erreur est spécifiquement liée à la connexion MongoDB
    if (error.name === 'MongooseError' || error.name === 'MongoError') {
      // Retourner une erreur 500 avec un message spécifique à la connexion
      return NextResponse.json(
        {
          error: 'Erreur de connexion à la base de données',
          details: error.message
        },
        { status: 500 }
      );
    }

    // Pour toute autre erreur, retourner une erreur 500 générique
    return NextResponse.json(
      {
        error: 'Erreur lors de la récupération des services',
        details: error.message
      },
      { status: 500 }
    );
  }
}

// Définition de la fonction POST pour créer un nouveau service (POST /api/services)
export async function POST(req: Request) {
  // Bloc try-catch pour gérer les erreurs potentielles
  try {
    // Vérifier que l'utilisateur est autorisé (membre du staff)
    if (!await isAuthorized()) {
      // Retourner une erreur 401 si l'utilisateur n'est pas autorisé
      return NextResponse.json(
        { error: 'Non autorisé' },
        { status: 401 }
      );
    }

    // Établir la connexion à la base de données MongoDB via Mongoose
    await dbConnect();

    // Extraire les données du nouveau service depuis le corps de la requête JSON
    const { name, description, price, duration, points, image } = await req.json();

    // Valider que les champs obligatoires (nom, prix, durée) sont présents
    if (!name || !price || !duration) {
      // Retourner une erreur 400 si des champs obligatoires sont manquants
      return NextResponse.json(
        { error: 'Nom, prix et durée sont requis' },
        { status: 400 }
      );
    }

    // Créer le nouveau service dans la base de données via le modèle Mongoose
    const service = await (Service as any).create({
      // Nom du service
      name,
      // Description du service
      description,
      // Prix du service en euros
      price,
      // Durée du service en minutes
      duration,
      // Points de fidélité attribués (0 par défaut si non spécifié)
      points: points || 0,
      // URL de l'image du service (chaîne vide par défaut si non spécifié)
      image: image || '',
      // Le service est actif par défaut à la création
      isActive: true
    });

    // Retourner le service créé en réponse JSON
    return NextResponse.json(service);
  } catch (error) {
    // En cas d'erreur, afficher les détails dans la console du serveur
    console.error('Erreur lors de la création du service:', error);
    // Retourner une erreur 500 (erreur interne du serveur)
    return NextResponse.json(
      { error: 'Erreur lors de la création du service' },
      { status: 500 }
    );
  }
}
