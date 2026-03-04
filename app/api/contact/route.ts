// Importation de NextRequest et NextResponse pour gérer les requêtes et réponses HTTP
import { NextRequest, NextResponse } from 'next/server';
// Importation du client MongoDB natif pour la connexion directe à la base de données
import { MongoClient } from 'mongodb';

// Création d'une instance du client MongoDB avec l'URI de connexion depuis les variables d'environnement
const client = new MongoClient(process.env.MONGODB_URI!);

// Route POST /api/contact - Enregistrer un nouveau message de contact
export async function POST(request: NextRequest) {
  try {
    // Extraire le corps de la requête JSON
    const body = await request.json();
    // Déstructurer les champs attendus du formulaire de contact
    const {
      typeClient,                  // Type de client (particulier ou entreprise)
      nom,                         // Nom du contact
      email,                       // Adresse email du contact
      telephone,                   // Numéro de téléphone (optionnel)
      nomEntreprise,               // Nom de l'entreprise (si client entreprise)
      poste,                       // Poste occupé (si client entreprise)
      secteurActivite,             // Secteur d'activité (si client entreprise)
      sujet,                       // Sujet du message
      message,                     // Contenu du message
      doNotSubscribeToNewsletter   // Indicateur pour ne pas s'inscrire à la newsletter
    } = body;

    // Validation des champs obligatoires du formulaire
    if (!nom || !email || !sujet || !message) {
      // Retourner une erreur 400 si des champs obligatoires sont manquants
      return NextResponse.json(
        { error: 'Les champs nom, email, sujet et message sont obligatoires' },
        { status: 400 }
      );
    }

    // Validation du format de l'adresse email avec une expression régulière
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
    // Accéder à la collection 'contacts' pour stocker les messages
    const contactsCollection = db.collection('contacts');

    // Construire l'objet de données du contact à insérer en base de données
    const contactData = {
      typeClient: typeClient || 'particulier',   // Type de client avec valeur par défaut 'particulier'
      nom,                                        // Nom du contact
      email,                                      // Adresse email du contact
      telephone: telephone || null,               // Téléphone ou null si non fourni
      sujet,                                      // Sujet du message
      message,                                    // Contenu du message
      dateCreation: new Date(),                   // Date de création du contact
      statut: 'nouveau',                          // Statut initial du contact (nouveau, en_cours, traite)
      // Ajouter les champs spécifiques à une entreprise uniquement si le type est 'entreprise'
      ...(typeClient === 'entreprise' && {
        nomEntreprise,                            // Nom de l'entreprise
        poste: poste || null,                     // Poste occupé ou null
        secteurActivite: secteurActivite || null, // Secteur d'activité ou null
      }),
      // Déterminer si le contact accepte la newsletter (inverse du flag doNotSubscribe)
      accepteNewsletter: !doNotSubscribeToNewsletter,
    };

    // Insérer le document de contact dans la collection MongoDB
    const result = await contactsCollection.insertOne(contactData);

    // Afficher les informations du nouveau contact créé dans la console
    console.log('Nouveau contact créé:', {
      id: result.insertedId,   // Identifiant du document inséré
      nom,                      // Nom du contact
      email,                    // Email du contact
      sujet,                    // Sujet du message
    });

    // TODO: Envoyer un email de notification aux administrateurs du salon
    // TODO: Envoyer un email de confirmation automatique à l'utilisateur

    // Retourner une réponse de succès avec le code 201 (créé)
    return NextResponse.json(
      {
        success: true,                       // Indicateur de succès
        message: 'Message envoyé avec succès', // Message de confirmation
        contactId: result.insertedId         // Identifiant du contact créé
      },
      { status: 201 }
    );

  } catch (error) {
    // Afficher l'erreur dans la console en cas d'exception
    console.error('Erreur lors de l\'envoi du contact:', error);
    // Retourner une erreur 500 en cas de problème serveur
    return NextResponse.json(
      { error: 'Erreur interne du serveur' },
      { status: 500 }
    );
  } finally {
    // Fermer la connexion au client MongoDB dans tous les cas (succès ou erreur)
    await client.close();
  }
}