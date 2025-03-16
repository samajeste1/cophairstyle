'use client';

import { useSession } from 'next-auth/react';
import Image from 'next/image';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';
import FeaturedTestimonials from "@/app/components/home/FeaturedTestimonials";
import { ScissorsIcon, ClockIcon, SparklesIcon, UserGroupIcon } from '@heroicons/react/24/outline';

export default function HomeContent() {
  const { data: session } = useSession();
  const [showWhatsAppTooltip, setShowWhatsAppTooltip] = useState(false);
  const phoneNumber = process.env.NEXT_PUBLIC_PHONE_NUMBER || "+33 1 23 45 67 89";
  const emailContact = process.env.NEXT_PUBLIC_EMAIL_CONTACT || "contact@cophairstyle.com";

  // Afficher la bulle de message après 3 secondes
  useEffect(() => {
    const timer = setTimeout(() => {
      setShowWhatsAppTooltip(true);
    }, 3000);

    return () => clearTimeout(timer);
  }, []);

  return (
    <main className="min-h-screen">
      {/* WhatsApp Button avec bulle de message */}
      <div className="fixed bottom-6 right-6 z-50 flex items-end">
        {showWhatsAppTooltip && (
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="mr-4 mb-2 bg-white p-3 rounded-xl shadow-luxury max-w-xs border border-secondary/10"
          >
            <div className="relative">
              <p className="text-gray-700 text-sm">Besoin d'aide pour réserver ? Discutons sur WhatsApp !</p>
              <button 
                onClick={() => setShowWhatsAppTooltip(false)}
                className="absolute -top-2 -right-2 bg-background-light rounded-full w-5 h-5 flex items-center justify-center text-xs hover:bg-secondary/10 transition-colors"
              >
                &times;
              </button>
              <div className="absolute -bottom-3 right-2 w-3 h-3 bg-white transform rotate-45 border-r border-b border-secondary/10"></div>
            </div>
          </motion.div>
        )}
        <a
          href={`https://wa.me/${phoneNumber.replace(/\D/g, '')}?text=Bonjour,%20je%20souhaite%20des%20informations%20sur%20vos%20services%20de%20coiffure.`}
          target="_blank"
          rel="noopener noreferrer"
          className="bg-green-500 text-white p-4 rounded-full shadow-luxury hover:bg-green-600 transition-all duration-300 flex items-center justify-center hover:scale-105"
          aria-label="Contactez-nous sur WhatsApp"
          onMouseEnter={() => !showWhatsAppTooltip && setShowWhatsAppTooltip(true)}
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 448 512"
            className="h-6 w-6 fill-current"
          >
            <path d="M380.9 97.1C339 55.1 283.2 32 223.9 32c-122.4 0-222 99.6-222 222 0 39.1 10.2 77.3 29.6 111L0 480l117.7-30.9c32.4 17.7 68.9 27 106.1 27h.1c122.3 0 224.1-99.6 224.1-222 0-59.3-25.2-115-67.1-157zm-157 341.6c-33.2 0-65.7-8.9-94-25.7l-6.7-4-69.8 18.3L72 359.2l-4.4-7c-18.5-29.4-28.2-63.3-28.2-98.2 0-101.7 82.8-184.5 184.6-184.5 49.3 0 95.6 19.2 130.4 54.1 34.8 34.9 56.2 81.2 56.1 130.5 0 101.8-84.9 184.6-186.6 184.6zm101.2-138.2c-5.5-2.8-32.8-16.2-37.9-18-5.1-1.9-8.8-2.8-12.5 2.8-3.7 5.6-14.3 18-17.6 21.8-3.2 3.7-6.5 4.2-12 1.4-32.6-16.3-54-29.1-75.5-66-5.7-9.8 5.7-9.1 16.3-30.3 1.8-3.7.9-6.9-.5-9.7-1.4-2.8-12.5-30.1-17.1-41.2-4.5-10.8-9.1-9.3-12.5-9.5-3.2-.2-6.9-.2-10.6-.2-3.7 0-9.7 1.4-14.8 6.9-5.1 5.6-19.4 19-19.4 46.3 0 27.3 19.9 53.7 22.6 57.4 2.8 3.7 39.1 59.7 94.8 83.8 35.2 15.2 49 16.5 66.6 13.9 10.7-1.6 32.8-13.4 37.4-26.4 4.6-13 4.6-24.1 3.2-26.4-1.3-2.5-5-3.9-10.5-6.6z"/>
          </svg>
        </a>
      </div>

      {/* Hero Section avec vidéo en arrière-plan */}
      <section className="relative h-screen">
        <div className="absolute inset-0 z-0">
          <video
            autoPlay
            loop
            muted
            playsInline
            className="w-full h-full object-cover"
          >
            <source src="/videos/background.mp4" type="video/mp4" />
          </video>
          <div className="absolute inset-0 bg-gradient-to-r from-black/70 to-black/50" />
        </div>

        <div className="relative z-10 h-full flex items-center">
          <div className="container mx-auto px-4">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1 }}
              className="max-w-3xl"
            >
              <h1 className="text-5xl md:text-6xl font-serif font-bold text-white mb-6 leading-tight">
                L'Art de la <span className="text-secondary">Coiffure</span>
              </h1>
              <p className="text-xl text-gray-200 mb-8">
                Un salon de coiffure haut de gamme où expertise et élégance se rencontrent
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Link
                  href={session ? "/dashboard" : "/auth/signin?callbackUrl=/dashboard"}
                  className="bg-secondary text-primary px-8 py-4 rounded-md hover:bg-secondary-light transition-colors text-base font-medium gold-shine"
                >
                  {session ? "Mon espace client" : "Réserver maintenant"}
                </Link>
                <Link
                  href="/about"
                  className="bg-white/10 text-white px-8 py-4 rounded-md hover:bg-white/20 transition-colors text-base font-medium backdrop-blur-sm"
                >
                  Découvrir le salon
                </Link>
              </div>
            </motion.div>
          </div>
        </div>

        {/* Scroll indicator */}
        <div className="absolute bottom-10 left-1/2 transform -translate-x-1/2 z-10">
          <motion.div
            animate={{ y: [0, 10, 0] }}
            transition={{ repeat: Infinity, duration: 1.5 }}
            className="flex flex-col items-center"
          >
            <span className="text-white text-sm mb-2">Découvrir</span>
            <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
            </svg>
          </motion.div>
        </div>
      </section>

      {/* Section Services avec design en grille moderne */}
      <section id="services" className="py-20 bg-white luxury-bg">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl font-serif font-bold mb-4">Nos Services</h2>
            <div className="w-20 h-1 bg-secondary mx-auto mb-6"></div>
            <p className="text-lg text-gray-600 max-w-3xl mx-auto">
              Découvrez notre gamme de services de coiffure haut de gamme, conçus pour sublimer votre beauté naturelle
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {services.map((service, index) => (
              <motion.div
                key={service.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.2 }}
                viewport={{ once: true }}
                className="group relative overflow-hidden rounded-xl shadow-luxury hover:shadow-luxury-hover hover-lift"
              >
                <Image
                  src={service.image}
                  alt={service.title}
                  width={400}
                  height={300}
                  className="w-full h-[300px] object-cover transition-transform duration-500 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-primary/90 to-transparent flex flex-col justify-end p-6">
                  <h3 className="text-2xl font-serif font-bold text-white mb-2">{service.title}</h3>
                  <p className="text-gray-200 mb-4">{service.description}</p>
                  <div className="flex justify-between items-center">
                    <span className="text-secondary font-bold">{service.price}</span>
                    <Link 
                      href={session ? "/dashboard" : "/auth/signin?callbackUrl=/dashboard"}
                      className="bg-secondary text-primary px-4 py-2 rounded text-sm font-medium hover:bg-secondary-light transition-colors"
                    >
                      Réserver
                    </Link>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Section Avantages avec design asymétrique */}
      <section className="py-20 bg-primary text-white">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8 }}
              viewport={{ once: true }}
            >
              <h2 className="text-4xl font-serif font-bold mb-6">Pourquoi nous choisir ?</h2>
              <div className="w-20 h-1 bg-secondary mb-8"></div>
              <div className="space-y-8">
                {advantages.map((advantage, index) => (
                  <div key={advantage.title} className="flex items-start gap-4">
                    <div className="flex-shrink-0 w-12 h-12 rounded-full bg-secondary flex items-center justify-center text-primary">
                      {advantage.icon}
                    </div>
                    <div>
                      <h3 className="text-xl font-semibold mb-2">{advantage.title}</h3>
                      <p className="text-gray-300">{advantage.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8 }}
              viewport={{ once: true }}
              className="relative h-[600px] rounded-xl overflow-hidden"
            >
              <Image
                src="/images/salon.png"
                alt="Intérieur du salon"
                fill
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-primary/50 to-transparent"></div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Section Témoignages */}
      <section className="py-20 bg-background-light">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl font-serif font-bold mb-4">Ce que disent nos clients</h2>
            <div className="w-20 h-1 bg-secondary mx-auto mb-6"></div>
            <p className="text-lg text-gray-600 max-w-3xl mx-auto">
              Découvrez les expériences de nos clients satisfaits
            </p>
          </motion.div>
          
          <FeaturedTestimonials />
        </div>
      </section>

      {/* Section CTA avec design moderne */}
      <section className="relative py-20 overflow-hidden">
        <div className="absolute inset-0 z-0">
          <Image
            src="/images/cta-background.webp"
            alt="Background"
            fill
            className="object-cover"
          />
          <div className="absolute inset-0 bg-primary/80" />
        </div>
        <div className="relative z-10 container mx-auto px-4 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="max-w-3xl mx-auto"
          >
            <h2 className="text-4xl font-serif font-bold text-white mb-6">
              Prêt pour une expérience de coiffure exceptionnelle ?
            </h2>
            <p className="text-xl text-gray-200 mb-8">
              Réservez votre rendez-vous dès maintenant et découvrez l'excellence
            </p>
            <Link
              href={session ? "/dashboard" : "/auth/signin?callbackUrl=/dashboard"}
              className="inline-block bg-secondary text-primary px-8 py-4 rounded-md hover:bg-secondary-light transition-colors text-base font-medium gold-shine"
            >
              {session ? "Mon espace client" : "Réserver maintenant"}
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Section Contactez-nous */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="text-4xl font-serif font-bold mb-4">Contactez-nous</h2>
            <div className="w-20 h-1 bg-secondary mx-auto mb-6"></div>
            <p className="text-lg text-gray-600 max-w-3xl mx-auto">
              Notre équipe est disponible pour répondre à toutes vos questions
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto">
            <motion.a
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              viewport={{ once: true }}
              href={`https://wa.me/${phoneNumber.replace(/\D/g, '')}?text=Bonjour,%20je%20souhaite%20des%20informations%20sur%20vos%20services%20de%20coiffure.`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex flex-col items-center p-6 bg-white rounded-xl shadow-luxury hover:shadow-luxury-hover hover-lift"
            >
              <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mb-4">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 448 512"
                  className="w-8 h-8 text-primary fill-current"
                >
                  <path d="M380.9 97.1C339 55.1 283.2 32 223.9 32c-122.4 0-222 99.6-222 222 0 39.1 10.2 77.3 29.6 111L0 480l117.7-30.9c32.4 17.7 68.9 27 106.1 27h.1c122.3 0 224.1-99.6 224.1-222 0-59.3-25.2-115-67.1-157zm-157 341.6c-33.2 0-65.7-8.9-94-25.7l-6.7-4-69.8 18.3L72 359.2l-4.4-7c-18.5-29.4-28.2-63.3-28.2-98.2 0-101.7 82.8-184.5 184.6-184.5 49.3 0 95.6 19.2 130.4 54.1 34.8 34.9 56.2 81.2 56.1 130.5 0 101.8-84.9 184.6-186.6 184.6zm101.2-138.2c-5.5-2.8-32.8-16.2-37.9-18-5.1-1.9-8.8-2.8-12.5 2.8-3.7 5.6-14.3 18-17.6 21.8-3.2 3.7-6.5 4.2-12 1.4-32.6-16.3-54-29.1-75.5-66-5.7-9.8 5.7-9.1 16.3-30.3 1.8-3.7.9-6.9-.5-9.7-1.4-2.8-12.5-30.1-17.1-41.2-4.5-10.8-9.1-9.3-12.5-9.5-3.2-.2-6.9-.2-10.6-.2-3.7 0-9.7 1.4-14.8 6.9-5.1 5.6-19.4 19-19.4 46.3 0 27.3 19.9 53.7 22.6 57.4 2.8 3.7 39.1 59.7 94.8 83.8 35.2 15.2 49 16.5 66.6 13.9 10.7-1.6 32.8-13.4 37.4-26.4 4.6-13 4.6-24.1 3.2-26.4-1.3-2.5-5-3.9-10.5-6.6z"/>
                </svg>
              </div>
              <h3 className="text-lg font-semibold mb-2">WhatsApp</h3>
              <p className="text-gray-600 text-center">{phoneNumber}</p>
            </motion.a>

            <motion.a
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              viewport={{ once: true }}
              href={`mailto:${emailContact}`}
              className="flex flex-col items-center p-6 bg-white rounded-xl shadow-luxury hover:shadow-luxury-hover hover-lift"
            >
              <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mb-4">
                <svg className="w-8 h-8 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
              </div>
              <h3 className="text-lg font-semibold mb-2">Email</h3>
              <p className="text-gray-600 text-center">{emailContact}</p>
            </motion.a>

            <motion.a
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.4 }}
              viewport={{ once: true }}
              href="https://maps.google.com"
              target="_blank"
              rel="noopener noreferrer"
              className="flex flex-col items-center p-6 bg-white rounded-xl shadow-luxury hover:shadow-luxury-hover hover-lift"
            >
              <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mb-4">
                <svg className="w-8 h-8 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
              </div>
              <h3 className="text-lg font-semibold mb-2">Adresse</h3>
              <p className="text-gray-600 text-center">123 Avenue des Champs-Élysées, 75008 Paris</p>
            </motion.a>
          </div>
        </div>
      </section>
    </main>
  );
}

