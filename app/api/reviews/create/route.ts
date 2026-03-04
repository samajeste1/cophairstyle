// Forcer le rendu dynamique de cette route (désactiver le cache statique de Next.js)
export const dynamic = 'force-dynamic';

// Importation de getServerSession pour récupérer la session utilisateur côté serveur
import { getServerSession } from "next-auth/next";
// Importation de NextResponse pour créer des réponses HTTP standardisées
import { NextResponse } from "next/server";
// Importation de la promesse de connexion au client MongoDB natif
import clientPromise from "@/app/lib/mongodb/client";
// Importation des options d'authentification NextAuth configurées pour l'application
import { authOptions } from "@/app/lib/utils/authOptions";
// Importation de ObjectId pour manipuler les identifiants MongoDB
import { ObjectId } from "mongodb";
// Importation du nom de la base de données depuis la configuration centralisée
import { DB_NAME } from '@/app/lib/config/database';

// Route POST /api/reviews/create - Créer un nouvel avis pour une réservation
export async function POST(request: Request) {
  try {
    // Récupérer la session de l'utilisateur actuellement connecté
    const session = await getServerSession(authOptions);

    // Vérifier si un utilisateur est bien connecté avec une session valide
    if (!session || !session.user) {
      // Retourner une erreur 401 (non autorisé) avec un en-tête JSON
      return new NextResponse(JSON.stringify({ error: "Non autorisé" }), {
        status: 401,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    // Extraire les données de l'avis depuis le corps de la requête JSON
    const { reservationId, rating, comment, userEmail, date } = await request.json();

    // Obtenir une connexion au client MongoDB natif
    const client = await clientPromise;
    // Sélectionner la base de données par son nom
    const db = client.db(DB_NAME);

    // Vérifier si un avis existe déjà pour cette réservation (empêcher les doublons)
    const existingReview = await db.collection("reviews").findOne({
      reservationId: new ObjectId(reservationId)   // Rechercher par l'ID de la réservation converti en ObjectId
    });

    // Si un avis existe déjà pour cette réservation
    if (existingReview) {
      // Retourner une erreur 400 indiquant qu'un avis existe déjà
      return new NextResponse(JSON.stringify({
        error: "Un avis existe déjà pour cette réservation"
      }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    // Insérer le nouvel avis dans la collection reviews avec un ObjectId pour reservationId
    const review = await db.collection("reviews").insertOne({
      reservationId: new ObjectId(reservationId),   // Identifiant de la réservation associée (en ObjectId)
      rating,                                        // Note attribuée par l'utilisateur
      comment,                                       // Commentaire de l'avis
      userEmail,                                     // Email de l'utilisateur qui laisse l'avis
      date,                                          // Date de l'avis
      createdAt: new Date(),                         // Date de création automatique
    });

    // Mettre à jour la réservation pour indiquer qu'un avis a été laissé
    await db.collection("bookings").updateOne(
      { _id: new ObjectId(reservationId) },          // Cibler la réservation par son ObjectId
      { $set: { hasReview: true } }                  // Marquer la réservation comme ayant un avis
    );

    // Retourner une réponse de succès avec l'ID du nouvel avis créé
    return NextResponse.json({ success: true, reviewId: review.insertedId });

  } catch (error) {
    // Afficher l'erreur dans la console en cas d'exception
    console.error('Erreur lors de la création de l\'avis:', error);
    // Retourner une erreur 500 avec un en-tête JSON
    return new NextResponse(JSON.stringify({ error: "Erreur serveur" }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}