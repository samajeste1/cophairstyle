// Importation des types DefaultSession et NextAuthOptions depuis next-auth
import { DefaultSession, NextAuthOptions } from 'next-auth';
// Importation du fournisseur d'authentification Google
import GoogleProvider from "next-auth/providers/google";
// Importation du fournisseur d'authentification par identifiants (email/mot de passe)
import CredentialsProvider from "next-auth/providers/credentials";
// Importation de la promesse de connexion MongoDB depuis le module client
import clientPromise from '@/app/lib/mongodb/client';
// Importation du fournisseur d'authentification Apple
import AppleProvider from "next-auth/providers/apple";
// Importation de l'adaptateur MongoDB pour NextAuth
import { MongoDBAdapter } from "@auth/mongodb-adapter";
// Importation de la fonction de vérification de mot de passe
import { verifyPassword } from './auth-utils';
// Importation du nom de la base de données depuis la configuration
import { DB_NAME } from '@/app/lib/config/database';

// Déclaration de module pour étendre l'interface Session de NextAuth
declare module "next-auth" {
  // Extension de l'interface Session pour ajouter des propriétés personnalisées
  interface Session {
    // L'objet user contient maintenant un id et un flag isStaff en plus des propriétés par défaut
    user: {
      // Identifiant unique de l'utilisateur
      id: string;
      // Indicateur si l'utilisateur fait partie du personnel du salon
      isStaff: boolean;
    } & DefaultSession["user"]; // Fusion avec les propriétés par défaut de la session (name, email, image)
  }
}

