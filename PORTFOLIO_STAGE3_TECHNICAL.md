# Stage 3 : Documentation Technique - CopHairStyle

## 1. User Stories et Maquettes

### User Stories priorisees (MoSCoW)

#### Must Have (Indispensable)

| ID | User Story | Critere d'acceptation |
|----|-----------|----------------------|
| US-01 | En tant que **client**, je veux **creer un compte** pour pouvoir **reserver un rendez-vous en ligne** | Inscription par email/mot de passe ou Google/Apple OAuth. Email de verification envoye. |
| US-02 | En tant que **client**, je veux **me connecter a mon compte** pour **acceder a mes reservations** | Connexion par email/mot de passe, Google ou Apple. Redirection vers le dashboard apres connexion. |
| US-03 | En tant que **client**, je veux **consulter les services disponibles** pour **choisir une prestation** | Liste des services avec nom, description, duree et prix affiches. |
| US-04 | En tant que **client**, je veux **reserver un creneau horaire** pour **obtenir un rendez-vous au salon** | Calendrier interactif affichant les creneaux disponibles. Confirmation par email apres reservation. |
| US-05 | En tant que **client**, je veux **payer en ligne par carte bancaire** pour **confirmer ma reservation** | Integration Stripe fonctionnelle. Confirmation de paiement. |
| US-06 | En tant que **staff**, je veux **voir toutes les reservations** pour **gerer le planning du salon** | Dashboard avec liste des reservations filtrables par date et statut. |
| US-07 | En tant que **staff**, je veux **confirmer ou annuler une reservation** pour **gerer les rendez-vous** | Boutons de confirmation/annulation avec notification email au client. |
| US-08 | En tant que **staff**, je veux **gerer les disponibilites** pour **definir les creneaux ouverts a la reservation** | Interface de gestion des creneaux par jour. |
| US-09 | En tant que **staff**, je veux **gerer les services** (creer, modifier, supprimer) pour **mettre a jour l'offre du salon** | Interface CRUD complete pour les services. |

#### Should Have (Important)

| ID | User Story | Critere d'acceptation |
|----|-----------|----------------------|
| US-10 | En tant que **client**, je veux **voir l'historique de mes reservations** pour **suivre mes rendez-vous passes et a venir** | Page historique avec liste des reservations triees par date. |
| US-11 | En tant que **client**, je veux **reinitialiser mon mot de passe** pour **recuperer l'acces a mon compte** | Envoi d'email avec lien de reinitialisation. Token avec expiration. |
| US-12 | En tant que **staff**, je veux **voir des statistiques** pour **analyser l'activite du salon** | Graphiques avec Chart.js (reservations par jour, revenus, services populaires). |
| US-13 | En tant que **visiteur**, je veux **voir la galerie de realisations** pour **decouvrir le travail du salon** | Page galerie avec filtres par categorie et lightbox interactive. |
| US-14 | En tant que **visiteur**, je veux **lire les temoignages** pour **me faire un avis sur le salon** | Page temoignages avec avis clients et notes. |
| US-15 | En tant que **visiteur**, je veux **contacter le salon** pour **poser une question** | Formulaire de contact fonctionnel avec envoi d'email. |

#### Could Have (Souhaitable)

| ID | User Story | Critere d'acceptation |
|----|-----------|----------------------|
| US-16 | En tant que **client**, je veux **cumuler des points de fidelite** pour **obtenir des avantages** | Points ajoutes automatiquement apres chaque reservation completee. Historique des points visible. |
| US-17 | En tant que **client**, je veux **laisser un avis** apres ma visite pour **partager mon experience** | Formulaire d'avis accessible apres une reservation completee. |
| US-18 | En tant que **client**, je veux **voir mes factures** pour **garder une trace de mes paiements** | Page factures avec liste des paiements et details. |
| US-19 | En tant que **visiteur**, je veux **m'abonner a la newsletter** pour **recevoir les actualites du salon** | Champ email dans le footer avec validation et enregistrement en base. |

#### Won't Have (Hors perimetre pour le MVP)

| ID | User Story |
|----|-----------|
| US-20 | En tant que client, je veux chatter en temps reel avec le salon |
| US-21 | En tant que staff, je veux gerer plusieurs salons |
| US-22 | En tant que client, je veux recevoir des notifications push sur mobile |

### Maquettes

