'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { 
  ScissorsIcon,
  MapPinIcon,
  PhoneIcon,
  EnvelopeIcon,
  ClockIcon,
  HeartIcon,
  StarIcon,
  CalendarDaysIcon,
  ArrowUpIcon,
  SparklesIcon
} from '@heroicons/react/24/outline';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { useState, useEffect } from 'react';

export default function Footer() {
  const [showScrollTop, setShowScrollTop] = useState(false);
  const currentYear = new Date().getFullYear();

  // Gestion du bouton scroll to top
  useEffect(() => {
    const handleScroll = () => {
      setShowScrollTop(window.scrollY > 300);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Liens de navigation
  const quickLinks = [
    { name: "Accueil", href: "/" },
    { name: "Nos Services", href: "/#services" },
    { name: "Avis Clients", href: "/testimonials" },
    { name: "Galerie", href: "/gallery" },
    { name: "Réserver", href: "/booking" }
  ];

  // Services
  const services = [
    { name: "Coupe Homme Premium", href: "/#services" },
    { name: "Coupe Femme Signature", href: "/#services" },
    { name: "Coloration d'Exception", href: "/#services" },
    { name: "Mèches & Balayage", href: "/#services" },
    { name: "Soins Capillaires", href: "/#services" },
    { name: "Coiffure Événementielle", href: "/#services" }
  ];

  // Liens légaux
  const legalLinks = [
    { name: "Mentions Légales", href: "/legal/mentions" },
    { name: "Politique de Confidentialité", href: "/legal/privacy" },
    { name: "Conditions Générales", href: "/legal/terms" },
    { name: "Politique de Cookies", href: "/legal/cookies" }
  ];

  // Réseaux sociaux
  const socialLinks = [
    {
      name: "Instagram",
      url: process.env.NEXT_PUBLIC_SOCIAL_INSTAGRAM || "https://instagram.com/cophairstyle",
      icon: "📷"
    },
    {
      name: "Facebook",
      url: process.env.NEXT_PUBLIC_SOCIAL_FACEBOOK || "https://facebook.com/cophairstyle",
      icon: "👥"
    },
    {
      name: "TikTok", 
      url: process.env.NEXT_PUBLIC_SOCIAL_TIKTOK || "https://tiktok.com/@cophairstyle",
      icon: "🎵"
    },
    {
      name: "YouTube",
      url: process.env.NEXT_PUBLIC_SOCIAL_YOUTUBE || "https://youtube.com/@cophairstyle",
      icon: "📺"
    }
  ];

  // Horaires
  const hours = {
    "Lundi - Vendredi": process.env.NEXT_PUBLIC_SALON_HOURS_MON_FRI || "9h00 - 19h00",
    "Samedi": process.env.NEXT_PUBLIC_SALON_HOURS_SAT || "9h00 - 18h00",
    "Dimanche": process.env.NEXT_PUBLIC_SALON_HOURS_SUN || "Fermé"
  };

  const phoneNumber = process.env.NEXT_PUBLIC_PHONE_NUMBER || "+33 1 23 45 67 89";
  const whatsappNumber = phoneNumber.replace(/\D/g, '');

  return (
    <footer className="relative bg-black text-white overflow-hidden">
      {/* Motif de fond décoratif */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute top-10 left-10 w-20 h-20 border-2 border-secondary rounded-full animate-pulse"></div>
        <div className="absolute top-32 right-20 w-16 h-16 border border-secondary rotate-45 animate-float"></div>
        <div className="absolute bottom-20 left-1/4 w-12 h-12 border border-secondary rounded-full animate-pulse"></div>
        <div className="absolute bottom-40 right-1/3 w-8 h-8 bg-secondary/20 rounded-full animate-float"></div>
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section principale */}
        <div className="py-16">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
            
            {/* Informations du salon */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="lg:col-span-1"
            >
              <div className="flex items-center space-x-3 mb-6">
                <div className="w-12 h-12 bg-gradient-to-br from-secondary to-accent rounded-full flex items-center justify-center shadow-gold">
                  <ScissorsIcon className="w-7 h-7 text-black" />
                </div>
                <div>
                  <h3 className="text-2xl font-serif font-bold bg-gradient-to-r from-white via-secondary to-accent bg-clip-text text-transparent">
                    {process.env.NEXT_PUBLIC_SALON_NAME || "CopHairStyle"}
                  </h3>
                  <p className="text-sm text-gray-400">Salon de Coiffure Premium</p>
                </div>
              </div>
              
              <p className="text-gray-300 mb-6 leading-relaxed">
                Découvrez l'art de la coiffure dans notre salon où tradition et modernité se rencontrent pour créer votre style unique.
              </p>

              {/* Informations de contact */}
              <div className="space-y-4">
                <div className="flex items-start space-x-3">
                  <MapPinIcon className="w-5 h-5 text-secondary mt-1 flex-shrink-0" />
                  <p className="text-gray-300 text-sm">
                    {process.env.NEXT_PUBLIC_SALON_ADDRESS || "123 Avenue des Champs-Élysées, 75008 Paris"}
                  </p>
                </div>
                <div className="flex items-center space-x-3">
                  <PhoneIcon className="w-5 h-5 text-secondary flex-shrink-0" />
                  <a 
                    href={`tel:${whatsappNumber}`} 
                    className="text-gray-300 hover:text-secondary transition-colors text-sm"
                  >
                    {phoneNumber}
                  </a>
                </div>
                <div className="flex items-center space-x-3">
                  <EnvelopeIcon className="w-5 h-5 text-secondary flex-shrink-0" />
                  <a 
                    href={`mailto:${process.env.NEXT_PUBLIC_SALON_EMAIL || "contact@cophairstyle.fr"}`} 
                    className="text-gray-300 hover:text-secondary transition-colors text-sm"
                  >
                    {process.env.NEXT_PUBLIC_SALON_EMAIL || "contact@cophairstyle.fr"}
                  </a>
                </div>
              </div>

              {/* Badge Premium */}
              <div className="mt-6">
                <Badge className="bg-secondary/20 text-secondary border-secondary/30">
                  <SparklesIcon className="w-4 h-4 mr-2" />
                  Salon Premium
                </Badge>
              </div>
            </motion.div>

            {/* Liens rapides */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
            >
              <h4 className="text-lg font-semibold mb-6 flex items-center text-white">
                <span className="w-2 h-2 bg-secondary rounded-full mr-3"></span>
                Navigation
              </h4>
              <ul className="space-y-3">
                {quickLinks.map((link) => (
                  <li key={link.name}>
                    <Link
                      href={link.href}
                      className="text-gray-300 hover:text-secondary transition-colors text-sm flex items-center group"
                    >
                      <span className="w-1 h-1 bg-gray-500 rounded-full mr-3 group-hover:bg-secondary transition-colors"></span>
                      {link.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </motion.div>

            {/* Services */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
            >
              <h4 className="text-lg font-semibold mb-6 flex items-center text-white">
                <span className="w-2 h-2 bg-secondary rounded-full mr-3"></span>
                Nos Services
              </h4>
              <ul className="space-y-3">
                {services.map((service) => (
                  <li key={service.name}>
                    <Link
                      href={service.href}
                      className="text-gray-300 hover:text-secondary transition-colors text-sm flex items-center group"
                    >
                      <span className="w-1 h-1 bg-gray-500 rounded-full mr-3 group-hover:bg-secondary transition-colors"></span>
                      {service.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </motion.div>

            {/* Horaires et Contact */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
            >
              <h4 className="text-lg font-semibold mb-6 flex items-center text-white">
                <span className="w-2 h-2 bg-secondary rounded-full mr-3"></span>
                Horaires
              </h4>
              <div className="space-y-3 mb-6">
                {Object.entries(hours).map(([day, time]) => (
                  <div key={day} className="flex justify-between items-center text-sm">
                    <span className="text-gray-400">{day}</span>
                    <span className="text-gray-300 font-medium">{time}</span>
                  </div>
                ))}
              </div>

              {/* WhatsApp CTA */}
              <Card className="card-premium border-secondary/20 bg-secondary/5">
                <CardContent className="p-4">
                  <div className="text-center">
                    <div className="w-12 h-12 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-3">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 448 512"
                        className="h-6 w-6 fill-green-500"
                      >
                        <path d="M380.9 97.1C339 55.1 283.2 32 223.9 32c-122.4 0-222 99.6-222 222 0 39.1 10.2 77.3 29.6 111L0 480l117.7-30.9c32.4 17.7 68.9 27 106.1 27h.1c122.3 0 224.1-99.6 224.1-222 0-59.3-25.2-115-67.1-157zm-157 341.6c-33.2 0-65.7-8.9-94-25.7l-6.7-4-69.8 18.3L72 359.2l-4.4-7c-18.5-29.4-28.2-63.3-28.2-98.2 0-101.7 82.8-184.5 184.6-184.5 49.3 0 95.6 19.2 130.4 54.1 34.8 34.9 56.2 81.2 56.1 130.5 0 101.8-84.9 184.6-186.6 184.6zm101.2-138.2c-5.5-2.8-32.8-16.2-37.9-18-5.1-1.9-8.8-2.8-12.5 2.8-3.7 5.6-14.3 18-17.6 21.8-3.2 3.7-6.5 4.2-12 1.4-32.6-16.3-54-29.1-75.5-66-5.7-9.8 5.7-9.1 16.3-30.3 1.8-3.7.9-6.9-.5-9.7-1.4-2.8-12.5-30.1-17.1-41.2-4.5-10.8-9.1-9.3-12.5-9.5-3.2-.2-6.9-.2-10.6-.2-3.7 0-9.7 1.4-14.8 6.9-5.1 5.6-19.4 19-19.4 46.3 0 27.3 19.9 53.7 22.6 57.4 2.8 3.7 39.1 59.7 94.8 83.8 35.2 15.2 49 16.5 66.6 13.9 10.7-1.6 32.8-13.4 37.4-26.4 4.6-13 4.6-24.1 3.2-26.4-1.3-2.5-5-3.9-10.5-6.6z"/>
                      </svg>
                    </div>
                    <p className="text-sm text-gray-300 mb-3">Contact rapide</p>
                    <Button 
                      asChild
                      size="sm"
                      className="btn-gold w-full"
                    >
                      <a 
                        href={`https://wa.me/${whatsappNumber}?text=Bonjour,%20je%20souhaite%20des%20informations%20sur%20vos%20services%20de%20coiffure.`}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        WhatsApp
                      </a>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </div>
        </div>

        {/* Section réseaux sociaux */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="py-8 border-t border-gray-800"
        >
          <div className="text-center mb-8">
            <h4 className="text-xl font-semibold mb-4 text-white">Suivez-nous</h4>
            <p className="text-gray-400 mb-6">Découvrez nos dernières créations et tendances</p>
            <div className="flex justify-center space-x-4">
              {socialLinks.map((social) => (
                <motion.a
                  key={social.name}
                  href={social.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  whileHover={{ scale: 1.1, y: -2 }}
                  whileTap={{ scale: 0.95 }}
                  className="w-12 h-12 bg-secondary/20 rounded-full flex items-center justify-center border border-secondary/30 hover:bg-secondary/30 hover:border-secondary/50 transition-all duration-300"
                >
                  <span className="text-xl">{social.icon}</span>
                </motion.a>
              ))}
            </div>
          </div>
        </motion.div>

        <Separator className="bg-gray-800" />

        {/* Section copyright */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.5 }}
          className="py-8"
        >
          <div className="flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
            <div className="flex items-center space-x-2">
              <HeartIcon className="w-5 h-5 text-secondary" />
              <p className="text-gray-400 text-sm">
                © {currentYear} {process.env.NEXT_PUBLIC_SALON_NAME || "CopHairStyle"}. Tous droits réservés.
              </p>
            </div>
            
            <div className="flex items-center space-x-6">
              {legalLinks.map((link, index) => (
                <Link
                  key={link.name}
                  href={link.href}
                  className="text-gray-400 hover:text-secondary transition-colors text-sm"
                >
                  {link.name}
                </Link>
              ))}
            </div>
          </div>

          <div className="mt-4 text-center">
            <p className="text-xs text-gray-500">
              Développé avec ❤️ pour offrir la meilleure expérience de réservation
            </p>
          </div>
        </motion.div>
      </div>

      {/* Bouton scroll to top */}
      {showScrollTop && (
        <motion.button
          initial={{ opacity: 0, scale: 0 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0 }}
          onClick={scrollToTop}
          className="fixed bottom-8 right-8 w-12 h-12 bg-secondary text-black rounded-full shadow-gold hover:shadow-gold-lg transition-all duration-300 flex items-center justify-center z-40"
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
        >
          <ArrowUpIcon className="w-6 h-6" />
        </motion.button>
      )}
    </footer>
  );
} 