export function formatDateFR(date: string): string {
  return new Date(date).toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });
}

export function formatTimeFR(time: string): string {
  // Si le temps est déjà au format HH:mm, on le retourne tel quel
  if (time.match(/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/)) {
    return time;
  }
  
  // Sinon, on le convertit
  const [hours, minutes] = time.split(':');
  return `${hours.padStart(2, '0')}h${minutes}`;
} 