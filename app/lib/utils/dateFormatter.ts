// Fonction qui formate une date en format français lisible (ex: "15 mars 2026")
export function formatDateFR(date: string): string {
  // Conversion de la chaîne en objet Date puis formatage en français avec jour, mois en toutes lettres et année
  return new Date(date).toLocaleDateString('fr-FR', {
    // Affichage du jour en format numérique (ex: 15)
    day: 'numeric',
    // Affichage du mois en toutes lettres (ex: mars)
    month: 'long',
    // Affichage de l'année en format numérique complet (ex: 2026)
    year: 'numeric'
  });
}

// Fonction qui formate une heure en format français (ex: "14h30")
export function formatTimeFR(time: string): string {
  // Si le temps est déjà au format HH:mm, on le retourne tel quel
  // Vérification avec une expression régulière : heures (00-23) suivies de deux-points et minutes (00-59)
  if (time.match(/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/)) {
    // Retourne l'heure telle quelle si elle est déjà au bon format
    return time;
  }

  // Sinon, on le convertit au format français avec "h"
  // Séparation des heures et des minutes en utilisant le séparateur ':'
  const [hours, minutes] = time.split(':');
  // Retourne l'heure au format "HHhMM" avec zéro de remplissage pour les heures
  return `${hours.padStart(2, '0')}h${minutes}`;
}
