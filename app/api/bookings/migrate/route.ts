import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/lib/utils/authOptions';
import dbConnect from '@/app/lib/dbConnect';
import Booking from '@/app/models/Booking';
import Service from '@/app/models/Service';
import mongoose from 'mongoose';

// POST /api/bookings/migrate - Mettre à jour les réservations existantes
export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    console.log('Session dans migrate:', session);

    if (!session?.user?.email) {
      return NextResponse.json(
        { error: 'Non autorisé' },
        { status: 401 }
      );
    }

    // Vérifier que l'utilisateur est un staff
    const staffEmails = ['shadowytcontactpro@gmail.com', 'ait.samy91@gmail.com'];
    if (!staffEmails.includes(session.user.email)) {
      return NextResponse.json(
        { error: 'Accès restreint au personnel' },
        { status: 403 }
      );
    }

    await dbConnect();

    // Récupérer toutes les réservations qui n'ont pas de serviceDetails
    const bookings = await mongoose.models.Booking.find({
      $or: [
        { serviceDetails: { $exists: false } },
        { serviceDetails: null },
        { 'serviceDetails.name': { $exists: false } }
      ]
    });

    console.log(`${bookings.length} réservations à mettre à jour`);

    // Récupérer tous les services
    const services = await mongoose.models.Service.find();
    console.log(`${services.length} services disponibles`);

    // Vérifier qu'il y a au moins un service
    if (services.length === 0) {
      return NextResponse.json({
        error: 'Aucun service disponible pour la migration'
      }, { status: 400 });
    }

    // Service par défaut (premier de la liste)
    const defaultService = services[0];
    console.log('Service par défaut:', defaultService.name);

    let updated = 0;
    let errors = 0;

    // Mettre à jour chaque réservation
    for (const booking of bookings) {
      try {
        // Chercher le service correspondant ou utiliser le service par défaut
        let service = defaultService;
        if (booking.serviceId) {
          const matchingService = services.find(s => String(s._id) === String(booking.serviceId));
          if (matchingService) {
            service = matchingService;
          }
        }

        // Mettre à jour les détails du service et le serviceId
        booking.serviceId = service._id;
        booking.serviceDetails = {
          name: service.name,
          duration: service.duration,
          price: service.price,
          points: service.points || 0
        };

        await booking.save();
        console.log(`Réservation ${booking._id} mise à jour avec le service ${service.name}`);
        updated++;
      } catch (error) {
        console.error(`Erreur lors de la mise à jour de la réservation ${booking._id}:`, error);
        errors++;
      }
    }

    return NextResponse.json({
      message: 'Migration terminée',
      stats: {
        total: bookings.length,
        updated,
        errors
      }
    });
  } catch (error) {
    console.error('Erreur lors de la migration:', error);
    return NextResponse.json(
      { error: 'Erreur lors de la migration des réservations' },
      { status: 500 }
    );
  }
} 