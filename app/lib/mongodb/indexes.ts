import clientPromise from './client';
import { DB_NAME } from '@/app/lib/config/database';

export async function createIndexes() {
  try {
    const client = await clientPromise;
    const db = client.db(DB_NAME);
    
    // Index pour les recherches de réservations
    await db.collection('bookings').createIndex({ userId: 1, createdAt: -1 });
    await db.collection('bookings').createIndex({ status: 1 });
    await db.collection('bookings').createIndex({ date: 1 });
    
    console.log('Index MongoDB créés avec succès');
  } catch (error) {
    console.error('Erreur lors de la création des index:', error);
  }
} 