Les maquettes des pages principales ont ete creees avec Figma :
- Page d'accueil (hero section, services, temoignages)
- Page de reservation (selection service, calendrier, paiement)
- Dashboard utilisateur (reservations, profil, historique)
- Dashboard staff (reservations, services, disponibilites, stats)
- Pages publiques (galerie, contact, temoignages)

*Le design suit un theme premium noir et dore avec les polices Playfair Display (titres) et Inter (contenu).*

---

## 2. Architecture du systeme

### Diagramme d'architecture haut niveau

```
+--------------------------------------------------+
|                   CLIENT (Navigateur)              |
|                                                    |
|  +----------------------------------------------+  |
|  |         Next.js Frontend (React + TSX)        |  |
|  |  - Pages publiques (SSR)                      |  |
|  |  - Dashboard client (CSR)                     |  |
|  |  - Dashboard staff (CSR)                      |  |
|  |  - Composants shadcn/ui + Tailwind CSS        |  |
|  |  - State management : Zustand                 |  |
|  |  - Animations : Framer Motion                 |  |
|  +----------------------+------------------------+  |
+-------------------------|---------------------------+
                          |
                   HTTPS (API calls)
                          |
+-------------------------|---------------------------+
|              SERVEUR (Next.js API Routes)           |
|                                                     |
|  +----------------------------------------------+   |
|  |              Middleware                        |   |
|  |  - Authentication (NextAuth JWT)              |   |
|  |  - Role-based access control                  |   |
|  |  - Route protection                           |   |
|  +----------------------------------------------+   |
|                                                     |
|  +----------------------------------------------+   |
|  |           API Routes (/api/*)                 |   |
|  |  - /api/auth/*       (Authentification)       |   |
|  |  - /api/bookings/*   (Reservations)           |   |
|  |  - /api/services/*   (Services)               |   |
|  |  - /api/availability/*(Disponibilites)        |   |
|  |  - /api/payment/*    (Paiements)              |   |
|  |  - /api/contact      (Formulaire contact)     |   |
|  |  - /api/reviews/*    (Avis)                   |   |
|  |  - /api/newsletter   (Newsletter)             |   |
|  |  - /api/webhook      (Stripe webhooks)        |   |
|  +----------------------------------------------+   |
|                                                     |
+-----+------------------+------------------+---------+
      |                  |                  |
      v                  v                  v
+----------+    +--------------+    +-------------+
| MongoDB  |    |   Stripe     |    |  Nodemailer |
| Atlas    |    |   (Paiement) |    |  (Emails)   |
|          |    |              |    |             |
| Users    |    | Checkout     |    | SMTP Gmail  |
| Bookings |    | Sessions     |    |             |
| Services |    | Webhooks     |    | Templates:  |
| Availab. |    | PaymentIntent|    | - Confirm.  |
| Reviews  |    |              |    | - Verif.    |
| Contacts |    |              |    | - Reset pwd |
+----------+    +--------------+    +-------------+

      ^                                    ^
      |                                    |
+----------+                        +-------------+
| Google   |                        | Google Maps |
| OAuth    |                        | API         |
| Apple    |                        | (Contact)   |
| OAuth    |                        |             |
+----------+                        +-------------+
```

### Flux de donnees

1. **Le client** accede au site via un navigateur web
2. **Next.js** sert les pages (SSR pour les pages publiques, CSR pour les dashboards)
3. **Les API Routes** traitent les requetes du frontend et communiquent avec MongoDB
4. **NextAuth** gere l'authentification (JWT) avec Google, Apple et Credentials
5. **Stripe** traite les paiements et notifie via webhooks
6. **Nodemailer** envoie les emails (confirmation, verification, reinitialisation)
7. **Google Maps API** affiche la carte sur la page contact

---

## 3. Composants, Classes et Conception de la base de donnees

### Composants Frontend principaux

