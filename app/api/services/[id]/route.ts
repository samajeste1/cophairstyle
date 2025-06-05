import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/lib/utils/authOptions';
import dbConnect from '@/app/lib/dbConnect';
import Service from '@/app/models/Service';
import mongoose from 'mongoose';

// Vérifier si l'utilisateur est staff
async function isAuthorized() {
  const session = await getServerSession(authOptions);
  console.log("Session dans isAuthorized:", session);
  return session?.user?.isStaff === true;
}

// GET /api/services/[id] - Récupérer un service spécifique
export async function GET(request: Request, props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  try {
    await dbConnect();
    const service = await mongoose.models.Service.findById(params.id);
    
    if (!service) {
      return NextResponse.json(
        { error: 'Service non trouvé' },
        { status: 404 }
      );
    }

    return NextResponse.json(service);
  } catch (error) {
    return NextResponse.json(
      { error: 'Erreur lors de la récupération du service' },
      { status: 500 }
    );
  }
}

// PUT /api/services/[id] - Modifier un service
export async function PUT(request: Request, props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  try {
    if (!(await isAuthorized())) {
      console.log("Non autorisé - PUT service");
      return NextResponse.json(
        { error: 'Non autorisé' },
        { status: 401 }
      );
    }

    await dbConnect();
    const data = await request.json();

    // Validation des données
    if (!data.name || !data.description || !data.duration || data.price === undefined || data.points === undefined) {
      return NextResponse.json(
        { error: 'Tous les champs sont requis (nom, description, durée, prix, points)' },
        { status: 400 }
      );
    }

    // Vérification de la durée
    if (data.duration % 30 !== 0 || data.duration < 30) {
      return NextResponse.json(
        { error: 'La durée doit être un multiple de 30 minutes et au minimum 30 minutes' },
        { status: 400 }
      );
    }

    // Vérification du prix
    if (data.price < 0) {
      return NextResponse.json(
        { error: 'Le prix ne peut pas être négatif' },
        { status: 400 }
      );
    }

    // Vérification des points
    if (data.points < 0) {
      return NextResponse.json(
        { error: 'Les points ne peuvent pas être négatifs' },
        { status: 400 }
      );
    }

    const service = await mongoose.models.Service.findByIdAndUpdate(
      params.id,
      {
        name: data.name,
        description: data.description,
        duration: data.duration,
        price: data.price,
        points: data.points,
        isActive: data.isActive
      },
      { new: true, runValidators: true }
    );

    if (!service) {
      return NextResponse.json(
        { error: 'Service non trouvé' },
        { status: 404 }
      );
    }

    return NextResponse.json(service);
  } catch (error: any) {
    console.error('Erreur lors de la modification du service:', error);
    return NextResponse.json(
      { error: 'Erreur lors de la modification du service', details: error.message },
      { status: 500 }
    );
  }
}

// DELETE /api/services/[id] - Supprimer un service
export async function DELETE(request: Request, props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  try {
    if (!(await isAuthorized())) {
      console.log("Non autorisé - DELETE service");
      return NextResponse.json(
        { error: 'Non autorisé' },
        { status: 401 }
      );
    }

    await dbConnect();
    const service = await mongoose.models.Service.findByIdAndDelete(params.id);

    if (!service) {
      return NextResponse.json(
        { error: 'Service non trouvé' },
        { status: 404 }
      );
    }

    return NextResponse.json({ message: 'Service supprimé avec succès' });
  } catch (error) {
    console.error('Erreur lors de la suppression du service:', error);
    return NextResponse.json(
      { error: 'Erreur lors de la suppression du service' },
      { status: 500 }
    );
  }
} 