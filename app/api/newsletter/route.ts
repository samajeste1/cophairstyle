import { NextRequest, NextResponse } from 'next/server';
import { MongoClient } from 'mongodb';

const client = new MongoClient(process.env.MONGODB_URI!);

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email } = body;

    // Validation de l'email
    if (!email) {
      return NextResponse.json(
        { error: 'L\'email est obligatoire' },
        { status: 400 }
      );
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { error: 'Format d\'email invalide' },
        { status: 400 }
      );
    }

    await client.connect();
    const db = client.db('cophairstyle');
    const newsletterCollection = db.collection('newsletter');

    // Vérifier si l'email est déjà inscrit
    const existingSubscription = await newsletterCollection.findOne({ 
      email: email.toLowerCase() 
    });

    if (existingSubscription) {
      if (existingSubscription.statut === 'actif') {
        return NextResponse.json(
          { message: 'Cet email est déjà inscrit à la newsletter' },
          { status: 200 }
        );
      } else {
        // Réactiver l'abonnement si il était désactivé
        await newsletterCollection.updateOne(
          { email: email.toLowerCase() },
          { 
            $set: { 
              statut: 'actif',
              dateReactivation: new Date()
            }
          }
        );
        return NextResponse.json(
          { message: 'Votre abonnement à la newsletter a été réactivé avec succès' },
          { status: 200 }
        );
      }
    }

    // Créer un nouvel abonnement
    const subscriptionData = {
      email: email.toLowerCase(),
      dateInscription: new Date(),
      statut: 'actif', // actif, inactif
      source: 'formulaire_contact', // formulaire_contact, formulaire_newsletter, etc.
      preferences: {
        actualites: true,
        offres: true,
        conseils: true,
      }
    };

    const result = await newsletterCollection.insertOne(subscriptionData);

    console.log('Nouvel abonnement newsletter:', {
      id: result.insertedId,
      email,
    });

    // TODO: Envoyer un email de bienvenue
    // TODO: Intégrer avec un service d'email marketing (Mailchimp, SendGrid, etc.)

    return NextResponse.json(
      { 
        success: true,
        message: 'Inscription à la newsletter réussie',
        subscriptionId: result.insertedId
      },
      { status: 201 }
    );

  } catch (error) {
    console.error('Erreur lors de l\'inscription à la newsletter:', error);
    return NextResponse.json(
      { error: 'Erreur interne du serveur' },
      { status: 500 }
    );
  } finally {
    await client.close();
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const body = await request.json();
    const { email } = body;

    if (!email) {
      return NextResponse.json(
        { error: 'L\'email est obligatoire' },
        { status: 400 }
      );
    }

    await client.connect();
    const db = client.db('cophairstyle');
    const newsletterCollection = db.collection('newsletter');

    // Désactiver l'abonnement (soft delete)
    const result = await newsletterCollection.updateOne(
      { email: email.toLowerCase() },
      { 
        $set: { 
          statut: 'inactif',
          dateDesinscription: new Date()
        }
      }
    );

    if (result.matchedCount === 0) {
      return NextResponse.json(
        { message: 'Aucun abonnement trouvé pour cet email' },
        { status: 404 }
      );
    }

    console.log('Désinscription newsletter:', email);

    return NextResponse.json(
      { 
        success: true,
        message: 'Désinscription réussie'
      },
      { status: 200 }
    );

  } catch (error) {
    console.error('Erreur lors de la désinscription:', error);
    return NextResponse.json(
      { error: 'Erreur interne du serveur' },
      { status: 500 }
    );
  } finally {
    await client.close();
  }
} 