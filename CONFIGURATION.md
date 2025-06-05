# Configuration Centralisée du Salon

## Vue d'ensemble

Toutes les informations du salon sont maintenant centralisées dans le fichier `app/lib/config/info.ts`. Cette approche permet une gestion plus facile et cohérente des données du salon à travers toute l'application.

## Structure du fichier `info.ts`

### Informations principales
- **name** : Nom du salon (via `NEXT_PUBLIC_NAME`)
- **tagline** : Slogan du salon
- **description** : Description du salon

### Contact
- **phone** : Numéro de téléphone (via `NEXT_PUBLIC_PHONE`)
- **phoneDisplay** : Numéro formaté pour l'affichage
- **whatsapp** : Numéro WhatsApp
- **email** : Adresse email (via `NEXT_PUBLIC_EMAIL`)
- **address** : Adresse complète (via `NEXT_PUBLIC_ADDRESS`)

### Horaires
- **monday_friday** : Horaires lundi-vendredi
- **saturday** : Horaires samedi
- **sunday** : Horaires dimanche

### Réseaux sociaux
- **instagram** : URL Instagram
- **facebook** : URL Facebook
- **tiktok** : URL TikTok
- **youtube** : URL YouTube

### URLs utiles
- **whatsappMessage()** : Fonction pour générer des liens WhatsApp
- **googleMaps** : URL Google Maps
- **booking** : Route de réservation
- **contact** : Route de contact

### SEO
- **keywords** : Mots-clés pour le référencement
- **defaultTitle** : Titre par défaut
- **titleTemplate** : Template de titre

## Variables d'environnement requises

```env
# Informations de base
NEXT_PUBLIC_NAME=CopHairStyle

# Contact
NEXT_PUBLIC_PHONE=+33142657890
NEXT_PUBLIC_EMAIL=contact@cophairstyle.fr
NEXT_PUBLIC_ADDRESS=123 Avenue des Champs-Élysées, 75008 Paris

# Horaires (optionnel)
NEXT_PUBLIC_SALON_HOURS_MON_FRI=9h00 - 19h00
NEXT_PUBLIC_SALON_HOURS_SAT=9h00 - 18h00
NEXT_PUBLIC_SALON_HOURS_SUN=Fermé

# Réseaux sociaux (optionnel)
NEXT_PUBLIC_SOCIAL_INSTAGRAM=https://instagram.com/cophairstyle
NEXT_PUBLIC_SOCIAL_FACEBOOK=https://facebook.com/cophairstyle
NEXT_PUBLIC_SOCIAL_TIKTOK=https://tiktok.com/@cophairstyle
NEXT_PUBLIC_SOCIAL_YOUTUBE=https://youtube.com/@cophairstyle

# Google Maps (optionnel)
NEXT_PUBLIC_GOOGLE_MAPS_URL=https://maps.google.com/?q=123+Avenue+des+Champs-Élysées,+75008+Paris
```

## Utilisation dans les composants

### Import
```typescript
import { salonInfo } from '@/app/lib/config/info';
```

### Utilisation directe
```typescript
// Nom du salon
{salonInfo.name}

// Téléphone
<a href={`tel:${salonInfo.phone}`}>{salonInfo.phoneDisplay}</a>

// Email
<a href={`mailto:${salonInfo.email}`}>{salonInfo.email}</a>

// Adresse
{salonInfo.address}
```

### Fonctions helper
```typescript
import { getContactInfo, getSocialLinks, getBusinessHours } from '@/app/lib/config/info';

// Informations de contact
const contact = getContactInfo();

// Liens réseaux sociaux
const social = getSocialLinks();

// Horaires
const hours = getBusinessHours();
```

## Fichiers mis à jour

Les fichiers suivants utilisent maintenant la configuration centralisée :

1. **`app/components/home/HomeContent.tsx`** - Page d'accueil
2. **`app/components/basics/Footer.tsx`** - Pied de page
3. **`app/components/basics/Navbar.tsx`** - Navigation
4. **`app/(routes)/contact/page.tsx`** - Page de contact
5. **`app/lib/email.ts`** - Système d'email
6. **`app/lib/email/index.ts`** - Système d'email (index)
7. **`app/components/emails/HairSalonBookingConfirmation.tsx`** - Email de confirmation

## Avantages

1. **Centralisation** : Toutes les informations du salon en un seul endroit
2. **Cohérence** : Même source de vérité pour toute l'application
3. **Maintenance** : Modification facile des informations
4. **Flexibilité** : Support des variables d'environnement avec valeurs par défaut
5. **Type Safety** : TypeScript pour éviter les erreurs
6. **Réutilisabilité** : Fonctions helper pour les cas d'usage courants

## Migration

L'ancien fichier `salon.ts` a été renommé en `info.ts` et tous les imports ont été mis à jour. La compatibilité est maintenue avec l'export `salonConfig` pour éviter les erreurs de migration.

## Valeurs par défaut

Si les variables d'environnement ne sont pas définies, des valeurs par défaut "bug-*" sont utilisées pour faciliter le débogage et identifier rapidement les configurations manquantes. 