// Directive Next.js indiquant que ce composant s'exécute côté client (navigateur)
'use client';

// Importation du hook useSession pour accéder à la session utilisateur NextAuth
import { useSession } from 'next-auth/react';
// Importation du composant Image optimisé de Next.js
import Image from 'next/image';
// Importation du composant Link pour la navigation sans rechargement de page
import Link from 'next/link';
// Importation du composant motion de framer-motion pour les animations
import { motion } from 'framer-motion';
// Importation des hooks useState et useEffect pour l'état local et les effets
import { useState, useEffect } from 'react';
// Importation du composant FeaturedTestimonials pour afficher les avis en vedette
import FeaturedTestimonials from "@/app/components/home/FeaturedTestimonials";
// Importation des informations du salon (nom, adresse, etc.)
import { salonInfo } from '@/app/lib/config/info';
// Importation des icônes Heroicons utilisées dans la page d'accueil
import {
  ScissorsIcon,      // Icône de ciseaux pour les services
  ClockIcon,         // Icône d'horloge pour la durée
  SparklesIcon,      // Icône d'étincelles pour les produits premium
  UserGroupIcon,     // Icône de groupe pour les clients/équipe
  StarIcon,          // Icône d'étoile pour les notes
  PhoneIcon,         // Icône de téléphone pour le contact
  EnvelopeIcon,      // Icône d'enveloppe pour l'email
  MapPinIcon,        // Icône de localisation pour l'adresse
  ArrowRightIcon,    // Icône de flèche droite pour les boutons
  CheckIcon,         // Icône de validation pour les points forts
  PlayIcon,          // Icône de lecture pour la galerie
  CalendarDaysIcon,  // Icône de calendrier pour la réservation
  TrophyIcon,        // Icône de trophée pour l'expérience
  HeartIcon          // Icône de coeur pour le service personnalisé
} from '@heroicons/react/24/outline';
// Importation du composant Button de shadcn/ui
import { Button } from "@/components/ui/button";
// Importation des composants Card de shadcn/ui pour les cartes de services
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
// Importation du composant Badge de shadcn/ui pour les étiquettes
import { Badge } from "@/components/ui/badge";

// Interface TypeScript pour les services provenant de la base de données MongoDB
interface ServiceType {
  // Identifiant unique MongoDB du service
  _id: string;
  // Nom du service (ex: "Coupe Homme")
  name: string;
  // Description détaillée du service
  description: string;
  // Prix du service en euros
  price: number;
  // Durée du service en minutes
  duration: number;
  // Points de fidélité gagnés par le client
  points: number;
  // Indique si le service est actuellement disponible
  isActive: boolean;
  // Date de création du service
  createdAt: string;
  // Date de dernière modification du service
  updatedAt: string;
}

// Interface TypeScript pour les props du composant HomeContent
interface HomeContentProps {
  // Tableau de services récupérés depuis la base de données
  services: ServiceType[];
}

