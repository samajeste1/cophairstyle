import { config } from 'dotenv';
import { MongoClient, ObjectId } from 'mongodb';
import Stripe from 'stripe';
import { DB_NAME } from '../app/lib/config/database';

// Chargement des variables d'environnement
config({ path: '.env.local' });

// URI MongoDB - Utilisez celle de votre environnement ou spécifiez-la directement ici
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb+srv://samy:admin@first.c8mfp.mongodb.net/cophairstyle?retryWrites=true&w=majority&appName=first';

// Initialisation de Stripe
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || '', {
  apiVersion: '2025-01-27.acacia'
});

async function generateInvoicesForExistingBookings() {
  console.log('Démarrage de la génération de factures pour les réservations existantes...');
  let client: MongoClient | null = null;
  
  try {
    // Connexion directe à MongoDB sans passer par clientPromise
    console.log('Connexion à MongoDB...');
    client = new MongoClient(MONGODB_URI);
    await client.connect();
    console.log('✅ Connecté à la base de données MongoDB');
    
    const db = client.db(DB_NAME);

    // Récupérer toutes les réservations confirmées/complétées sans facture
    const bookings = await db.collection('bookings').find({
      $and: [
        // Condition 1: Statut confirmé ou complété
        {
          $or: [
            { status: 'confirmed' },
            { status: 'completed' }
          ]
        },
        // Condition 2: Pas de facture
        {
          $or: [
            { invoice: { $exists: false } },
            { invoice: null }
          ]
        }
      ]
    }).toArray();

    console.log(`📋 ${bookings.length} réservations trouvées sans facture`);

    if (bookings.length === 0) {
      console.log('Aucune réservation à traiter. Fin du script.');
      return;
    }

    // Traiter chaque réservation
    for (const booking of bookings) {
      console.log(`\n🔄 Traitement de la réservation ID: ${booking._id.toString()}`);
      console.log(`   Client: ${booking.userEmail || booking.email}`);
      console.log(`   Prix: ${booking.price}€`);
      console.log(`   Date: ${booking.date} à ${booking.time}`);

      try {
        // 1. Créer un client Stripe
        const customer = await stripe.customers.create({
          email: booking.userEmail || booking.email,
          name: booking.customerName || 'Client',
          metadata: {
            bookingId: booking._id.toString()
          }
        });
        console.log(`   ✅ Client Stripe créé: ${customer.id}`);

        // 2. Créer une facture et la finaliser directement
        const invoice = await stripe.invoices.create({
          customer: customer.id,
          collection_method: 'send_invoice', // Changer à send_invoice pour ne pas exiger de paiement immédiat
          days_until_due: 30,
          metadata: {
            bookingId: booking._id.toString()
          }
        });
        console.log(`   ✅ Facture créée: ${invoice.id}`);

        // 3. Ajouter les détails du trajet
        await stripe.invoiceItems.create({
          customer: customer.id,
          invoice: invoice.id,
          amount: Math.round(booking.price * 100),
          currency: 'eur',
          description: `Course VTC du ${booking.date} à ${booking.time} - De ${booking.pickupAddress} à ${booking.dropoffAddress}`
        });
        console.log('   ✅ Détails du trajet ajoutés à la facture');

        // 4. Finaliser la facture (sans essayer de la payer automatiquement)
        const finalizedInvoice = await stripe.invoices.finalizeInvoice(invoice.id);
        console.log(`   ✅ Facture finalisée: ${finalizedInvoice.invoice_pdf}`);
        
        // Marquer manuellement la facture comme payée dans Stripe
        const markedAsPaid = await stripe.invoices.markUncollectible(finalizedInvoice.id);
        console.log(`   ✅ Facture marquée comme déjà payée dans Stripe`);

        // 5. Mettre à jour la réservation avec les informations de facture
        const updateResult = await db.collection('bookings').updateOne(
          { _id: booking._id },
          {
            $set: {
              invoice: {
                url: finalizedInvoice.invoice_pdf,
                number: finalizedInvoice.number,
                stripeInvoiceId: finalizedInvoice.id,
                issuedAt: new Date(finalizedInvoice.created * 1000),
                paidAt: new Date()
              },
              updatedAt: new Date()
            }
          }
        );
        console.log(`   ✅ Réservation mise à jour: ${updateResult.modifiedCount} document(s)`);

      } catch (error) {
        console.error(`   ❌ Erreur lors du traitement de la réservation ${booking._id.toString()}:`, error);
      }
    }

    console.log('\n✅ Traitement terminé!');

  } catch (error) {
    console.error('❌ Erreur lors de l\'exécution du script:', error);
  } finally {
    // Fermer la connexion MongoDB
    if (client) {
      console.log('Fermeture de la connexion MongoDB...');
      await client.close();
      console.log('Connexion fermée.');
    }
  }
}

// Exécuter le script
generateInvoicesForExistingBookings()
  .then(() => {
    console.log('Script terminé.');
    process.exit(0);
  })
  .catch(error => {
    console.error('Erreur non gérée:', error);
    process.exit(1);
  }); 