```
app/components/
|
|-- basics/
|   |-- Navbar.tsx          # Barre de navigation responsive avec menu mobile
|   |-- Footer.tsx          # Pied de page avec liens, reseaux sociaux, newsletter
|
|-- home/
|   |-- HomeContent.tsx     # Contenu page d'accueil (hero, services, CTA)
|   |-- FeaturedTestimonials.tsx  # Temoignages mis en avant
|
|-- BookingForm.tsx          # Formulaire de reservation (service, date, creneau)
|-- BookingCalendar.tsx      # Calendrier interactif des disponibilites
|-- SignIn.tsx               # Formulaire de connexion
|-- RegisterForm.tsx         # Formulaire d'inscription
|-- ForgotPasswordForm.tsx   # Formulaire mot de passe oublie
|-- ResetPasswordForm.tsx    # Formulaire reinitialisation mot de passe
|
|-- dashboard/
|   |-- Dashboard.tsx        # Dashboard principal utilisateur
|   |-- StaffDashboard.tsx   # Dashboard staff complet
|   |-- Calendar.tsx         # Vue calendrier des reservations
|   |-- BookingsList.tsx     # Liste des reservations avec filtres
|   |-- ServicesManagement.tsx # CRUD des services (staff)
|   |-- Statistics.tsx       # Graphiques et statistiques (Chart.js)
|   |-- Profile.tsx          # Gestion du profil utilisateur
|   |-- RealTimeUpdates.tsx  # Mises a jour en temps reel
|
|-- payment/
|   |-- PaymentMethodSelector.tsx  # Selection methode de paiement
|
|-- emails/
|   |-- BookingConfirmation.tsx    # Template email confirmation
|   |-- VerificationEmail.tsx      # Template email verification
|
|-- maps/                    # Composant carte Google Maps
|-- reviews/                 # Composants systeme d'avis
|-- ui/                      # Composants shadcn/ui reutilisables
```

### Schema de la base de donnees MongoDB

#### Collection : `users`

```json
{
  "_id": "ObjectId",
  "name": "string (requis)",
  "email": "string (requis, unique)",
  "password": "string (optionnel, hash bcrypt)",
  "image": "string (optionnel, URL avatar)",
  "emailVerified": "Date (optionnel)",
  "verificationToken": "string (optionnel)",
  "resetPasswordToken": "string (optionnel)",
  "resetPasswordExpires": "Date (optionnel)",
  "points": "number (defaut: 0)",
  "pointsHistory": [
    {
      "date": "Date",
      "points": "number",
      "serviceId": "ObjectId (ref: services)",
      "serviceName": "string",
      "bookingId": "ObjectId (ref: bookings)"
    }
  ],
  "role": "enum ['user', 'driver', 'admin'] (defaut: 'user')",
  "createdAt": "Date (auto)",
  "updatedAt": "Date (auto)"
}
```

#### Collection : `bookings`

```json
{
  "_id": "ObjectId",
  "userId": "ObjectId (optionnel, ref: users)",
  "serviceId": "ObjectId (requis, ref: services)",
  "serviceDetails": {
    "name": "string",
    "duration": "number (minutes)",
    "price": "number (euros)",
    "points": "number"
  },
  "date": "string (format: YYYY-MM-DD)",
  "startTime": "string (format: HH:MM)",
  "endTime": "string (format: HH:MM)",
  "status": "enum ['pending', 'confirmed', 'cancelled', 'completed']",
  "notes": "string (optionnel)",
  "completedAt": "Date (optionnel)",
  "completedBy": "string (optionnel)",
  "paymentMethod": "enum ['card', 'cash', 'transfer']",
  "paymentStatus": "enum ['pending', 'paid', 'failed', 'refunded']",
  "paymentIntentId": "string (Stripe, optionnel)",
  "user": {
    "name": "string",
    "email": "string",
    "image": "string"
  },
  "createdAt": "Date (auto)",
  "updatedAt": "Date (auto)"
}
// Index: (date, startTime), (userId, date), (paymentStatus)
```

#### Collection : `services`

```json
{
  "_id": "ObjectId",
  "name": "string (requis)",
  "description": "string (requis)",
  "duration": "number (requis, multiple de 30, en minutes)",
  "price": "number (requis, min: 0, en euros)",
  "points": "number (defaut: 0, points de fidelite gagnes)",
  "isActive": "boolean (defaut: true)",
  "createdAt": "Date (auto)",
  "updatedAt": "Date (auto)"
}
```

#### Collection : `availabilities`

```json
{
  "_id": "ObjectId",
  "date": "Date (requis)",
  "timeSlots": [
    {
      "startTime": "string (HH:MM)",
      "endTime": "string (HH:MM)",
      "isAvailable": "boolean (defaut: true)",
      "isBooked": "boolean (defaut: false)"
    }
  ],
  "staffId": "ObjectId (ref: users, optionnel)",
  "createdAt": "Date (auto)",
  "updatedAt": "Date (auto)"
}
// Index: (date, staffId)
```

#### Collection : `contacts`

```json
{
  "_id": "ObjectId",
  "name": "string",
  "email": "string",
  "subject": "string",
  "message": "string",
  "createdAt": "Date (auto)"
}
```

#### Collection : `reviews`

