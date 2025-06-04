import { NextRequest, NextResponse } from 'next/server';
import { MongoClient } from 'mongodb';

const client = new MongoClient(process.env.MONGODB_URI!);

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { 
      typeClient, 
      nom, 
      email, 
      telephone, 
      nomEntreprise, 
      poste, 
      secteurActivite, 
      sujet, 
      message, 
      doNotSubscribeToNewsletter 
    } = body;

    // Validation des champs obligatoires
    if (!nom || !email || !sujet || !message) {
      return NextResponse.json(
        { error: 'Les champs nom, email, sujet et message sont obligatoires' },
        { status: 400 }
      );
    }

    // Validation de l'email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { error: 'Format d\'email invalide' },
        { status: 400 }
      );
    }

    await client.connect();
    const db = client.db('cophairstyle');
    const contactsCollection = db.collection('contacts');

    // Créer l'objet contact
    const contactData = {
      typeClient: typeClient || 'particulier',
      nom,
      email,
      telephone: telephone || null,
      sujet,
      message,
      dateCreation: new Date(),
      statut: 'nouveau', // nouveau, en_cours, traite
      // Champs spécifiques entreprise (si applicable)
      ...(typeClient === 'entreprise' && {
        nomEntreprise,
        poste: poste || null,
        secteurActivite: secteurActivite || null,
      }),
      // Informations newsletter
      accepteNewsletter: !doNotSubscribeToNewsletter,
    };

    // Insérer le contact en base de données
    const result = await contactsCollection.insertOne(contactData);

    console.log('Nouveau contact créé:', {
      id: result.insertedId,
      nom,
      email,
      sujet,
    });

    // TODO: Envoyer un email de notification aux administrateurs
    // TODO: Envoyer un email de confirmation à l'utilisateur

    return NextResponse.json(
      { 
        success: true, 
        message: 'Message envoyé avec succès',
        contactId: result.insertedId
      },
      { status: 201 }
    );

  } catch (error) {
    console.error('Erreur lors de l\'envoi du contact:', error);
    return NextResponse.json(
      { error: 'Erreur interne du serveur' },
      { status: 500 }
    );
  } finally {
    await client.close();
  }
} 