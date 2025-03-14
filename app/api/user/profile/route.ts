export const dynamic = 'force-dynamic';

import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/app/lib/utils/authOptions';
import clientPromise from '@/app/lib/mongodb/client';
import { DB_NAME } from '@/app/lib/config/database';

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
    }

    const client = await clientPromise;
    const db = client.db(DB_NAME);
    
    const userProfile = await db.collection('users').findOne({
      email: session.user.email
    });

    return NextResponse.json(userProfile, { status: 200 });
  } catch (error) {
    console.error('Erreur profil:', error);
    return NextResponse.json(
      { error: 'Erreur lors de la récupération du profil' },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
    }

    const data = await request.json();
    const client = await clientPromise;
    const db = client.db(DB_NAME);
    
    const result = await db.collection('users').updateOne(
      { email: session.user.email },
      { 
        $set: {
          ...data,
          updatedAt: new Date()
        }
      },
      { upsert: true }
    );

    return NextResponse.json({ success: true, result }, { status: 200 });
  } catch (error) {
    console.error('Erreur mise à jour profil:', error);
    return NextResponse.json(
      { error: 'Erreur lors de la mise à jour du profil' },
      { status: 500 }
    );
  }
} 