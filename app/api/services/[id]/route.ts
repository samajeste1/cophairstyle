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
// Importation de mongoose pour accéder aux modèles enregistrés et aux opérations de base de données
import mongoose from 'mongoose';

// Fonction utilitaire pour vérifier si l'utilisateur connecté est un membre du staff
async function isAuthorized() {
  // Récupérer la session de l'utilisateur depuis NextAuth
  const session = await getServerSession(authOptions);
  // Afficher la session dans la console pour le débogage
  console.log("Session dans isAuthorized:", session);
  // Retourner true si l'utilisateur est un membre du staff, false sinon
  return session?.user?.isStaff === true;
}

// Définition de la fonction GET pour récupérer un service spécifique par son ID (GET /api/services/[id])
export async function GET(request: Request, props: { params: Promise<{ id: string }> }) {
  // Attendre la résolution de la promesse des paramètres de route (Next.js 15 async params)
  const params = await props.params;
  // Bloc try-catch pour gérer les erreurs potentielles
  try {
    // Établir la connexion à la base de données MongoDB via Mongoose
    await dbConnect();
    // Rechercher le service par son identifiant MongoDB en utilisant le modèle Mongoose
    const service = await mongoose.models.Service.findById(params.id);

    // Si le service n'est pas trouvé, retourner une erreur 404
    if (!service) {
      return NextResponse.json(
        { error: 'Service non trouvé' },
        { status: 404 }
      );
    }

    // Retourner le service trouvé en réponse JSON
    return NextResponse.json(service);
  } catch (error) {
    // En cas d'erreur, retourner une erreur 500 (erreur interne du serveur)
    return NextResponse.json(
      { error: 'Erreur lors de la récupération du service' },
      { status: 500 }
    );
  }
}

// Définition de la fonction PUT pour modifier un service existant (PUT /api/services/[id])
export async function PUT(request: Request, props: { params: Promise<{ id: string }> }) {
  // Attendre la résolution de la promesse des paramètres de route
  const params = await props.params;
  // Bloc try-catch pour gérer les erreurs potentielles
  try {
    // Vérifier que l'utilisateur est autorisé (membre du staff)
    if (!(await isAuthorized())) {
      // Afficher un message de refus dans la console
      console.log("Non autorisé - PUT service");
      // Retourner une erreur 401 si l'utilisateur n'est pas autorisé
      return NextResponse.json(
        { error: 'Non autorisé' },
        { status: 401 }
      );
    }

    // Établir la connexion à la base de données MongoDB via Mongoose
    await dbConnect();
    // Extraire les données de mise à jour depuis le corps de la requête JSON
    const data = await request.json();

    // Valider que tous les champs obligatoires sont présents dans les données
    if (!data.name || !data.description || !data.duration || data.price === undefined || data.points === undefined) {
      // Retourner une erreur 400 si des champs obligatoires sont manquants
      return NextResponse.json(
        { error: 'Tous les champs sont requis (nom, description, durée, prix, points)' },
        { status: 400 }
      );
    }

    // Vérifier que la durée est un multiple de 30 minutes et au minimum 30 minutes
    if (data.duration % 30 !== 0 || data.duration < 30) {
      // Retourner une erreur 400 si la durée n'est pas valide
      return NextResponse.json(
        { error: 'La durée doit être un multiple de 30 minutes et au minimum 30 minutes' },
        { status: 400 }
      );
    }

    // Vérifier que le prix n'est pas négatif
    if (data.price < 0) {
      // Retourner une erreur 400 si le prix est négatif
      return NextResponse.json(
        { error: 'Le prix ne peut pas être négatif' },
        { status: 400 }
      );
    }

    // Vérifier que les points de fidélité ne sont pas négatifs
    if (data.points < 0) {
      // Retourner une erreur 400 si les points sont négatifs
      return NextResponse.json(
        { error: 'Les points ne peuvent pas être négatifs' },
        { status: 400 }
      );
    }

    // Mettre à jour le service dans la base de données par son ID
    const service = await mongoose.models.Service.findByIdAndUpdate(
      // Identifiant du service à modifier
      params.id,
      {
        // Nouveau nom du service
        name: data.name,
        // Nouvelle description du service
        description: data.description,
        // Nouvelle durée du service en minutes
        duration: data.duration,
        // Nouveau prix du service en euros
        price: data.price,
        // Nouveaux points de fidélité attribués
        points: data.points,
        // Nouvel état d'activation du service (actif/inactif)
        isActive: data.isActive
      },
      // Options : retourner le document mis à jour et exécuter les validateurs Mongoose
      { new: true, runValidators: true }
    );

    // Si le service n'est pas trouvé, retourner une erreur 404
    if (!service) {
      return NextResponse.json(
        { error: 'Service non trouvé' },
        { status: 404 }
      );
    }

    // Retourner le service mis à jour en réponse JSON
    return NextResponse.json(service);
  } catch (error: any) {
    // En cas d'erreur, afficher les détails dans la console du serveur
    console.error('Erreur lors de la modification du service:', error);
    // Retourner une erreur 500 avec les détails de l'erreur
    return NextResponse.json(
      { error: 'Erreur lors de la modification du service', details: error.message },
      { status: 500 }
    );
  }
}

// Définition de la fonction DELETE pour supprimer un service (DELETE /api/services/[id])
export async function DELETE(request: Request, props: { params: Promise<{ id: string }> }) {
  // Attendre la résolution de la promesse des paramètres de route
  const params = await props.params;
  // Bloc try-catch pour gérer les erreurs potentielles
  try {
    // Vérifier que l'utilisateur est autorisé (membre du staff)
    if (!(await isAuthorized())) {
      // Afficher un message de refus dans la console
      console.log("Non autorisé - DELETE service");
      // Retourner une erreur 401 si l'utilisateur n'est pas autorisé
      return NextResponse.json(
        { error: 'Non autorisé' },
        { status: 401 }
      );
    }

    // Établir la connexion à la base de données MongoDB via Mongoose
    await dbConnect();
    // Supprimer le service de la base de données par son identifiant
    const service = await mongoose.models.Service.findByIdAndDelete(params.id);

    // Si le service n'est pas trouvé, retourner une erreur 404
    if (!service) {
      return NextResponse.json(
        { error: 'Service non trouvé' },
        { status: 404 }
      );
    }

    // Retourner un message de succès après la suppression
    return NextResponse.json({ message: 'Service supprimé avec succès' });
  } catch (error) {
    // En cas d'erreur, afficher les détails dans la console du serveur
    console.error('Erreur lors de la suppression du service:', error);
    // Retourner une erreur 500 (erreur interne du serveur)
    return NextResponse.json(
      { error: 'Erreur lors de la suppression du service' },
      { status: 500 }
    );
  }
}
