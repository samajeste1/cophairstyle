// Directive indiquant que ce composant s'exécute côté client (navigateur)
'use client';

// Importation du hook useState de React pour gérer l'état local
import { useState } from 'react';
// Importation du composant Image optimisé de Next.js
import Image from 'next/image';
// Importation des composants d'animation Framer Motion (motion pour les animations, AnimatePresence pour les transitions)
import { motion, AnimatePresence } from 'framer-motion';
// Importation des icônes Heroicons utilisées dans la page
import {
  PhotoIcon,           // Icône de photo (catégorie toutes)
  SparklesIcon,        // Icône d'étoiles (catégorie tresses)
  XMarkIcon,           // Icône de fermeture (lightbox)
  ChevronLeftIcon,     // Icône flèche gauche (navigation lightbox)
  ChevronRightIcon,    // Icône flèche droite (navigation lightbox)
  HeartIcon,           // Icône de coeur
  EyeIcon,             // Icône d'oeil (prévisualisation)
  CalendarDaysIcon     // Icône de calendrier (CTA réservation)
} from '@heroicons/react/24/outline';
// Importation des composants UI de carte
import { Card, CardContent } from '@/components/ui/card';
// Importation du composant Badge pour les étiquettes stylisées
import { Badge } from '@/components/ui/badge';
// Importation du composant bouton de catégorie personnalisé
import { CategoryButton } from '@/components/ui/category-button';
// Importation du composant bouton premium personnalisé
import { PremiumButton } from '@/components/ui/premium-button';
// Importation du composant bouton lightbox personnalisé
import { LightboxButton } from '@/components/ui/lightbox-button';

