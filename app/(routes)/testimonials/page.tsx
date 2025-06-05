'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  StarIcon,
  HeartIcon,
  SparklesIcon,
  UserIcon,
  CalendarDaysIcon
} from '@heroicons/react/24/outline';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { PremiumButton } from '@/components/ui/premium-button';
import { QuoteIcon } from '@/components/ui/quote-icon';
import Link from 'next/link';

// Interface pour les avis de la base de données
interface Review {
  _id: string;
  rating: number;
  comment: string;
  userEmail: string;
  userName?: string;
  serviceName?: string;
  createdAt: string;
}

export default function TestimonialsPage() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Récupération des avis depuis l'API
  useEffect(() => {
    const fetchReviews = async () => {
      try {
        setLoading(true);
        const response = await fetch('/api/reviews/list');
        
        if (!response.ok) {
          throw new Error('Erreur lors de la récupération des avis');
        }
        
        const data = await response.json();
        setReviews(data.reviews || []);
      } catch (error) {
        console.error('Erreur:', error);
        setError('Impossible de charger les avis');
      } finally {
        setLoading(false);
      }
    };

    fetchReviews();
  }, []);

  // Calcul des statistiques dynamiques basées sur les vrais avis
  const calculateStats = () => {
    if (reviews.length === 0) {
      return [
        { number: "0", label: "Clients Satisfaits", icon: UserIcon },
        { number: "0", label: "Note Moyenne", icon: StarIcon },
        { number: "0%", label: "Recommandations", icon: HeartIcon },
        { number: "5+", label: "Années d'Expérience", icon: SparklesIcon }
      ];
    }

    const totalReviews = reviews.length;
    const averageRating = reviews.reduce((sum, review) => sum + review.rating, 0) / totalReviews;
    const highRatings = reviews.filter(review => review.rating >= 4).length;
    const recommendationRate = Math.round((highRatings / totalReviews) * 100);

    return [
      { number: `${totalReviews}+`, label: "Clients Satisfaits", icon: UserIcon },
      { number: averageRating.toFixed(1), label: "Note Moyenne", icon: StarIcon },
      { number: `${recommendationRate}%`, label: "Recommandations", icon: HeartIcon },
      { number: "5+", label: "Années d'Expérience", icon: SparklesIcon }
    ];
  };

  const stats = calculateStats();

  // Fonction pour formater le nom d'utilisateur à partir de l'email
  const formatUserName = (email: string, userName?: string) => {
    if (userName) return userName;
    
    // Créer des initiales à partir de l'email
    const emailPart = email.split('@')[0];
    const initials = emailPart.length >= 2 
      ? emailPart.substring(0, 2).toUpperCase()
      : emailPart.toUpperCase();
    
    // Capitaliser la première lettre du nom
    const capitalizedName = emailPart.charAt(0).toUpperCase() + emailPart.slice(1);
    
    return { name: capitalizedName, initials };
  };

  // Fonction pour formater la date
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - date.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 1) return "Il y a 1 jour";
    if (diffDays < 7) return `Il y a ${diffDays} jours`;
    if (diffDays < 30) return `Il y a ${Math.ceil(diffDays / 7)} semaine${diffDays >= 14 ? 's' : ''}`;
    if (diffDays < 365) return `Il y a ${Math.ceil(diffDays / 30)} mois`;
    return date.toLocaleDateString('fr-FR');
  };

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
              <Badge className="mb-6 px-4 py-2 bg-primary/10 text-primary border-primary/20 hover:bg-primary/20 hover:border-primary/30 transition-all duration-300">
                <HeartIcon className="w-4 h-4 mr-2" />
                Témoignages Clients
              </Badge>
              <h1 className="text-5xl md:text-6xl lg:text-7xl font-serif font-bold text-gray-900 leading-tight">
                <span className="bg-gradient-to-r from-primary via-primary-dark to-secondary bg-clip-text text-transparent">
                  Ils Nous Ont Fait
                </span>
                <span className="block text-secondary">Confiance</span>
              </h1>
              <p className="text-xl lg:text-2xl text-gray-600 mt-6 font-light max-w-2xl mx-auto leading-relaxed">
                Découvrez les avis authentiques de nos clients sur leur 
                <span className="text-primary font-medium"> expérience premium </span>
                dans notre salon
              </p>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Stats Section avec style premium et données dynamiques - Cartes plus claires */}
      <section className="py-20 bg-white">
        <div className="max-w-6xl mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <Badge className="mb-4 bg-secondary/10 text-secondary border-secondary/30">
              <SparklesIcon className="w-4 h-4 mr-2" />
              Satisfaction Client
            </Badge>
            <h2 className="text-4xl md:text-5xl font-serif font-bold mb-6 text-gray-900">
              Excellence en
              <span className="block text-secondary">Chiffres</span>
            </h2>
          </motion.div>

          <motion.div
            initial="initial"
            whileInView="animate"
            variants={stagger}
            viewport={{ once: true }}
            className="grid grid-cols-2 md:grid-cols-4 gap-8"
          >
            {stats.map((stat, index) => {
              const Icon = stat.icon;
              return (
                <motion.div
                  key={stat.label}
                  variants={fadeInUp}
                  className="text-center group"
                >
                  <Card className="card-premium border-gray-200 hover-lift bg-white hover:bg-gray-50 transition-all duration-500 shadow-lg hover:shadow-xl">
                    <CardContent className="p-6">
                      <div className="w-16 h-16 bg-gradient-to-br from-primary/10 to-secondary/10 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:from-primary/20 group-hover:to-secondary/20 transition-all duration-300 shadow-md">
                        <Icon className="w-8 h-8 text-primary group-hover:text-primary-dark transition-colors duration-300" />
                      </div>
                      <div className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent mb-2">
                        {stat.number}
                      </div>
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

      {/* Testimonials Grid - Dynamique avec cartes plus claires */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <Badge className="mb-4 bg-secondary/10 text-secondary border-secondary/30">
              <UserIcon className="w-4 h-4 mr-2" />
              Avis Vérifiés
            </Badge>
            <h2 className="text-4xl md:text-5xl font-serif font-bold mb-6 text-gray-900">
              Ce Que Disent Nos
              <span className="block text-secondary">Clients</span>
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto leading-relaxed">
              {reviews.length > 0 
                ? `${reviews.length} avis authentiques de nos clients satisfaits`
                : "Chaque avis compte et nous motive à toujours offrir le meilleur service"
              }
            </p>
          </motion.div>

          {/* Loading State */}
          {loading && (
            <div className="flex justify-center items-center py-20">
              <div className="animate-spin rounded-full h-12 w-12 border-4 border-secondary border-t-transparent"></div>
              <span className="ml-3 text-gray-600">Chargement des avis...</span>
            </div>
          )}

          {/* Error State */}
          {error && (
            <div className="text-center py-20">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-red-100 rounded-full mb-4">
                <HeartIcon className="w-8 h-8 text-red-500" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Erreur de chargement</h3>
              <p className="text-gray-600 mb-6">{error}</p>
              <Button 
                onClick={() => window.location.reload()} 
                className="btn-gold"
              >
                Réessayer
              </Button>
            </div>
          )}

          {/* Empty State */}
          {!loading && !error && reviews.length === 0 && (
            <div className="text-center py-20">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-gray-100 rounded-full mb-4">
                <HeartIcon className="w-8 h-8 text-gray-400" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Aucun avis pour le moment</h3>
              <p className="text-gray-600 mb-6">Soyez le premier à partager votre expérience !</p>
              <Button asChild className="btn-gold">
                <Link href="/booking">
                  Réserver Maintenant
                </Link>
              </Button>
            </div>
          )}

          {/* Reviews Grid - Cartes plus claires */}
          {!loading && !error && reviews.length > 0 && (
            <motion.div
              initial="initial"
              whileInView="animate"
              variants={stagger}
              viewport={{ once: true }}
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
            >
              {reviews.map((review, index) => {
                const userInfo = formatUserName(review.userEmail, review.userName);
                const displayName = typeof userInfo === 'string' ? userInfo : userInfo.name;
                const initials = typeof userInfo === 'object' ? userInfo.initials : userInfo.substring(0, 2).toUpperCase();

                return (
                  <motion.div
                    key={review._id}
                    variants={fadeInUp}
                  >
                    <Card className="card-premium border-gray-200 hover-lift h-full bg-white hover:bg-gray-50 transition-all duration-500 shadow-lg hover:shadow-xl">
                      <CardHeader>
                        <div className="flex items-start justify-between mb-4">
                          <div className="flex items-center space-x-3">
                            <div className="w-12 h-12 bg-gradient-to-br from-primary/15 to-secondary/15 rounded-full flex items-center justify-center shadow-md border border-gray-100">
                              <span className="text-primary font-semibold text-sm">
                                {initials}
                              </span>
                            </div>
                            <div>
                              <CardTitle className="text-gray-900 text-lg font-semibold">
                                {displayName}
                              </CardTitle>
                              <CardDescription className="text-gray-500 text-sm">
                                {formatDate(review.createdAt)}
                              </CardDescription>
                            </div>
                          </div>
                          <div className="flex space-x-1">
                            {[...Array(5)].map((_, i) => (
                              <StarIcon 
                                key={i} 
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
                        <div className="relative">
                          <QuoteIcon className="w-8 h-8 text-primary/20 absolute -top-2 -left-2" />
                          <p className="text-gray-700 leading-relaxed mb-4 pl-6 text-sm">
                            {review.comment}
                          </p>
                        </div>
                        {review.serviceName && (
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

      {/* CTA Section avec cartes plus claires */}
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
              Rejoignez-nous
            </Badge>
            <h2 className="text-4xl md:text-5xl font-serif font-bold mb-6 text-gray-900">
              À Votre Tour de Vivre
              <span className="block text-secondary">l'Excellence</span>
            </h2>
            <p className="text-xl text-gray-600 mb-8 leading-relaxed max-w-2xl mx-auto">
              Rejoignez nos clients satisfaits et découvrez pourquoi nous sommes le salon de référence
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
                Nous Contacter
              </PremiumButton>
            </div>

            {/* Mini testimonial showcase - affiche les 3 derniers avis avec cartes plus claires */}
            {!loading && reviews.length >= 3 && (
              <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
                {reviews.slice(0, 3).map((review, index) => {
                  const userInfo = formatUserName(review.userEmail, review.userName);
                  const displayName = typeof userInfo === 'string' ? userInfo : userInfo.name;

                  return (
                    <motion.div
                      key={`mini-${review._id}`}
                      initial={{ opacity: 0, y: 20 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.5, delay: index * 0.1 }}
                      viewport={{ once: true }}
                      className="group"
                    >
                      <Card className="card-premium border-gray-200 hover-lift bg-white hover:bg-gray-50 transition-all duration-500 shadow-lg hover:shadow-xl">
                        <CardContent className="p-6 text-center">
                          <div className="flex justify-center space-x-1 mb-3">
                            {[...Array(review.rating)].map((_, i) => (
                              <StarIcon key={i} className="w-4 h-4 text-yellow-400 fill-current drop-shadow-sm" />
                            ))}
                          </div>
                          <p className="text-gray-700 text-sm mb-3 line-clamp-3">
                            "{review.comment}"
                          </p>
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