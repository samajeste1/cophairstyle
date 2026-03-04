/**
 * Configuration centralisée du salon
 * Toutes les informations du salon sont gérées ici via les variables d'environnement
 */

// Export de l'objet principal contenant toutes les informations du salon de coiffure
export const salonInfo = {
  // Nom du salon récupéré depuis les variables d'environnement (avec valeur par défaut en cas de bug)
  name: process.env.NEXT_PUBLIC_NAME || 'bug-name',
  // Slogan / phrase d'accroche du salon affichée sur le site
  tagline: 'Salon de Coiffure Premium',
  // Description marketing du salon utilisée dans les sections "À propos" et les métadonnées SEO
  description: 'Découvrez l\'art de la coiffure dans notre salon où tradition et modernité se rencontrent pour créer votre style unique.',

  // Numéro de téléphone du salon au format international (récupéré depuis les variables d'environnement)
  phone: process.env.NEXT_PUBLIC_PHONE || 'bug-phone',
  // Numéro de téléphone au format d'affichage lisible par les utilisateurs
  phoneDisplay: process.env.NEXT_PUBLIC_PHONE || 'bug-phone-display',
  // Numéro WhatsApp du salon pour les contacts via messagerie instantanée
  whatsapp: process.env.NEXT_PUBLIC_PHONE || 'bug-whatsapp',
  // Adresse email de contact du salon
  email: process.env.NEXT_PUBLIC_EMAIL || 'bug-email',

  // Adresse physique complète du salon de coiffure
  address: process.env.NEXT_PUBLIC_ADDRESS || 'bug-address',

  // Objet contenant les horaires d'ouverture du salon par jour / tranche de jours
  hours: {
    // Horaires du lundi au vendredi (récupérés depuis les variables d'environnement avec valeur par défaut)
    monday_friday: process.env.NEXT_PUBLIC_SALON_HOURS_MON_FRI || '9h00 - 19h00',
    // Horaires du samedi (jour souvent avec des horaires différents)
    saturday: process.env.NEXT_PUBLIC_SALON_HOURS_SAT || '9h00 - 18h00',
    // Horaires du dimanche (fermé par défaut)
    sunday: process.env.NEXT_PUBLIC_SALON_HOURS_SUN || 'Fermé'
  },

  // Objet contenant les liens vers les réseaux sociaux du salon
  social: {
    // Lien vers la page Instagram du salon
    instagram: process.env.NEXT_PUBLIC_SOCIAL_INSTAGRAM || `https://instagram.com/cophairstyle`,
    // Lien vers la page Facebook du salon
    facebook: process.env.NEXT_PUBLIC_SOCIAL_FACEBOOK || `https://facebook.com/cophairstyle`,
    // Lien vers le compte TikTok du salon
    tiktok: process.env.NEXT_PUBLIC_SOCIAL_TIKTOK || `https://tiktok.com/@cophairstyle`,
    // Lien vers la chaîne YouTube du salon
    youtube: process.env.NEXT_PUBLIC_SOCIAL_YOUTUBE || `https://youtube.com/@cophairstyle`
  },

  // Objet contenant les URLs utiles utilisées dans l'application et les emails
  urls: {
    // Fonction qui génère un lien WhatsApp avec un message pré-rempli (encodé pour l'URL)
    whatsappMessage: (message: string = 'Bonjour, je souhaite des informations sur vos services de coiffure.') =>
      `https://wa.me/${process.env.NEXT_PUBLIC_PHONE || 'bug-whatsapp'}?text=${encodeURIComponent(message)}`,
    // Lien vers l'emplacement du salon sur Google Maps
    googleMaps: process.env.NEXT_PUBLIC_GOOGLE_MAPS_URL || 'https://maps.google.com/?q=123+Avenue+des+Champs-Élysées,+75008+Paris',
    // Route interne vers la page de réservation
    booking: '/booking',
    // Route interne vers la page de contact
    contact: '/contact'
  },

  // Objet contenant les métadonnées SEO (référencement naturel) du site
  seo: {
    // Liste de mots-clés utilisés pour le référencement sur les moteurs de recherche
    keywords: [
      'salon coiffure Paris',
      'coiffeur premium',
      'coupe cheveux Paris',
      'coloration cheveux',
      'balayage Paris',
      'salon haut de gamme',
      'coiffure femme homme',
      'réservation coiffeur'
    ],
    // Titre par défaut affiché dans l'onglet du navigateur quand aucun titre spécifique n'est défini
    defaultTitle: 'Salon de Coiffure Premium',
    // Template de titre pour les pages internes (le %s est remplacé par le titre de la page)
    titleTemplate: '%s | CopHairStyle'
  }
};