```json
{
  "_id": "ObjectId",
  "userId": "ObjectId (ref: users)",
  "bookingId": "ObjectId (ref: bookings)",
  "rating": "number (1-5)",
  "comment": "string",
  "createdAt": "Date (auto)"
}
```

### Diagramme des relations (ER simplifie)

```
+----------+       +------------+       +----------+
|  users   |1-----*|  bookings  |*-----1| services |
|----------|       |------------|       |----------|
| _id      |       | _id        |       | _id      |
| name     |       | userId     |       | name     |
| email    |       | serviceId  |       | description|
| password |       | date       |       | duration |
| role     |       | startTime  |       | price    |
| points   |       | endTime    |       | points   |
+----------+       | status     |       | isActive |
     |             | paymentStat|       +----------+
     |             +------------+
     |                   |
     |1                  |1
     |                   |
     *                   *
+----------+       +----------+
| reviews  |       |availabil.|
|----------|       |----------|
| userId   |       | date     |
| bookingId|       | timeSlots|
| rating   |       | staffId  |
| comment  |       +----------+
+----------+
```

---

## 4. Diagrammes de sequence

### Cas d'usage 1 : Reservation d'un rendez-vous avec paiement par carte

```
Client          Frontend         API Routes        MongoDB         Stripe       Nodemailer
  |                |                |                |                |              |
  |-- Choix service -->             |                |                |              |
  |                |-- GET /api/services ----------->|                |              |
  |                |<-- Liste services --------------|                |              |
  |<-- Affichage --|                |                |                |              |
  |                |                |                |                |              |
  |-- Choix date -->                |                |                |              |
  |                |-- GET /api/availability -------->|                |              |
  |                |<-- Creneaux disponibles ---------|                |              |
  |<-- Calendrier -|                |                |                |              |
  |                |                |                |                |              |
  |-- Selection    |                |                |                |              |
  |   creneau +    |                |                |                |              |
  |   paiement CB->|                |                |                |              |
  |                |-- POST /api/payment/create-session ------------->|              |
  |                |<-- Stripe Checkout URL --------------------------|              |
  |<-- Redirection Stripe -------->|                |                |              |
  |                |                |                |                |              |
  |-- Paiement sur Stripe ------------------------------------------>|              |
  |                |                |                |                |              |
  |                |                |<-- Webhook (payment_intent.succeeded) --|      |
  |                |                |-- Creer booking -->|            |              |
  |                |                |<-- Booking cree ---|            |              |
  |                |                |-- Envoyer email confirmation ---------->|      |
  |                |                |                |                |    Email ---->|
  |<-- Redirection page succes ----|                |                |              |
```

### Cas d'usage 2 : Connexion utilisateur

```
Client          Frontend         API Routes       NextAuth         MongoDB
  |                |                |                |                |
  |-- Email + MDP->|                |                |                |
  |                |-- POST /api/auth/[...nextauth] -->              |
  |                |                |                |-- Find user -->|
  |                |                |                |<-- User data --|
  |                |                |                |                |
  |                |                |                |-- Verifier     |
  |                |                |                |   mot de passe |
  |                |                |                |   (bcrypt)     |
  |                |                |                |                |
  |                |                |<-- JWT Token --|                |
  |                |<-- Session + Cookie ------------|                |
  |<-- Redirection Dashboard -------|                |                |
```

### Cas d'usage 3 : Staff confirme une reservation

```
Staff           Frontend         API Routes        MongoDB        Nodemailer
  |                |                |                |                |
  |-- Accede au   |                |                |                |
  |   dashboard -->|                |                |                |
  |                |-- GET /api/bookings ----------->|                |
  |                |<-- Liste reservations ----------|                |
  |<-- Affichage --|                |                |                |
  |                |                |                |                |
  |-- Clic        |                |                |                |
  |   "Confirmer"->|                |                |                |
  |                |-- PUT /api/bookings/[id] ------>|                |
  |                |   {status: "confirmed"}         |                |
  |                |                |-- Update booking ->|            |
  |                |                |<-- Booking updated -|           |
  |                |                |-- Envoyer email ----------->|   |
  |                |                |   confirmation              |   |
  |                |<-- Succes -----|                |              |  |
  |<-- Notification-|               |                |              |  |
  |   "Confirme"   |               |                |              |  |
```

---

## 5. Specifications des APIs

### APIs externes utilisees

