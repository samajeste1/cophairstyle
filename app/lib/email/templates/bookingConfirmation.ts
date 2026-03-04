// Importation des fonctions utilitaires pour formater les dates et heures en français
import { formatDateFR, formatTimeFR } from '@/app/lib/utils/dateFormatter';

// Fonction exportée qui génère le template HTML de confirmation de réservation
// Prend en paramètre un objet contenant les données de la réservation et le nom du client
export function getBookingConfirmationTemplate({ booking, customerName }: { booking: any, customerName: string }) {
  // Création d'un objet Date à partir de la date et de l'heure de la réservation, puis formatage en français
  // Le format inclut le jour de la semaine, la date complète et l'heure (ex: "lundi 15 mars 2026 à 14:30")
  const formattedDate = new Date(`${booking.date}T${booking.time}`).toLocaleDateString('fr-FR', {
    // Inclure le nom complet du jour de la semaine (lundi, mardi, etc.)
    weekday: 'long',
    // Inclure l'année au format numérique (2026)
    year: 'numeric',
    // Inclure le nom complet du mois (janvier, février, etc.)
    month: 'long',
    // Inclure le jour du mois au format numérique
    day: 'numeric',
    // Inclure l'heure au format 2 chiffres
    hour: '2-digit',
    // Inclure les minutes au format 2 chiffres
    minute: '2-digit'
  });

  // Retour du template HTML complet sous forme de chaîne de caractères (template literal)
  return `
    <!DOCTYPE html>
    <html>
      <head>
        <style>
          /* Style du corps de l'email : police Arial, interligne 1.6, texte gris foncé */
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          /* Conteneur principal centré avec une largeur max de 600px et du padding */
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          /* Style du titre principal : couleur bleu foncé, taille 24px avec marge en bas */
          .header { color: #1a237e; font-size: 24px; margin-bottom: 20px; }
          /* Bloc des détails : fond gris clair avec coins arrondis et padding */
          .details { background-color: #f5f5f5; padding: 20px; border-radius: 8px; margin: 20px 0; }
          /* Bouton d'action : fond bleu foncé, texte blanc, padding, coins arrondis */
          .button { background-color: #1a237e; color: white; padding: 12px 20px; text-decoration: none; border-radius: 4px; display: inline-block; margin: 20px 0; }
          /* Pied de page : texte gris plus petit avec marge en haut */
          .footer { color: #666; font-size: 14px; margin-top: 40px; }
        </style>
      </head>
      <body>
        <div class="container">
          <!-- Titre principal de l'email -->
          <h1 class="header">Confirmation de Réservation</h1>

          <!-- Message d'accueil personnalisé avec le nom du client -->
          <p>Bonjour ${customerName},</p>

          <!-- Texte d'introduction -->
          <p>Nous avons bien reçu votre réservation. Voici les détails :</p>

          <!-- Bloc contenant les détails de la réservation -->
          <div class="details">
            <!-- Sous-titre du bloc détails -->
            <h2>Détails du trajet :</h2>
            <!-- Adresse de départ / prise en charge -->
            <p><strong>Départ :</strong> ${booking.pickupAddress}</p>
            <!-- Adresse d'arrivée / destination -->
            <p><strong>Arrivée :</strong> ${booking.dropoffAddress}</p>
            <!-- Date et heure formatées en français -->
            <p><strong>Date et heure :</strong> ${formattedDate}</p>
            <!-- Nombre de passagers pour la réservation -->
            <p><strong>Nombre de passagers :</strong> ${booking.passengers}</p>
          </div>

          <!-- Message informant le client que le chauffeur le contactera -->
          <p>Notre chauffeur vous contactera quelques heures avant le départ.</p>

          <!-- Bouton lien vers la page de suivi de réservation (URL construite depuis les variables d'environnement) -->
          <a href="${process.env.NEXT_PUBLIC_BASE_URL}/booking/status" class="button">
            Suivre ma réservation
          </a>

          <!-- Pied de page avec message de contact -->
          <p class="footer">
            Si vous avez des questions, n'hésitez pas à nous contacter.
          </p>
        </div>
      </body>
    </html>
  `;
}
