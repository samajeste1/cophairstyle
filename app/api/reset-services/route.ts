// Importation de NextResponse pour créer des réponses HTTP standardisées
import { NextResponse } from 'next/server';
// Importation de la fonction de connexion à la base de données MongoDB via Mongoose
import dbConnect from '@/app/lib/dbConnect';
// Importation du modèle Service pour interagir avec la collection des services
import Service from '@/app/models/Service';
// Importation de mongoose pour accéder aux modèles enregistrés
import mongoose from 'mongoose';

// Fonction commune pour réinitialiser les services du salon avec des données de test
async function resetServices() {
  // Afficher un message de connexion dans la console
  console.log('Connexion à la base de données...');
  // Établir la connexion à la base de données MongoDB
  await dbConnect();

  // Supprimer tous les services existants de la collection
  console.log('Suppression de tous les services...');
  await mongoose.models.Service.deleteMany({});

  // Définir un tableau de services de test à créer dans la base de données
  const servicesTest = [
    {
      name: 'Coupe Homme',                           // Nom du service
      description: 'Coupe de cheveux pour homme',    // Description du service
      duration: 30,                                    // Durée en minutes
      price: 20,                                       // Prix en euros
      points: 20,                                      // Points de fidélité attribués
      isActive: true                                   // Service actif et visible
    },
    {
      name: 'Coupe Femme',                           // Nom du service
      description: 'Coupe de cheveux pour femme',    // Description du service
      duration: 60,                                    // Durée en minutes
      price: 35,                                       // Prix en euros
      points: 35,                                      // Points de fidélité attribués
      isActive: true                                   // Service actif et visible
    },
    {
      name: 'Coloration',                             // Nom du service
      description: 'Coloration complète',             // Description du service
      duration: 90,                                    // Durée en minutes
      price: 50,                                       // Prix en euros
      points: 50,                                      // Points de fidélité attribués
      isActive: true                                   // Service actif et visible
    }
  ];

  // Créer les services de test dans la base de données
  console.log('Création des services de test...');
  // Insérer tous les services en une seule opération
  const services = await mongoose.models.Service.create(servicesTest);
  // Afficher les services créés dans la console
  console.log('Services créés:', services);

  // Retourner les services créés
  return services;
}

// Route GET /api/reset-services - Réinitialiser les services via une requête GET
export async function GET() {
  try {
    // Appeler la fonction de réinitialisation des services
    const services = await resetServices();
    // Retourner une réponse de succès avec les services créés
    return NextResponse.json({
      message: 'Services réinitialisés avec succès',
      services
    });
  } catch (error) {
    // Afficher l'erreur dans la console en cas d'exception
    console.error('Erreur lors de la réinitialisation des services:', error);
    // Retourner une erreur 500 avec les détails du message d'erreur
    return NextResponse.json(
      {
        error: 'Erreur lors de la réinitialisation des services',
        details: error.message   // Message détaillé de l'erreur
      },
      { status: 500 }
    );
  }
}

// Route POST /api/reset-services - Réinitialiser les services via une requête POST
export async function POST() {
  try {
    // Appeler la fonction de réinitialisation des services
    const services = await resetServices();
    // Retourner une réponse de succès avec les services créés
    return NextResponse.json({
      message: 'Services réinitialisés avec succès',
      services
    });
  } catch (error) {
    // Afficher l'erreur dans la console en cas d'exception
    console.error('Erreur lors de la réinitialisation des services:', error);
    // Retourner une erreur 500 avec les détails du message d'erreur
    return NextResponse.json(
      {
        error: 'Erreur lors de la réinitialisation des services',
        details: error.message   // Message détaillé de l'erreur
      },
      { status: 500 }
    );
  }
}