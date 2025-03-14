import { NextResponse } from 'next/server';
import dbConnect from '@/app/lib/dbConnect';
import Service from '@/app/models/Service';
import mongoose from 'mongoose';

// Fonction commune pour réinitialiser les services
async function resetServices() {
  console.log('Connexion à la base de données...');
  await dbConnect();
  
  // Supprimer tous les services existants
  console.log('Suppression de tous les services...');
  await mongoose.models.Service.deleteMany({});
  
  // Créer des services de test
  const servicesTest = [
    {
      name: 'Coupe Homme',
      description: 'Coupe de cheveux pour homme',
      duration: 30,
      price: 20,
      points: 20,
      isActive: true
    },
    {
      name: 'Coupe Femme',
      description: 'Coupe de cheveux pour femme',
      duration: 60,
      price: 35,
      points: 35,
      isActive: true
    },
    {
      name: 'Coloration',
      description: 'Coloration complète',
      duration: 90,
      price: 50,
      points: 50,
      isActive: true
    }
  ];
  
  console.log('Création des services de test...');
  const services = await mongoose.models.Service.create(servicesTest);
  console.log('Services créés:', services);
  
  return services;
}

// Accepte les requêtes GET
export async function GET() {
  try {
    const services = await resetServices();
    return NextResponse.json({
      message: 'Services réinitialisés avec succès',
      services
    });
  } catch (error) {
    console.error('Erreur lors de la réinitialisation des services:', error);
    return NextResponse.json(
      { 
        error: 'Erreur lors de la réinitialisation des services',
        details: error.message
      },
      { status: 500 }
    );
  }
}

// Accepte les requêtes POST
export async function POST() {
  try {
    const services = await resetServices();
    return NextResponse.json({
      message: 'Services réinitialisés avec succès',
      services
    });
  } catch (error) {
    console.error('Erreur lors de la réinitialisation des services:', error);
    return NextResponse.json(
      { 
        error: 'Erreur lors de la réinitialisation des services',
        details: error.message
      },
      { status: 500 }
    );
  }
} 