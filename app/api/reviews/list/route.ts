// Importation de NextResponse pour créer des réponses HTTP standardisées
import { NextResponse } from "next/server";
// Importation de la promesse de connexion au client MongoDB natif
import clientPromise from "@/app/lib/mongodb/client";
// Importation du nom de la base de données depuis la configuration centralisée
import { DB_NAME } from '@/app/lib/config/database';

// Route GET /api/reviews/list - Récupérer la liste complète de tous les avis
export async function GET() {
  try {
    // Obtenir une connexion au client MongoDB natif
    const client = await clientPromise;
    // Sélectionner la base de données par son nom
    const db = client.db(DB_NAME);

    // Récupérer tous les avis de la collection reviews triés par date de création décroissante
    const reviews = await db.collection("reviews")
      .find({})                            // Pas de filtre, récupérer tous les avis
      .sort({ createdAt: -1 })             // Trier par date de création décroissante (plus récents en premier)
      .toArray();                          // Convertir le curseur en tableau

    // Retourner tous les avis en JSON
    return NextResponse.json({ reviews });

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