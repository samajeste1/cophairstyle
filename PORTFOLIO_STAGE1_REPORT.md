# Stage 1 : Formation d'equipe, Brainstorming et MVP - CopHairStyle

---

## Task 0 : Formation de l'equipe et definition des roles

### Reunion initiale

Une premiere reunion a ete organisee sur Discord pour presenter chaque membre de l'equipe, ses competences, ses centres d'interet et ses objectifs pour le projet portfolio. Cette reunion a permis de definir les roles, les outils de collaboration et les normes de travail en equipe.

### Membres de l'equipe

| Membre | Parcours et competences | Forces | Centres d'interet |
|--------|------------------------|--------|-------------------|
| **Allan Bony Rattler** | Formation en developpement web a Holberton School. Maitrise de React, Next.js, TypeScript, Tailwind CSS et UI/UX design. Experience avec Git/GitHub et deploiement sur Vercel. | Frontend, design system, responsive design, animations | Applications web modernes, UI premium, experience utilisateur |
| **Jehovanny Katesa saka** | Formation en developpement web a Holberton School. Solide en Node.js, MongoDB, API REST, authentification et integration de services tiers (Stripe, Nodemailer). | Backend, bases de donnees, integrations API, securite | Architecture serveur, systemes de paiement, automatisation |

### Attribution des roles

**Chef de projet temporaire (PM)** : Allan Bony Rattler - coordonne le Stage 1, organise les reunions et centralise les decisions.

### Definition des roles techniques et justification

| Role | Membre | Responsabilites | Pourquoi ce role ? |
|------|--------|----------------|-------------------|
| **Chef de projet (PM)** | Allan | Planification des sprints, coordination des taches, suivi de l'avancement, gestion des deadlines, animation des stand-ups quotidiens | Allan a une vision globale du projet et une capacite a organiser le travail. Son experience en UI/UX lui permet de definir les priorites du point de vue utilisateur. |
| **Source Control Manager (SCM)** | Allan | Gestion des branches Git, revue de code, enforcement des bonnes pratiques (conventions de commits, pull requests), maintien de l'integrite de la branche main | Allan maitrise Git/GitHub et a l'experience du workflow de branches. Il peut garantir la qualite du code avant merge. |
| **Quality Assurance (QA)** | Jehovanny | Definition et execution des plans de test, tests API (Postman), tests d'integration, identification et suivi des bugs, validation avant deploiement | Jehovanny connait l'architecture backend interne et peut identifier efficacement les points de defaillance pour les tester. |
| **Developpeur Frontend** | Allan | Developpement des pages et composants React/Next.js, design system (theme noir/dore), responsive design, animations (Framer Motion), integration UI avec shadcn/ui | Allan maitrise React/Next.js, TypeScript et Tailwind CSS. Il a un sens du design et de l'experience utilisateur. |
| **Developpeur Backend** | Jehovanny | Conception et developpement des API Routes Next.js, modeles MongoDB/Mongoose, authentification (NextAuth), integration Stripe, envoi d'emails (Nodemailer) | Jehovanny est solide en Node.js, MongoDB et integration de services tiers. Il peut concevoir une architecture backend fiable. |
| **Architecte Base de donnees** | Jehovanny | Conception du schema MongoDB, definition des collections et index, relations entre documents, scripts de migration et maintenance | Jehovanny a l'expertise en MongoDB et Mongoose. Il comprend les besoins en performance (index) et en structure de donnees (sous-documents). |

### Normes de communication, collaboration et prise de decision

| Norme | Detail |
|-------|--------|
| **Stand-ups quotidiens** | 15 minutes chaque matin sur Discord vocal : ce qui a ete fait, ce qui est prevu, les blocages |
| **Code reviews obligatoires** | Toute Pull Request doit etre revue et approuvee par l'autre membre avant merge sur main |
| **Convention de commits** | Messages descriptifs en anglais : `type: description` (ex: `feat: add booking form`, `fix: auth redirect loop`) |
| **Branches par fonctionnalite** | Chaque feature ou fix a sa propre branche (`feature/`, `fix/`, `style/`) |
| **Communication asynchrone** | Messages texte sur Discord pour les questions non urgentes, delai de reponse 24h max |
| **Prise de decision** | Par consensus. En cas de desaccord, prototype rapide des deux approches pour comparer objectivement |
| **Documentation** | Notes de reunion et decisions importantes centralisees sur Notion |

