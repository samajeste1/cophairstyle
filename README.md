# CopHairStyle - Plateforme de Reservation pour Salon de Coiffure Premium

**CopHairStyle** est une application web full-stack de reservation en ligne pour salon de coiffure, construite avec Next.js 15, TypeScript, MongoDB et Stripe. Elle offre un site vitrine premium avec un systeme de reservation en temps reel, un paiement en ligne securise et un tableau de bord complet pour le staff.

**Equipe :** Allan Bony Rattler & Jehovanny Katesa saka

---

## Table des matieres

- [Fonctionnalites](#fonctionnalites)
- [Architecture de l'application](#architecture-de-lapplication)
- [Technologies utilisees](#technologies-utilisees)
- [Diagramme de la base de donnees](#diagramme-de-la-base-de-donnees)
- [API Endpoints](#api-endpoints)
- [Structure du projet](#structure-du-projet)
- [Installation](#installation)
- [Deploiement](#deploiement)

---

## Fonctionnalites

### Cote client
- **Reservation en ligne** : Selection de service, calendrier interactif, creneaux disponibles en temps reel
- **Paiement securise** : Integration Stripe (carte bancaire), especes, virement
- **Authentification** : Google OAuth, Apple OAuth, email/mot de passe avec verification email
- **Dashboard utilisateur** : Reservations en cours, historique, profil, points de fidelite, factures
- **Systeme de fidelite** : Points cumules automatiquement a chaque reservation completee
- **Avis clients** : Possibilite de laisser un avis apres une reservation completee

### Cote staff
- **Tableau de bord staff** : Vue calendrier des reservations, gestion completes
- **Gestion des services** : CRUD complet (creer, modifier, supprimer des services)
- **Gestion des disponibilites** : Definition des creneaux ouverts par jour
- **Statistiques** : Graphiques (Chart.js) des reservations, revenus, services populaires
- **Confirmation/annulation** : Gestion du statut des reservations avec notification email

### Site vitrine
- **Pages publiques** : Accueil, Galerie (filtres + lightbox), Temoignages, Contact (Google Maps), A propos
- **Design premium** : Theme noir et dore, animations Framer Motion, responsive
- **SEO** : Server Side Rendering, metadonnees optimisees
- **Newsletter** : Inscription par email

---

## Architecture de l'application

```
+--------------------------------------------------+
|                   CLIENT (Navigateur)              |
|                                                    |
|  +----------------------------------------------+  |
|  |         Next.js Frontend (React + TSX)        |  |
|  |  - Pages publiques (SSR/SSG pour le SEO)      |  |
|  |  - Dashboard client (CSR)                     |  |
|  |  - Dashboard staff (CSR)                      |  |
|  |  - UI : shadcn/ui + Tailwind CSS             |  |
|  |  - State : Zustand                            |  |
|  |  - Animations : Framer Motion                 |  |
|  |  - Validation : React Hook Form + Zod         |  |
|  +----------------------+------------------------+  |
+-------------------------|---------------------------+
                          |
                    HTTPS (API)
                          |
+-------------------------|---------------------------+
|              SERVEUR (Next.js API Routes)           |
|                                                     |
|  +----------------------------------------------+   |
|  |              Middleware                        |   |
|  |  - Authentication (NextAuth + JWT)            |   |
|  |  - Role-based access control (user/admin)     |   |
|  |  - Route protection                           |   |
|  +----------------------------------------------+   |
|                                                     |
|  +----------------------------------------------+   |
|  |           API Routes (/api/*)                 |   |
|  |  - /api/auth/*        Authentification        |   |
|  |  - /api/bookings/*    Reservations CRUD       |   |
|  |  - /api/services/*    Services CRUD           |   |
|  |  - /api/availability  Disponibilites          |   |
|  |  - /api/payment/*     Paiements Stripe        |   |
|  |  - /api/contact       Formulaire contact      |   |
|  |  - /api/reviews/*     Avis clients            |   |
|  |  - /api/newsletter    Newsletter              |   |
|  |  - /api/webhook       Stripe webhooks         |   |
|  +----------------------------------------------+   |
|                                                     |
+-----+------------------+------------------+---------+
      |                  |                  |
      v                  v                  v
+----------+    +--------------+    +-------------+
| MongoDB  |    |   Stripe     |    |  Nodemailer |
| Atlas    |    |   (Paiement) |    |  (Emails)   |
|          |    |              |    |             |
| Collections: | - Checkout   |    | SMTP Gmail  |
| - users  |    |   Sessions   |    |             |
| - bookings|   | - Webhooks   |    | Templates:  |
| - services|   | - Payment    |    | - Confirmation|
| - availab.|   |   Intents    |    | - Verification|
| - reviews |   +--------------+    | - Reset pwd |
| - contacts|                       +-------------+
+----------+
      ^                                    ^
      |                                    |
+----------+                        +-------------+
| OAuth    |                        | Google Maps |
| Providers|                        | API         |
| - Google |                        | (Page       |
| - Apple  |                        |  Contact)   |
+----------+                        +-------------+
```

### Flux de donnees principal (reservation)

1. Le client se connecte (NextAuth -> JWT -> MongoDB)
2. Il selectionne un service (GET /api/services -> MongoDB)
3. Il choisit une date (GET /api/availability -> MongoDB)
4. Il confirme et paie (POST /api/payment/create-session -> Stripe Checkout)
5. Stripe confirme le paiement (POST /api/webhook -> MongoDB update)
6. Email de confirmation envoye (Nodemailer -> SMTP Gmail)
7. Le staff voit la reservation dans son dashboard (GET /api/bookings -> MongoDB)

---

## Technologies utilisees

| Categorie | Technologie | Justification |
|-----------|------------|---------------|
| **Framework** | Next.js 15 (App Router) | Full-stack React, SSR/SSG pour le SEO, API routes integrees, deploiement Vercel natif |
| **Langage** | TypeScript | Typage statique, meilleure maintenabilite, detection des erreurs a la compilation |
| **Base de donnees** | MongoDB (Mongoose) | NoSQL flexible, sous-documents pour les reservations, schema evolutif, MongoDB Atlas (cloud) |
| **Authentification** | NextAuth 4 | Multi-providers (Google, Apple, Credentials), adaptateur MongoDB, sessions JWT |
| **Paiement** | Stripe | Leader du marche, mode test complet, webhooks fiables, conforme PCI DSS |
| **UI** | shadcn/ui + Tailwind CSS | Composants accessibles (Radix UI), framework CSS utilitaire, theme personnalisable |
| **Animations** | Framer Motion | Animations React declaratives, performantes, transitions fluides |
| **State** | Zustand | State management leger, simple, adapte a la taille du projet |
| **Graphiques** | Chart.js + react-chartjs-2 | Graphiques interactifs pour les statistiques du dashboard staff |
| **Emails** | Nodemailer + React Email | Envoi SMTP via Gmail, templates email en React pour un rendu professionnel |
| **Formulaires** | React Hook Form + Zod | Validation performante, schemas Zod pour la validation cote client et serveur |
| **Carte** | Google Maps API | Carte interactive sur la page contact |
| **Deploiement** | Vercel | CI/CD automatique, previews de branches, SSL inclus, optimise pour Next.js |

---

## Diagramme de la base de donnees

### Collections MongoDB et relations

```
+------------------+        +--------------------+        +------------------+
|     users        |        |     bookings       |        |    services      |
|------------------|        |--------------------|        |------------------|
| _id: ObjectId    |1------*| _id: ObjectId      |*------1| _id: ObjectId    |
| name: String     |        | userId: ObjectId   |        | name: String     |
| email: String    |        | serviceId: ObjectId|        | description: Str |
| password: String |        | serviceDetails: {  |        | duration: Number |
| image: String    |        |   name, duration,  |        | price: Number    |
| emailVerified: Da|        |   price, points    |        | points: Number   |
| verificationToken|        | }                  |        | isActive: Boolean|
| resetPwdToken: St|        | date: String       |        | createdAt: Date  |
| resetPwdExpires  |        | startTime: String  |        | updatedAt: Date  |
| points: Number   |        | endTime: String    |        +------------------+
| pointsHistory: [ |        | status: Enum       |
|   { date, points,|        |  (pending,confirmed|
|     serviceId,   |        |   cancelled,       |
|     serviceName, |        |   completed)       |
|     bookingId }  |        | notes: String      |
| ]                |        | paymentMethod: Enum|
| role: Enum       |        |  (card,cash,       |
|  (user, driver,  |        |   transfer)        |
|   admin)         |        | paymentStatus: Enum|
| createdAt: Date  |        |  (pending,paid,    |
| updatedAt: Date  |        |   failed,refunded) |
+------------------+        | paymentIntentId: St|
        |                   | user: {name,email} |
        |                   | createdAt: Date    |
        |1                  | updatedAt: Date    |
        |                   +--------------------+
        *                           |
+------------------+                |1
|    reviews       |                |
|------------------|                *
| _id: ObjectId    |        +--------------------+
| userId: ObjectId |        |  availabilities    |
| bookingId: ObjId |        |--------------------|
| rating: Number   |        | _id: ObjectId      |
| comment: String  |        | date: Date         |
| createdAt: Date  |        | timeSlots: [{      |
+------------------+        |   startTime: String|
                            |   endTime: String  |
+------------------+        |   isAvailable: Bool|
|    contacts      |        |   isBooked: Bool   |
|------------------|        | }]                 |
| _id: ObjectId    |        | staffId: ObjectId  |
| name: String     |        | createdAt: Date    |
| email: String    |        | updatedAt: Date    |
| subject: String  |        +--------------------+
| message: String  |
| createdAt: Date  |
+------------------+

Index MongoDB :
- bookings: (date, startTime), (userId, date), (paymentStatus)
- availabilities: (date, staffId)
- users: (email) unique
```

### Relations entre collections

- **users -> bookings** : Un utilisateur peut avoir plusieurs reservations (1:N)
- **services -> bookings** : Un service peut etre reserve plusieurs fois (1:N)
- **users -> reviews** : Un utilisateur peut laisser plusieurs avis (1:N)
- **bookings -> reviews** : Une reservation peut avoir un avis (1:1)
- **availabilities** : Definit les creneaux disponibles par date, independamment liee au staff

---

## API Endpoints

### Authentification

| Methode | Endpoint | Description | Auth requise |
|---------|----------|-------------|:----:|
| POST | `/api/auth/register` | Inscription (email, mot de passe) | Non |
| POST | `/api/auth/verify-email` | Verification email par token | Non |
| POST | `/api/auth/forgot-password` | Demande de reinitialisation | Non |
| POST | `/api/auth/reset-password` | Reinitialisation du mot de passe | Non |
| GET/POST | `/api/auth/[...nextauth]` | NextAuth (Google, Apple, Credentials) | Non |

### Reservations

| Methode | Endpoint | Description | Auth requise |
|---------|----------|-------------|:----:|
| GET | `/api/bookings` | Liste des reservations (filtres: date, statut) | Oui |
| POST | `/api/bookings` | Creer une reservation | Oui |
| GET | `/api/bookings/[id]` | Detail d'une reservation | Oui |
| PUT | `/api/bookings/[id]` | Modifier (statut, notes) | Oui |
| DELETE | `/api/bookings/[id]` | Supprimer une reservation | Oui |
| GET | `/api/bookings/user` | Reservations de l'utilisateur connecte | Oui |
| GET | `/api/bookings/stats` | Statistiques (staff uniquement) | Staff |

### Services

| Methode | Endpoint | Description | Auth requise |
|---------|----------|-------------|:----:|
| GET | `/api/services` | Liste des services actifs | Non |
| POST | `/api/services` | Creer un service | Staff |
| PUT | `/api/services/[id]` | Modifier un service | Staff |
| DELETE | `/api/services/[id]` | Supprimer un service | Staff |

### Disponibilites

| Methode | Endpoint | Description | Auth requise |
|---------|----------|-------------|:----:|
| GET | `/api/availability` | Creneaux disponibles par date | Non |
| POST | `/api/availability` | Definir les disponibilites | Staff |

### Paiement

| Methode | Endpoint | Description | Auth requise |
|---------|----------|-------------|:----:|
| POST | `/api/payment/create-session` | Creer une session Stripe Checkout | Oui |
| POST | `/api/payment/verify` | Verifier un paiement | Oui |
| POST | `/api/webhook` | Webhook Stripe (signature verifiee) | Non |

### Autres

| Methode | Endpoint | Description | Auth requise |
|---------|----------|-------------|:----:|
| POST | `/api/contact` | Formulaire de contact | Non |
| POST | `/api/newsletter` | Inscription newsletter | Non |
| POST | `/api/reviews/create` | Creer un avis | Oui |
| GET | `/api/reviews/list` | Lister les avis | Non |
| GET | `/api/reviews/featured` | Avis mis en avant | Non |

---

## Structure du projet

```
cophairstyle/
|-- app/
|   |-- (routes)/                    # Groupes de routes Next.js
|   |   |-- auth/                   # Pages authentification
|   |   |   |-- signin/             # Connexion
|   |   |   |-- register/           # Inscription
|   |   |   |-- forgot-password/    # Mot de passe oublie
|   |   |   |-- reset-password/     # Reinitialisation
|   |   |   |-- verify-email/       # Verification email
|   |   |-- booking/                # Page de reservation
|   |   |-- dashboard/              # Dashboard utilisateur
|   |   |-- profile/                # Profil utilisateur
|   |   |-- history/                # Historique des reservations
|   |   |-- invoices/               # Factures
|   |   |-- contact/                # Page contact
|   |   |-- gallery/                # Galerie de realisations
|   |   |-- testimonials/           # Temoignages clients
|   |   |-- staff/                  # Dashboard staff
|   |   |   |-- dashboard/
|   |-- admin/                       # Panel administrateur
|   |-- api/                         # API Routes (backend)
|   |   |-- auth/                   # Endpoints authentification
|   |   |-- bookings/               # Endpoints reservations
|   |   |-- services/               # Endpoints services
|   |   |-- availability/           # Endpoints disponibilites
|   |   |-- payment/                # Endpoints paiement Stripe
|   |   |-- contact/                # Endpoint formulaire contact
|   |   |-- reviews/                # Endpoints avis clients
|   |   |-- webhook/                # Webhook Stripe
|   |   |-- newsletter/             # Endpoint newsletter
|   |-- models/                      # Modeles Mongoose (MongoDB)
|   |   |-- Booking.ts
|   |   |-- User.ts
|   |   |-- Service.ts
|   |   |-- Availability.ts
|   |-- lib/                         # Utilitaires et configuration
|   |   |-- config/                 # Configuration (info salon, DB, env)
|   |   |-- utils/                  # Fonctions utilitaires (auth, dates)
|   |   |-- validation/             # Schemas Zod
|   |   |-- email/                  # Logique d'envoi d'emails
|   |   |-- mongodb/                # Client MongoDB
|   |-- components/                  # Composants React
|   |   |-- basics/                 # Navbar, Footer
|   |   |-- home/                   # Composants page d'accueil
|   |   |-- dashboard/              # Composants dashboard (client + staff)
|   |   |-- payment/                # Composants paiement
|   |   |-- emails/                 # Templates email (React Email)
|   |   |-- maps/                   # Composant Google Maps
|   |   |-- reviews/                # Composants systeme d'avis
|   |   |-- ui/                     # Composants shadcn/ui reutilisables
|   |   |-- BookingForm.tsx         # Formulaire de reservation
|   |   |-- BookingCalendar.tsx     # Calendrier interactif
|   |   |-- SignIn.tsx              # Formulaire connexion
|   |   |-- RegisterForm.tsx        # Formulaire inscription
|   |-- types/                       # Types TypeScript
|   |-- hooks/                       # Custom React hooks
|   |-- store/                       # Zustand stores
|   |-- layout.tsx                   # Layout racine
|   |-- page.tsx                     # Page d'accueil
|   |-- middleware.ts                # Middleware auth + route protection
|-- public/
|   |-- images/                      # Images statiques
|-- scripts/                         # Scripts de maintenance
|-- middleware.ts                     # Middleware global
|-- package.json
|-- tsconfig.json
|-- next.config.js
|-- tailwind.config.js
|-- .env.example                     # Variables d'environnement (template)
```

---

## Installation

### Prerequis

- Node.js 18+
- npm ou pnpm
- MongoDB (local ou Atlas)
- Compte Stripe (mode test)

### Etapes

1. **Cloner le projet**
```bash
git clone https://github.com/Samajeste1/cophairstyle.git
cd cophairstyle
```

2. **Installer les dependances**
```bash
npm install
```

3. **Configurer les variables d'environnement**
```bash
cp .env.example .env.local
```

Variables requises dans `.env.local` :
```env
# Base de donnees
MONGODB_URI=mongodb+srv://...

# NextAuth
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=votre-secret

# OAuth Google
GOOGLE_CLIENT_ID=votre-id
GOOGLE_CLIENT_SECRET=votre-secret

# OAuth Apple
APPLE_ID=votre-id
APPLE_SECRET=votre-secret

# Stripe
STRIPE_PUBLIC_KEY=pk_test_...
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...

# Email (Gmail SMTP)
EMAIL_SERVER_HOST=smtp.gmail.com
EMAIL_SERVER_PORT=587
EMAIL_SERVER_USER=votre-email@gmail.com
EMAIL_SERVER_PASSWORD=votre-app-password
EMAIL_FROM=CopHairstyle <votre-email@gmail.com>

# Informations du salon
NEXT_PUBLIC_NAME=CopHairStyle
NEXT_PUBLIC_PHONE=+33142657890
NEXT_PUBLIC_EMAIL=contact@cophairstyle.fr
NEXT_PUBLIC_ADDRESS=123 Avenue des Champs-Elysees, 75008 Paris
NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=votre-cle

# Staff
STAFF_EMAIL=staff@cophairstyle.fr
```

4. **Demarrer le serveur de developpement**
```bash
npm run dev
```

Le site sera accessible sur `http://localhost:3000`

---

## Deploiement

### Vercel (recommande)

```bash
npm run build
vercel --prod
```

Le deploiement est automatique a chaque push sur la branche `main`.

### Variables d'environnement en production

Toutes les variables du `.env.local` doivent etre configurees dans les settings Vercel (Settings > Environment Variables).

---

## Securite

- **Authentification** : Sessions JWT avec NextAuth, tokens de verification avec expiration
- **Mots de passe** : Hashes bcrypt (jamais stockes en clair)
- **Paiement** : Stripe Checkout (cote serveur), webhooks verifies par signature
- **Validation** : Schemas Zod cote client et serveur
- **Roles** : Role-based access control (user/admin) pour proteger les routes staff
- **CSRF** : Protection integree avec Next.js
- **Headers** : Headers de securite configures dans next.config.js

---

## Auteurs

- **Allan Bony Rattler** - Developpeur Fullstack (Frontend focus), Chef de projet, SCM
- **Jehovanny Katesa saka** - Developpeur Fullstack (Backend focus), QA

Projet realise dans le cadre du programme Holberton School - Portfolio Project.
