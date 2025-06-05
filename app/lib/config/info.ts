/**
 * Configuration centralisée du salon
 * Toutes les informations du salon sont gérées ici via les variables d'environnement
 */

export const salonInfo = {
  // Informations de base
  name: process.env.NEXT_PUBLIC_NAME || 'bug-name',
  tagline: 'Salon de Coiffure Premium',
  description: 'Découvrez l\'art de la coiffure dans notre salon où tradition et modernité se rencontrent pour créer votre style unique.',

  // Contact
  phone: process.env.NEXT_PUBLIC_PHONE || 'bug-phone',
  phoneDisplay: process.env.NEXT_PUBLIC_PHONE || 'bug-phone-display',
  whatsapp: process.env.NEXT_PUBLIC_PHONE || 'bug-whatsapp',
  email: process.env.NEXT_PUBLIC_EMAIL || 'bug-email',
  
  // Adresse
  address: process.env.NEXT_PUBLIC_ADDRESS || 'bug-address',
  
  // Horaires
  hours: {
    monday_friday: process.env.NEXT_PUBLIC_SALON_HOURS_MON_FRI || '9h00 - 19h00',
    saturday: process.env.NEXT_PUBLIC_SALON_HOURS_SAT || '9h00 - 18h00',
    sunday: process.env.NEXT_PUBLIC_SALON_HOURS_SUN || 'Fermé'
  },

  // Réseaux sociaux
  social: {
    instagram: process.env.NEXT_PUBLIC_SOCIAL_INSTAGRAM || `https://instagram.com/cophairstyle`,
    facebook: process.env.NEXT_PUBLIC_SOCIAL_FACEBOOK || `https://facebook.com/cophairstyle`,
    tiktok: process.env.NEXT_PUBLIC_SOCIAL_TIKTOK || `https://tiktok.com/@cophairstyle`,
    youtube: process.env.NEXT_PUBLIC_SOCIAL_YOUTUBE || `https://youtube.com/@cophairstyle`
  },

  // URLs utiles
  urls: {
    whatsappMessage: (message: string = 'Bonjour, je souhaite des informations sur vos services de coiffure.') => 
      `https://wa.me/${process.env.NEXT_PUBLIC_PHONE || 'bug-whatsapp'}?text=${encodeURIComponent(message)}`,
    googleMaps: process.env.NEXT_PUBLIC_GOOGLE_MAPS_URL || 'https://maps.google.com/?q=123+Avenue+des+Champs-Élysées,+75008+Paris',
    booking: '/booking',
    contact: '/contact'
  },

  // Métadonnées SEO
  seo: {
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
    defaultTitle: 'Salon de Coiffure Premium',
    titleTemplate: '%s | CopHairStyle'
  }
};

// Helper functions pour faciliter l'utilisation
export const getSalonInfo = () => salonInfo;

export const getContactInfo = () => ({
  phone: salonInfo.phone,
  phoneDisplay: salonInfo.phoneDisplay,
  email: salonInfo.email,
  address: salonInfo.address,
  whatsapp: salonInfo.whatsapp
});

export const getSocialLinks = () => salonInfo.social;

export const getBusinessHours = () => salonInfo.hours;

export const formatPhoneForTel = (phone: string) => phone.replace(/\D/g, '');

export const formatPhoneForDisplay = (phone: string) => {
  const cleaned = phone.replace(/\D/g, '');
  if (cleaned.startsWith('33')) {
    // Format français : +33 1 42 65 78 90 -> 01 42 65 78 90
    const withoutCountry = cleaned.substring(2);
    return `0${withoutCountry.substring(0, 1)} ${withoutCountry.substring(1, 3)} ${withoutCountry.substring(3, 5)} ${withoutCountry.substring(5, 7)} ${withoutCountry.substring(7)}`;
  }
  return phone;
};

export const formatPhoneForWhatsApp = (phone: string) => {
  // Nettoie le numéro et garde seulement les chiffres
  const cleaned = phone.replace(/\D/g, '');
  // Si ça commence par 0, on remplace par 33 (France)
  if (cleaned.startsWith('0')) {
    return '33' + cleaned.substring(1);
  }
  // Si ça commence déjà par 33, on garde tel quel
  if (cleaned.startsWith('33')) {
    return cleaned;
  }
  // Sinon on assume que c'est français et on ajoute 33
  return '33' + cleaned;
};

// Garder la compatibilité avec l'ancien nom
export const salonConfig = salonInfo;

export default salonInfo; 