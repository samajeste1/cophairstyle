import { NextResponse } from 'next/server';
import dbConnect from '@/app/lib/dbConnect';
import mongoose from 'mongoose';

export async function GET() {
  try {
    console.log('Test de connexion à la base de données...');
    await dbConnect();
    
    // Vérifier l'état de la connexion
    const state = mongoose.connection.readyState;
    const stateMap = {
      0: 'déconnecté',
      1: 'connecté',
      2: 'connexion en cours',
      3: 'déconnexion en cours'
    };
    
    console.log('État de la connexion:', stateMap[state]);
    
    // Liste toutes les collections
    const collections = await mongoose.connection.db.listCollections().toArray();
    console.log('Collections disponibles:', collections.map(c => c.name));
    
    return NextResponse.json({
      status: 'success',
      connectionState: stateMap[state],
      collections: collections.map(c => c.name)
    });
  } catch (error) {
    console.error('Erreur lors du test de la base de données:', error);
    return NextResponse.json(
      { 
        status: 'error',
        error: 'Erreur de connexion à la base de données',
        details: error.message
      },
      { status: 500 }
    );
  }
} 