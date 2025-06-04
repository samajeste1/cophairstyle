# 💇‍♂️ CopHairStyle - Salon de Coiffure Premium

Un site web moderne et élégant pour salon de coiffure, développé avec Next.js 14, TypeScript et un design premium noir et doré.

## ✨ Fonctionnalités

### 🎨 **Design Premium**
- **Thème noir et doré** sophistiqué et cohérent
- **Animations Framer Motion** fluides et élégantes
- **Composants shadcn/ui** stylisés sur mesure
- **Responsive design** optimisé mobile/desktop
- **Accessibilité** intégrée (WCAG 2.1)

### 📱 **Pages Complètes**
- **🏠 Accueil** - Hero section, services, témoignages
- **📸 Galerie** - Galerie interactive avec lightbox et filtres
- **ℹ️ À Propos** - Histoire du salon et expertise
- **⭐ Témoignages** - Avis clients avec animations
- **📞 Contact** - Formulaire complet et informations
- **📅 Réservation** - Système de réservation premium

### 🛠 **Technologies Utilisées**
- **Frontend** : Next.js 14, TypeScript, Tailwind CSS
- **UI** : shadcn/ui, Framer Motion, Heroicons
- **Backend** : Next.js API Routes, MongoDB
- **Auth** : Better-Auth
- **Paiement** : Stripe
- **ORM** : Prisma
- **Package Manager** : pnpm

## 🚀 Installation

### Prérequis
- Node.js 18+ 
- pnpm
- MongoDB

### Étapes d'installation

1. **Cloner le projet**
```bash
git clone <votre-repo>
cd cophairstyle
```

2. **Installer les dépendances**
```bash
pnpm install
```

3. **Configuration des variables d'environnement**
```bash
cp .env.example .env.local
```

Configurez les variables suivantes :
```env
# Base de données
DATABASE_URL="mongodb://localhost:27017/cophairstyle"

# Authentification
NEXTAUTH_SECRET="votre-secret-nextauth"
NEXTAUTH_URL="http://localhost:3000"

# Stripe
STRIPE_SECRET_KEY="sk_test_..."
STRIPE_PUBLISHABLE_KEY="pk_test_..."
STRIPE_WEBHOOK_SECRET="whsec_..."

# Informations du salon
NEXT_PUBLIC_SALON_NAME="CopHairStyle"
NEXT_PUBLIC_SALON_EMAIL="contact@cophairstyle.fr"
NEXT_PUBLIC_SALON_ADDRESS="123 Avenue des Champs-Élysées, 75008 Paris"
NEXT_PUBLIC_PHONE_NUMBER="+33 1 23 45 67 89"
NEXT_PUBLIC_SALON_HOURS_MON_FRI="9h00 - 19h00"
NEXT_PUBLIC_SALON_HOURS_SAT="9h00 - 18h00"
NEXT_PUBLIC_SALON_HOURS_SUN="Fermé"
```

4. **Démarrer le serveur de développement**
```bash
pnpm dev
```

Le site sera accessible sur `http://localhost:3000`

## 📁 Structure du Projet

```
cophairstyle/
├── app/
│   ├── (routes)/
│   │   ├── about/           # Page À Propos
│   │   ├── contact/         # Page Contact
│   │   ├── gallery/         # Page Galerie
│   │   └── testimonials/    # Page Témoignages
│   ├── api/                 # API Routes
│   ├── components/
│   │   ├── basics/          # Navbar, Footer
│   │   ├── home/            # Composants page d'accueil
│   │   └── ui/              # Composants UI réutilisables
│   ├── globals.css          # Styles globaux et classes premium
│   ├── layout.tsx           # Layout principal
│   └── page.tsx             # Page d'accueil
├── public/
│   └── images/              # Images du site
└── components.json          # Configuration shadcn/ui
```

## 🎨 Classes CSS Premium

Le site utilise des classes CSS personnalisées pour un design premium :

```css
/* Cartes premium */
.card-premium          /* Cartes avec effet glassmorphism */
.hover-lift            /* Effet de survol élégant */

/* Boutons dorés */
.btn-gold              /* Bouton principal doré */
.btn-gold-outline      /* Bouton outline doré */

/* Inputs luxury */
.input-luxury          /* Champs de saisie premium */

/* Effets */
.shadow-gold           /* Ombre dorée */
.animate-float         /* Animation flottante */
.shine-effect          /* Effet de brillance */
```

## 📸 Galerie

La galerie supporte :
- **Filtres par catégorie** (Homme, Femme, Colorations)
- **Lightbox interactive** avec navigation
- **Animations fluides** et transitions
- **Responsive design** adaptatif

Pour ajouter vos photos :
1. Placez vos images dans `/public/images/gallery/`
2. Mettez à jour les chemins dans `/app/(routes)/gallery/page.tsx`

## 📞 Contact

Le formulaire de contact inclut :
- **Validation côté client** et serveur
- **Sujets prédéfinis** pour organiser les demandes
- **Intégration WhatsApp** pour contact rapide
- **Carte interactive** (à configurer avec Google Maps)

## 📅 Réservation

Système de réservation complet avec :
- **Sélection de services** dynamique
- **Calendrier interactif** avec disponibilités
- **Modes de paiement** multiples (carte, espèces, virement)
- **Intégration Stripe** pour paiements en ligne

## 🔧 Personnalisation

### Couleurs du thème
Modifiez les couleurs dans `tailwind.config.js` :
```js
colors: {
  primary: "#000000",    // Noir principal
  secondary: "#FFD700",  // Or principal
  accent: "#FFA500",     // Or accent
}
```

### Informations du salon
Mettez à jour les variables d'environnement dans `.env.local`

### Services
Gérez les services via l'API `/api/services` ou directement en base de données

## 🚀 Déploiement

### Vercel (Recommandé)
```bash
pnpm build
vercel --prod
```

### Docker
```bash
docker build -t cophairstyle .
docker run -p 3000:3000 cophairstyle
```

## 📈 SEO et Performance

- **Métadonnées optimisées** sur toutes les pages
- **Images optimisées** avec Next.js Image
- **Lazy loading** automatique
- **Core Web Vitals** optimisés
- **Sitemap** généré automatiquement

## 🔒 Sécurité

- **Authentification sécurisée** avec Better-Auth
- **Validation des données** côté serveur
- **Protection CSRF** intégrée
- **Headers de sécurité** configurés

## 🤝 Contribution

1. Fork le projet
2. Créez une branche feature (`git checkout -b feature/nouvelle-fonctionnalite`)
3. Committez vos changements (`git commit -m 'Ajout nouvelle fonctionnalité'`)
4. Push vers la branche (`git push origin feature/nouvelle-fonctionnalite`)
5. Ouvrez une Pull Request

## 📝 Licence

Ce projet est sous licence MIT. Voir le fichier `LICENSE` pour plus de détails.

## 📞 Support

Pour toute question ou support :
- **Email** : contact@cophairstyle.fr
- **Issues** : Ouvrez une issue sur GitHub

---

**Développé avec ❤️ pour offrir la meilleure expérience de réservation de salon de coiffure**
