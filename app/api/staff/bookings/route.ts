// Importation des types pour les réservations avec informations utilisateur et les statuts
import { BookingWithUser, BookingStatus } from '@/app/types/booking';
// Importation de NextResponse pour gérer les réponses HTTP dans Next.js
import { NextResponse } from 'next/server';
// Importation de getServerSession pour récupérer la session utilisateur côté serveur
import { getServerSession } from 'next-auth';
// Importation des options de configuration d'authentification NextAuth
import { authOptions } from '@/app/lib/utils/authOptions';
// Importation de la promesse de connexion au client MongoDB
import clientPromise from '@/app/lib/mongodb/client';
// Importation du type Document de MongoDB (non utilisé directement mais importé pour le typage)
import { Document } from 'mongodb';
// Importation du nom de la base de données depuis la configuration centralisée
import { DB_NAME } from '@/app/lib/config/database';

// Définition de la fonction GET pour récupérer toutes les réservations du staff
export async function GET(request: Request) {
  // Bloc try-catch pour gérer les erreurs potentielles
  try {
    // Vérifier l'authentification de l'utilisateur
    const session = await getServerSession(authOptions);
    // Afficher les informations de l'utilisateur dans la console pour le débogage
    console.log('Session staff:', session?.user);
    // Vérifier que l'utilisateur est connecté et qu'il est membre du staff
    if (!session || !session.user.isStaff) {
      // Retourner une erreur 401 si l'utilisateur n'est pas autorisé
      return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
    }

    // Récupérer les paramètres de recherche depuis l'URL de la requête
    const { searchParams } = new URL(request.url);
    // Extraire le paramètre 'dates' qui contient les dates séparées par des virgules
    const datesParam = searchParams.get('dates');

    // Établir la connexion au client MongoDB
    const client = await clientPromise;
    // Sélectionner la base de données du projet
    const db = client.db(DB_NAME);

    // Initialiser un filtre vide pour les dates
    let dateFilter = {};
    // Si le paramètre de dates est présent, construire le filtre
    if (datesParam) {
      // Séparer les dates par des virgules pour obtenir un tableau
      const dates = datesParam.split(',');
      // Afficher les dates de filtrage dans la console pour le débogage
      console.log('Filtrage des réservations pour les dates:', dates);
      // Créer un filtre MongoDB utilisant l'opérateur $in pour correspondre à plusieurs dates
      dateFilter = { date: { $in: dates } };
    }

    // Exécuter une pipeline d'agrégation MongoDB pour récupérer les réservations avec les données associées
    const bookingsWithUsers = await db.collection('bookings')
      .aggregate([
        {
          // Étape 1 : Filtrer les réservations par dates si un filtre est défini
          $match: dateFilter
        },
        {
          // Étape 2 : Jointure avec la collection 'users' pour récupérer les infos de l'utilisateur
          $lookup: {
            // Collection source pour la jointure
            from: 'users',
            // Définir les variables locales pour la correspondance flexible
            let: {
              // ID utilisateur sous forme de chaîne
              userIdStr: '$userId',
              // Conversion de l'ID utilisateur en ObjectId (avec valeur par défaut si null)
              userIdObj: { $toObjectId: { $ifNull: ['$userId', '000000000000000000000000'] } },
              // Email de l'utilisateur stocké dans la réservation
              userEmail: '$userEmail'
            },
            // Pipeline de sous-requête pour trouver l'utilisateur correspondant
            pipeline: [
              {
                $match: {
                  $expr: {
                    // Utiliser un OR pour tenter plusieurs méthodes de correspondance
                    $or: [
                      // Correspondance par ID (comparaison ObjectId)
                      { $eq: ['$_id', '$$userIdObj'] },
                      // Correspondance par ID (comparaison en chaîne de caractères)
                      { $eq: [{ $toString: '$_id' }, '$$userIdStr'] },
                      // Correspondance par adresse email en dernier recours
                      { $eq: ['$email', '$$userEmail'] }
                    ]
                  }
                }
              }
            ],
            // Nom du champ résultant contenant les informations de l'utilisateur
            as: 'userInfo'
          }
        },
        {
          // Étape 3 : Jointure avec la collection 'services' pour récupérer les infos du service
          $lookup: {
            // Collection source pour la jointure
            from: 'services',
            // Définir les variables locales pour la correspondance flexible
            let: {
              // ID du service sous forme de chaîne
              serviceIdStr: '$serviceId',
              // Conversion de l'ID du service en ObjectId (avec valeur par défaut si null)
              serviceIdObj: { $toObjectId: { $ifNull: ['$serviceId', '000000000000000000000000'] } }
            },
            // Pipeline de sous-requête pour trouver le service correspondant
            pipeline: [
              {
                $match: {
                  $expr: {
                    // Utiliser un OR pour tenter deux méthodes de correspondance
                    $or: [
                      // Correspondance par ID (comparaison ObjectId)
                      { $eq: ['$_id', '$$serviceIdObj'] },
                      // Correspondance par ID (comparaison en chaîne de caractères)
                      { $eq: [{ $toString: '$_id' }, '$$serviceIdStr'] }
                    ]
                  }
                }
              }
            ],
            // Nom du champ résultant contenant les informations du service
            as: 'serviceInfo'
          }
        },
        {
          // Étape 4 : Projection pour structurer les données de sortie
          $project: {
            // Conserver l'identifiant de la réservation
            _id: 1,
            // Conserver l'identifiant de l'utilisateur
            userId: 1,
            // Conserver l'email de l'utilisateur
            userEmail: 1,
            // Conserver la date de la réservation
            date: 1,
            // Conserver l'heure de début
            startTime: 1,
            // Conserver l'heure de fin
            endTime: 1,
            // Normaliser le statut de la réservation (s'assurer qu'il est valide)
            status: {
              $cond: {
                // Si le statut est "pending", le conserver
                if: { $eq: ['$status', 'pending'] }, then: 'pending',
                else: {
                  $cond: {
                    // Si le statut est "confirmed", le conserver
                    if: { $eq: ['$status', 'confirmed'] }, then: 'confirmed',
                    else: {
                      $cond: {
                        // Si le statut est "completed", le conserver
                        if: { $eq: ['$status', 'completed'] }, then: 'completed',
                        else: {
                          $cond: {
                            // Si le statut est "cancelled", le conserver
                            if: { $eq: ['$status', 'cancelled'] }, then: 'cancelled',
                            // Par défaut, utiliser "pending" si le statut n'est pas reconnu
                            else: 'pending'
                          }
                        }
                      }
                    }
                  }
                }
              }
            },
            // Conserver les notes de la réservation
            notes: 1,
            // Conserver la date de création
            createdAt: 1,
            // Conserver la date de confirmation
            confirmedAt: 1,
            // Conserver la date de complétion
            completedAt: 1,
            // Conserver la date d'annulation
            cancelledAt: 1,
            // Conserver l'identifiant de la personne qui a complété la réservation
            completedBy: 1,
            // Conserver les détails du service embarqués dans la réservation
            serviceDetails: 1,
            // Construire l'objet utilisateur avec les informations disponibles
            user: {
              // Nom de l'utilisateur : prendre depuis la jointure, sinon depuis la réservation
              name: {
                $cond: {
                  // Si des informations utilisateur ont été trouvées via la jointure
                  if: { $gt: [{ $size: '$userInfo' }, 0] },
                  // Utiliser le nom de l'utilisateur trouvé
                  then: { $arrayElemAt: ['$userInfo.name', 0] },
                  // Sinon utiliser le nom du client stocké dans la réservation, ou "Client inconnu"
                  else: { $ifNull: ['$customerName', 'Client inconnu'] }
                }
              },
              // Email de l'utilisateur : prendre depuis la jointure, sinon depuis la réservation
              email: {
                $cond: {
                  // Si des informations utilisateur ont été trouvées via la jointure
                  if: { $gt: [{ $size: '$userInfo' }, 0] },
                  // Utiliser l'email de l'utilisateur trouvé
                  then: { $arrayElemAt: ['$userInfo.email', 0] },
                  // Sinon utiliser l'email stocké dans la réservation, ou "Email inconnu"
                  else: { $ifNull: ['$userEmail', 'Email inconnu'] }
                }
              },
              // Image de profil de l'utilisateur depuis la jointure
              image: { $arrayElemAt: ['$userInfo.image', 0] }
            },
            // Construire l'objet service avec les informations de la jointure
            service: {
              // Identifiant du service
              _id: { $arrayElemAt: ['$serviceInfo._id', 0] },
              // Nom du service
              name: { $arrayElemAt: ['$serviceInfo.name', 0] },
              // Durée du service en minutes
              duration: { $arrayElemAt: ['$serviceInfo.duration', 0] },
              // Prix du service en euros
              price: { $arrayElemAt: ['$serviceInfo.price', 0] },
              // Points de fidélité attribués par le service
              points: { $arrayElemAt: ['$serviceInfo.points', 0] }
            }
          }
        }
      // Convertir le résultat de l'agrégation en tableau et le typer
      ]).toArray() as unknown as BookingWithUser[];

    // Afficher le nombre de réservations trouvées dans la console
    console.log('Réservations trouvées:', bookingsWithUsers.length);
    // Si au moins une réservation est trouvée, afficher un exemple pour le débogage
    if (bookingsWithUsers.length > 0) {
      console.log('Exemple de réservation:', bookingsWithUsers[0]);
    }

    // Trier les réservations par date et heure (les plus récentes d'abord)
    bookingsWithUsers.sort((a, b) => {
      // Créer un objet Date à partir de la date et de l'heure de début de la réservation A
      const dateA = new Date(`${a.date}T${a.startTime}`);
      // Créer un objet Date à partir de la date et de l'heure de début de la réservation B
      const dateB = new Date(`${b.date}T${b.startTime}`);
      // Trier par ordre décroissant (les plus récentes en premier)
      return dateB.getTime() - dateA.getTime();
    });

    // Retourner la liste triée des réservations en réponse JSON
    return NextResponse.json(bookingsWithUsers);

  } catch (error) {
    // En cas d'erreur, afficher les détails dans la console du serveur
    console.error('Erreur lors de la récupération des réservations:', error);
    // Retourner une erreur 500 (erreur interne du serveur)
    return NextResponse.json(
      { error: 'Erreur lors de la récupération des réservations' },
      { status: 500 }
    );
  }
}