| API | Usage | Justification |
|-----|-------|---------------|
| **Stripe API** | Paiement en ligne (carte bancaire) | Leader du marche, excellente documentation, mode test gratuit, webhooks fiables |
| **Google OAuth** | Authentification sociale | Largement utilise en France, simplifie l'inscription |
| **Apple OAuth** | Authentification sociale | Integration pour les utilisateurs iOS/macOS |
| **Google Maps API** | Affichage de la carte du salon | Standard pour les cartes interactives, bonne couverture France |
| **Gmail SMTP** | Envoi d'emails transactionnels | Gratuit, fiable, simple a configurer avec Nodemailer |

### API interne - Endpoints

#### Authentification

| Methode | Endpoint | Description | Input | Output |
|---------|----------|-------------|-------|--------|
| POST | `/api/auth/register` | Inscription | `{ name, email, password }` | `{ message: "Verification email sent" }` |
| POST | `/api/auth/verify-email` | Verification email | `{ token }` | `{ message: "Email verified" }` |
| POST | `/api/auth/forgot-password` | Demande reset MDP | `{ email }` | `{ message: "Reset email sent" }` |
| POST | `/api/auth/reset-password` | Reset mot de passe | `{ token, password }` | `{ message: "Password reset" }` |
| GET/POST | `/api/auth/[...nextauth]` | NextAuth handler | Gere par NextAuth | Session JWT |

#### Reservations

| Methode | Endpoint | Description | Auth | Input | Output |
|---------|----------|-------------|:----:|-------|--------|
| GET | `/api/bookings` | Lister reservations | Oui | Query: `date`, `status` | `[{ booking }]` |
| POST | `/api/bookings` | Creer reservation | Oui | `{ serviceId, date, startTime, endTime, paymentMethod }` | `{ booking }` |
| GET | `/api/bookings/[id]` | Detail reservation | Oui | - | `{ booking }` |
| PUT | `/api/bookings/[id]` | Modifier reservation | Oui | `{ status, notes }` | `{ booking }` |
| DELETE | `/api/bookings/[id]` | Supprimer reservation | Oui | - | `{ message: "Deleted" }` |
| GET | `/api/bookings/user` | Reservations utilisateur | Oui | - | `[{ booking }]` |
| GET | `/api/bookings/stats` | Statistiques | Staff | Query: `period` | `{ stats }` |

#### Services

| Methode | Endpoint | Description | Auth | Input | Output |
|---------|----------|-------------|:----:|-------|--------|
| GET | `/api/services` | Lister services | Non | - | `[{ service }]` |
| POST | `/api/services` | Creer service | Staff | `{ name, description, duration, price, points }` | `{ service }` |
| PUT | `/api/services/[id]` | Modifier service | Staff | `{ name, description, duration, price }` | `{ service }` |
| DELETE | `/api/services/[id]` | Supprimer service | Staff | - | `{ message: "Deleted" }` |

#### Disponibilites

| Methode | Endpoint | Description | Auth | Input | Output |
|---------|----------|-------------|:----:|-------|--------|
| GET | `/api/availability` | Disponibilites par date | Non | Query: `date` | `{ timeSlots }` |
| POST | `/api/availability` | Definir disponibilites | Staff | `{ date, timeSlots }` | `{ availability }` |

#### Paiement

| Methode | Endpoint | Description | Auth | Input | Output |
|---------|----------|-------------|:----:|-------|--------|
| POST | `/api/payment/create-session` | Creer session Stripe | Oui | `{ bookingId, amount }` | `{ sessionUrl }` |
| POST | `/api/payment/verify` | Verifier paiement | Oui | `{ sessionId }` | `{ status }` |
| POST | `/api/webhook` | Webhook Stripe | Non* | Stripe event | `{ received: true }` |

*Le webhook est securise par la signature Stripe (STRIPE_WEBHOOK_SECRET)

#### Autres

| Methode | Endpoint | Description | Auth | Input | Output |
|---------|----------|-------------|:----:|-------|--------|
| POST | `/api/contact` | Formulaire contact | Non | `{ name, email, subject, message }` | `{ message: "Sent" }` |
| POST | `/api/newsletter` | Inscription newsletter | Non | `{ email }` | `{ message: "Subscribed" }` |
| POST | `/api/reviews/create` | Creer un avis | Oui | `{ bookingId, rating, comment }` | `{ review }` |
| GET | `/api/reviews/list` | Lister les avis | Non | - | `[{ review }]` |
| GET | `/api/reviews/featured` | Avis mis en avant | Non | - | `[{ review }]` |

---

