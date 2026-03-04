// Importation de NextResponse pour créer des réponses HTTP standardisées
import { NextResponse } from "next/server";
// Importation de la promesse de connexion au client MongoDB natif
import clientPromise from "@/app/lib/mongodb/client";
// Importation du nom de la base de données depuis la configuration centralisée
import { DB_NAME } from '@/app/lib/config/database';

// Route GET /api/reviews/featured - Récupérer les avis mis en avant (les meilleurs avis récents)
export async function GET() {
  try {
    // Obtenir une connexion au client MongoDB natif
    const client = await clientPromise;
    // Sélectionner la base de données par son nom
    const db = client.db(DB_NAME);

    // Récupérer les 3 derniers avis ayant une note supérieure ou égale à 4 étoiles
    const reviews = await db.collection("reviews")
      .find({ rating: { $gte: 4 } })     // Filtrer les avis avec une note >= 4
      .sort({ createdAt: -1 })             // Trier par date de création décroissante (plus récents en premier)
      .limit(3)                            // Limiter à 3 résultats maximum
      .toArray();                          // Convertir le curseur en tableau

    // Formater les avis en convertissant les ObjectId en chaînes de caractères
    const formattedReviews = reviews.map(review => ({
      _id: review._id.toString(),          // Identifiant de l'avis converti en chaîne
      rating: review.rating,               // Note de l'avis
      comment: review.comment,             // Commentaire de l'avis
      userEmail: review.userEmail,         // Email de l'auteur de l'avis
      date: review.date                    // Date de l'avis
    }));

    // Retourner les avis formatés en JSON
    return NextResponse.json({ reviews: formattedReviews });

  } catch (error) {
    // Afficher l'erreur dans la console en cas d'exception
    console.error('Erreur lors de la récupération des avis:', error);
    // Retourner une erreur 500 avec un en-tête JSON
    return new NextResponse(JSON.stringify({ error: "Erreur serveur" }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}