// Exportation par défaut du composant HomeContent (contenu principal de la page d'accueil)
export default function HomeContent({ services }: HomeContentProps) {
  // Récupération de la session utilisateur pour adapter l'interface (connecté ou non)
  const { data: session } = useSession();
  // État pour l'index de l'image actuellement affichée dans le carousel hero
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  // État pour contrôler la visibilité et déclencher les animations d'apparition
  const [isVisible, setIsVisible] = useState(false);

  // Effet pour déclencher l'animation d'apparition au montage du composant
  useEffect(() => {
    // Rendre visible pour lancer les animations
    setIsVisible(true);
  }, []); // Tableau de dépendances vide : une seule exécution au montage

  // Fonction pour convertir les services de la base de données vers le format d'affichage
  const formatServicesForDisplay = (dbServices: ServiceType[]) => {
    // Mapping des noms de services vers leurs icônes emoji correspondantes
    const serviceIcons: { [key: string]: string } = {
      'Coupe Signature Homme': '✂️',
      'Coupe & Style Femme': '💇‍♀️',
      'Coupe Homme': '✂️',
      'Coupe Femme': '💇‍♀️',
      'Coloration d\'Exception': '🎨',
      'Coloration': '🎨',
      'Balayage Artistique': '✨',
      'Balayage': '✨'
    };

    // Liste des noms de services considérés comme populaires (étiquette spéciale)
    const popularServices = ['Coupe & Style Femme', 'Coupe Femme'];

    // Transformation des services de la BDD vers le format d'affichage
    return dbServices
      // Filtrage pour ne garder que les services actifs
      .filter(service => service.isActive)
      // Transformation de chaque service en objet d'affichage
      .map(service => ({
        // Identifiant du service
        id: service._id,
        // Nom du service
        name: service.name,
        // Description du service
        description: service.description,
        // Prix formaté avec le symbole euro
        price: `${service.price}€`,
        // Durée formatée avec l'unité "min"
        duration: `${service.duration} min`,
        // Icône emoji du service, ciseaux par défaut si non trouvée dans le mapping
        icon: serviceIcons[service.name] || '✂️',
        // Booléen indiquant si le service est populaire
        popular: popularServices.includes(service.name),
        // Liste des caractéristiques communes à tous les services
        features: [
          "Service personnalisé",
          "Produits professionnels",
          "Expertise garantie"
        ]
      }));
  };

  // Formatage des services pour l'affichage dans les cartes
  const displayServices = formatServicesForDisplay(services);

  // Statistiques du salon affichées dans la section dédiée
  const stats = [
    // Nombre de clients satisfaits avec icône de groupe
    { label: "Clients Satisfaits", value: "800+", icon: UserGroupIcon },
    // Années d'expérience avec icône de trophée
    { label: "Années d'Expérience", value: "5+", icon: TrophyIcon },
    // Nombre de services réalisés avec icône de ciseaux
    { label: "Services Réalisés", value: "1000+", icon: ScissorsIcon },
    // Note moyenne avec icône d'étoile
    { label: "Note Moyenne", value: "4.9/5", icon: StarIcon }
  ];

  // Points forts du salon affichés dans la section "Pourquoi nous choisir"
  const features = [
    {
      // Titre du point fort
      title: "Expertise Reconnue",
      // Description du point fort
      description: "15 années d'expérience dans la coiffure haut de gamme",
      // Icône associée
      icon: TrophyIcon
    },
    {
      title: "Produits Premium",
      description: "Seulement les meilleures marques professionnelles",
      icon: SparklesIcon
    },
    {
      title: "Service Personnalisé",
      description: "Chaque client bénéficie d'un service sur mesure",
      icon: HeartIcon
    },
    {
      title: "Équipe Experte",
      description: "Coiffeurs formés aux dernières tendances",
      icon: UserGroupIcon
    }
  ];

  // Tableau des images pour le carousel de la section hero
  const heroImages = [
    "/images/barber.jpg",
    "/images/salon-2.jpg",
    "/images/salon-3.jpg"
  ];

  // Configuration de l'animation "apparition vers le haut" (fadeInUp)
  const fadeInUp = {
    // État initial : invisible et décalé de 60px vers le bas
    initial: { opacity: 0, y: 60 },
    // État final : visible et à sa position normale
    animate: { opacity: 1, y: 0 },
    // Durée de 0.6 seconde avec courbe d'accélération douce
    transition: { duration: 0.6, ease: "easeOut" }
  };

  // Configuration de l'animation échelonnée (stagger) pour les éléments enfants
  const stagger = {
    animate: {
      transition: {
        // Délai de 0.1 seconde entre chaque enfant
        staggerChildren: 0.1
      }
    }
  };

  // Rendu du composant principal
  return (
    // Conteneur principal avec hauteur minimale plein écran et dégradé de fond
    <div className="min-h-screen bg-gradient-to-b from-white via-gray-50 to-white">

      {/* ==================== Section Hero Premium ==================== */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
        {/* Arrière-plan décoratif avec dégradé subtil */}
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-secondary/5"></div>
        {/* Cercle décoratif flou en haut à gauche */}
        <div className="absolute top-20 left-10 w-32 h-32 bg-primary/10 rounded-full blur-3xl"></div>
        {/* Cercle décoratif flou en bas à droite */}
        <div className="absolute bottom-20 right-10 w-40 h-40 bg-secondary/10 rounded-full blur-3xl"></div>

        {/* Conteneur central avec largeur maximale et paddings responsifs */}
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          {/* Grille à 2 colonnes sur desktop, 1 colonne sur mobile */}
          <div className="grid lg:grid-cols-2 gap-16 items-center">

            {/* ===== Colonne gauche : Contenu textuel ===== */}
            <motion.div
              // Utilisation de l'état "initial" comme point de départ
              initial="initial"
              // Animation conditionnelle selon la visibilité
              animate={isVisible ? "animate" : "initial"}
              // Application de l'animation échelonnée aux enfants
              variants={stagger}
              // Centrage du texte sur mobile, alignement à gauche sur desktop
              className="text-center lg:text-left"
            >
              {/* Sous-section du titre avec badge et heading principal */}
              <motion.div variants={fadeInUp} className="mb-6">
                {/* Badge "Salon Haut de Gamme" avec styles premium */}
                <Badge className="mb-4 px-4 py-2 bg-primary/10 text-primary border-primary/20 hover:bg-primary/20 hover:border-primary/30 transition-all duration-300">
                  ✨ Salon de Coiffure Haut de Gamme
                </Badge>
                {/* Titre principal H1 avec dégradé de texte */}
                <h1 className="text-5xl lg:text-7xl font-serif font-bold text-gray-900 leading-tight">
                  {/* Nom du salon avec effet de dégradé de couleur sur le texte */}
                  <span className="bg-gradient-to-r from-primary via-primary-dark to-secondary bg-clip-text text-transparent">
                    {salonInfo.name}
                  </span>
                </h1>
                {/* Description du salon sous le titre */}
                <p className="text-xl lg:text-2xl text-gray-600 mt-6 font-light">
                  Révélez votre style unique dans notre salon parisien où
                  {/* Mise en avant de "l'art de la coiffure" en couleur primaire */}
                  <span className="text-primary font-medium"> l'art de la coiffure </span>
                  rencontre l'excellence.
                </p>
              </motion.div>

              {/* Sous-section des points de vente avec icônes de validation */}
              <motion.div variants={fadeInUp} className="mb-8">
                {/* Liste horizontale des avantages avec icônes vertes */}
                <div className="flex flex-wrap justify-center lg:justify-start gap-4 text-sm text-gray-600">
                  {/* Avantage 1 : Consultation personnalisée */}
                  <div className="flex items-center space-x-2">
                    <CheckIcon className="w-5 h-5 text-green-500" />
                    <span>Consultation personnalisée</span>
                  </div>
                  {/* Avantage 2 : Produits premium */}
                  <div className="flex items-center space-x-2">
                    <CheckIcon className="w-5 h-5 text-green-500" />
                    <span>Produits premium exclusifs</span>
                  </div>
                  {/* Avantage 3 : Expertise reconnue */}
                  <div className="flex items-center space-x-2">
                    <CheckIcon className="w-5 h-5 text-green-500" />
                    <span>Expertise reconnue depuis 15 ans</span>
                  </div>
                </div>
              </motion.div>

              {/* Sous-section des boutons d'action (CTA) */}
              <motion.div variants={fadeInUp} className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
                {/* Lien vers la réservation : redirige vers signin si non connecté */}
                <Link href={session ? "/booking" : "/auth/signin?callbackUrl=/booking"}>
                  {/* Bouton principal de réservation avec dégradé et effets de survol */}
                  <Button size="lg" className="bg-gradient-to-r from-primary to-primary-dark hover:from-primary-dark hover:to-primary text-white px-8 py-4 rounded-full text-lg font-semibold shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:scale-105">
                    {/* Icône de calendrier */}
                    <CalendarDaysIcon className="w-6 h-6 mr-2" />
                    Réserver Maintenant
                  </Button>
                </Link>
                {/* Lien vers la galerie de réalisations */}
                <Link href="/gallery">
                  {/* Bouton secondaire avec bordure pour accéder à la galerie */}
                  <Button variant="outline" size="lg" className="border-2 border-gray-300 hover:border-primary text-gray-700 hover:text-primary px-8 py-4 rounded-full text-lg font-semibold transition-all duration-300">
                    {/* Icône de lecture (play) */}
                    <PlayIcon className="w-6 h-6 mr-2" />
                    Découvrir notre galerie
                 </Button>
                </Link>
              </motion.div>

              {/* Sous-section des avis clients en vedette dans le hero */}
              <motion.div variants={fadeInUp} className="mt-12 p-6 bg-white/50 backdrop-blur-sm rounded-2xl border border-gray-200">
                {/* Ligne d'étoiles et note moyenne */}
                <div className="flex items-center justify-center lg:justify-start space-x-2 mb-3">
                  {/* Affichage de 5 étoiles jaunes */}
                  <div className="flex space-x-1">
                    {[...Array(5)].map((_, i) => (
                      <StarIcon key={i} className="w-5 h-5 text-yellow-400 fill-current" />
                    ))}
                  </div>
                  {/* Texte de la note moyenne */}
                  <span className="text-gray-600 font-medium">4.9/5 (500+ avis)</span>
                </div>
                {/* Citation d'un avis client */}
                <p className="text-gray-700 italic">
                  "Une expérience exceptionnelle ! L'équipe est incroyablement talentueuse."
                </p>
                {/* Attribution de la citation */}
                <p className="text-sm text-gray-500 mt-2">— Marie L., cliente depuis 3 ans</p>
              </motion.div>
            </motion.div>

            {/* ===== Colonne droite : Section visuelle (image hero) ===== */}
            <motion.div
              // Animation d'entrée : apparition avec zoom
              initial={{ opacity: 0, scale: 0.8 }}
              // État final conditionnel selon la visibilité
              animate={isVisible ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.8 }}
              // Durée de 0.8 seconde pour une animation fluide
              transition={{ duration: 0.8, ease: "easeOut" }}
              // Position relative pour le positionnement des éléments internes
              className="relative"
            >
              {/* Conteneur de l'image principale avec coins arrondis et ombre */}
              <div className="relative w-full h-[700px] rounded-3xl overflow-hidden shadow-2xl">
                {/* Dégradé en superposition sur l'image pour un effet visuel */}
                <div className="absolute inset-0 bg-gradient-to-tr from-primary/20 to-transparent z-10"></div>
                {/* Image principale du hero optimisée avec Next.js Image */}
                <Image
                  // Source de l'image hero
                  src="/images/hero-accueil.jpg"
                  // Texte alternatif pour l'accessibilité
                  alt={`${salonInfo.name} - Tresses et coiffures premium`}
                  // Remplissage complet du conteneur
                  fill
                  // Adaptation de l'image en mode couverture
                  className="object-cover"
                  // Chargement prioritaire (pas de lazy loading)
                  priority
                  // Utilisation d'un placeholder flou pendant le chargement
                  placeholder="blur"
                  // Image de placeholder encodée en base64 (image très petite et floue)
                  blurDataURL="data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAABAAEDASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAv/xAAUEAEAAAAAAAAAAAAAAAAAAAAA/8QAFQEBAQAAAAAAAAAAAAAAAAAAAAX/xAAUEQEAAAAAAAAAAAAAAAAAAAAA/9oADAMBAAIRAxEAPwCdABmX/9k="
                />

                {/* Overlay avec les informations d'ouverture en bas de l'image */}
                <div className="absolute bottom-6 left-6 right-6 z-20">
                  {/* Carte blanche semi-transparente avec flou de fond */}
                  <div className="bg-white/90 backdrop-blur-md rounded-2xl p-6">
                    {/* Conteneur flex pour les infos d'ouverture et l'adresse */}
                    <div className="flex items-center justify-between">
                      <div>
                        {/* Fonction auto-invoquée (IIFE) pour calculer l'état d'ouverture */}
                        {(() => {
                          // Récupération de la date et heure actuelles
                          const now = new Date();
                          // Extraction de l'heure actuelle
                          const currentHour = now.getHours();
                          // Extraction des minutes actuelles
                          const currentMinutes = now.getMinutes();
                          // Conversion en heure décimale pour la comparaison
                          const currentTime = currentHour + currentMinutes/60;

                          // Vérification si le salon est ouvert (entre 9h et 19h)
                          const isOpen = currentTime >= 9 && currentTime <= 19;

                          // Rendu conditionnel selon l'état d'ouverture
                          return (
                            <>
                              {/* Titre indiquant si le salon est ouvert ou fermé avec couleur adaptée */}
                              <h3 className={`text-lg font-semibold flex items-center gap-2 ${isOpen ? 'text-green-600' : 'text-red-600'}`}>
                                {isOpen ? (
                                  <>
                                    {/* Message quand le salon est ouvert */}
                                    Ouvert actuellement
                                    <span role="img" aria-label="happy">😊</span>
                                  </>
                                ) : (
                                  <>
                                    {/* Message quand le salon est fermé */}
                                    Fermé actuellement
                                    <span role="img" aria-label="sad">😔</span>
                                  </>
                                )}
                              </h3>
                              {/* Horaires d'ouverture et heure actuelle */}
                              <p className="text-gray-600">
                                9h00 - 19h00
                                {/* Affichage de l'heure actuelle entre parenthèses */}
                                <span className="text-sm ml-2">
                                  {`(${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')})`}
                                </span>
                              </p>
                            </>
                          )
                        })()}
                      </div>
                      {/* Adresse du salon alignée à droite */}
                      <div className="text-right">
                        <p className="text-sm text-gray-500">{salonInfo.address}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Élément décoratif : cercle flou doré en haut à droite */}
              <div className="absolute -top-4 -right-4 w-24 h-24 bg-secondary/20 rounded-full blur-xl"></div>
              {/* Élément décoratif : cercle flou primaire en bas à gauche */}
              <div className="absolute -bottom-4 -left-4 w-32 h-32 bg-primary/20 rounded-full blur-xl"></div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ==================== Section Statistiques ==================== */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Conteneur animé avec animation échelonnée pour les statistiques */}
          <motion.div
            initial="initial"
            // Animation déclenchée quand l'élément entre dans le viewport
            whileInView="animate"
            // Ne déclencher l'animation qu'une seule fois
            viewport={{ once: true }}
            variants={stagger}
            // Grille : 2 colonnes mobile, 4 colonnes desktop
            className="grid grid-cols-2 lg:grid-cols-4 gap-8"
          >
            {/* Itération sur chaque statistique */}
            {stats.map((stat, index) => {
              // Extraction du composant icône de la statistique
              const IconComponent = stat.icon;
              return (
                // Carte de statistique individuelle avec animation fadeInUp
                <motion.div
                  key={stat.label}
                  variants={fadeInUp}
                  className="text-center group"
                >
                  {/* Cercle contenant l'icône avec dégradé et effet de zoom au survol */}
                  <div className="w-16 h-16 bg-gradient-to-br from-primary to-primary-dark rounded-full flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform duration-300">
                    {/* Icône blanche de la statistique */}
                    <IconComponent className="w-8 h-8 text-white" />
                  </div>
                  {/* Valeur de la statistique en grand et gras */}
                  <div className="text-3xl lg:text-4xl font-bold text-gray-900 mb-2">{stat.value}</div>
                  {/* Label de la statistique */}
                  <div className="text-gray-600 font-medium">{stat.label}</div>
                </motion.div>
              );
            })}
          </motion.div>
        </div>
      </section>

      {/* ==================== Section Services Premium ==================== */}
      <section id="services" className="py-20 bg-gradient-to-b from-gray-50 to-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* En-tête de la section avec animation */}
          <motion.div
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
            variants={fadeInUp}
            className="text-center mb-16"
          >
            {/* Badge "Services Premium" */}
            <Badge className="mb-4 px-4 py-2 bg-secondary/10 text-secondary border-secondary/20 hover:bg-secondary/20 hover:border-secondary/30 transition-all duration-300">
              💎 Services Premium
            </Badge>
            {/* Titre de la section services */}
            <h2 className="text-4xl lg:text-5xl font-serif font-bold text-gray-900 mb-6">
              Nos Services d'Exception
            </h2>
            {/* Description de la section services */}
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Découvrez notre gamme complète de services haut de gamme,
              conçus pour révéler votre beauté naturelle avec expertise et raffinement.
            </p>
          </motion.div>

          {/* Grille des cartes de services avec animation échelonnée */}
          <motion.div
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
            variants={stagger}
            // Grille responsive : 1 colonne mobile, 2 tablette, 4 desktop
            className="grid md:grid-cols-2 lg:grid-cols-4 gap-8"
          >
            {/* Affichage conditionnel : services disponibles ou message vide */}
            {displayServices.length > 0 ? (
              // Itération sur chaque service formaté pour l'affichage
              displayServices.map((service, index) => (
                // Conteneur animé pour chaque carte de service
                <motion.div key={service.id} variants={fadeInUp}>
                  {/* Carte de service avec effets de survol et transparence */}
                  <Card className="h-full group hover:shadow-2xl transition-all duration-500 border-0 bg-white/80 backdrop-blur-sm hover:bg-white">
                    {/* En-tête de la carte avec icône et titre */}
                    <CardHeader className="text-center pb-4">
                      {/* Badge "Populaire" affiché uniquement pour les services populaires */}
                      {service.popular && (
                        <Badge className="w-fit mx-auto mb-3 bg-gradient-to-r from-primary to-secondary text-white">
                          ⭐ Populaire
                        </Badge>
                      )}
                      {/* Icône emoji du service avec effet de zoom au survol */}
                      <div className="text-4xl mb-4 transform group-hover:scale-110 transition-transform duration-300">
                        {service.icon}
                      </div>
                      {/* Titre du service avec changement de couleur au survol */}
                      <CardTitle className="text-xl font-semibold text-gray-900 group-hover:text-primary transition-colors">
                        {service.name}
                      </CardTitle>
                      {/* Description du service */}
                      <CardDescription className="text-gray-600 leading-relaxed">
                        {service.description}
                      </CardDescription>
                    </CardHeader>
                    {/* Contenu de la carte avec caractéristiques, prix et bouton */}
                    <CardContent className="pt-0">
                      {/* Liste des caractéristiques du service */}
                      <div className="space-y-3 mb-6">
                        {service.features.map((feature, idx) => (
                          // Chaque caractéristique avec icône de validation verte
                          <div key={idx} className="flex items-center space-x-2 text-sm text-gray-600">
                            <CheckIcon className="w-4 h-4 text-green-500 flex-shrink-0" />
                            <span>{feature}</span>
                          </div>
                        ))}
                      </div>
                      {/* Conteneur du prix et de la durée */}
                      <div className="flex justify-between items-center mb-4">
                        <div>
                          {/* Prix du service en grand et couleur primaire */}
                          <div className="text-2xl font-bold text-primary">{service.price}</div>
                          {/* Durée du service avec icône d'horloge */}
                          <div className="text-sm text-gray-500 flex items-center">
                            <ClockIcon className="w-4 h-4 mr-1" />
                            {service.duration}
                          </div>
                        </div>
                      </div>
                      {/* Bouton de réservation avec dégradé et lien conditionnel */}
                      <Button
                        className="w-full bg-gradient-to-r from-primary to-primary-dark hover:from-primary-dark hover:to-primary text-white rounded-full group-hover:shadow-lg transition-all duration-300"
                        // Le bouton agit comme un conteneur pour le lien enfant
                        asChild
                      >
                        {/* Lien de réservation : redirige vers signin si non connecté */}
                        <Link href={session ? "/booking" : "/auth/signin?callbackUrl=/booking"}>
                          Réserver
                          {/* Icône de flèche droite */}
                          <ArrowRightIcon className="w-4 h-4 ml-2" />
                        </Link>
                      </Button>
                    </CardContent>
                  </Card>
                </motion.div>
              ))
            ) : (
              // Message affiché quand aucun service n'est disponible dans la base de données
              <motion.div
                variants={fadeInUp}
                // Occupation de toute la largeur de la grille
                className="col-span-full text-center py-12"
              >
                {/* Carte de message vide avec bordure et fond semi-transparent */}
                <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-8 border border-gray-200">
                  {/* Icône de ciseaux grisée */}
                  <ScissorsIcon className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                  {/* Titre du message */}
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">
                    Services en cours de mise à jour
                  </h3>
                  {/* Description du message */}
                  <p className="text-gray-600 mb-6">
                    Nos services sont actuellement en cours de configuration.
                    Contactez-nous directement pour prendre rendez-vous.
                  </p>
                  {/* Boutons de contact alternatifs */}
                  <div className="flex flex-col sm:flex-row gap-4 justify-center">
                    {/* Bouton pour appeler le salon */}
                    <Button asChild className="bg-primary hover:bg-primary-dark text-white">
                      <Link href={`tel:${salonInfo.phone}`}>
                        <PhoneIcon className="w-4 h-4 mr-2" />
                        Appeler le salon
                      </Link>
                    </Button>
                    {/* Bouton pour envoyer un email */}
                    <Button variant="outline" asChild>
                      <Link href={`mailto:${salonInfo.email}`}>
                        <EnvelopeIcon className="w-4 h-4 mr-2" />
                        Nous contacter
                      </Link>
                    </Button>
                  </div>
                </div>
              </motion.div>
            )}
          </motion.div>
        </div>
      </section>

      {/* ==================== Section Pourquoi nous choisir ==================== */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* En-tête de la section avec animation */}
          <motion.div
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
            variants={fadeInUp}
            className="text-center mb-16"
          >
            {/* Titre de la section avec le nom du salon */}
            <h2 className="text-4xl lg:text-5xl font-serif font-bold text-gray-900 mb-6">
              Pourquoi Choisir {salonInfo.name} ?
            </h2>
            {/* Description de la section */}
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Notre engagement envers l'excellence et votre satisfaction fait de nous
              le choix privilégié des clients exigeants.
            </p>
          </motion.div>

          {/* Grille des points forts avec animation échelonnée */}
          <motion.div
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
            variants={stagger}
            // Grille responsive : 1 mobile, 2 tablette, 4 desktop
            className="grid md:grid-cols-2 lg:grid-cols-4 gap-8"
          >
            {/* Itération sur chaque point fort */}
            {features.map((feature, index) => {
              // Extraction du composant icône
              const IconComponent = feature.icon;
              return (
                // Carte de point fort avec effets de survol élaborés
                <motion.div
                  key={feature.title}
                  variants={fadeInUp}
                  // Styles avec effets de survol : ombre, déplacement vers le haut, bordure
                  className="text-center group p-6 rounded-2xl hover:bg-white hover:shadow-2xl hover:shadow-primary/20 transition-all duration-500 ease-in-out transform hover:-translate-y-2 cursor-pointer border-2 border-gray-100 hover:border-primary/30"
                >
                  {/* Conteneur de l'icône avec dégradé et effets de survol */}
                  <div className="w-20 h-20 bg-gradient-to-br from-primary/20 to-secondary/20 rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:bg-gradient-to-br group-hover:from-primary/40 group-hover:to-secondary/40 group-hover:scale-110 transition-all duration-500 shadow-lg shadow-primary/10 border border-primary/10">
                    {/* Icône avec rotation au survol */}
                    <IconComponent className="w-10 h-10 text-primary group-hover:text-primary-dark group-hover:rotate-12 transition-all duration-500" />
                  </div>
                  {/* Titre du point fort avec changement de couleur au survol */}
                  <h3 className="text-xl font-semibold text-gray-900 mb-3 group-hover:text-primary transition-colors duration-300">{feature.title}</h3>
                  {/* Description du point fort */}
                  <p className="text-gray-600 leading-relaxed group-hover:text-gray-800 transition-colors duration-300">{feature.description}</p>
                </motion.div>
              );
            })}
          </motion.div>
        </div>
      </section>

      {/* ==================== Section Témoignages ==================== */}
      <section className="py-20 bg-gradient-to-b from-gray-100 to-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* En-tête de la section témoignages avec animation */}
          <motion.div
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
            variants={fadeInUp}
            className="text-center mb-16"
          >
            {/* Badge "Avis Clients" */}
            <Badge className="mb-4 px-4 py-2 bg-secondary/10 text-secondary border-secondary/20 hover:bg-secondary/20 hover:border-secondary/30 transition-all duration-300">
              ⭐ Avis Clients
            </Badge>
            {/* Titre de la section */}
            <h2 className="text-4xl lg:text-5xl font-serif font-bold text-gray-900 mb-6">
              Ce Que Disent Nos Clients
            </h2>
            {/* Description de la section */}
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              La satisfaction de nos clients est notre plus belle récompense.
              Découvrez leurs témoignages authentiques.
            </p>
          {/* Inclusion du composant FeaturedTestimonials pour afficher les avis en vedette */}
          <FeaturedTestimonials />
          </motion.div>

        </div>
      </section>

      {/* ==================== Section Contact & CTA Final ==================== */}
      <section className="py-20 bg-gradient-to-br from-primary via-primary-dark to-secondary relative overflow-hidden">
        {/* Overlay sombre semi-transparent pour assombrir le fond */}
        <div className="absolute inset-0 bg-black/10"></div>
        {/* Éléments décoratifs : cercles flous blancs */}
        <div className="absolute top-0 left-0 w-full h-full">
          {/* Cercle décoratif flou en haut à gauche */}
          <div className="absolute top-20 left-20 w-40 h-40 bg-white/10 rounded-full blur-3xl"></div>
          {/* Cercle décoratif flou en bas à droite */}
          <div className="absolute bottom-20 right-20 w-60 h-60 bg-white/5 rounded-full blur-3xl"></div>
        </div>

        {/* Contenu principal du CTA en texte blanc */}
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-white">
          {/* Animation d'apparition du contenu */}
          <motion.div
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
            variants={fadeInUp}
          >
            {/* Titre principal de l'appel à l'action */}
            <h2 className="text-4xl lg:text-6xl font-serif font-bold mb-6">
              Prêt pour Votre Transformation ?
            </h2>
            {/* Description du CTA avec le nom du salon */}
            <p className="text-xl lg:text-2xl mb-12 max-w-3xl mx-auto opacity-90">
              Rejoignez plus de 2000 clients satisfaits et découvrez pourquoi
              {salonInfo.name} est le salon de référence à Paris.
            </p>
            {/* Conteneur des boutons d'action et informations de contact */}
            <div className="flex flex-col sm:flex-row gap-6 justify-center items-center mb-16">
              {/* Lien de réservation conditionnel selon l'état de connexion */}
              <Link href={session ? "/booking" : "/auth/signin?callbackUrl=/booking"}>
                {/* Bouton de réservation blanc avec ombre importante */}
                <Button size="lg" className="bg-white text-primary hover:bg-gray-100 px-10 py-4 rounded-full text-lg font-semibold shadow-2xl hover:shadow-3xl transition-all duration-300 transform hover:scale-105">
                  {/* Icône de calendrier */}
                  <CalendarDaysIcon className="w-6 h-6 mr-2" />
                  Réserver Votre Rendez-vous
                </Button>
              </Link>
            {/* Séparateur point */}
            <span>•</span>
                {/* Adresse du salon avec icône de localisation */}
                <div className="flex items-center space-x-2">
                  <MapPinIcon className="w-5 h-5" />
                  <span>{salonInfo.address}</span>
                </div>
              </div>


            {/* Badge de garantie satisfaction avec icône verte */}
            <div className="inline-flex items-center space-x-3 bg-white/10 backdrop-blur-sm rounded-full px-6 py-3">
              <CheckIcon className="w-6 h-6 text-green-400" />
              <span className="text-white font-medium">Garantie satisfaction 100% ou remboursé</span>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