## 6. Strategie SCM et QA

### Strategie SCM (Gestion du code source)

#### Outil : Git + GitHub

#### Strategie de branches

```
main (production)
  |
  +-- development (integration)
       |
       +-- feature/booking-system
       +-- feature/stripe-payment
       +-- feature/staff-dashboard
       +-- fix/route-redirections
       +-- fix/auth-calls
```

- **main** : Branche de production, uniquement des merges depuis development apres validation
- **development** : Branche d'integration, tests avant merge sur main
- **feature/** : Branches pour nouvelles fonctionnalites
- **fix/** : Branches pour corrections de bugs

#### Processus de travail

1. Creer une branche `feature/` ou `fix/` depuis `development`
2. Developper et commiter regulierement avec des messages descriptifs
3. Pousser la branche sur GitHub
4. Creer une Pull Request vers `development`
5. Code review par l'autre membre de l'equipe
6. Merge apres approbation
7. Merge `development` vers `main` pour le deploiement

#### Convention de commits

```
type: description courte en anglais

Exemples:
- feat: add booking calendar component
- fix: route redirections
- style: update premium theme colors
- docs: update README
- refactor: simplify auth logic
```

### Strategie QA (Assurance qualite)

#### Types de tests

| Type | Outil | Couverture |
|------|-------|------------|
| **Tests manuels** | Navigateur (Chrome, Firefox, Safari) | Pages publiques, formulaires, reservation |
| **Tests API** | Postman | Tous les endpoints API |
| **Tests d'integration** | Navigation manuelle | Flux complet reservation + paiement |
| **Tests responsifs** | DevTools Chrome | Mobile, tablette, desktop |

#### Plan de tests

1. **Tests unitaires API** : Chaque endpoint est teste avec Postman (cas nominal + cas d'erreur)
2. **Tests d'integration** : Flux complet de reservation (selection service -> paiement -> confirmation)
3. **Tests d'authentification** : Connexion/inscription par email, Google, Apple
4. **Tests de paiement** : Utilisation du mode test Stripe avec cartes de test
5. **Tests responsifs** : Verification sur differentes tailles d'ecran
6. **Tests cross-browser** : Chrome, Firefox, Safari, Edge

#### Pipeline de deploiement

```
Developpement local -> Push GitHub -> Vercel Preview -> Tests -> Merge main -> Vercel Production
```

1. **Developpement local** : `npm run dev` avec hot reload
2. **Preview Vercel** : Chaque branche/PR genere un environnement de preview
3. **Tests manuels** : Verification sur l'environnement preview
4. **Production** : Deploiement automatique sur Vercel lors du merge sur `main`

---

## 7. Justifications techniques

| Decision | Justification |
|----------|--------------|
| **Next.js 15.3.3 (App Router)** | Framework React full-stack permettant SSR/SSG pour le SEO, API routes integrees, deploiement simple sur Vercel. Ideal pour un site vitrine + application. |
| **TypeScript 5** | Typage statique pour reduire les bugs, meilleure maintenabilite, auto-completion dans l'IDE. |
| **MongoDB 6.13.1 + Mongoose 8.12.1** | Base NoSQL flexible, parfaite pour des documents comme les reservations avec des sous-documents (serviceDetails, user). Schema evolutif sans migration. |
| **NextAuth 4.24.11** | Solution d'authentification standard pour Next.js. Supporte nativement Google, Apple et Credentials. Adaptateur MongoDB disponible (@auth/mongodb-adapter 3.7.4). |
| **Stripe 17.6.0** | Solution de paiement leader, mode test complet, webhooks fiables, excellente documentation. Conforme aux normes PCI DSS. |
| **Tailwind CSS 3.4.1** | Framework CSS utilitaire permettant un design rapide et coherent. Personnalisation du theme (noir/dore) simple via la configuration. |
| **shadcn/ui** | Composants UI accessibles et personnalisables, bases sur Radix UI. Gain de temps sans sacrifier le design. |
| **Zustand 5.0.3** | State management leger et simple, plus adapte qu'un Redux pour un projet de cette taille. |
| **Framer Motion 12.4.7** | Animations fluides et performantes, API declarative, parfaitement integre avec React. |
| **Vercel** | Plateforme de deploiement native pour Next.js, CI/CD automatique, previews de branches, certificat SSL inclus. |
| **Nodemailer 6.10.0 + React Email** | Solution gratuite et fiable pour les emails transactionnels. Templates React Email (v0.0.33) pour un rendu professionnel. |
