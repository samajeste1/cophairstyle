import HomeContent from './components/home/HomeContent';
import dbConnect from '@/app/lib/dbConnect';
import Service from '@/app/models/Service';
import { Metadata } from 'next';

// Interface pour les services (renommée pour éviter le conflit avec le modèle)
interface ServiceType {
  _id: string;
  name: string;
  description: string;
  price: number;
  duration: number;
  points: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

// Fonction pour récupérer les services directement depuis la base de données
async function getServices(): Promise<ServiceType[]> {
  try {
    // Connexion à la base de données
    await dbConnect();
    
    // Récupérer les services actifs uniquement
    const services = await (Service as any)
      .find({ isActive: true })
      .select('name description price duration points isActive createdAt updatedAt')
      .lean(); // .lean() pour de meilleures performances (objets JavaScript simples)

    // Convertir les ObjectId en strings pour la sérialisation
    return services.map((service: any) => ({
      ...service,
      _id: service._id.toString(),
      createdAt: service.createdAt.toISOString(),
      updatedAt: service.updatedAt.toISOString(),
    }));
  } catch (error) {
    console.error('Erreur lors de la récupération des services:', error);
    return []; // Retourner un tableau vide si erreur pour éviter les crashes
  }
}

// Génération des métadonnées dynamiques basées sur les services
export async function generateMetadata(): Promise<Metadata> {
  const services = await getServices();
  
  // Créer une liste des services pour la description
  const serviceNames = services.slice(0, 4).map(service => service.name).join(', ');
  const servicesText = services.length > 0 
    ? `Services disponibles : ${serviceNames}${services.length > 4 ? '...' : ''}`
    : 'Salon de coiffure professionnel à Paris';

  return {
    title: 'CopHairStyle - Salon de Coiffure Haut de Gamme à Paris',
    description: `Découvrez CopHairStyle, votre salon de coiffure haut de gamme à Paris. ${servicesText}. Réservez votre rendez-vous en ligne dès maintenant.`,
    keywords: [
      'salon de coiffure Paris',
      'coiffeur professionnel', 
      'coupe cheveux haut de gamme',
      'coloration professionnelle',
      'CopHairStyle',
      ...services.map(service => service.name.toLowerCase())
    ].join(', '),
    openGraph: {
      title: 'CopHairStyle - Salon de Coiffure Haut de Gamme',
      description: `Salon de coiffure professionnel à Paris. ${servicesText}`,
      type: 'website',
      locale: 'fr_FR',
      siteName: 'CopHairStyle',
    },
    twitter: {
      card: 'summary_large_image',
      title: 'CopHairStyle - Salon de Coiffure Haut de Gamme',
      description: `Salon professionnel à Paris. ${servicesText}`,
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        'max-video-preview': -1,
        'max-image-preview': 'large',
        'max-snippet': -1,
      },
    },
  };
}

// Composant serveur avec récupération des données
export default async function Home() {
  // Récupérer les services côté serveur pour le SSR
  const services = await getServices();

  return <HomeContent services={services} />;
}