// Données des services
const services = [
  {
    title: "Coupe Homme",
    description: "Une coupe précise et élégante, adaptée à votre style et à la forme de votre visage.",
    image: "/images/homme.jpg",
    price: "À partir de 30€"
  },
  {
    title: "Coupe Femme",
    description: "Une coupe personnalisée qui met en valeur votre beauté naturelle et votre personnalité.",
    image: "/images/femme.png",
    price: "À partir de 45€"
  },
  {
    title: "Coloration",
    description: "Des colorations de qualité supérieure pour un résultat éclatant et durable.",
    image: "/images/coloration.png",
    price: "À partir de 60€"
  }
];

// Données des avantages
const advantages = [
  {
    title: "Expertise professionnelle",
    description: "Nos coiffeurs sont formés aux dernières techniques et tendances pour vous offrir le meilleur service.",
    icon: <ScissorsIcon className="w-6 h-6" />
  },
  {
    title: "Produits haut de gamme",
    description: "Nous utilisons exclusivement des produits de qualité supérieure pour prendre soin de vos cheveux.",
    icon: <SparklesIcon className="w-6 h-6" />
  },
  {
    title: "Réservation flexible",
    description: "Réservez facilement en ligne et modifiez votre rendez-vous selon vos besoins.",
    icon: <ClockIcon className="w-6 h-6" />
  },
  {
    title: "Expérience personnalisée",
    description: "Chaque client reçoit une attention particulière et un service adapté à ses besoins spécifiques.",
    icon: <UserGroupIcon className="w-6 h-6" />
  }
]; 