'use client';

import { useState } from 'react';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  PhotoIcon,
  SparklesIcon,
  XMarkIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  HeartIcon,
  EyeIcon,
  CalendarDaysIcon
} from '@heroicons/react/24/outline';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { CategoryButton } from '@/components/ui/category-button';
import { PremiumButton } from '@/components/ui/premium-button';
import { LightboxButton } from '@/components/ui/lightbox-button';
import Link from 'next/link';

export default function GalleryPage() {
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedImage, setSelectedImage] = useState<number | null>(null);

  // Catégories de photos
  const categories = [
    { id: 'all', name: 'Toutes', count: 24, icon: PhotoIcon },
    { id: 'men', name: 'Coupes Homme', count: 8, icon: SparklesIcon },
    { id: 'women', name: 'Coupes Femme', count: 10, icon: HeartIcon },
    { id: 'color', name: 'Colorations', count: 6, icon: EyeIcon }
  ];

  // Photos de la galerie (remplacez par vos vraies photos)
  const galleryImages = [
    {
      id: 1,
      src: '/images/barber.jpg',
      alt: 'Coupe homme moderne',
      category: 'men',
      title: 'Coupe Fade Moderne',
      description: 'Dégradé parfait avec finition texturisée'
    },
    {
      id: 2,
      src: '/images/barber.jpg',
      alt: 'Coupe femme élégante',
      category: 'women',
      title: 'Bob Asymétrique',
      description: 'Coupe tendance avec mouvement naturel'
    },
    {
      id: 3,
      src: '/images/barber.jpg',
      alt: 'Coloration blonde',
      category: 'color',
      title: 'Balayage Californien',
      description: 'Mèches naturelles effet soleil'
    },
    {
      id: 4,
      src: '/images/barber.jpg',
      alt: 'Coupe homme classique',
      category: 'men',
      title: 'Coupe Classique',
      description: 'Style intemporel et raffiné'
    },
    {
      id: 5,
      src: '/images/barber.jpg',
      alt: 'Coupe femme longue',
      category: 'women',
      title: 'Coupe Dégradée',
      description: 'Longueurs préservées avec volume'
    },
    {
      id: 6,
      src: '/images/barber.jpg',
      alt: 'Coloration brune',
      category: 'color',
      title: 'Brunette Intense',
      description: 'Couleur profonde et brillante'
    },
    // Ajoutez plus d'images selon vos besoins
  ];

  // Filtrer les images selon la catégorie
  const filteredImages = selectedCategory === 'all' 
    ? galleryImages 
    : galleryImages.filter(img => img.category === selectedCategory);

  // Navigation dans la lightbox
  const nextImage = () => {
    if (selectedImage !== null) {
      const currentIndex = filteredImages.findIndex(img => img.id === selectedImage);
      const nextIndex = (currentIndex + 1) % filteredImages.length;
      setSelectedImage(filteredImages[nextIndex].id);
    }
  };

  const prevImage = () => {
    if (selectedImage !== null) {
      const currentIndex = filteredImages.findIndex(img => img.id === selectedImage);
      const prevIndex = currentIndex === 0 ? filteredImages.length - 1 : currentIndex - 1;
      setSelectedImage(filteredImages[prevIndex].id);
    }
  };

  const selectedImageData = filteredImages.find(img => img.id === selectedImage);

  // Animation variants identiques à la page d'accueil
  const fadeInUp = {
    initial: { opacity: 0, y: 60 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.6, ease: "easeOut" }
  };

  const stagger = {
    animate: {
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-white via-gray-50 to-white">
      
      {/* Hero Section avec le même style que la page d'accueil */}
      <section className="relative min-h-[80vh] flex items-center justify-center overflow-hidden">
        {/* Arrière-plan décoratif identique à la page d'accueil */}
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-secondary/5"></div>
        <div className="absolute top-20 left-10 w-32 h-32 bg-primary/10 rounded-full blur-3xl"></div>
        <div className="absolute bottom-20 right-10 w-40 h-40 bg-secondary/10 rounded-full blur-3xl"></div>
        
        <div className="relative max-w-4xl mx-auto px-4 text-center">
          <motion.div
            initial="initial"
            animate="animate"
            variants={stagger}
          >
            <motion.div variants={fadeInUp}>
              <Badge className="mb-6 px-4 py-2 bg-primary/10 text-primary border-primary/20">
                <PhotoIcon className="w-4 h-4 mr-2" />
                Galerie Premium
              </Badge>
              <h1 className="text-5xl md:text-6xl lg:text-7xl font-serif font-bold text-gray-900 leading-tight">
                <span className="bg-gradient-to-r from-primary via-primary-dark to-secondary bg-clip-text text-transparent">
                  Nos Plus Belles
                </span>
                <span className="block text-secondary">Réalisations</span>
              </h1>
              <p className="text-xl lg:text-2xl text-gray-600 mt-6 font-light max-w-2xl mx-auto leading-relaxed">
                Découvrez notre savoir-faire à travers une sélection de nos 
                <span className="text-primary font-medium"> créations les plus remarquables</span>
              </p>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Filtres par catégorie */}
      <section className="py-20 bg-white">
        <div className="max-w-6xl mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <Badge className="mb-4 bg-secondary/10 text-secondary border-secondary/30">
              <SparklesIcon className="w-4 h-4 mr-2" />
              Catégories
            </Badge>
            <h2 className="text-3xl md:text-4xl font-serif font-bold mb-6 text-gray-900">
              Explorez nos
              <span className="block text-secondary">Spécialités</span>
            </h2>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            viewport={{ once: true }}
            className="flex flex-wrap justify-center gap-4 mb-12"
          >
            {categories.map((category) => (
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

      {/* Grille de photos */}
      <section className="pb-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4">
          <motion.div
            layout
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
          >
            <AnimatePresence>
              {filteredImages.map((image, index) => (
                <motion.div
                  key={image.id}
                  layout
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  whileHover={{ y: -5 }}
                  className="group cursor-pointer"
                  onClick={() => setSelectedImage(image.id)}
                >
                  <Card className="card-premium border-secondary/20 overflow-hidden hover-lift">
                    <div className="relative aspect-square overflow-hidden">
                      <Image
                        src={image.src}
                        alt={image.alt}
                        fill
                        className="object-cover transition-transform duration-500 group-hover:scale-110"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                        <div className="absolute bottom-4 left-4 right-4">
                          <h3 className="text-white font-semibold mb-1">{image.title}</h3>
                          <p className="text-gray-200 text-sm">{image.description}</p>
                        </div>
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

      {/* CTA Section */}
      <section className="py-20 bg-white">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
          >
            <Badge className="mb-6 bg-secondary/10 text-secondary border-secondary/30">
              <CalendarDaysIcon className="w-4 h-4 mr-2" />
              Votre Tour
            </Badge>
            <h2 className="text-4xl md:text-5xl font-serif font-bold mb-6 text-gray-900">
              Prêt pour Votre
              <span className="block text-secondary">Transformation ?</span>
            </h2>
            <p className="text-xl text-gray-600 mb-8 leading-relaxed max-w-2xl mx-auto">
              Inspiré par nos réalisations ? Réservez votre rendez-vous et laissez-nous créer votre style unique
            </p>
            
            <div className="flex flex-wrap justify-center gap-6">
              <PremiumButton
                variant="primary"
                icon={CalendarDaysIcon}
                href="/booking"
                size="lg"
              >
                Réserver Maintenant
              </PremiumButton>
              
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

      {/* Lightbox */}
      <AnimatePresence>
        {selectedImage && selectedImageData && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center p-4"
            onClick={() => setSelectedImage(null)}
          >
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              className="relative max-w-4xl max-h-[90vh] w-full"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Boutons de navigation */}
              <LightboxButton
                icon={XMarkIcon}
                onClick={() => setSelectedImage(null)}
                position="close"
              />

              <LightboxButton
                icon={ChevronLeftIcon}
                onClick={prevImage}
                position="prev"
              />

              <LightboxButton
                icon={ChevronRightIcon}
                onClick={nextImage}
                position="next"
              />

              {/* Image */}
              <div className="relative aspect-square rounded-2xl overflow-hidden shadow-2xl">
                <Image
                  src={selectedImageData.src}
                  alt={selectedImageData.alt}
                  fill
                  className="object-cover"
                />
              </div>

              {/* Informations */}
              <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-6 rounded-b-2xl">
                <h3 className="text-xl font-semibold text-white mb-2">
                  {selectedImageData.title}
                </h3>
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