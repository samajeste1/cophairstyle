'use client';

import { useSession } from 'next-auth/react';
import Image from 'next/image';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';
import FeaturedTestimonials from "@/app/components/home/FeaturedTestimonials";
import { salonInfo } from '@/app/lib/config/info';
import { 
  ScissorsIcon, 
  ClockIcon, 
  SparklesIcon, 
  UserGroupIcon, 
  StarIcon, 
  PhoneIcon, 
  EnvelopeIcon, 
  MapPinIcon, 
  ArrowRightIcon,
  CheckIcon,
  PlayIcon,
  CalendarDaysIcon,
  TrophyIcon,
  HeartIcon
} from '@heroicons/react/24/outline';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

// Interface TypeScript pour les services provenant de la base de données
interface ServiceType {
  _id: string;
  name: string;
  description: string;
  price: number;
  duration: number; // en minutes
  points: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

// Props du composant avec les services dynamiques
interface HomeContentProps {
  services: ServiceType[];
}

export default function HomeContent({ services }: HomeContentProps) {
  const { data: session } = useSession();
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [isVisible, setIsVisible] = useState(false);

  // Animation d'apparition
  useEffect(() => {
    setIsVisible(true);
  }, []);

  // Fonction pour convertir les services de la BDD vers le format d'affichage
  const formatServicesForDisplay = (dbServices: ServiceType[]) => {
    // Mapping des services avec leurs icônes et statut populaire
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

    // Services populaires (peut être géré via une propriété en BDD plus tard)
    const popularServices = ['Coupe & Style Femme', 'Coupe Femme'];

    return dbServices
      .filter(service => service.isActive) // Seulement les services actifs
      .map(service => ({
        id: service._id,
        name: service.name,
        description: service.description,
        price: `${service.price}€`,
        duration: `${service.duration} min`,
        icon: serviceIcons[service.name] || '✂️', // Icône par défaut
        popular: popularServices.includes(service.name),
        features: [
          "Service personnalisé",
          "Produits professionnels", 
          "Expertise garantie"
        ]
      }));
  };

  // Formatter les services pour l'affichage
  const displayServices = formatServicesForDisplay(services);

  // Statistiques du salon
  const stats = [
    { label: "Clients Satisfaits", value: "800+", icon: UserGroupIcon },
    { label: "Années d'Expérience", value: "5+", icon: TrophyIcon },
    { label: "Services Réalisés", value: "1000+", icon: ScissorsIcon },
    { label: "Note Moyenne", value: "4.9/5", icon: StarIcon }
  ];

  // Points forts du salon
  const features = [
    {
      title: "Expertise Reconnue",
      description: "15 années d'expérience dans la coiffure haut de gamme",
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

  // Images du hero carousel
  const heroImages = [
    "/images/barber.jpg",
    "/images/salon-2.jpg", 
    "/images/salon-3.jpg"
  ];

  // Animation variants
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
      
      {/* Section Hero Premium */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
        {/* Arrière-plan décoratif */}
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-secondary/5"></div>
        <div className="absolute top-20 left-10 w-32 h-32 bg-primary/10 rounded-full blur-3xl"></div>
        <div className="absolute bottom-20 right-10 w-40 h-40 bg-secondary/10 rounded-full blur-3xl"></div>
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            
            {/* Contenu textuel */}
            <motion.div
              initial="initial"
              animate={isVisible ? "animate" : "initial"}
              variants={stagger}
              className="text-center lg:text-left"
            >
              <motion.div variants={fadeInUp} className="mb-6">
                <Badge className="mb-4 px-4 py-2 bg-primary/10 text-primary border-primary/20 hover:bg-primary/20 hover:border-primary/30 transition-all duration-300">
                  ✨ Salon de Coiffure Haut de Gamme
                </Badge>
                <h1 className="text-5xl lg:text-7xl font-serif font-bold text-gray-900 leading-tight">
                  <span className="bg-gradient-to-r from-primary via-primary-dark to-secondary bg-clip-text text-transparent">
                    {salonInfo.name}
                  </span>
                </h1>
                <p className="text-xl lg:text-2xl text-gray-600 mt-6 font-light">
                  Révélez votre style unique dans notre salon parisien où 
                  <span className="text-primary font-medium"> l'art de la coiffure </span>
                  rencontre l'excellence.
                </p>
              </motion.div>

              <motion.div variants={fadeInUp} className="mb-8">
                <div className="flex flex-wrap justify-center lg:justify-start gap-4 text-sm text-gray-600">
                  <div className="flex items-center space-x-2">
                    <CheckIcon className="w-5 h-5 text-green-500" />
                    <span>Consultation personnalisée</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <CheckIcon className="w-5 h-5 text-green-500" />
                    <span>Produits premium exclusifs</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <CheckIcon className="w-5 h-5 text-green-500" />
                    <span>Expertise reconnue depuis 15 ans</span>
                  </div>
                </div>
              </motion.div>

              <motion.div variants={fadeInUp} className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
                <Link href={session ? "/booking" : "/auth/signin?callbackUrl=/booking"}>
                  <Button size="lg" className="bg-gradient-to-r from-primary to-primary-dark hover:from-primary-dark hover:to-primary text-white px-8 py-4 rounded-full text-lg font-semibold shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:scale-105">
                    <CalendarDaysIcon className="w-6 h-6 mr-2" />
                    Réserver Maintenant
                  </Button>
                </Link>
                <Link href="/gallery">
                  <Button variant="outline" size="lg" className="border-2 border-gray-300 hover:border-primary text-gray-700 hover:text-primary px-8 py-4 rounded-full text-lg font-semibold transition-all duration-300">
                    <PlayIcon className="w-6 h-6 mr-2" />
                    Découvrir notre galerie
                 </Button>
                </Link>
              </motion.div>

              {/* Avis clients en vedette */}
              <motion.div variants={fadeInUp} className="mt-12 p-6 bg-white/50 backdrop-blur-sm rounded-2xl border border-gray-200">
                <div className="flex items-center justify-center lg:justify-start space-x-2 mb-3">
                  <div className="flex space-x-1">
                    {[...Array(5)].map((_, i) => (
                      <StarIcon key={i} className="w-5 h-5 text-yellow-400 fill-current" />
                    ))}
                  </div>
                  <span className="text-gray-600 font-medium">4.9/5 (500+ avis)</span>
                </div>
                <p className="text-gray-700 italic">
                  "Une expérience exceptionnelle ! L'équipe est incroyablement talentueuse."
                </p>
                <p className="text-sm text-gray-500 mt-2">— Marie L., cliente depuis 3 ans</p>
              </motion.div>
            </motion.div>

            {/* Section visuelle */}
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={isVisible ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.8 }}
              transition={{ duration: 0.8, ease: "easeOut" }}
              className="relative"
            >
              <div className="relative w-full h-[700px] rounded-3xl overflow-hidden shadow-2xl">
                <div className="absolute inset-0 bg-gradient-to-tr from-primary/20 to-transparent z-10"></div>
                <Image
                  src="/images/barber.jpg"
                  alt={`Salon de coiffure ${salonInfo.name} - Intérieur moderne et élégant`}
                  fill
                  className="object-cover"
                  priority
                  placeholder="blur"
                  blurDataURL="data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAABAAEDASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAv/xAAUEAEAAAAAAAAAAAAAAAAAAAAA/8QAFQEBAQAAAAAAAAAAAAAAAAAAAAX/xAAUEQEAAAAAAAAAAAAAAAAAAAAA/9oADAMBAAIRAxEAPwCdABmX/9k="
                />
                
                {/* Overlay avec informations */}
                <div className="absolute bottom-6 left-6 right-6 z-20">
                  <div className="bg-white/90 backdrop-blur-md rounded-2xl p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        {(() => {
                          const now = new Date();
                          const currentHour = now.getHours();
                          const currentMinutes = now.getMinutes();
                          const currentTime = currentHour + currentMinutes/60;
                          
                          const isOpen = currentTime >= 9 && currentTime <= 19;
                          
                          return (
                            <>
                              <h3 className={`text-lg font-semibold flex items-center gap-2 ${isOpen ? 'text-green-600' : 'text-red-600'}`}>
                                {isOpen ? (
                                  <>
                                    Ouvert actuellement
                                    <span role="img" aria-label="happy">😊</span>
                                  </>
                                ) : (
                                  <>
                                    Fermé actuellement
                                    <span role="img" aria-label="sad">😔</span>
                                  </>
                                )}
                              </h3>
                              <p className="text-gray-600">
                                9h00 - 19h00
                                <span className="text-sm ml-2">
                                  {`(${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')})`}
                                </span>
                              </p>
                            </>
                          )
                        })()}
                      </div>
                      <div className="text-right">
                        <p className="text-sm text-gray-500">{salonInfo.address}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Elements décoratifs */}
              <div className="absolute -top-4 -right-4 w-24 h-24 bg-secondary/20 rounded-full blur-xl"></div>
              <div className="absolute -bottom-4 -left-4 w-32 h-32 bg-primary/20 rounded-full blur-xl"></div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Section Statistiques */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
            variants={stagger}
            className="grid grid-cols-2 lg:grid-cols-4 gap-8"
          >
            {stats.map((stat, index) => {
              const IconComponent = stat.icon;
              return (
                <motion.div
                  key={stat.label}
                  variants={fadeInUp}
                  className="text-center group"
                >
                  <div className="w-16 h-16 bg-gradient-to-br from-primary to-primary-dark rounded-full flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform duration-300">
                    <IconComponent className="w-8 h-8 text-white" />
                  </div>
                  <div className="text-3xl lg:text-4xl font-bold text-gray-900 mb-2">{stat.value}</div>
                  <div className="text-gray-600 font-medium">{stat.label}</div>
                </motion.div>
              );
            })}
          </motion.div>
        </div>
      </section>

      {/* Section Services Premium */}
      <section id="services" className="py-20 bg-gradient-to-b from-gray-50 to-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
            variants={fadeInUp}
            className="text-center mb-16"
          >
            <Badge className="mb-4 px-4 py-2 bg-secondary/10 text-secondary border-secondary/20 hover:bg-secondary/20 hover:border-secondary/30 transition-all duration-300">
              💎 Services Premium
            </Badge>
            <h2 className="text-4xl lg:text-5xl font-serif font-bold text-gray-900 mb-6">
              Nos Services d'Exception
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Découvrez notre gamme complète de services haut de gamme, 
              conçus pour révéler votre beauté naturelle avec expertise et raffinement.
            </p>
          </motion.div>

          <motion.div
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
            variants={stagger}
            className="grid md:grid-cols-2 lg:grid-cols-4 gap-8"
          >
            {displayServices.length > 0 ? (
              displayServices.map((service, index) => (
                <motion.div key={service.id} variants={fadeInUp}>
                  <Card className="h-full group hover:shadow-2xl transition-all duration-500 border-0 bg-white/80 backdrop-blur-sm hover:bg-white">
                    <CardHeader className="text-center pb-4">
                      {service.popular && (
                        <Badge className="w-fit mx-auto mb-3 bg-gradient-to-r from-primary to-secondary text-white">
                          ⭐ Populaire
                        </Badge>
                      )}
                      <div className="text-4xl mb-4 transform group-hover:scale-110 transition-transform duration-300">
                        {service.icon}
                      </div>
                      <CardTitle className="text-xl font-semibold text-gray-900 group-hover:text-primary transition-colors">
                        {service.name}
                      </CardTitle>
                      <CardDescription className="text-gray-600 leading-relaxed">
                        {service.description}
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="pt-0">
                      <div className="space-y-3 mb-6">
                        {service.features.map((feature, idx) => (
                          <div key={idx} className="flex items-center space-x-2 text-sm text-gray-600">
                            <CheckIcon className="w-4 h-4 text-green-500 flex-shrink-0" />
                            <span>{feature}</span>
                          </div>
                        ))}
                      </div>
                      <div className="flex justify-between items-center mb-4">
                        <div>
                          <div className="text-2xl font-bold text-primary">{service.price}</div>
                          <div className="text-sm text-gray-500 flex items-center">
                            <ClockIcon className="w-4 h-4 mr-1" />
                            {service.duration}
                          </div>
                        </div>
                      </div>
                      <Button 
                        className="w-full bg-gradient-to-r from-primary to-primary-dark hover:from-primary-dark hover:to-primary text-white rounded-full group-hover:shadow-lg transition-all duration-300"
                        asChild
                      >
                        <Link href={session ? "/booking" : "/auth/signin?callbackUrl=/booking"}>
                          Réserver
                          <ArrowRightIcon className="w-4 h-4 ml-2" />
                        </Link>
                      </Button>
                    </CardContent>
                  </Card>
                </motion.div>
              ))
            ) : (
              // Message affiché quand aucun service n'est disponible
              <motion.div 
                variants={fadeInUp}
                className="col-span-full text-center py-12"
              >
                <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-8 border border-gray-200">
                  <ScissorsIcon className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">
                    Services en cours de mise à jour
                  </h3>
                  <p className="text-gray-600 mb-6">
                    Nos services sont actuellement en cours de configuration. 
                    Contactez-nous directement pour prendre rendez-vous.
                  </p>
                  <div className="flex flex-col sm:flex-row gap-4 justify-center">
                    <Button asChild className="bg-primary hover:bg-primary-dark text-white">
                      <Link href={`tel:${salonInfo.phone}`}>
                        <PhoneIcon className="w-4 h-4 mr-2" />
                        Appeler le salon
                      </Link>
                    </Button>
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

      {/* Section Pourquoi nous choisir */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
            variants={fadeInUp}
            className="text-center mb-16"
          >
            <h2 className="text-4xl lg:text-5xl font-serif font-bold text-gray-900 mb-6">
              Pourquoi Choisir {salonInfo.name} ?
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Notre engagement envers l'excellence et votre satisfaction fait de nous 
              le choix privilégié des clients exigeants.
            </p>
          </motion.div>

          <motion.div
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
            variants={stagger}
            className="grid md:grid-cols-2 lg:grid-cols-4 gap-8"
          >
            {features.map((feature, index) => {
              const IconComponent = feature.icon;
              return (
                <motion.div
                  key={feature.title}
                  variants={fadeInUp}
                  className="text-center group p-6 rounded-2xl hover:bg-white hover:shadow-2xl hover:shadow-primary/20 transition-all duration-500 ease-in-out transform hover:-translate-y-2 cursor-pointer border-2 border-gray-100 hover:border-primary/30"
                >
                  <div className="w-20 h-20 bg-gradient-to-br from-primary/20 to-secondary/20 rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:bg-gradient-to-br group-hover:from-primary/40 group-hover:to-secondary/40 group-hover:scale-110 transition-all duration-500 shadow-lg shadow-primary/10 border border-primary/10">
                    <IconComponent className="w-10 h-10 text-primary group-hover:text-primary-dark group-hover:rotate-12 transition-all duration-500" />
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-3 group-hover:text-primary transition-colors duration-300">{feature.title}</h3>
                  <p className="text-gray-600 leading-relaxed group-hover:text-gray-800 transition-colors duration-300">{feature.description}</p>
                </motion.div>
              );
            })}
          </motion.div>
        </div>
      </section>

      {/* Section Témoignages */}
      <section className="py-20 bg-gradient-to-b from-gray-100 to-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
            variants={fadeInUp}
            className="text-center mb-16"
          >
            <Badge className="mb-4 px-4 py-2 bg-secondary/10 text-secondary border-secondary/20 hover:bg-secondary/20 hover:border-secondary/30 transition-all duration-300">
              ⭐ Avis Clients
            </Badge>
            <h2 className="text-4xl lg:text-5xl font-serif font-bold text-gray-900 mb-6">
              Ce Que Disent Nos Clients
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              La satisfaction de nos clients est notre plus belle récompense. 
              Découvrez leurs témoignages authentiques.
            </p>
          <FeaturedTestimonials />
          </motion.div>

        </div>
      </section>

      {/* Section Contact & CTA Final */}
      <section className="py-20 bg-gradient-to-br from-primary via-primary-dark to-secondary relative overflow-hidden">
        <div className="absolute inset-0 bg-black/10"></div>
        <div className="absolute top-0 left-0 w-full h-full">
          <div className="absolute top-20 left-20 w-40 h-40 bg-white/10 rounded-full blur-3xl"></div>
          <div className="absolute bottom-20 right-20 w-60 h-60 bg-white/5 rounded-full blur-3xl"></div>
        </div>
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-white">
          <motion.div
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
            variants={fadeInUp}
          >
            <h2 className="text-4xl lg:text-6xl font-serif font-bold mb-6">
              Prêt pour Votre Transformation ?
            </h2>
            <p className="text-xl lg:text-2xl mb-12 max-w-3xl mx-auto opacity-90">
              Rejoignez plus de 2000 clients satisfaits et découvrez pourquoi 
              {salonInfo.name} est le salon de référence à Paris.
            </p>
            <div className="flex flex-col sm:flex-row gap-6 justify-center items-center mb-16">
              <Link href={session ? "/booking" : "/auth/signin?callbackUrl=/booking"}>
                <Button size="lg" className="bg-white text-primary hover:bg-gray-100 px-10 py-4 rounded-full text-lg font-semibold shadow-2xl hover:shadow-3xl transition-all duration-300 transform hover:scale-105">
                  <CalendarDaysIcon className="w-6 h-6 mr-2" />
                  Réserver Votre Rendez-vous
                </Button>
              </Link>
            <span>•</span>
                <div className="flex items-center space-x-2">
                  <MapPinIcon className="w-5 h-5" />
                  <span>{salonInfo.address}</span>
                </div>
              </div>
            

            {/* Garantie satisfaction */}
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