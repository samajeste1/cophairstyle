// Forcer le rendu dynamique de cette route (désactiver le cache statique de Next.js)
export const dynamic = 'force-dynamic';

// Importation de getServerSession pour récupérer la session utilisateur côté serveur
import { getServerSession } from "next-auth/next";
// Importation des options d'authentification NextAuth configurées pour l'application
import { authOptions } from "@/app/lib/utils/authOptions";
// Importation de NextResponse pour créer des réponses HTTP standardisées
import { NextResponse } from "next/server";
// Importation de la promesse de connexion au client MongoDB natif
import clientPromise from "@/app/lib/mongodb/client";
// Importation de ObjectId pour manipuler les identifiants MongoDB
import { ObjectId } from "mongodb";
// Importation du nom de la base de données depuis la configuration centralisée
import { DB_NAME } from '@/app/lib/config/database';

// Route GET /api/reservations/list - Récupérer la liste des réservations de l'utilisateur connecté
export async function GET(request: Request) {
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

    // Obtenir une connexion au client MongoDB natif
    const client = await clientPromise;
    // Sélectionner la base de données par son nom exact
    const db = client.db(DB_NAME);

    // Extraire les paramètres de pagination depuis l'URL de la requête
    const { searchParams } = new URL(request.url);
    // Récupérer le numéro de page (par défaut 1)
    const page = parseInt(searchParams.get('page') || '1');
    // Récupérer la limite de résultats par page (par défaut 10)
    const limit = parseInt(searchParams.get('limit') || '10');
    // Calculer le nombre de documents à sauter pour la pagination
    const skip = (page - 1) * limit;

    // Afficher les paramètres de la requête dans la console pour le suivi
    console.log(`Récupération des réservations pour: ${session.user.email}, page: ${page}, limit: ${limit}`);

    // Rechercher l'utilisateur dans la collection users par son email pour obtenir son ID
    const user = await db.collection("users").findOne({ email: session.user.email });
    // Extraire l'ID de l'utilisateur s'il existe, sinon null
    const userId = user ? user._id : null;

    // Construire la requête MongoDB pour trouver les réservations de l'utilisateur
    // Rechercher par plusieurs critères possibles (email dans différents champs ou userId)
    const query: { $or: Array<Record<string, any>> } = {
      $or: [
        { 'user.email': session.user.email },    // Email dans l'objet user imbriqué
        { userEmail: session.user.email }          // Email dans le champ userEmail direct
      ]
    };

    // Si nous avons trouvé un userId, ajouter des conditions supplémentaires à la requête
    if (userId) {
      // Rechercher par userId en tant qu'ObjectId
      query.$or.push({ userId: userId });
      // Rechercher par userId en tant que chaîne de caractères
      query.$or.push({ userId: userId.toString() });
    }

    // Exécuter la requête MongoDB pour récupérer les réservations avec pagination
    const reservations = await db.collection("bookings")
      .find(query)                    // Appliquer les filtres de recherche
      .sort({ createdAt: -1 })        // Trier par date de création décroissante (plus récentes en premier)
      .skip(skip)                     // Sauter les documents des pages précédentes
      .limit(limit)                   // Limiter le nombre de résultats
      .toArray();                     // Convertir le curseur en tableau

    // Afficher le nombre de réservations trouvées dans la console
    console.log(`Réservations trouvées pour ${session.user.email} : ${reservations.length}`);

    // Convertir les IDs des réservations en ObjectId pour la recherche des avis
    const reservationIds = reservations.map(res => new ObjectId(res._id));
    // Rechercher tous les avis associés à ces réservations
    const reviews = await db.collection("reviews")
      .find({
        reservationId: { $in: reservationIds }   // Filtrer par les IDs des réservations
      })
      .toArray();

    // Créer un Set contenant les IDs des réservations qui ont déjà un avis
    const reviewedReservationIds = new Set(
      reviews.map(review => review.reservationId.toString())
    );

    // Formater les réservations en ajoutant l'indicateur hasReview à chaque réservation
    const formattedReservations = reservations.map(reservation => ({
      ...reservation,                                                          // Copier toutes les propriétés existantes
      _id: reservation._id.toString(),                                        // Convertir l'ObjectId en chaîne
      hasReview: reviewedReservationIds.has(reservation._id.toString())       // Ajouter true/false si un avis existe
    }));

    // Compter le nombre total de réservations correspondant à la requête pour la pagination
    const total = await db.collection("bookings").countDocuments(query);

    // Retourner la réponse JSON avec les réservations formatées et les informations de pagination
    return NextResponse.json({
      reservations: formattedReservations,
      pagination: {
        total,                              // Nombre total de réservations
        pages: Math.ceil(total / limit),    // Nombre total de pages
        current: page,                      // Page actuelle
        limit                               // Nombre de résultats par page
      }
    });

  } catch (error) {
    // Afficher l'erreur dans la console en cas d'exception
    console.error('Erreur lors de la récupération des réservations:', error);
    // Retourner une erreur 500 avec un en-tête JSON
    return new NextResponse(JSON.stringify({ error: "Erreur serveur" }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}