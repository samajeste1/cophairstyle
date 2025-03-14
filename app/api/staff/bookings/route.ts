import { BookingWithUser, BookingStatus } from '@/app/types/booking';
import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/lib/utils/authOptions';
import clientPromise from '@/app/lib/mongodb/client';
import { Document } from 'mongodb';
import { DB_NAME } from '@/app/lib/config/database';

export async function GET(request: Request) {
  try {
    // Vérifier l'authentification
    const session = await getServerSession(authOptions);
    console.log('Session staff:', session?.user);
    if (!session || !session.user.isStaff) {
      return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
    }

    // Récupérer les paramètres de requête
    const { searchParams } = new URL(request.url);
    const datesParam = searchParams.get('dates');
    
    // Connexion à MongoDB
    const client = await clientPromise;
    const db = client.db(DB_NAME);

    // Préparer le filtre pour les dates si spécifié
    let dateFilter = {};
    if (datesParam) {
      const dates = datesParam.split(',');
      console.log('Filtrage des réservations pour les dates:', dates);
      dateFilter = { date: { $in: dates } };
    }

    // Récupérer toutes les réservations avec les informations utilisateur et service
    const bookingsWithUsers = await db.collection('bookings')
      .aggregate([
        {
          $match: dateFilter
        },
        {
          $lookup: {
            from: 'users',
            // Vérifier les différentes possibilités de stockage de l'ID utilisateur
            let: { 
              userIdStr: '$userId',
              userIdObj: { $toObjectId: { $ifNull: ['$userId', '000000000000000000000000'] } },
              userEmail: '$userEmail'
            },
            pipeline: [
              {
                $match: {
                  $expr: { 
                    $or: [
                      // Correspondance par ID (string ou ObjectId)
                      { $eq: ['$_id', '$$userIdObj'] },
                      { $eq: [{ $toString: '$_id' }, '$$userIdStr'] },
                      // Correspondance par email
                      { $eq: ['$email', '$$userEmail'] }
                    ]
                  }
                }
              }
            ],
            as: 'userInfo'
          }
        },
        {
          $lookup: {
            from: 'services',
            let: { 
              serviceIdStr: '$serviceId',
              serviceIdObj: { $toObjectId: { $ifNull: ['$serviceId', '000000000000000000000000'] } }
            },
            pipeline: [
              {
                $match: {
                  $expr: { 
                    $or: [
                      { $eq: ['$_id', '$$serviceIdObj'] },
                      { $eq: [{ $toString: '$_id' }, '$$serviceIdStr'] }
                    ]
                  }
                }
              }
            ],
            as: 'serviceInfo'
          }
        },
        {
          $project: {
            _id: 1,
            userId: 1,
            userEmail: 1,
            date: 1,
            startTime: 1,
            endTime: 1,
            status: {
              $cond: {
                if: { $eq: ['$status', 'pending'] }, then: 'pending',
                else: {
                  $cond: {
                    if: { $eq: ['$status', 'confirmed'] }, then: 'confirmed',
                    else: {
                      $cond: {
                        if: { $eq: ['$status', 'completed'] }, then: 'completed',
                        else: {
                          $cond: {
                            if: { $eq: ['$status', 'cancelled'] }, then: 'cancelled',
                            else: 'pending'
                          }
                        }
                      }
                    }
                  }
                }
              }
            },
            notes: 1,
            createdAt: 1,
            confirmedAt: 1,
            completedAt: 1,
            cancelledAt: 1,
            completedBy: 1,
            serviceDetails: 1,
            user: {
              // Utiliser les informations de l'utilisateur si disponibles, sinon utiliser les informations de la réservation
              name: { 
                $cond: {
                  if: { $gt: [{ $size: '$userInfo' }, 0] },
                  then: { $arrayElemAt: ['$userInfo.name', 0] },
                  else: { $ifNull: ['$customerName', 'Client inconnu'] }
                }
              },
              email: { 
                $cond: {
                  if: { $gt: [{ $size: '$userInfo' }, 0] },
                  then: { $arrayElemAt: ['$userInfo.email', 0] },
                  else: { $ifNull: ['$userEmail', 'Email inconnu'] }
                }
              },
              image: { $arrayElemAt: ['$userInfo.image', 0] }
            },
            service: {
              // Utiliser les informations du service si disponibles
              _id: { $arrayElemAt: ['$serviceInfo._id', 0] },
              name: { $arrayElemAt: ['$serviceInfo.name', 0] },
              duration: { $arrayElemAt: ['$serviceInfo.duration', 0] },
              price: { $arrayElemAt: ['$serviceInfo.price', 0] },
              points: { $arrayElemAt: ['$serviceInfo.points', 0] }
            }
          }
        }
      ]).toArray() as unknown as BookingWithUser[];

    console.log('Réservations trouvées:', bookingsWithUsers.length);
    if (bookingsWithUsers.length > 0) {
      console.log('Exemple de réservation:', bookingsWithUsers[0]);
    }

    // Trier les réservations par date (les plus récentes d'abord)
    bookingsWithUsers.sort((a, b) => {
      const dateA = new Date(`${a.date}T${a.startTime}`);
      const dateB = new Date(`${b.date}T${b.startTime}`);
      return dateB.getTime() - dateA.getTime();
    });

    return NextResponse.json(bookingsWithUsers);

  } catch (error) {
    console.error('Erreur lors de la récupération des réservations:', error);
    return NextResponse.json(
      { error: 'Erreur lors de la récupération des réservations' },
      { status: 500 }
    );
  }
} 