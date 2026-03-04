// Importation du module NextAuth pour gérer l'authentification (connexion, déconnexion, sessions)
import NextAuth from 'next-auth';
// Importation des options de configuration d'authentification (providers, callbacks, etc.)
import { authOptions } from '@/app/lib/utils/authOptions';

// Création du handler NextAuth en lui passant les options de configuration
const handler = NextAuth(authOptions);
// Exportation du handler pour les requêtes GET et POST (NextAuth nécessite les deux méthodes HTTP)
// GET est utilisé pour récupérer la session et les fournisseurs, POST pour la connexion/déconnexion
export { handler as GET, handler as POST };