// Définition et exportation par défaut du composant de la page Galerie
export default function GalleryPage() {
  // État pour stocker la catégorie sélectionnée (par défaut "all" = toutes)
  const [selectedCategory, setSelectedCategory] = useState('all');
  // État pour stocker l'ID de l'image sélectionnée dans la lightbox (null si aucune)
  const [selectedImage, setSelectedImage] = useState<number | null>(null);

  // Définition des catégories de photos avec leur identifiant, nom, nombre et icône
  const categories = [
    // Catégorie "Toutes" affichant toutes les images
    { id: 'all', name: 'Toutes', count: 4, icon: PhotoIcon },
    // Catégorie "Tresses Homme" filtrant les tresses masculines
    { id: 'men', name: 'Tresses Homme', count: 4, icon: SparklesIcon },
  ];

  // Tableau de toutes les images de la galerie avec leurs métadonnées
  const galleryImages = [
    {
      // Identifiant unique de l'image
      id: 1,
      // Chemin vers le fichier image
      src: '/images/salon-2.jpg',
      // Texte alternatif pour l'accessibilité
      alt: 'Tresses en salon',
      // Catégorie à laquelle appartient l'image
      category: 'men',
      // Titre affiché au survol et dans la lightbox
      title: 'Tresses Diamant',
      // Description de la réalisation
      description: 'Motif losange réalisé en salon'
    },
    {
      id: 2,
      src: '/images/salon-3.jpg',
      alt: 'Tresses croisées vue dessus',
      category: 'men',
      title: 'Tresses Géométriques',
      description: 'Tressage précis avec motif géométrique'
    },
    {
      id: 3,
      src: '/images/tresses-4.jpg',
      alt: 'Tresses courtes',
      category: 'men',
      title: 'Tresses Courtes Texturées',
      description: 'Style court avec tressage serré et texture'
    },
    {
      id: 4,
      src: '/images/salon-2.jpg',
      alt: 'Réalisation en salon',
      category: 'men',
      title: 'Création Sur Mesure',
      description: 'Tressage personnalisé réalisé au salon'
    },
  ];

  // Filtrage des images selon la catégorie sélectionnée ("all" affiche tout)
  const filteredImages = selectedCategory === 'all'
    ? galleryImages
    : galleryImages.filter(img => img.category === selectedCategory);

  // Fonction pour naviguer vers l'image suivante dans la lightbox
  const nextImage = () => {
    // Vérifier qu'une image est actuellement sélectionnée
    if (selectedImage !== null) {
      // Trouver l'index de l'image courante dans les images filtrées
      const currentIndex = filteredImages.findIndex(img => img.id === selectedImage);
      // Calculer l'index suivant avec retour au début (modulo)
      const nextIndex = (currentIndex + 1) % filteredImages.length;
      // Sélectionner l'image suivante
      setSelectedImage(filteredImages[nextIndex].id);
    }
  };

  // Fonction pour naviguer vers l'image précédente dans la lightbox
  const prevImage = () => {
    // Vérifier qu'une image est actuellement sélectionnée
    if (selectedImage !== null) {
      // Trouver l'index de l'image courante dans les images filtrées
      const currentIndex = filteredImages.findIndex(img => img.id === selectedImage);
      // Calculer l'index précédent (retour à la fin si on est au début)
      const prevIndex = currentIndex === 0 ? filteredImages.length - 1 : currentIndex - 1;
      // Sélectionner l'image précédente
      setSelectedImage(filteredImages[prevIndex].id);
    }
  };

  // Récupérer les données complètes de l'image sélectionnée pour la lightbox
  const selectedImageData = filteredImages.find(img => img.id === selectedImage);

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

  // Rendu principal de la page Galerie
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
              {/* Badge décoratif avec icône de photo */}
              <Badge className="mb-6 px-4 py-2 bg-primary/10 text-primary border-primary/20 hover:bg-primary/20 hover:border-primary/30 transition-all duration-300">
                <PhotoIcon className="w-4 h-4 mr-2" />
                Galerie Premium
              </Badge>
              {/* Titre principal avec dégradé de couleurs sur le texte */}
              <h1 className="text-5xl md:text-6xl lg:text-7xl font-serif font-bold text-gray-900 leading-tight">
                {/* Première ligne avec effet dégradé */}
                <span className="bg-gradient-to-r from-primary via-primary-dark to-secondary bg-clip-text text-transparent">
                  Nos Plus Belles
                </span>
                {/* Deuxième ligne en couleur secondaire */}
                <span className="block text-secondary">Réalisations</span>
              </h1>
              {/* Sous-titre descriptif */}
              <p className="text-xl lg:text-2xl text-gray-600 mt-6 font-light max-w-2xl mx-auto leading-relaxed">
                Découvrez notre savoir-faire à travers une sélection de nos
                {/* Texte mis en valeur en couleur primaire */}
                <span className="text-primary font-medium"> créations les plus remarquables</span>
              </p>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Section des filtres par catégorie */}
      <section className="py-20 bg-white">
        {/* Conteneur centré avec largeur maximale */}
        <div className="max-w-6xl mx-auto px-4">
          {/* Animation d'apparition au défilement pour le titre de section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            {/* Badge décoratif avec icône d'étoiles */}
            <Badge className="mb-4 bg-secondary/10 text-secondary border-secondary/30">
              <SparklesIcon className="w-4 h-4 mr-2" />
              Catégories
            </Badge>
            {/* Titre de la section des catégories */}
            <h2 className="text-3xl md:text-4xl font-serif font-bold mb-6 text-gray-900">
              Explorez nos
              <span className="block text-secondary">Spécialités</span>
            </h2>
          </motion.div>

          {/* Conteneur des boutons de catégorie centrés avec animation */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            viewport={{ once: true }}
            className="flex flex-wrap justify-center gap-4 mb-12"
          >
            {/* Boucle sur chaque catégorie pour afficher un bouton de filtre */}
            {categories.map((category) => (
              // Composant bouton de catégorie avec état actif/inactif
              <CategoryButton
                key={category.id}
                id={category.id}
                name={category.name}
                count={category.count}
                icon={category.icon}
                isActive={selectedCategory === category.id}
                onClick={setSelectedCategory}
              />
            ))}
          </motion.div>
        </div>
      </section>

      {/* Section de la grille de photos */}
      <section className="pb-20 bg-gray-50">
        {/* Conteneur centré avec largeur maximale */}
        <div className="max-w-7xl mx-auto px-4">
          {/* Grille responsive animée : 1 à 4 colonnes selon la taille d'écran */}
          <motion.div
            layout
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
          >
            {/* AnimatePresence gère les animations d'entrée et de sortie des images filtrées */}
            <AnimatePresence>
              {/* Boucle sur chaque image filtrée */}
              {filteredImages.map((image, index) => (
                // Conteneur animé pour chaque image avec effets d'apparition et de survol
                <motion.div
                  key={image.id}
                  layout
                  // Animation d'entrée : zoom depuis 80% et opacité 0
                  initial={{ opacity: 0, scale: 0.8 }}
                  // État final : taille normale et pleine opacité
                  animate={{ opacity: 1, scale: 1 }}
                  // Animation de sortie : zoom vers 80% et opacité 0
                  exit={{ opacity: 0, scale: 0.8 }}
                  // Durée et délai progressif pour un effet échelonné
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  // Effet de légère élévation au survol
                  whileHover={{ y: -5 }}
                  className="group cursor-pointer"
                  // Au clic, ouvrir la lightbox avec cette image
                  onClick={() => setSelectedImage(image.id)}
                >
                  {/* Carte contenant l'image avec ombre et effet d'élévation */}
                  <Card className="bg-white border-gray-200 shadow-lg overflow-hidden hover-lift">
                    {/* Conteneur de l'image en format carré */}
                    <div className="relative aspect-square overflow-hidden">
                      {/* Image optimisée de Next.js remplissant le conteneur */}
                      <Image
                        src={image.src}
                        alt={image.alt}
                        fill
                        className="object-cover transition-transform duration-500 group-hover:scale-110"
                      />
                      {/* Overlay au survol avec dégradé sombre et informations */}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                        {/* Informations de l'image en bas de l'overlay */}
                        <div className="absolute bottom-4 left-4 right-4">
                          {/* Titre de l'image en blanc */}
                          <h3 className="text-white font-semibold mb-1">{image.title}</h3>
                          {/* Description de l'image en gris clair */}
                          <p className="text-gray-200 text-sm">{image.description}</p>
                        </div>
                        {/* Icône d'oeil en haut à droite pour indiquer la prévisualisation */}
                        <div className="absolute top-4 right-4">
                          <div className="w-10 h-10 bg-secondary/90 backdrop-blur-sm rounded-full flex items-center justify-center shadow-gold">
                            <EyeIcon className="w-5 h-5 text-gray-900" />
                          </div>
                        </div>
                      </div>
                    </div>
                  </Card>
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
        </div>
      </section>

      {/* Section d'appel à l'action (CTA) */}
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
              Votre Tour
            </Badge>
            {/* Titre de la section CTA */}
            <h2 className="text-4xl md:text-5xl font-serif font-bold mb-6 text-gray-900">
              Prêt pour Votre
              <span className="block text-secondary">Transformation ?</span>
            </h2>
            {/* Texte d'accroche invitant à réserver */}
            <p className="text-xl text-gray-600 mb-8 leading-relaxed max-w-2xl mx-auto">
              Inspiré par nos réalisations ? Réservez votre rendez-vous et laissez-nous créer votre style unique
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

              {/* Bouton premium secondaire vers la page contact */}
              <PremiumButton
                variant="outline"
                href="/contact"
                size="lg"
              >
                Poser une Question
              </PremiumButton>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Lightbox (visionneuse d'images en plein écran) */}
      <AnimatePresence>
        {/* Affichée uniquement si une image est sélectionnée et ses données existent */}
        {selectedImage && selectedImageData && (
          // Overlay sombre couvrant tout l'écran avec animation d'apparition/disparition
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center p-4"
            // Clic sur l'overlay ferme la lightbox
            onClick={() => setSelectedImage(null)}
          >
            {/* Conteneur de l'image dans la lightbox avec animation de zoom */}
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              className="relative max-w-4xl max-h-[90vh] w-full"
              // Empêcher la fermeture de la lightbox au clic sur l'image
              onClick={(e) => e.stopPropagation()}
            >
              {/* Bouton de fermeture de la lightbox (croix) */}
              <LightboxButton
                icon={XMarkIcon}
                onClick={() => setSelectedImage(null)}
                position="close"
              />

              {/* Bouton de navigation vers l'image précédente (flèche gauche) */}
              <LightboxButton
                icon={ChevronLeftIcon}
                onClick={prevImage}
                position="prev"
              />

              {/* Bouton de navigation vers l'image suivante (flèche droite) */}
              <LightboxButton
                icon={ChevronRightIcon}
                onClick={nextImage}
                position="next"
              />

              {/* Conteneur de l'image affichée en plein écran */}
              <div className="relative aspect-square rounded-2xl overflow-hidden shadow-2xl">
                {/* Image optimisée de Next.js */}
                <Image
                  src={selectedImageData.src}
                  alt={selectedImageData.alt}
                  fill
                  className="object-cover"
                />
              </div>

              {/* Barre d'informations en bas de la lightbox avec dégradé */}
              <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-6 rounded-b-2xl">
                {/* Titre de l'image sélectionnée */}
                <h3 className="text-xl font-semibold text-white mb-2">
                  {selectedImageData.title}
                </h3>
                {/* Description de l'image sélectionnée */}
                <p className="text-gray-200">
                  {selectedImageData.description}
                </p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