### Outils de communication et collaboration

| Outil | Usage | Justification |
|-------|-------|---------------|
| **Discord** | Communication quotidienne, reunions vocales (stand-ups), partage d'ecran, pair programming | Gratuit, appels vocaux et partage d'ecran, familier pour l'equipe |
| **GitHub** | Hebergement du code source (repo: github.com/Samajeste1/cophairstyle), pull requests, code reviews, issues | Standard de l'industrie, integration avec Vercel pour le deploiement automatique |
| **Notion** | Documentation du projet, suivi des taches (kanban), notes de reunion, brainstorming | Centralise la documentation, collaboration en temps reel |
| **Figma** | Maquettes UI, wireframes, prototypage des pages principales | Outil de design collaboratif, gratuit, standard UI/UX |
| **Vercel** | Deploiement continu, previews automatiques de branches, hebergement production | Deploiement natif pour Next.js, CI/CD automatique, SSL inclus |
| **Postman** | Tests des API endpoints (cas nominaux + cas d'erreur) | Interface intuitive pour tester les requetes HTTP |

### Parties prenantes (Stakeholders)

| Partie prenante | Role | Impact sur le projet | Type |
|----------------|------|---------------------|------|
| **Allan Bony Rattler** | Co-developpeur, PM, SCM | Direct et eleve - co-responsable de la conception, du developpement et de la livraison du MVP | Interne |
| **Jehovanny Katesa saka** | Co-developpeur, QA | Direct et eleve - co-responsable de la conception, du developpement et de la livraison du MVP | Interne |
| **SWE evaluateur (Holberton)** | Evaluateur technique du projet | Direct et eleve - valide la qualite technique du code, la documentation, la presentation orale et la completion du MVP | Externe |
| **Clients finaux (clients du salon)** | Utilisateurs de la plateforme de reservation | Indirect - leurs besoins de reservation, paiement et suivi definissent les fonctionnalites du MVP | Externe |
| **Gerant du salon de coiffure** | Utilisateur staff, beneficiaire metier | Indirect - ses besoins de gestion (planning, disponibilites, statistiques, services) guident le dashboard staff | Externe |
| **Holberton School** | Institution academique | Indirect - definit le cadre du projet portfolio, les criteres d'evaluation et les deadlines | Externe |

---

## Task 1 : Brainstorming et evaluation des idees

### Etape 1 : Recherche individuelle et session de brainstorming

#### Recherche individuelle

Chaque membre a conduit une recherche individuelle sur des problemes du quotidien, des tendances du marche et des solutions innovantes :

- **Allan** : A explore les besoins de digitalisation des commerces de proximite en France (salons de coiffure, restaurants, artisans). A constate que beaucoup de salons de coiffure independants n'ont pas de site web, pas de systeme de reservation en ligne, et gerent encore leurs rendez-vous par telephone et carnet papier.

- **Jehovanny** : A explore les applications de productivite personnelle, les plateformes educatives collaboratives et les applications de sante/fitness. A identifie des opportunites dans la gestion du temps, le suivi d'activites et l'entraide entre etudiants.

#### Session de brainstorming en groupe

Nous avons organise une session de brainstorming structuree sur Discord en utilisant trois techniques recommandees :

##### 1. Mind Mapping (Cartographie mentale)

Nous avons cree une carte mentale autour du theme central **"Problemes du quotidien a resoudre avec une application web"** pour visualiser les idees et leurs connexions :
```
                            +-- Reservation en ligne
                            |
             +-- Coiffure --+-- Gestion de planning
             |              +-- Paiement en ligne
             |              +-- Fidelite client
             |              +-- Vitrine web
             |  
             +-- Fitness ---+-- Suivi d'entrainement
             |              +-- Statistiques personnelles
             |              +-- Communaute / defis
Problemes    |
du quotidien +-- Education -+-- Aide aux devoirs
             |              +-- Partage de ressources
             |              +-- Tutorat entre pairs
             |              +-- Forums par matiere
             |
             +-- Alimentation-+-- Planification de repas
                              +-- Liste de courses auto
                              +-- Gestion du budget
                              +-- Recettes par ingredients
```

##### 2. Framework SCAMPER

Nous avons applique le framework SCAMPER (Substitute, Combine, Adapt, Modify, Put to another use, Eliminate, Reverse) a l'idee de base "systeme de reservation pour salon de coiffure" pour explorer des pistes d'innovation :

| Lettre | Question posee | Application a notre idee |
|--------|---------------|--------------------------|
| **S** - Substituer | Que peut-on remplacer dans le processus actuel de reservation chez le coiffeur ? | Remplacer l'appel telephonique par une reservation en ligne accessible 24h/24. Remplacer le carnet de rendez-vous papier par un dashboard digital avec calendrier interactif. |
| **C** - Combiner | Quels elements peut-on combiner en une seule solution ? | Combiner reservation en ligne + paiement securise (Stripe) + programme de fidelite (points) dans une seule plateforme. Combiner site vitrine du salon + application de gestion du planning. |
| **A** - Adapter | Que peut-on adapter d'un autre domaine ou secteur ? | Adapter le modele de Doctolib (reservation medicale en ligne) au secteur de la coiffure. Adapter les dashboards de gestion type Shopify pour le suivi des reservations et des statistiques. |
| **M** - Modifier / Amplifier | Que peut-on modifier ou amplifier pour ameliorer ? | Modifier l'experience de reservation en la rendant visuellement premium (theme noir et dore, animations). Amplifier la fidelisation avec un systeme de points automatique et un historique visible par le client. |
| **P** - Put to another use | A quoi d'autre ce systeme pourrait-il servir ? | Le systeme pourrait etre adapte a d'autres commerces de services (barbiers, instituts de beaute, spas, masseurs). Le dashboard staff pourrait servir pour n'importe quel commerce fonctionnant sur rendez-vous. |
| **E** - Eliminer | Que peut-on eliminer ou simplifier ? | Eliminer le besoin d'appeler pour prendre rendez-vous. Eliminer les doubles reservations grace a la verification de disponibilite en temps reel. Eliminer le paiement uniquement sur place en ajoutant le paiement en ligne. |
| **R** - Renverser / Reorganiser | Que peut-on inverser dans le fonctionnement ? | Au lieu que le salon gere seul les rendez-vous (approche traditionnelle), les clients gerent eux-memes leurs reservations en self-service. Le client voit les creneaux disponibles en temps reel au lieu d'attendre une confirmation par telephone. |

##### 3. Questions "How Might We" (Comment pourrions-nous)

Nous avons formule des questions ouvertes pour cadrer les opportunites :

- **HMW** faciliter la prise de rendez-vous pour les salons de coiffure qui n'ont pas de site web ?
- **HMW** ameliorer la fidelisation des clients dans le secteur de la beaute grace au digital ?
- **HMW** aider les petits commerces a se digitaliser sans avoir besoin de competences techniques ?
- **HMW** reduire les rendez-vous manques (no-shows) dans les salons de coiffure ?
- **HMW** permettre aux gerants de salon de mieux gerer leur planning et suivre leurs revenus ?

### Etape 2 : Liste des idees, evaluation et classement

#### Criteres d'evaluation definis

Avant de classer les idees, nous avons defini 5 criteres d'evaluation :

1. **Faisabilite technique** : Est-ce realisable avec nos competences (Next.js, MongoDB, Stripe) et dans le temps imparti ?
2. **Impact potentiel** : Le projet resout-il un vrai probleme pour un vrai public cible ?
3. **Alignement technique** : Le projet correspond-il aux technologies maitrisees par l'equipe ?
4. **Innovation** : Le projet apporte-t-il quelque chose de nouveau ou une approche differente ?
5. **Scalabilite** : Le projet peut-il evoluer et s'adapter a davantage d'utilisateurs ?

#### Liste des idees avec descriptions

**Idee 1 : CopHairStyle - Plateforme de reservation pour salon de coiffure**
Un site web premium permettant aux clients d'un salon de coiffure de reserver en ligne, consulter les services et tarifs, payer en ligne via Stripe et gerer leurs rendez-vous. Cote salon, un tableau de bord staff permet de gerer les reservations, les disponibilites, les services et de consulter des statistiques d'activite. Design premium noir et dore pour une image haut de gamme.

**Idee 2 : FitTrack - Application de suivi de fitness**
Une application web de suivi d'entrainement permettant aux utilisateurs de planifier leurs seances de sport, suivre leurs progres (poids, repetitions, temps) et partager leurs resultats. Inclurait un calendrier d'entrainements, des statistiques de performance avec graphiques, des programmes predefinissables et des defis communautaires entre utilisateurs.

**Idee 3 : EduConnect - Plateforme d'aide aux devoirs entre etudiants**
Un reseau collaboratif ou les etudiants peuvent poser des questions, partager des ressources (cours, exercices, fiches) et s'entraider. Inclurait un systeme de messagerie en temps reel, des forums organises par matiere, un systeme de reputation et de badges, et une recherche avancee dans les contenus partages.

**Idee 4 : QuickMeal - Gestion de repas et courses**
Une application de planification de repas hebdomadaires qui genere automatiquement une liste de courses, avec suggestions de recettes selon les ingredients disponibles et le budget de l'utilisateur. Inclurait un calendrier de repas, un suivi du budget alimentaire et des recettes adaptees aux regimes specifiques.

#### Classement des idees par criteres (faisabilite, defis, risques et impact)

| Critere | CopHairStyle | FitTrack | EduConnect | QuickMeal |
|---------|:------------:|:--------:|:----------:|:---------:|
| **Faisabilite technique** | 9/10 | 7/10 | 6/10 | 7/10 |
| **Impact potentiel** | 8/10 | 7/10 | 8/10 | 6/10 |
| **Alignement technique** | 9/10 | 7/10 | 6/10 | 7/10 |
| **Innovation** | 7/10 | 6/10 | 7/10 | 6/10 |
| **Scalabilite** | 8/10 | 7/10 | 8/10 | 6/10 |
| **TOTAL** | **41/50** | **34/50** | **35/50** | **32/50** |

**Classement final :**
1. CopHairStyle - 41/50
2. EduConnect - 35/50
3. FitTrack - 34/50
4. QuickMeal - 32/50

#### Raisons de rejet des idees non selectionnees

- **FitTrack (34/50)** : Marche extremement concurrentiel avec des acteurs etablis (MyFitnessPal, Strava, Nike Training Club). La differenciation est tres difficile sans budget marketing. Le projet necessite aussi beaucoup de contenu (base de donnees d'exercices, videos demonstratives) qui depasse largement le scope d'un MVP dans le temps imparti.

- **EduConnect (35/50)** : Bien que l'idee soit pertinente, elle necessite une masse critique d'utilisateurs pour fonctionner (effet reseau). La moderation du contenu genere par les utilisateurs est complexe et chronophage. Le developpement d'un systeme de messagerie en temps reel avec WebSockets ajouterait une complexite technique significative depassant le cadre du projet.

- **QuickMeal (32/50)** : Necessite une base de donnees de recettes tres importante pour etre reellement utile, representant un effort considerable de saisie de donnees. L'algorithme de generation automatique de listes de courses est complexe a implementer correctement. Faible innovation par rapport aux solutions existantes (Marmiton, Jow, Mealime). Le potentiel de demonstration visuelle est limite.

---

## Task 2 : Decision et affinement

### MVP selectionne : CopHairStyle

#### Le probleme qu'il resout

Les salons de coiffure independants en France gerent encore majoritairement leurs rendez-vous par telephone ou en personne. Cela entraine :

- **Perte de clients** : Un client qui appelle pendant que le coiffeur est occupe ne peut pas reserver et va souvent chez un concurrent
- **Doubles reservations** : La gestion manuelle sur carnet papier genere des erreurs de planning
- **Aucune visibilite en ligne** : Pas de site web pour presenter les services, les tarifs et les realisations du salon
- **Pas de fidelisation numerique** : Aucun moyen de fideliser les clients avec un programme de points automatique
- **Paiement limite** : Paiement uniquement en especes ou par carte sur place, pas de prepaiement en ligne possible

#### La solution proposee (fonctionnalite principale pour l'utilisateur final)

**CopHairStyle** est une plateforme web all-in-one qui offre aux clients et au staff du salon :
- **Reservation en ligne 24h/24** : Les clients choisissent un service, une date et un creneau disponible en temps reel, sans appeler
- **Paiement securise** : Paiement par carte bancaire via Stripe, ou possibilite de payer en especes/virement sur place
- **Tableau de bord staff** : Le gerant gere tout depuis une seule interface (reservations, disponibilites, services, statistiques)
- **Site vitrine premium** : Presentation du salon avec galerie de realisations, temoignages clients, coordonnees et carte Google Maps

#### Public cible / utilisateurs

| Segment | Description | Besoins principaux |
|---------|------------|-------------------|
| **Clients du salon** | Personnes de 18-45 ans, urbains, habitues du digital, souhaitant reserver chez le coiffeur | Reserver rapidement et facilement, voir les creneaux disponibles, payer en ligne, suivre ses rendez-vous et points de fidelite |
| **Staff du salon** | Coiffeurs et gerants du salon de coiffure | Gerer le planning, confirmer ou annuler les rendez-vous, voir les statistiques d'activite, gerer les services et tarifs, definir les disponibilites |

#### Type d'application

**Application web responsive** (desktop + tablette + mobile via le navigateur).

Details techniques :
- **Framework** : Next.js 15.3.3 avec App Router (React 19.1.0)
- **Langage** : TypeScript 5
- **Rendu** : Server Side Rendering (SSR) pour les pages publiques (SEO), Client Side Rendering (CSR) pour les dashboards
- **Responsive** : Design adaptatif mobile-first avec Tailwind CSS 3.4.1
- **Deploiement** : Vercel (hebergement cloud avec CI/CD automatique)

**Pourquoi une application web et pas une application mobile native ?**
- Acces immediat sans telechargement (pas de barriere d'entree pour le client)
- SEO optimise pour attirer de nouveaux clients via Google ("coiffeur pres de moi")
- Deploiement et mises a jour instantanes (pas de validation App Store)
- Un seul codebase pour toutes les plateformes
- Cout de developpement reduit (2 personnes, pas besoin de developper iOS + Android separement)

#### Pourquoi cette idee plutot que les autres ? (raisons logiques basees sur le brainstorming)

1. **Meilleur score de faisabilite technique (9/10)** : Le stack Next.js + MongoDB + Stripe est maitrise par l'equipe. Les bibliotheques necessaires (NextAuth, Mongoose, Stripe SDK) sont matures et bien documentees. Le projet est realisable a deux dans le temps imparti.

2. **Probleme reel et concret identifie lors du brainstorming** : La recherche d'Allan a confirme que la digitalisation des salons de coiffure est un besoin avere en France. Contrairement a la medecine (Doctolib) ou la restauration (TheFork), les salons de coiffure independants n'ont pas encore d'outil standard accessible.

3. **Scope maitrisable a deux personnes** : Lors du classement, CopHairStyle a obtenu le meilleur score (41/50) car ses fonctionnalites (reservation, paiement, dashboard) sont clairement definies et delimitees. Les autres idees necessitent soit une masse critique d'utilisateurs (EduConnect), soit beaucoup de contenu (FitTrack, QuickMeal).

4. **Alignement parfait des competences (9/10)** : Le SCAMPER a confirme que le projet combine front-end (Allan) et back-end (Jehovanny). Chacun peut travailler en parallele sur son domaine.

5. **Potentiel de demonstration impressionnant** : Un site web visuellement attractif (theme premium noir/dore avec animations Framer Motion) avec un systeme de reservation fonctionnel et un paiement en ligne reel est tres impactant lors de la review technique.

6. **Scalabilite confirmee par le SCAMPER (P - Put to another use)** : L'architecture peut etre adaptee a d'autres commerces de services (barbiers, spas, instituts de beaute).

#### Fonctionnalites cles et objectifs SMART (minimum 2-3)

**Fonctionnalite 1 : Systeme de reservation en ligne**
- **Specifique** : Les clients peuvent choisir un service parmi la liste, selectionner une date sur un calendrier interactif et reserver un creneau horaire disponible en temps reel
- **Mesurable** : 100% des creneaux disponibles sont reservables en ligne ; le client recoit un email de confirmation apres la reservation
- **Atteignable** : Utilisation de MongoDB (collection bookings avec index sur date+startTime), React Calendar pour le composant calendrier, et l'API /api/availability pour verifier les creneaux
- **Realiste** : Fonctionnalite core du MVP, priorite Must Have, l'equipe a l'experience necessaire
- **Temporel** : Systeme completement fonctionnel en 3 semaines de developpement (Sprint 2)

**Fonctionnalite 2 : Paiement en ligne securise**
- **Specifique** : Les clients peuvent payer leur reservation par carte bancaire via Stripe Checkout, avec la possibilite de choisir le paiement en especes ou par virement sur place
- **Mesurable** : Les transactions Stripe sont traitees correctement ; le statut de paiement (pending/paid/failed/refunded) est mis a jour en temps reel via les webhooks
- **Atteignable** : L'API Stripe est bien documentee, le SDK @stripe/stripe-js (v5.6.0) est disponible, et l'environnement de test permet de valider sans frais reels
- **Realiste** : Stripe est la solution de paiement la plus utilisee, mode test complet avec cartes de test
- **Temporel** : Integration terminee en 1 semaine (Sprint 2)

**Fonctionnalite 3 : Tableau de bord staff**
- **Specifique** : Le staff dispose d'un dashboard complet pour voir toutes les reservations (vue calendrier), gerer les services (CRUD), definir les disponibilites par jour, et consulter des statistiques (graphiques Chart.js)
- **Mesurable** : Le staff peut gerer 100% des operations depuis le dashboard ; les statistiques sont mises a jour
- **Atteignable** : Composants React reutilisables, Chart.js (v4.4.8) pour les graphiques, role-based access control via NextAuth (detection par STAFF_EMAIL)
- **Realiste** : Base sur le systeme de roles de NextAuth (user/driver/admin) et la variable STAFF_EMAIL
- **Temporel** : Dashboard completement operationnel en 2 semaines (Sprint 3)

#### Perimetre du projet (Scope)

**In-Scope (ce que le projet livrera) :**
- Site vitrine premium avec pages : Accueil, Galerie, Temoignages, Contact (Google Maps), A propos
- Systeme d'authentification multi-providers (Google OAuth, Apple OAuth, email/mot de passe avec verification email)
- Systeme de reservation en ligne avec calendrier interactif et verification des creneaux en temps reel
- Paiement en ligne securise via Stripe + options especes et virement
- Tableau de bord staff : gestion des reservations, services (CRUD), disponibilites, statistiques
- Dashboard utilisateur : reservations en cours, historique, profil, factures
- Systeme de fidelite avec points cumules automatiquement a chaque reservation completee
- Notifications par email : confirmation de reservation, verification email, reinitialisation mot de passe
- Design responsive premium (theme noir et dore, polices Playfair Display + Inter, animations Framer Motion)
- Deploiement sur Vercel avec CI/CD automatique

**Out-of-Scope (ce que le projet ne livrera PAS) :**
- Application mobile native (iOS/Android)
- Systeme de chat en temps reel entre le client et le salon
- Integration avec des logiciels de caisse existants (POS)
- Gestion multi-salon (la plateforme gere un seul salon)
- Systeme de promotions, coupons ou codes de reduction avances
- Gestion des stocks de produits capillaires
- Systeme de photo avant/apres coiffure
- Notifications push sur mobile
- Support multilingue (uniquement en francais)

#### Risques identifies et strategies de mitigation

| Risque | Probabilite | Impact | Strategie de mitigation |
|--------|:-----------:|:------:|------------------------|
| **Complexite de l'integration Stripe** : Les webhooks, la gestion des erreurs de paiement et la securite sont complexes | Moyenne | Eleve | Utiliser l'environnement de test Stripe des le debut. Suivre la documentation officielle. Prevoir 2 jours supplementaires dans le planning. |
| **Gestion des conflits de creneaux** : Deux clients pourraient tenter de reserver le meme creneau simultanement | Elevee | Eleve | Verification en temps reel des disponibilites au moment de la confirmation. Index MongoDB composites sur (date, startTime). |
| **Equipe de 2 personnes** : Charge de travail elevee, risque de retard si un membre est indisponible | Elevee | Moyen | Prioriser les fonctionnalites Must Have en premier. Utiliser des composants existants (shadcn/ui, NextAuth) pour accelerer. Chaque membre connait les grandes lignes du travail de l'autre. |
| **Deploiement et configuration** : Variables d'environnement, secrets Stripe, configuration Vercel | Moyenne | Moyen | Creer un .env.example documente des le debut. Utiliser Vercel pour un deploiement automatise. Tester le deploiement des la premiere semaine. |
| **Authentification multi-providers** : Configuration de Google + Apple + Credentials peut generer des conflits | Moyenne | Moyen | Utiliser NextAuth (v4.24.11) qui gere nativement plusieurs providers. Tester chaque provider individuellement. Implementer Google en premier. |
| **Performance MongoDB** : Les requetes de disponibilites avec beaucoup de creneaux pourraient etre lentes | Faible | Moyen | Index MongoDB sur les champs frequemment requetes. Caching avec cache-manager. Pagination des resultats. |

---

## Task 3 : Documentation et resume

### Resume du MVP selectionne

**Nom du projet :** CopHairStyle
**Repository :** https://github.com/Samajeste1/cophairstyle

**Resume :** CopHairStyle est une plateforme web premium de reservation en ligne pour salon de coiffure. Elle repond au besoin de digitalisation des salons de coiffure independants en France en proposant une solution tout-en-un : site vitrine elegant, systeme de reservation en temps reel, paiement en ligne securise via Stripe, et tableau de bord de gestion pour le staff.

**Rationnel de selection :** CopHairStyle a ete selectionne car il obtient le meilleur score (41/50) sur nos 5 criteres d'evaluation. Il est le plus faisable techniquement avec les competences de l'equipe (Next.js 15, MongoDB, Stripe), il resout un probleme reel et concret identifie lors de notre recherche, son scope est maitrisable a deux personnes, et il offre un potentiel de demonstration visuelle impressionnant pour la review technique.

**Probleme resolu :** Les salons de coiffure independants gerent encore leurs rendez-vous par telephone et sur carnet papier, ce qui entraine des pertes de clients, des erreurs de planning, une absence de visibilite en ligne et aucun outil de fidelisation numerique.

**Solution proposee :** Une application web responsive (Next.js 15 + MongoDB + Stripe) avec :
- Reservation en ligne avec calendrier interactif et verification des disponibilites en temps reel
- Paiement securise par carte bancaire (Stripe), especes ou virement
- Dashboard staff complet (gestion reservations, services, disponibilites, statistiques)
- Site vitrine premium avec galerie, temoignages, contact (Google Maps) et design noir/dore

**Impact potentiel :** La solution permet aux salons de coiffure de :
- Augmenter leur taux de reservation en offrant un acces 24h/24
- Reduire les erreurs de planning avec la verification automatique des conflits
- Fideliser leur clientele avec un programme de points automatique
- Ameliorer leur image avec un site web premium et professionnel
- Gagner du temps de gestion avec un dashboard centralise
