// Directive indiquant que ce composant s'exécute côté client (navigateur)
'use client';

// Importation des hooks useState (état local) et useEffect (effets de bord) de React
import { useState, useEffect } from 'react';
// Importation de la bibliothèque d'animations Framer Motion
import { motion } from 'framer-motion';
// Importation des icônes Heroicons utilisées dans la page
import {
  StarIcon,            // Icône d'étoile (notation)
  HeartIcon,           // Icône de coeur (recommandations)
  SparklesIcon,        // Icône d'étoiles (expérience)
  UserIcon,            // Icône d'utilisateur (clients)
  CalendarDaysIcon     // Icône de calendrier (réservation)
} from '@heroicons/react/24/outline';
// Importation des composants UI de carte
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
// Importation du composant Badge pour les étiquettes stylisées
import { Badge } from '@/components/ui/badge';
// Importation du composant Button réutilisable
import { Button } from '@/components/ui/button';
// Importation du composant bouton premium personnalisé
import { PremiumButton } from '@/components/ui/premium-button';
// Importation du composant icône de guillemets pour les citations
import { QuoteIcon } from '@/components/ui/quote-icon';
// Importation du composant Link de Next.js pour la navigation interne
import Link from 'next/link';

// Interface TypeScript définissant la structure d'un avis client depuis la base de données
interface Review {
  // Identifiant unique MongoDB de l'avis
  _id: string;
  // Note de l'avis (1 à 5 étoiles)
  rating: number;
  // Commentaire textuel de l'avis
  comment: string;
  // Adresse email de l'utilisateur ayant laissé l'avis
  userEmail: string;
  // Nom de l'utilisateur (optionnel, peut être absent)
  userName?: string;
  // Nom du service réservé (optionnel)
  serviceName?: string;
  // Date de création de l'avis au format ISO
  createdAt: string;
}

