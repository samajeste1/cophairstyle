import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/lib/utils/authOptions';
import Stripe from 'stripe';
import { connectToDatabase } from '@/app/lib/mongodb/index';
import { ObjectId } from 'mongodb';

export async function POST(req: NextRequest) {
  try {
    // Vérifier l'authentification
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
    }

    // Récupérer les données de la requête
    const { bookingId, serviceId, serviceName, price, date, time, paymentMethod } = await req.json();

    if (!bookingId || !serviceId || !serviceName || !price || !date || !time) {
      return NextResponse.json(
        { error: 'Données manquantes pour créer la session de paiement' },
        { status: 400 }
      );
    }

    // Connexion à la base de données
    const { db } = await connectToDatabase();

    // Si le paiement est en espèces, mettre à jour la réservation sans créer de session Stripe
    if (paymentMethod === 'cash') {
      await db.collection('bookings').updateOne(
        { _id: new ObjectId(bookingId) },
        { 
          $set: { 
            paymentMethod: 'cash',
            paymentStatus: 'pending', // Le paiement sera effectué sur place
            status: 'pending', // Nécessite une confirmation manuelle par le staff
            updatedAt: new Date()
          } 
        }
      );

      console.log('Réservation mise à jour pour paiement en espèces:', bookingId);
      return NextResponse.json({ 
        success: true, 
        message: 'Réservation enregistrée avec paiement en espèces',
        redirectUrl: '/booking/pending'
      });
    }

    // Pour les paiements par carte, créer une session Stripe
    // Initialiser Stripe
    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
      apiVersion: '2025-01-27.acacia',
    });

    // Récupérer le nom du salon/coiffeur depuis les variables d'environnement
    const salonName = process.env.SALON_NAME || 'Co\'phairstyle';
    const staffName = process.env.STAFF_NAME || 'Votre coiffeur';

    // Créer la session Stripe
    const stripeSession = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [
        {
          price_data: {
            currency: 'eur',
            product_data: {
              name: serviceName,
              description: `Rendez-vous le ${new Date(date).toLocaleDateString('fr-FR')} à ${time} avec ${staffName} - ${salonName}`,
            },
            unit_amount: Math.round(price * 100), // Stripe utilise les centimes
          },
          quantity: 1,
        },
      ],
      mode: 'payment',
      success_url: `${process.env.NEXT_PUBLIC_BASE_URL}/booking/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.NEXT_PUBLIC_BASE_URL}/booking`,
      customer_email: session.user.email!,
      metadata: {
        bookingId,
        serviceId,
        userId: session.user.id,
      },
    });

    // Mettre à jour la réservation avec l'ID de session Stripe
    await db.collection('bookings').updateOne(
      { _id: new ObjectId(bookingId) },
      { 
        $set: { 
          stripeSessionId: stripeSession.id,
          paymentStatus: 'pending',
          paymentMethod: 'card',
          status: 'pending', // Sera mis à jour à 'confirmed' après paiement réussi
          updatedAt: new Date(),
          // Désactiver l'envoi d'emails à ce stade - ils seront envoyés après confirmation du paiement
          emailsSent: false
        } 
      }
    );

    console.log('Session Stripe créée:', stripeSession.id);
    return NextResponse.json({ sessionUrl: stripeSession.url });
  } catch (error) {
    console.error('Erreur lors de la création de la session de paiement:', error);
    return NextResponse.json(
      { error: 'Erreur lors de la création de la session de paiement' },
      { status: 500 }
    );
  }
} 