// Exportation de la configuration principale de NextAuth
export const authOptions: NextAuthOptions = {
  // Configuration de l'adaptateur MongoDB pour stocker les sessions et les comptes utilisateur
  adapter: MongoDBAdapter(clientPromise, {
    // Nom de la base de données à utiliser pour l'adaptateur
    databaseName: DB_NAME
  }),
  // Tableau des fournisseurs d'authentification disponibles
  providers: [
    // Configuration du fournisseur Google OAuth
    GoogleProvider({
      // Identifiant client Google depuis les variables d'environnement (le ! affirme que la valeur n'est pas null)
      clientId: process.env.GOOGLE_CLIENT_ID!,
      // Secret client Google depuis les variables d'environnement
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
      // Permet de lier un compte Google à un compte existant avec le même email
      allowDangerousEmailAccountLinking: true,
    }),
    // Configuration du fournisseur Apple OAuth
    AppleProvider({
      // Identifiant client Apple depuis les variables d'environnement
      clientId: process.env.APPLE_ID!,
      // Secret client Apple depuis les variables d'environnement
      clientSecret: process.env.APPLE_SECRET!
    }),
    // Configuration du fournisseur d'authentification par identifiants (email/mot de passe)
    CredentialsProvider({
      // Nom du fournisseur affiché dans l'interface
      name: "credentials",
      // Définition des champs du formulaire de connexion
      credentials: {
        // Champ email de type email
        email: { label: "Email", type: "email" },
        // Champ mot de passe de type password (masqué)
        password: { label: "Password", type: "password" }
      },
      // Fonction d'autorisation appelée lors de la tentative de connexion
      async authorize(credentials) {
        // Vérification que les identifiants (email et mot de passe) sont bien fournis
        if (!credentials?.email || !credentials?.password) {
          // Affichage d'un message de log si les identifiants sont manquants
          console.log('Credentials manquants');
          // Retourne null pour indiquer un échec d'authentification
          return null;
        }

        // Affichage de l'email utilisé pour la tentative de connexion (débogage)
        console.log('Tentative de connexion avec email:', credentials.email);

        // Attente de la résolution de la promesse de connexion MongoDB
        const client = await clientPromise;
        // Utiliser la même base de données que l'adaptateur
        // Récupération de la base de données principale
        let db = client.db(DB_NAME);
        // Recherche de l'utilisateur par email dans la collection 'users'
        let user = await db.collection("users").findOne({ email: credentials.email });

        // Si l'utilisateur n'est pas trouvé, chercher dans test
        // Tentative de recherche dans la base de données 'test' (migration)
        if (!user) {
          // Affichage d'un message de log pour la recherche dans la base 'test'
          console.log('Utilisateur non trouvé dans cophairstyle, recherche dans test...');
          // Passage à la base de données 'test'
          db = client.db("test");
          // Recherche de l'utilisateur dans la base 'test'
          user = await db.collection("users").findOne({ email: credentials.email });

          // Si l'utilisateur est trouvé dans la base 'test'
          if (user) {
            // Affichage d'un message indiquant le déplacement de l'utilisateur
            console.log('Utilisateur trouvé dans test, déplacement vers cophairstyle...');
            // Copier l'utilisateur vers cophairstyle
            // Récupération de la base de données principale pour la copie
            const vtcDb = client.db(DB_NAME);
            // Insertion de l'utilisateur dans la base de données principale
            await vtcDb.collection("users").insertOne(user);
            // Supprimer l'utilisateur de test
            // Suppression de l'ancien enregistrement dans la base 'test'
            await db.collection("users").deleteOne({ _id: user._id });
            // Affichage d'un message de succès pour le déplacement
            console.log('Utilisateur déplacé avec succès');
            // Utiliser cophairstyle pour la suite
            // Mise à jour de la référence vers la base de données principale
            db = vtcDb;
          }
        }

        // Affichage du résultat de la recherche de l'utilisateur (trouvé ou non)
        console.log('Utilisateur trouvé:', user ? 'oui' : 'non');

        // Si aucun utilisateur n'est trouvé, retourne null (échec d'authentification)
        if (!user) return null;

        // Affichage d'un message de log pour la vérification du mot de passe
        console.log('Vérification du mot de passe...');
        // Vérification du mot de passe fourni par rapport au hash stocké en base
        const isValid = await verifyPassword(user.password, credentials.password);
        // Affichage du résultat de la vérification du mot de passe
        console.log('Mot de passe valide:', isValid ? 'oui' : 'non');

        // Si le mot de passe est invalide, retourne null (échec d'authentification)
        if (!isValid) return null;

        // Retourne l'objet utilisateur avec les informations nécessaires pour la session
        return {
          // Conversion de l'ObjectId MongoDB en chaîne de caractères
          id: user._id.toString(),
          // Nom de l'utilisateur
          name: user.name,
          // Email de l'utilisateur
          email: user.email,
          // Image de profil de l'utilisateur
          image: user.image,
          // Vérification si l'utilisateur est membre du personnel en comparant son email
          isStaff: user.email === process.env.STAFF_EMAIL
        };
      }
    })
  ],
  // Configuration des callbacks (fonctions de rappel) de NextAuth
  callbacks: {
    // Callback appelé lors de la connexion d'un utilisateur
    async signIn({ user }) {
      // Autorise toujours la connexion (retourne true)
      return true;
    },
    // Callback appelé lors de la création ou mise à jour du token JWT
    async jwt({ token, user }) {
      // Si un objet utilisateur est disponible (première connexion)
      if (user) {
        // Ajout de la propriété isStaff au token JWT en comparant l'email
        token.isStaff = user.email === process.env.STAFF_EMAIL;
      }
      // Retourne le token JWT (potentiellement enrichi)
      return token;
    },
    // Callback appelé lors de la récupération de la session
    async session({ session, token }) {
      // Si l'objet user existe dans la session
      if (session.user) {
        // Ajout de la propriété isStaff à la session depuis le token JWT
        session.user.isStaff = token.isStaff as boolean;
      }
      // Retourne la session enrichie avec les informations personnalisées
      return session;
    },
    // Callback appelé lors des redirections (connexion, déconnexion, etc.)
    async redirect({ url, baseUrl }) {
      // Pour les URLs qui commencent par le baseUrl (URLs internes absolues)
      if (url.startsWith(baseUrl)) {
        // Si c'est la page de connexion, rediriger vers le dashboard approprié
        if (url === `${baseUrl}/auth/signin`) {
          // Redirection vers la page d'accueil
          return baseUrl;
        }
        // Sinon, conserver l'URL demandée
        return url;
      }
      // Pour les URLs relatives (commençant par /)
      if (url.startsWith('/')) {
        // Construction de l'URL absolue en ajoutant le baseUrl
        return `${baseUrl}${url}`;
      }
      // Pour les URLs externes autorisées (commençant par http)
      if (url.startsWith('http')) {
        // Conserver l'URL externe telle quelle
        return url;
      }
      // Par défaut, rediriger vers la page d'accueil
      return baseUrl;
    }
  },
  // Configuration des pages personnalisées d'authentification
  pages: {
    // Page de connexion personnalisée
    signIn: '/auth/signin',
    // Page d'erreur d'authentification personnalisée
    error: '/auth/error',
    // Page de vérification de la demande d'authentification
    verifyRequest: '/auth/verify-request',
  },
  // Configuration de la session
  session: {
    // Utilisation de la stratégie JWT (JSON Web Token) pour les sessions
    strategy: "jwt",
    // Durée maximale de la session : 24 heures (en secondes)
    maxAge: 24 * 60 * 60
  },
  // Activation du mode debug uniquement en environnement de développement
  debug: process.env.NODE_ENV === 'development',
};
