// Importation du composant HomeContent qui affiche le contenu de la page d'accueil
import HomeContent from './components/home/HomeContent';
// Importation de la fonction de connexion à la base de données MongoDB
import dbConnect from '@/app/lib/dbConnect';
// Importation du modèle Mongoose Service pour interroger la collection des services
import Service from '@/app/models/Service';
// Importation du type Metadata de Next.js pour les métadonnées SEO
import { Metadata } from 'next';

// Interface pour définir la structure d'un service (renommée pour éviter le conflit avec le modèle Mongoose)
interface ServiceType {
  _id: string; // Identifiant unique du service (converti en string depuis ObjectId)
  name: string; // Nom du service (ex: "Coupe homme", "Coloration")
  description: string; // Description détaillée du service
  price: number; // Prix du service en euros
  duration: number; // Durée du service en minutes
  points: number; // Points de fidélité attribués pour ce service
  isActive: boolean; // Indique si le service est actuellement proposé
  createdAt: string; // Date de création du service (format ISO string)
  updatedAt: string; // Date de dernière modification du service (format ISO string)
}

// Fonction asynchrone pour récupérer les services directement depuis la base de données MongoDB
async function getServices(): Promise<ServiceType[]> {
  try {
    // Établir la connexion à la base de données MongoDB
    await dbConnect();

    // Récupérer uniquement les services actifs avec les champs sélectionnés
    const services = await (Service as any)
      .find({ isActive: true }) // Filtrer pour ne garder que les services actifs
      .select('name description price duration points isActive createdAt updatedAt') // Sélectionner uniquement les champs nécessaires
      .lean(); // .lean() retourne des objets JavaScript simples au lieu de documents Mongoose (meilleures performances)

    // Convertir les ObjectId MongoDB en strings pour permettre la sérialisation JSON
    return services.map((service: any) => ({
      ...service, // Copier toutes les propriétés du service
      _id: service._id.toString(), // Convertir l'ObjectId en string
      createdAt: service.createdAt.toISOString(), // Convertir la date en format ISO string
      updatedAt: service.updatedAt.toISOString(), // Convertir la date en format ISO string
    }));
  } catch (error) {
    // Afficher l'erreur dans la console serveur pour le débogage
    console.error('Erreur lors de la récupération des services:', error);
    // Retourner un tableau vide si une erreur survient pour éviter les crashes de l'application
    return [];
  }
}

// Fonction de génération des métadonnées dynamiques basées sur les services disponibles
export async function generateMetadata(): Promise<Metadata> {
  // Récupérer la liste des services depuis la base de données
  const services = await getServices();

  // Créer une liste des 4 premiers noms de services pour la description SEO
  const serviceNames = services.slice(0, 4).map(service => service.name).join(', ');
  // Construire le texte des services : liste des noms si disponibles, sinon texte par défaut
  const servicesText = services.length > 0
    ? `Services disponibles : ${serviceNames}${services.length > 4 ? '...' : ''}` // Ajouter "..." si plus de 4 services
    : 'Salon de coiffure professionnel à Paris'; // Texte par défaut si aucun service

  // Retourner l'objet de métadonnées SEO
  return {
    // Titre de la page d'accueil
    title: 'CopHairStyle - Salon de Coiffure Haut de Gamme à Paris',
    // Description enrichie avec les noms des services
    description: `Découvrez CopHairStyle, votre salon de coiffure haut de gamme à Paris. ${servicesText}. Réservez votre rendez-vous en ligne dès maintenant.`,
    // Mots-clés combinant des termes génériques et les noms des services
    keywords: [
      'salon de coiffure Paris',
      'coiffeur professionnel',
      'coupe cheveux haut de gamme',
      'coloration professionnelle',
      'CopHairStyle',
      ...services.map(service => service.name.toLowerCase()) // Ajouter chaque nom de service en minuscules
    ].join(', '), // Joindre tous les mots-clés avec des virgules
    // Configuration Open Graph pour le partage sur les réseaux sociaux
    openGraph: {
      title: 'CopHairStyle - Salon de Coiffure Haut de Gamme', // Titre Open Graph
      description: `Salon de coiffure professionnel à Paris. ${servicesText}`, // Description Open Graph
      type: 'website', // Type de contenu
      locale: 'fr_FR', // Langue et région
      siteName: 'CopHairStyle', // Nom du site
    },
    // Configuration Twitter Card pour le partage sur Twitter/X
    twitter: {
      card: 'summary_large_image', // Type de carte Twitter avec grande image
      title: 'CopHairStyle - Salon de Coiffure Haut de Gamme', // Titre de la carte
      description: `Salon professionnel à Paris. ${servicesText}`, // Description de la carte
    },
    // Directives pour les robots d'indexation
    robots: {
      index: true, // Autoriser l'indexation
      follow: true, // Autoriser le suivi des liens
      googleBot: {
        index: true, // Autoriser l'indexation par Google
        follow: true, // Autoriser le suivi des liens par Google
        'max-video-preview': -1, // Pas de limite sur l'aperçu vidéo
        'max-image-preview': 'large', // Autoriser les grands aperçus d'images
        'max-snippet': -1, // Pas de limite sur les extraits textuels
      },
    },
  };
}

// Composant serveur principal de la page d'accueil avec récupération des données côté serveur
export default async function Home() {
  // Récupérer les services côté serveur pour le rendu SSR (Server-Side Rendering)
  const services = await getServices();

  // Rendre le composant HomeContent en lui passant les services récupérés
  return <HomeContent services={services} />;
}
