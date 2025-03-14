import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/lib/utils/authOptions';
import { connectToDatabase } from '@/app/lib/mongodb/index';
import { ObjectId } from 'mongodb';
import { sendBookingStatusEmail } from '@/app/lib/email/sendEmail';
import { sendEmail } from '@/app/lib/email/index';
import { render } from '@react-email/render';
import BookingConfirmationEmail from '@/app/components/emails/BookingConfirmation';
import StaffNotificationEmail from '@/app/components/emails/StaffNotification';

// Définir l'interface pour l'objet updateData
interface UpdateData {
  status: string;
  confirmedAt: Date;
  confirmedBy: string;
  updatedAt: Date;
  paymentStatus?: string;
  paidAt?: Date;
}

export async function POST(req: NextRequest) {
  try {
    // Vérifier l'authentification
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
    }

    // Vérifier si l'utilisateur est un membre du staff
    if (!session.user.isStaff) {
      return NextResponse.json({ error: 'Accès refusé' }, { status: 403 });
    }

    // Récupérer l'ID de réservation et les données de confirmation
    const { bookingId, confirmPayment } = await req.json();
    if (!bookingId) {
      return NextResponse.json({ error: 'ID de réservation manquant' }, { status: 400 });
    }

    // Connexion à la base de données
    const { db } = await connectToDatabase();

    // Récupérer la réservation
    const booking = await db.collection('bookings').findOne({
      _id: new ObjectId(bookingId),
    });

    if (!booking) {
      return NextResponse.json({ error: 'Réservation non trouvée' }, { status: 404 });
    }

    // Vérifier si la réservation est déjà confirmée
    if (booking.status === 'confirmed') {
      return NextResponse.json({ message: 'Réservation déjà confirmée' });
    }

    // Préparer les données de mise à jour
    const updateData: UpdateData = {
      status: 'confirmed',
      confirmedAt: new Date(),
      confirmedBy: session.user.id,
      updatedAt: new Date(),
    };

    // Si le paiement est en espèces et que le staff confirme le paiement
    if (booking.paymentMethod === 'cash' && confirmPayment === true) {
      updateData.paymentStatus = 'paid';
      updateData.paidAt = new Date();
    }

    // Mettre à jour la réservation
    await db.collection('bookings').updateOne(
      { _id: new ObjectId(bookingId) },
      { $set: updateData }
    );

    // Envoyer un email de confirmation au client en utilisant sendBookingStatusEmail
    try {
      await sendBookingStatusEmail(booking, 'confirmed');
      console.log('Email de confirmation envoyé au client');
    } catch (emailError) {
      console.error('Erreur lors de l\'envoi de l\'email au client:', emailError);
    }

    // Envoyer un email de notification au staff en utilisant sendEmail de index.ts
    try {
      const staffEmailHtml = await render(
        StaffNotificationEmail({
          booking: {
            _id: booking._id.toString(),
            date: booking.date,
            startTime: booking.startTime,
            serviceDetails: booking.serviceDetails,
            user: booking.user,
            paymentMethod: booking.paymentMethod,
            paymentStatus: updateData.paymentStatus || booking.paymentStatus
          }
        })
      );

      await sendEmail({
        to: process.env.STAFF_EMAIL || 'contact@cophairstyle.com',
        subject: 'Réservation confirmée par le staff - Co\'phairstyle',
        html: staffEmailHtml,
      });
      
      console.log('Email de notification envoyé au staff');
    } catch (emailError) {
      console.error('Erreur lors de l\'envoi de l\'email au staff:', emailError);
    }

    return NextResponse.json({ 
      message: 'Réservation confirmée avec succès',
      paymentUpdated: booking.paymentMethod === 'cash' && confirmPayment === true
    });
  } catch (error) {
    console.error('Erreur lors de la confirmation de la réservation:', error);
    return NextResponse.json(
      { error: 'Erreur lors de la confirmation de la réservation' },
      { status: 500 }
    );
  }
} 