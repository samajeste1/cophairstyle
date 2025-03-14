import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/lib/utils/authOptions';
import dbConnect from '@/app/lib/dbConnect';
import Service from '@/app/models/Service';
import mongoose from 'mongoose';

// Vérifier si l'utilisateur est staff
async function isAuthorized() {
  const session = await getServerSession(authOptions);
  console.log("Session complète dans isAuthorized:", JSON.stringify(session, null, 2));
  console.log("Email de l'utilisateur:", session?.user?.email);
  console.log("Email staff attendu:", process.env.STAFF_EMAIL);
  console.log("isStaff:", session?.user?.isStaff);
  return session?.user?.isStaff === true;
}

// GET /api/services - Récupérer tous les services
export async function GET() {
  try {
    console.log('Tentative de connexion à la base de données...');
    await dbConnect();
    console.log('Connexion à la base de données réussie');

    // Vérifier l'état de la connexion
    const state = mongoose.connection.readyState;
    const stateMap = {
      0: 'déconnecté',
      1: 'connecté',
      2: 'connexion en cours',
      3: 'déconnexion en cours'
    };
    console.log('État de la connexion MongoDB:', stateMap[state]);

    console.log('Récupération de tous les services...');
    // Récupérer tous les services sans filtre en utilisant as any pour contourner l'erreur TypeScript
    const allServices = await (Service as any).find({}).lean();
    console.log('Tous les services trouvés:', JSON.stringify(allServices, null, 2));

    // Vérifier les collections disponibles
    const collections = await mongoose.connection.db.listCollections().toArray();
    console.log('Collections disponibles:', collections.map(c => c.name));

    if (allServices.length === 0) {
      console.log('Aucun service trouvé dans la base de données');
      // Vérifier si la collection existe
      const serviceCollection = collections.find(c => c.name === 'services');
      if (!serviceCollection) {
        console.log('La collection "services" n\'existe pas dans la base de données');
      }
    }

    return NextResponse.json(allServices);
  } catch (error) {
    console.error('Erreur détaillée lors de la récupération des services:', error);
    
    // Vérifier si l'erreur est liée à la connexion MongoDB
    if (error.name === 'MongooseError' || error.name === 'MongoError') {
      return NextResponse.json(
        { 
          error: 'Erreur de connexion à la base de données',
          details: error.message
        },
        { status: 500 }
      );
    }

    return NextResponse.json(
      { 
        error: 'Erreur lors de la récupération des services',
        details: error.message
      },
      { status: 500 }
    );
  }
}

// POST /api/services - Créer un nouveau service
export async function POST(req: Request) {
  try {
    // Vérifier l'autorisation
    if (!await isAuthorized()) {
      return NextResponse.json(
        { error: 'Non autorisé' },
        { status: 401 }
      );
    }

    await dbConnect();
    
    const { name, description, price, duration, points, image } = await req.json();
    
    // Validation des données
    if (!name || !price || !duration) {
      return NextResponse.json(
        { error: 'Nom, prix et durée sont requis' },
        { status: 400 }
      );
    }
    
    // Créer le nouveau service avec le modèle importé en utilisant as any pour contourner l'erreur TypeScript
    const service = await (Service as any).create({
      name,
      description,
      price,
      duration,
      points: points || 0,
      image: image || '',
      isActive: true
    });
    
    return NextResponse.json(service);
  } catch (error) {
    console.error('Erreur lors de la création du service:', error);
    return NextResponse.json(
      { error: 'Erreur lors de la création du service' },
      { status: 500 }
    );
  }
} 