// Définition et exportation par défaut du composant de la page Témoignages
export default function TestimonialsPage() {
  // État pour stocker la liste des avis récupérés depuis l'API
  const [reviews, setReviews] = useState<Review[]>([]);
  // État pour indiquer si les données sont en cours de chargement
  const [loading, setLoading] = useState(true);
  // État pour stocker un éventuel message d'erreur
  const [error, setError] = useState<string | null>(null);

  // Récupération des avis depuis l'API au montage du composant
  useEffect(() => {
    // Fonction asynchrone pour charger les avis
    const fetchReviews = async () => {
      try {
        // Activer l'indicateur de chargement
        setLoading(true);
        // Appel à l'API pour récupérer la liste des avis
        const response = await fetch('/api/reviews/list');

        // Vérifier si la réponse HTTP est correcte
        if (!response.ok) {
          // Lancer une erreur si la réponse n'est pas OK
          throw new Error('Erreur lors de la récupération des avis');
        }

        // Convertir la réponse en JSON
        const data = await response.json();
        // Mettre à jour l'état avec les avis récupérés (ou un tableau vide)
        setReviews(data.reviews || []);
      } catch (error) {
        // Afficher l'erreur dans la console pour le débogage
        console.error('Erreur:', error);
        // Mettre à jour l'état d'erreur avec un message utilisateur
        setError('Impossible de charger les avis');
      } finally {
        // Désactiver l'indicateur de chargement dans tous les cas
        setLoading(false);
      }
    };

    // Exécuter la fonction de récupération des avis
    fetchReviews();
  }, []);

  // Fonction pour calculer les statistiques dynamiques à partir des vrais avis
  const calculateStats = () => {
    // Si aucun avis n'est disponible, retourner des statistiques par défaut à zéro
    if (reviews.length === 0) {
      return [
        { number: "0", label: "Clients Satisfaits", icon: UserIcon },
        { number: "0", label: "Note Moyenne", icon: StarIcon },
        { number: "0%", label: "Recommandations", icon: HeartIcon },
        { number: "5+", label: "Années d'Expérience", icon: SparklesIcon }
      ];
    }

    // Nombre total d'avis
    const totalReviews = reviews.length;
    // Calcul de la note moyenne en additionnant toutes les notes puis en divisant par le total
    const averageRating = reviews.reduce((sum, review) => sum + review.rating, 0) / totalReviews;
    // Comptage des avis avec une note de 4 ou 5 étoiles (avis positifs)
    const highRatings = reviews.filter(review => review.rating >= 4).length;
    // Calcul du taux de recommandation en pourcentage
    const recommendationRate = Math.round((highRatings / totalReviews) * 100);

    // Retourner les statistiques calculées avec les valeurs réelles
    return [
      // Nombre total de clients satisfaits
      { number: `${totalReviews}+`, label: "Clients Satisfaits", icon: UserIcon },
      // Note moyenne arrondie à une décimale
      { number: averageRating.toFixed(1), label: "Note Moyenne", icon: StarIcon },
      // Taux de recommandation en pourcentage
      { number: `${recommendationRate}%`, label: "Recommandations", icon: HeartIcon },
      // Années d'expérience (valeur fixe)
      { number: "5+", label: "Années d'Expérience", icon: SparklesIcon }
    ];
  };

  // Calcul des statistiques et stockage dans une variable
  const stats = calculateStats();

  // Fonction pour formater le nom d'utilisateur à partir de l'email ou du nom fourni
  const formatUserName = (email: string, userName?: string) => {
    // Si un nom d'utilisateur est fourni, le retourner directement
    if (userName) return userName;

    // Extraire la partie avant le '@' de l'adresse email
    const emailPart = email.split('@')[0];
    // Créer des initiales à partir des deux premiers caractères de l'email
    const initials = emailPart.length >= 2
      ? emailPart.substring(0, 2).toUpperCase()
      : emailPart.toUpperCase();

    // Capitaliser la première lettre du nom dérivé de l'email
    const capitalizedName = emailPart.charAt(0).toUpperCase() + emailPart.slice(1);

    // Retourner un objet avec le nom formaté et les initiales
    return { name: capitalizedName, initials };
  };

  // Fonction pour formater la date en texte relatif lisible (ex: "Il y a 3 jours")
  const formatDate = (dateString: string) => {
    // Créer un objet Date à partir de la chaîne ISO
    const date = new Date(dateString);
    // Obtenir la date actuelle
    const now = new Date();
    // Calculer la différence en millisecondes entre maintenant et la date de l'avis
    const diffTime = Math.abs(now.getTime() - date.getTime());
    // Convertir la différence en jours
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    // Si l'avis date d'hier
    if (diffDays === 1) return "Il y a 1 jour";
    // Si l'avis date de moins d'une semaine
    if (diffDays < 7) return `Il y a ${diffDays} jours`;
    // Si l'avis date de moins d'un mois, afficher en semaines
    if (diffDays < 30) return `Il y a ${Math.ceil(diffDays / 7)} semaine${diffDays >= 14 ? 's' : ''}`;
    // Si l'avis date de moins d'un an, afficher en mois
    if (diffDays < 365) return `Il y a ${Math.ceil(diffDays / 30)} mois`;
    // Sinon, afficher la date complète au format français
    return date.toLocaleDateString('fr-FR');
  };

  // Animation variants identiques à la page d'accueil - animation d'apparition du bas vers le haut
  const fadeInUp = {
    // État initial : invisible et décalé de 60px vers le bas
    initial: { opacity: 0, y: 60 },
    // État final : visible et en position normale
    animate: { opacity: 1, y: 0 },
    // Configuration de la transition
    transition: { duration: 0.6, ease: "easeOut" }
  };

  // Configuration de l'animation échelonnée pour les éléments enfants
  const stagger = {
    animate: {
      transition: {
        // Délai de 0.1s entre chaque animation d'élément enfant
        staggerChildren: 0.1
      }
    }
  };

  // Rendu principal de la page Témoignages
  return (
    // Conteneur principal avec hauteur minimale plein écran et dégradé de fond
    <div className="min-h-screen bg-gradient-to-b from-white via-gray-50 to-white">

      {/* Section héro avec le même style que la page d'accueil */}
      <section className="relative min-h-[80vh] flex items-center justify-center overflow-hidden">
        {/* Arrière-plan décoratif avec dégradé subtil */}
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-secondary/5"></div>
        {/* Cercle décoratif flou en haut à gauche */}
        <div className="absolute top-20 left-10 w-32 h-32 bg-primary/10 rounded-full blur-3xl"></div>
        {/* Cercle décoratif flou en bas à droite */}
        <div className="absolute bottom-20 right-10 w-40 h-40 bg-secondary/10 rounded-full blur-3xl"></div>

        {/* Conteneur du contenu héro centré */}
        <div className="relative max-w-4xl mx-auto px-4 text-center">
          {/* Animation échelonnée pour les éléments du héro */}
          <motion.div
            initial="initial"
            animate="animate"
            variants={stagger}
          >
            {/* Animation d'apparition du bas vers le haut pour le contenu */}
            <motion.div variants={fadeInUp}>
              {/* Badge décoratif avec icône de coeur */}
              <Badge className="mb-6 px-4 py-2 bg-primary/10 text-primary border-primary/20 hover:bg-primary/20 hover:border-primary/30 transition-all duration-300">
                <HeartIcon className="w-4 h-4 mr-2" />
                Témoignages Clients
              </Badge>
              {/* Titre principal avec dégradé de couleurs sur le texte */}
              <h1 className="text-5xl md:text-6xl lg:text-7xl font-serif font-bold text-gray-900 leading-tight">
                {/* Première ligne avec effet dégradé */}
                <span className="bg-gradient-to-r from-primary via-primary-dark to-secondary bg-clip-text text-transparent">
                  Ils Nous Ont Fait
                </span>
                {/* Deuxième ligne en couleur secondaire */}
                <span className="block text-secondary">Confiance</span>
              </h1>
              {/* Sous-titre descriptif avec texte mis en valeur */}
              <p className="text-xl lg:text-2xl text-gray-600 mt-6 font-light max-w-2xl mx-auto leading-relaxed">
                Découvrez les avis authentiques de nos clients sur leur
                {/* Texte mis en valeur en couleur primaire */}
                <span className="text-primary font-medium"> expérience premium </span>
                dans notre salon
              </p>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Section des statistiques avec style premium et données dynamiques */}
      <section className="py-20 bg-white">
        {/* Conteneur centré avec largeur maximale */}
        <div className="max-w-6xl mx-auto px-4">
          {/* Animation d'apparition au défilement pour le titre de section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            {/* Badge décoratif avec icône d'étoiles */}
            <Badge className="mb-4 bg-secondary/10 text-secondary border-secondary/30">
              <SparklesIcon className="w-4 h-4 mr-2" />
              Satisfaction Client
            </Badge>
            {/* Titre de la section statistiques */}
            <h2 className="text-4xl md:text-5xl font-serif font-bold mb-6 text-gray-900">
              Excellence en
              <span className="block text-secondary">Chiffres</span>
            </h2>
          </motion.div>

          {/* Grille des cartes de statistiques avec animation échelonnée */}
          <motion.div
            initial="initial"
            whileInView="animate"
            variants={stagger}
            viewport={{ once: true }}
            className="grid grid-cols-2 md:grid-cols-4 gap-8"
          >
            {/* Boucle sur chaque statistique */}
            {stats.map((stat, index) => {
              // Extraction du composant icône pour un usage dynamique
              const Icon = stat.icon;
              return (
                // Carte animée pour chaque statistique
                <motion.div
                  key={stat.label}
                  variants={fadeInUp}
                  className="text-center group"
                >
                  {/* Carte premium avec ombre et effet d'élévation au survol */}
                  <Card className="card-premium border-gray-200 hover-lift bg-white hover:bg-gray-50 transition-all duration-500 shadow-lg hover:shadow-xl">
                    <CardContent className="p-6">
                      {/* Conteneur circulaire de l'icône avec dégradé de fond */}
                      <div className="w-16 h-16 bg-gradient-to-br from-primary/10 to-secondary/10 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:from-primary/20 group-hover:to-secondary/20 transition-all duration-300 shadow-md">
                        {/* Icône de la statistique avec changement de couleur au survol */}
                        <Icon className="w-8 h-8 text-primary group-hover:text-primary-dark transition-colors duration-300" />
                      </div>
                      {/* Valeur numérique avec dégradé de couleur */}
                      <div className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent mb-2">
                        {stat.number}
                      </div>
                      {/* Libellé de la statistique */}
                      <div className="text-gray-700 font-medium group-hover:text-gray-900 transition-colors duration-300">
                        {stat.label}
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </motion.div>
        </div>
      </section>

      {/* Section de la grille des témoignages avec données dynamiques */}
      <section className="py-20 bg-gray-50">
        {/* Conteneur centré avec largeur maximale */}
        <div className="max-w-7xl mx-auto px-4">
          {/* Animation d'apparition au défilement pour le titre de section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            {/* Badge décoratif avec icône d'utilisateur */}
            <Badge className="mb-4 bg-secondary/10 text-secondary border-secondary/30">
              <UserIcon className="w-4 h-4 mr-2" />
              Avis Vérifiés
            </Badge>
            {/* Titre de la section des avis */}
            <h2 className="text-4xl md:text-5xl font-serif font-bold mb-6 text-gray-900">
              Ce Que Disent Nos
              <span className="block text-secondary">Clients</span>
            </h2>
            {/* Sous-titre dynamique selon le nombre d'avis chargés */}
            <p className="text-xl text-gray-600 max-w-2xl mx-auto leading-relaxed">
              {reviews.length > 0
                ? `${reviews.length} avis authentiques de nos clients satisfaits`
                : "Chaque avis compte et nous motive à toujours offrir le meilleur service"
              }
            </p>
          </motion.div>

          {/* État de chargement : affichage d'un spinner pendant le chargement des avis */}
          {loading && (
            <div className="flex justify-center items-center py-20">
              {/* Spinner animé avec bordure secondaire */}
              <div className="animate-spin rounded-full h-12 w-12 border-4 border-secondary border-t-transparent"></div>
              {/* Texte accompagnant le spinner */}
              <span className="ml-3 text-gray-600">Chargement des avis...</span>
            </div>
          )}

          {/* État d'erreur : affiché si le chargement des avis a échoué */}
          {error && (
            <div className="text-center py-20">
              {/* Icône de coeur rouge dans un cercle pour signaler l'erreur */}
              <div className="inline-flex items-center justify-center w-16 h-16 bg-red-100 rounded-full mb-4">
                <HeartIcon className="w-8 h-8 text-red-500" />
              </div>
              {/* Titre de l'erreur */}
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Erreur de chargement</h3>
              {/* Message d'erreur détaillé */}
              <p className="text-gray-600 mb-6">{error}</p>
              {/* Bouton pour recharger la page et réessayer */}
              <Button
                onClick={() => window.location.reload()}
                className="btn-gold"
              >
                Réessayer
              </Button>
            </div>
          )}

          {/* État vide : affiché quand le chargement est terminé sans erreur mais sans avis */}
          {!loading && !error && reviews.length === 0 && (
            <div className="text-center py-20">
              {/* Icône de coeur grise dans un cercle pour l'état vide */}
              <div className="inline-flex items-center justify-center w-16 h-16 bg-gray-100 rounded-full mb-4">
                <HeartIcon className="w-8 h-8 text-gray-400" />
              </div>
              {/* Message indiquant qu'aucun avis n'existe encore */}
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Aucun avis pour le moment</h3>
              {/* Invitation à être le premier à laisser un avis */}
              <p className="text-gray-600 mb-6">Soyez le premier à partager votre expérience !</p>
              {/* Bouton de réservation pour encourager l'action */}
              <Button asChild className="btn-gold">
                <Link href="/booking">
                  Réserver Maintenant
                </Link>
              </Button>
            </div>
          )}

          {/* Grille des avis : affichée quand des avis sont disponibles */}
          {!loading && !error && reviews.length > 0 && (
            // Grille responsive avec animation échelonnée
            <motion.div
              initial="initial"
              whileInView="animate"
              variants={stagger}
              viewport={{ once: true }}
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
            >
              {/* Boucle sur chaque avis client */}
              {reviews.map((review, index) => {
                // Formater le nom de l'utilisateur à partir de son email ou nom
                const userInfo = formatUserName(review.userEmail, review.userName);
                // Extraire le nom d'affichage (chaîne simple ou propriété name de l'objet)
                const displayName = typeof userInfo === 'string' ? userInfo : userInfo.name;
                // Extraire les initiales (depuis l'objet ou les 2 premiers caractères du nom)
                const initials = typeof userInfo === 'object' ? userInfo.initials : userInfo.substring(0, 2).toUpperCase();

                return (
                  // Conteneur animé pour chaque carte d'avis
                  <motion.div
                    key={review._id}
                    variants={fadeInUp}
                  >
                    {/* Carte premium pour l'avis avec effet d'élévation au survol */}
                    <Card className="card-premium border-gray-200 hover-lift h-full bg-white hover:bg-gray-50 transition-all duration-500 shadow-lg hover:shadow-xl">
                      <CardHeader>
                        {/* En-tête de la carte avec avatar, nom, date et étoiles */}
                        <div className="flex items-start justify-between mb-4">
                          {/* Section avatar et informations utilisateur */}
                          <div className="flex items-center space-x-3">
                            {/* Avatar avec initiales dans un cercle dégradé */}
                            <div className="w-12 h-12 bg-gradient-to-br from-primary/15 to-secondary/15 rounded-full flex items-center justify-center shadow-md border border-gray-100">
                              {/* Initiales de l'utilisateur */}
                              <span className="text-primary font-semibold text-sm">
                                {initials}
                              </span>
                            </div>
                            <div>
                              {/* Nom d'affichage de l'utilisateur */}
                              <CardTitle className="text-gray-900 text-lg font-semibold">
                                {displayName}
                              </CardTitle>
                              {/* Date relative de l'avis (ex: "Il y a 3 jours") */}
                              <CardDescription className="text-gray-500 text-sm">
                                {formatDate(review.createdAt)}
                              </CardDescription>
                            </div>
                          </div>
                          {/* Affichage des étoiles de notation (5 étoiles) */}
                          <div className="flex space-x-1">
                            {/* Boucle pour afficher 5 étoiles */}
                            {[...Array(5)].map((_, i) => (
                              <StarIcon
                                key={i}
                                // Couleur jaune remplie pour les étoiles attribuées, grise pour les autres
                                className={`w-4 h-4 ${
                                  i < review.rating
                                    ? 'text-yellow-400 fill-current drop-shadow-sm'
                                    : 'text-gray-300'
                                }`}
                              />
                            ))}
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent>
                        {/* Section du commentaire avec icône de guillemets */}
                        <div className="relative">
                          {/* Icône de guillemets décorative en arrière-plan */}
                          <QuoteIcon className="w-8 h-8 text-primary/20 absolute -top-2 -left-2" />
                          {/* Texte du commentaire de l'avis */}
                          <p className="text-gray-700 leading-relaxed mb-4 pl-6 text-sm">
                            {review.comment}
                          </p>
                        </div>
                        {/* Badge du nom du service si disponible */}
                        {review.serviceName && (
                          // Séparateur et badge du service en bas de la carte
                          <div className="mt-4 pt-4 border-t border-gray-100">
                            <Badge className="bg-gradient-to-r from-primary/10 to-secondary/10 text-primary border-primary/20 hover:from-primary/20 hover:to-secondary/20 transition-all duration-300 text-xs">
                              {review.serviceName}
                            </Badge>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  </motion.div>
                );
              })}
            </motion.div>
          )}
        </div>
      </section>

      {/* Section d'appel à l'action (CTA) en bas de page */}
      <section className="py-20 bg-white">
        {/* Conteneur centré avec largeur maximale */}
        <div className="max-w-4xl mx-auto px-4 text-center">
          {/* Animation d'apparition au défilement */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
          >
            {/* Badge décoratif avec icône de calendrier */}
            <Badge className="mb-6 bg-secondary/10 text-secondary border-secondary/30">
              <CalendarDaysIcon className="w-4 h-4 mr-2" />
              Rejoignez-nous
            </Badge>
            {/* Titre de la section CTA */}
            <h2 className="text-4xl md:text-5xl font-serif font-bold mb-6 text-gray-900">
              À Votre Tour de Vivre
              <span className="block text-secondary">l'Excellence</span>
            </h2>
            {/* Texte d'accroche invitant à rejoindre les clients satisfaits */}
            <p className="text-xl text-gray-600 mb-8 leading-relaxed max-w-2xl mx-auto">
              Rejoignez nos clients satisfaits et découvrez pourquoi nous sommes le salon de référence
            </p>

            {/* Conteneur des boutons CTA centrés */}
            <div className="flex flex-wrap justify-center gap-6">
              {/* Bouton premium principal pour réserver */}
              <PremiumButton
                variant="primary"
                icon={CalendarDaysIcon}
                href="/booking"
                size="lg"
              >
                Réserver Maintenant
              </PremiumButton>

              {/* Bouton premium secondaire pour contacter le salon */}
              <PremiumButton
                variant="outline"
                href="/contact"
                size="lg"
              >
                Nous Contacter
              </PremiumButton>
            </div>

            {/* Mini aperçu des témoignages : affiche les 3 derniers avis en cartes compactes */}
            {!loading && reviews.length >= 3 && (
              // Grille de 3 mini-cartes de témoignages
              <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Boucle sur les 3 premiers avis */}
                {reviews.slice(0, 3).map((review, index) => {
                  // Formater le nom de l'utilisateur
                  const userInfo = formatUserName(review.userEmail, review.userName);
                  // Extraire le nom d'affichage
                  const displayName = typeof userInfo === 'string' ? userInfo : userInfo.name;

                  return (
                    // Conteneur animé pour chaque mini-carte
                    <motion.div
                      key={`mini-${review._id}`}
                      initial={{ opacity: 0, y: 20 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.5, delay: index * 0.1 }}
                      viewport={{ once: true }}
                      className="group"
                    >
                      {/* Mini-carte premium avec effet d'élévation */}
                      <Card className="card-premium border-gray-200 hover-lift bg-white hover:bg-gray-50 transition-all duration-500 shadow-lg hover:shadow-xl">
                        <CardContent className="p-6 text-center">
                          {/* Affichage des étoiles du nombre correspondant à la note */}
                          <div className="flex justify-center space-x-1 mb-3">
                            {[...Array(review.rating)].map((_, i) => (
                              <StarIcon key={i} className="w-4 h-4 text-yellow-400 fill-current drop-shadow-sm" />
                            ))}
                          </div>
                          {/* Commentaire tronqué à 3 lignes maximum */}
                          <p className="text-gray-700 text-sm mb-3 line-clamp-3">
                            "{review.comment}"
                          </p>
                          {/* Nom de l'auteur de l'avis */}
                          <p className="text-primary font-semibold text-sm">
                            - {displayName}
                          </p>
                        </CardContent>
                      </Card>
                    </motion.div>
                  );
                })}
              </div>
            )}
          </motion.div>
        </div>
      </section>
    </div>
  );
}
