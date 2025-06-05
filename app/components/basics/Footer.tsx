'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { salonInfo } from '@/app/lib/config/info';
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
      url: process.env.NEXT_PUBLIC_SOCIAL_INSTAGRAM || `https://instagram.com/${salonInfo.name.toLowerCase()}`,
      icon: "📷"
    },
    {
      name: "Facebook",
      url: process.env.NEXT_PUBLIC_SOCIAL_FACEBOOK || `https://facebook.com/${salonInfo.name.toLowerCase()}`,
      icon: "👥"
    },
    {
      name: "TikTok", 
      url: process.env.NEXT_PUBLIC_SOCIAL_TIKTOK || `https://tiktok.com/@${salonInfo.name.toLowerCase()}`,
      icon: "🎵"
    },
    {
      name: "YouTube",
      url: process.env.NEXT_PUBLIC_SOCIAL_YOUTUBE || `https://youtube.com/@${salonInfo.name.toLowerCase()}`,
      icon: "📺"
    }
  ];

  // Horaires
  const hours = {
    "Lundi - Vendredi": process.env.NEXT_PUBLIC_SALON_HOURS_MON_FRI || "9h00 - 19h00",
    "Samedi": process.env.NEXT_PUBLIC_SALON_HOURS_SAT || "9h00 - 18h00",
    "Dimanche": process.env.NEXT_PUBLIC_SALON_HOURS_SUN || "Fermé"
  };

  return (
    <footer className="relative bg-gray-50 text-gray-800 overflow-hidden border-t border-gray-200">
      {/* Motif de fond décoratif */}
      <div className="absolute inset-0 opacity-20">
        <div className="absolute top-10 left-10 w-20 h-20 border-2 border-secondary rounded-full animate-pulse"></div>
        <div className="absolute top-32 right-20 w-16 h-16 border border-secondary rotate-45 animate-float"></div>
        <div className="absolute bottom-20 left-1/4 w-12 h-12 border border-secondary rounded-full animate-pulse"></div>
        <div className="absolute bottom-40 right-1/3 w-8 h-8 bg-secondary/30 rounded-full animate-float"></div>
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
                  <h3 className="text-2xl font-serif font-bold bg-gradient-to-r from-gray-900 via-secondary to-accent bg-clip-text text-transparent">
                    {salonInfo.name}
                  </h3>
                  <p className="text-sm text-gray-600">Salon de Coiffure Premium</p>
                </div>
              </div>
              
              <p className="text-gray-600 mb-6">Suivez-nous sur nos réseaux sociaux</p>
              
              {/* Section réseaux sociaux - dans la première colonne */}
              <div className="flex flex-wrap gap-3 mb-6">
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

              {/* Informations de contact */}
              <div className="space-y-4">
                <div className="flex items-start space-x-3">
                  <MapPinIcon className="w-5 h-5 text-secondary mt-1 flex-shrink-0" />
                  <p className="text-gray-800 text-sm">
                    {salonInfo.address}
                  </p>
                </div>
                <div className="flex items-center space-x-3">
                  <PhoneIcon className="w-5 h-5 text-secondary flex-shrink-0" />
                  <a 
                    href={`tel:${salonInfo.phone}`} 
                    className="text-gray-800 hover:text-secondary transition-colors text-sm"
                  >
                    {salonInfo.phoneDisplay}
                  </a>
                </div>
                <div className="flex items-center space-x-3">
                  <EnvelopeIcon className="w-5 h-5 text-secondary flex-shrink-0" />
                  <a 
                    href={`mailto:${salonInfo.email}`} 
                    className="text-gray-800 hover:text-secondary transition-colors text-sm"
                  >
                    {salonInfo.email}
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
              <h4 className="text-lg font-semibold mb-6 flex items-center text-gray-900">
                <span className="w-2 h-2 bg-secondary rounded-full mr-3"></span>
                Navigation
              </h4>
              <ul className="space-y-3">
                {quickLinks.map((link) => (
                  <li key={link.name}>
                    <Link
                      href={link.href}
                      className="text-gray-800 hover:text-secondary transition-colors text-sm flex items-center group"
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
              <h4 className="text-lg font-semibold mb-6 flex items-center text-gray-900">
                <span className="w-2 h-2 bg-secondary rounded-full mr-3"></span>
                Nos Services
              </h4>
              <ul className="space-y-3">
                {services.map((service) => (
                  <li key={service.name}>
                    <Link
                      href={service.href}
                      className="text-gray-800 hover:text-secondary transition-colors text-sm flex items-center group"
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
              <h4 className="text-lg font-semibold mb-6 flex items-center text-gray-900">
                <span className="w-2 h-2 bg-secondary rounded-full mr-3"></span>
                Horaires
              </h4>
              <div className="space-y-3 mb-6">
                {Object.entries(hours).map(([day, time]) => (
                  <div key={day} className="flex justify-between items-center text-sm">
                    <span className="text-gray-700">{day}</span>
                    <span className="text-gray-900 font-medium">{time}</span>
                  </div>
                ))}
              </div>

              {/* WhatsApp CTA */}
              
              <Link href={`https://wa.me/${salonInfo.whatsapp}`} target="_blank" rel="noopener noreferrer" className="flex justify-center">
                <Button size="lg" className="bg-green-500 hover:bg-green-600 text-white px-8 py-4 rounded-full text-lg font-semibold shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:scale-105 flex items-center gap-2">
                  <svg className="w-6 h-6" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z"/>
                    <path d="M12 0C5.373 0 0 5.373 0 12c0 2.625.846 5.059 2.284 7.031L.789 23.562l4.531-1.495A11.92 11.92 0 0012 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 22c-2.14 0-4.144-.617-5.84-1.686l-4.08 1.344 1.344-4.08A9.936 9.936 0 012 12c0-5.514 4.486-10 10-10s10 4.486 10 10-4.486 10-10 10z"/>
                  </svg>
                  WhatsApp
                </Button>
              </Link>
            </motion.div>
          </div>
        </div>

        <Separator className="bg-gray-300" />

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
              <p className="text-gray-600 text-sm">
                © {currentYear} {salonInfo.name}. Tous droits réservés.
              </p>
            </div>
            
            <div className="flex items-center space-x-6">
              {legalLinks.map((link, index) => (
                <Link
                  key={link.name}
                  href={link.href}
                  className="text-gray-800 hover:text-secondary transition-colors text-sm"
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