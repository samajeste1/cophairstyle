// Importation du type NextAuthOptions depuis next-auth pour le typage de la configuration
import { NextAuthOptions } from "next-auth";
// Importation du fournisseur d'authentification Google OAuth
import GoogleProvider from "next-auth/providers/google";
// Importation de l'adaptateur MongoDB pour NextAuth (stockage des sessions et comptes)
import { MongoDBAdapter } from "@auth/mongodb-adapter";
// Importation de la promesse de connexion MongoDB depuis le module mongodb local
import clientPromise from "@/app/lib/mongodb";

// Exportation de la configuration des options d'authentification NextAuth
export const authOptions: NextAuthOptions = {
  // Configuration de l'adaptateur MongoDB pour persister les données d'authentification
  adapter: MongoDBAdapter(clientPromise),
  // Tableau des fournisseurs d'authentification disponibles
  providers: [
    // Configuration du fournisseur Google OAuth
    GoogleProvider({
      // Identifiant client Google depuis les variables d'environnement (le ! affirme que la valeur n'est pas null)
      clientId: process.env.GOOGLE_ID!,
      // Secret client Google depuis les variables d'environnement
      clientSecret: process.env.GOOGLE_SECRET!,
    }),
  ],
  // Configuration des callbacks (fonctions de rappel) de NextAuth
  callbacks: {
    // Callback appelé lors de la récupération de la session
    async session({ session, user }) {
      // Vérification que l'objet user existe dans la session
      if (session.user) {
        // Ajout de l'identifiant utilisateur à la session pour un accès facile côté client
        session.user.id = user.id;
      }
      // Retourne la session enrichie avec l'identifiant utilisateur
      return session;
    },
  },
  // Configuration des pages personnalisées d'authentification
  pages: {
    // Page de connexion personnalisée
    signIn: '/auth/signin',
  },
};