// Fonction helper qui retourne l'intégralité des informations du salon
export const getSalonInfo = () => salonInfo;

// Fonction helper qui retourne uniquement les informations de contact du salon
export const getContactInfo = () => ({
  // Numéro de téléphone au format brut
  phone: salonInfo.phone,
  // Numéro de téléphone au format d'affichage
  phoneDisplay: salonInfo.phoneDisplay,
  // Adresse email de contact
  email: salonInfo.email,
  // Adresse physique du salon
  address: salonInfo.address,
  // Numéro WhatsApp
  whatsapp: salonInfo.whatsapp
});

// Fonction helper qui retourne uniquement les liens vers les réseaux sociaux
export const getSocialLinks = () => salonInfo.social;

// Fonction helper qui retourne uniquement les horaires d'ouverture du salon
export const getBusinessHours = () => salonInfo.hours;

// Fonction helper qui nettoie un numéro de téléphone en retirant tous les caractères non numériques
// Utile pour créer des liens tel: (exemple: "+33 1 42 65 78 90" -> "33142657890")
export const formatPhoneForTel = (phone: string) => phone.replace(/\D/g, '');

// Fonction helper qui formate un numéro de téléphone pour l'affichage à l'écran
export const formatPhoneForDisplay = (phone: string) => {
  // Nettoyage du numéro : suppression de tous les caractères non numériques
  const cleaned = phone.replace(/\D/g, '');
  // Vérification si le numéro commence par l'indicatif français (33)
  if (cleaned.startsWith('33')) {
    // Extraction du numéro sans l'indicatif pays (enlève les 2 premiers chiffres "33")
    const withoutCountry = cleaned.substring(2);
    // Formatage au format français avec espaces : 0X XX XX XX XX
    return `0${withoutCountry.substring(0, 1)} ${withoutCountry.substring(1, 3)} ${withoutCountry.substring(3, 5)} ${withoutCountry.substring(5, 7)} ${withoutCountry.substring(7)}`;
  }
  // Si le numéro ne commence pas par 33, retourner le numéro original sans modification
  return phone;
};

// Fonction helper qui formate un numéro de téléphone pour l'API WhatsApp (format international sans +)
export const formatPhoneForWhatsApp = (phone: string) => {
  // Nettoyage du numéro : suppression de tous les caractères non numériques
  const cleaned = phone.replace(/\D/g, '');
  // Si le numéro commence par 0 (format local français), remplacer le 0 par l'indicatif 33
  if (cleaned.startsWith('0')) {
    // Concaténation de l'indicatif France (33) avec le numéro sans le 0 initial
    return '33' + cleaned.substring(1);
  }
  // Si le numéro commence déjà par 33 (format international), le garder tel quel
  if (cleaned.startsWith('33')) {
    // Retour du numéro sans modification
    return cleaned;
  }
  // Sinon, on suppose que c'est un numéro français et on ajoute l'indicatif 33
  return '33' + cleaned;
};

// Export de salonInfo sous le nom salonConfig pour maintenir la compatibilité avec l'ancien code
export const salonConfig = salonInfo;

// Export par défaut de l'objet salonInfo pour permettre l'import avec import salonInfo from '...'
export default salonInfo;
