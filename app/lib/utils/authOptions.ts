import { DefaultSession, NextAuthOptions } from 'next-auth';
import GoogleProvider from "next-auth/providers/google";
import CredentialsProvider from "next-auth/providers/credentials";
import clientPromise from '@/app/lib/mongodb/client';
import AppleProvider from "next-auth/providers/apple";
import { MongoDBAdapter } from "@auth/mongodb-adapter";
import { verifyPassword } from './auth-utils';
import { DB_NAME } from '@/app/lib/config/database';

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      isStaff: boolean;
    } & DefaultSession["user"];
  }
}

export const authOptions: NextAuthOptions = {
  adapter: MongoDBAdapter(clientPromise, {
    databaseName: DB_NAME
  }),
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
      allowDangerousEmailAccountLinking: true,
    }),
    AppleProvider({
      clientId: process.env.APPLE_ID!,
      clientSecret: process.env.APPLE_SECRET!
    }),
    CredentialsProvider({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" }
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          console.log('Credentials manquants');
          return null;
        }

        console.log('Tentative de connexion avec email:', credentials.email);

        const client = await clientPromise;
        // Utiliser la même base de données que l'adaptateur
        let db = client.db(DB_NAME);
        let user = await db.collection("users").findOne({ email: credentials.email });

        // Si l'utilisateur n'est pas trouvé, chercher dans test
        if (!user) {
          console.log('Utilisateur non trouvé dans cophairstyle, recherche dans test...');
          db = client.db("test");
          user = await db.collection("users").findOne({ email: credentials.email });
          
          if (user) {
            console.log('Utilisateur trouvé dans test, déplacement vers cophairstyle...');
            // Copier l'utilisateur vers cophairstyle
            const vtcDb = client.db(DB_NAME);
            await vtcDb.collection("users").insertOne(user);
            // Supprimer l'utilisateur de test
            await db.collection("users").deleteOne({ _id: user._id });
            console.log('Utilisateur déplacé avec succès');
            // Utiliser cophairstyle pour la suite
            db = vtcDb;
          }
        }

        console.log('Utilisateur trouvé:', user ? 'oui' : 'non');
        if (user) {
          console.log('Email de l\'utilisateur:', user.email);
          console.log('Email vérifié:', user.emailVerified ? 'oui' : 'non');
          
          // Vérifier si l'email est vérifié
          if (!user.emailVerified) {
            console.log('Email non vérifié pour:', user.email);
            throw new Error("Veuillez vérifier votre email avant de vous connecter");
          }
        }
        
        if (!user) return null;

        console.log('Vérification du mot de passe...');
        const isValid = await verifyPassword(user.password, credentials.password);
        console.log('Mot de passe valide:', isValid ? 'oui' : 'non');
        
        if (!isValid) return null;

        return {
          id: user._id.toString(),
          name: user.name,
          email: user.email,
          image: user.image,
          isStaff: user.email === process.env.STAFF_EMAIL
        };
      }
    })
  ],
  callbacks: {
    async signIn({ user }) {
      return true;
    },
    async jwt({ token, user }) {
      if (user) {
        token.isStaff = user.email === process.env.STAFF_EMAIL;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.isStaff = token.isStaff as boolean;
      }
      return session;
    },
    async redirect({ url, baseUrl }) {
      // Pour les URLs qui commencent par le baseUrl
      if (url.startsWith(baseUrl)) {
        // Si c'est la page de connexion, rediriger vers le dashboard approprié
        if (url === `${baseUrl}/auth/signin`) {
          return baseUrl;
        }
        return url;
      }
      // Pour les URLs relatives
      if (url.startsWith('/')) {
        return `${baseUrl}${url}`;
      }
      // Pour les URLs externes autorisées
      if (url.startsWith('http')) {
        return url;
      }
      // Par défaut, rediriger vers la page d'accueil
      return baseUrl;
    }
  },
  pages: {
    signIn: '/auth/signin',
    error: '/auth/error',
    verifyRequest: '/auth/verify-request',
  },
  session: {
    strategy: "jwt",
    maxAge: 24 * 60 * 60
  },
  debug: process.env.NODE_ENV === 'development',
};