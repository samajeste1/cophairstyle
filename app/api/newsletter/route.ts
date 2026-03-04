// Importation de NextRequest et NextResponse pour gérer les requêtes et réponses HTTP
import { NextRequest, NextResponse } from 'next/server';
// Importation du client MongoDB natif pour la connexion directe à la base de données
import { MongoClient } from 'mongodb';

// Création d'une instance du client MongoDB avec l'URI de connexion depuis les variables d'environnement
const client = new MongoClient(process.env.MONGODB_URI!);

// Route POST /api/newsletter - Inscrire un utilisateur à la newsletter
export async function POST(request: NextRequest) {
  try {
    // Extraire le corps de la requête JSON
    const body = await request.json();
    // Déstructurer l'email depuis le corps de la requête
    const { email } = body;

    // Vérifier que l'email est bien fourni dans la requête
    if (!email) {
      // Retourner une erreur 400 si l'email est manquant
      return NextResponse.json(
        { error: 'L\'email est obligatoire' },
        { status: 400 }
      );
    }

    // Définir l'expression régulière pour valider le format de l'email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    // Vérifier si l'email correspond au format attendu
    if (!emailRegex.test(email)) {
      // Retourner une erreur 400 si le format de l'email est invalide
      return NextResponse.json(
        { error: 'Format d\'email invalide' },
        { status: 400 }
      );
    }

    // Établir la connexion au serveur MongoDB
    await client.connect();
    // Sélectionner la base de données 'cophairstyle'
    const db = client.db('cophairstyle');
    // Accéder à la collection 'newsletter' pour gérer les abonnements
    const newsletterCollection = db.collection('newsletter');

    // Vérifier si l'email est déjà inscrit à la newsletter (recherche insensible à la casse)
    const existingSubscription = await newsletterCollection.findOne({
      email: email.toLowerCase()
    });

    // Si un abonnement existe déjà pour cet email
    if (existingSubscription) {
      // Si l'abonnement est actif, informer l'utilisateur qu'il est déjà inscrit
      if (existingSubscription.statut === 'actif') {
        // Retourner un message indiquant que l'email est déjà inscrit
        return NextResponse.json(
          { message: 'Cet email est déjà inscrit à la newsletter' },
          { status: 200 }
        );
      } else {
        // Si l'abonnement était désactivé, le réactiver
        await newsletterCollection.updateOne(
          { email: email.toLowerCase() },
          {
            $set: {
              statut: 'actif',                   // Remettre le statut à actif
              dateReactivation: new Date()        // Enregistrer la date de réactivation
            }
          }
        );
        // Retourner un message de confirmation de réactivation
        return NextResponse.json(
          { message: 'Votre abonnement à la newsletter a été réactivé avec succès' },
          { status: 200 }
        );
      }
    }

    // Construire l'objet de données pour le nouvel abonnement à la newsletter
    const subscriptionData = {
      email: email.toLowerCase(),       // Email en minuscules pour la cohérence
      dateInscription: new Date(),      // Date d'inscription à la newsletter
      statut: 'actif',                  // Statut initial de l'abonnement (actif ou inactif)
      source: 'formulaire_contact',     // Source de l'inscription (formulaire_contact, formulaire_newsletter, etc.)
      preferences: {
        actualites: true,               // Abonné aux actualités du salon
        offres: true,                   // Abonné aux offres promotionnelles
        conseils: true,                 // Abonné aux conseils coiffure
      }
    };

    // Insérer le nouvel abonnement dans la collection newsletter
    const result = await newsletterCollection.insertOne(subscriptionData);

    // Afficher les informations du nouvel abonnement dans la console
    console.log('Nouvel abonnement newsletter:', {
      id: result.insertedId,   // Identifiant du document inséré
      email,                    // Email de l'abonné
    });

    // TODO: Envoyer un email de bienvenue au nouvel abonné
    // TODO: Intégrer avec un service d'email marketing externe (Mailchimp, SendGrid, etc.)

    // Retourner une réponse de succès avec le code 201 (créé)
    return NextResponse.json(
      {
        success: true,                              // Indicateur de succès
        message: 'Inscription à la newsletter réussie', // Message de confirmation
        subscriptionId: result.insertedId           // Identifiant de l'abonnement créé
      },
      { status: 201 }
    );

  } catch (error) {
    // Afficher l'erreur dans la console en cas d'exception
    console.error('Erreur lors de l\'inscription à la newsletter:', error);
    // Retourner une erreur 500 en cas de problème serveur
    return NextResponse.json(
      { error: 'Erreur interne du serveur' },
      { status: 500 }
    );
  } finally {
    // Fermer la connexion au client MongoDB dans tous les cas
    await client.close();
  }
}

// Route DELETE /api/newsletter - Désinscrire un utilisateur de la newsletter
export async function DELETE(request: NextRequest) {
  try {
    // Extraire le corps de la requête JSON
    const body = await request.json();
    // Déstructurer l'email depuis le corps de la requête
    const { email } = body;

    // Vérifier que l'email est bien fourni
    if (!email) {
      // Retourner une erreur 400 si l'email est manquant
      return NextResponse.json(
        { error: 'L\'email est obligatoire' },
        { status: 400 }
      );
    }

    // Établir la connexion au serveur MongoDB
    await client.connect();
    // Sélectionner la base de données 'cophairstyle'
    const db = client.db('cophairstyle');
    // Accéder à la collection 'newsletter'
    const newsletterCollection = db.collection('newsletter');

    // Désactiver l'abonnement (suppression douce - soft delete) en mettant le statut à 'inactif'
    const result = await newsletterCollection.updateOne(
      { email: email.toLowerCase() },
      {
        $set: {
          statut: 'inactif',                    // Mettre le statut à inactif
          dateDesinscription: new Date()        // Enregistrer la date de désinscription
        }
      }
    );

    // Vérifier si un document correspondant a été trouvé
    if (result.matchedCount === 0) {
      // Retourner une erreur 404 si aucun abonnement n'existe pour cet email
      return NextResponse.json(
        { message: 'Aucun abonnement trouvé pour cet email' },
        { status: 404 }
      );
    }

    // Afficher l'email désinscrit dans la console
    console.log('Désinscription newsletter:', email);

    // Retourner une réponse de succès confirmant la désinscription
    return NextResponse.json(
      {
        success: true,                          // Indicateur de succès
        message: 'Désinscription réussie'       // Message de confirmation
      },
      { status: 200 }
    );

  } catch (error) {
    // Afficher l'erreur dans la console en cas d'exception
    console.error('Erreur lors de la désinscription:', error);
    // Retourner une erreur 500 en cas de problème serveur
    return NextResponse.json(
      { error: 'Erreur interne du serveur' },
      { status: 500 }
    );
  } finally {
    // Fermer la connexion au client MongoDB dans tous les cas
    await client.close();
  }
}