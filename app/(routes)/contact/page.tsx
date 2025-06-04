'use client';

import { motion } from 'framer-motion';
import { 
  PhoneIcon,
  EnvelopeIcon,
  MapPinIcon,
  ClockIcon,
  CheckCircleIcon,
  SparklesIcon,
  HeartIcon,
  UserIcon,
  ChatBubbleBottomCenterTextIcon,
  CalendarDaysIcon
} from '@heroicons/react/24/outline';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import ContactFormParticulier from '@/components/ui/ContactFormParticulier';
import Link from 'next/link';

export default function ContactPage() {
  const contactInfo = [
    {
      icon: PhoneIcon,
      title: "Téléphone",
      value: process.env.NEXT_PUBLIC_PHONE_NUMBER || "+33 1 23 45 67 89",
      description: "Appelez-nous pour un rendez-vous",
      href: `tel:${(process.env.NEXT_PUBLIC_PHONE_NUMBER || "+33 1 23 45 67 89").replace(/\D/g, '')}`
    },
    {
      icon: EnvelopeIcon,
      title: "Email",
      value: process.env.NEXT_PUBLIC_SALON_EMAIL || "contact@cophairstyle.fr",
      description: "Écrivez-nous vos questions",
      href: `mailto:${process.env.NEXT_PUBLIC_SALON_EMAIL || "contact@cophairstyle.fr"}`
    },
    {
      icon: MapPinIcon,
      title: "Adresse",
      value: process.env.NEXT_PUBLIC_SALON_ADDRESS || "123 Avenue des Champs-Élysées, 75008 Paris",
      description: "Venez nous rendre visite",
      href: "#map"
    }
  ];

  const hours = [
    { day: "Lundi - Vendredi", time: process.env.NEXT_PUBLIC_SALON_HOURS_MON_FRI || "9h00 - 19h00" },
    { day: "Samedi", time: process.env.NEXT_PUBLIC_SALON_HOURS_SAT || "9h00 - 18h00" },
    { day: "Dimanche", time: process.env.NEXT_PUBLIC_SALON_HOURS_SUN || "Fermé" }
  ];

  const advantages = [
    { icon: CheckCircleIcon, text: "Expertise professionnelle reconnue", color: "text-green-500" },
    { icon: HeartIcon, text: "Service personnalisé et attentionné", color: "text-red-500" },
    { icon: SparklesIcon, text: "Produits haut de gamme exclusifs", color: "text-secondary" },
    { icon: UserIcon, text: "Équipe passionnée et créative", color: "text-blue-500" }
  ];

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
                <ChatBubbleBottomCenterTextIcon className="w-4 h-4 mr-2" />
                Contactez-nous
              </Badge>
              <h1 className="text-5xl md:text-6xl lg:text-7xl font-serif font-bold text-gray-900 leading-tight">
                <span className="bg-gradient-to-r from-primary via-primary-dark to-secondary bg-clip-text text-transparent">
                  Restons en
                </span>
                <span className="block text-secondary">Contact</span>
              </h1>
              <p className="text-xl lg:text-2xl text-gray-600 mt-6 font-light max-w-2xl mx-auto leading-relaxed">
                Une question, une demande de rendez-vous ou simplement envie d'échanger ? 
                <span className="text-primary font-medium"> Nous sommes là </span>
                pour vous accompagner.
              </p>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Contact Content */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
            
            {/* Formulaire de contact */}
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8 }}
              viewport={{ once: true }}
            >
              <div className="mb-8">
                <Badge className="mb-4 bg-secondary/10 text-secondary border-secondary/30">
                  <ChatBubbleBottomCenterTextIcon className="w-4 h-4 mr-2" />
                  Écrivez-nous
                </Badge>
                <h2 className="text-3xl md:text-4xl font-serif font-bold text-gray-900 mb-4">
                  Envoyez-nous un
                  <span className="block text-secondary">Message</span>
                </h2>
                <p className="text-gray-600 leading-relaxed">
                  Partagez vos questions, demandes spéciales ou prenez rendez-vous directement via notre formulaire sécurisé.
                </p>
              </div>
              <ContactFormParticulier />
            </motion.div>

            {/* Informations de contact */}
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              viewport={{ once: true }}
              className="space-y-8"
            >
              {/* Coordonnées */}
              <div>
                <Badge className="mb-4 bg-secondary/10 text-secondary border-secondary/30">
                  <UserIcon className="w-4 h-4 mr-2" />
                  Nos Coordonnées
                </Badge>
                <h2 className="text-3xl md:text-4xl font-serif font-bold text-gray-900 mb-6">
                  Trouvez-nous
                  <span className="block text-secondary">Facilement</span>
                </h2>
                
                <div className="space-y-4">
                  {contactInfo.map((info, index) => (
                    <motion.a
                      key={info.title}
                      href={info.href}
                      initial={{ opacity: 0, y: 20 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.5, delay: index * 0.1 }}
                      viewport={{ once: true }}
                      className="group block"
                    >
                      <Card className="card-premium border-secondary/20 hover-lift">
                        <CardContent className="p-6">
                          <div className="flex items-start space-x-4">
                            <div className="p-3 bg-secondary/10 rounded-lg group-hover:bg-secondary/20 transition-colors">
                              <info.icon className="w-6 h-6 text-secondary" />
                            </div>
                            <div className="flex-1">
                              <h4 className="font-semibold text-gray-900 mb-1">{info.title}</h4>
                              <p className="text-secondary font-medium mb-1">{info.value}</p>
                              <p className="text-sm text-gray-600">{info.description}</p>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    </motion.a>
                  ))}
                </div>
              </div>

              {/* Horaires */}
              <Card className="card-premium border-secondary/20">
                <CardHeader>
                  <CardTitle className="text-2xl text-gray-900 flex items-center">
                    <ClockIcon className="w-6 h-6 mr-3 text-secondary" />
                    Horaires d'Ouverture
                  </CardTitle>
                  <CardDescription className="text-gray-600">
                    Nous vous accueillons
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {hours.map((schedule, index) => (
                      <motion.div
                        key={schedule.day}
                        initial={{ opacity: 0, x: 20 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.5, delay: index * 0.1 }}
                        viewport={{ once: true }}
                        className="flex justify-between items-center p-3 rounded-lg bg-gray-50 hover:bg-gray-100 transition-colors"
                      >
                        <span className="text-gray-700 font-medium">{schedule.day}</span>
                        <span className={`font-semibold ${schedule.time === 'Fermé' ? 'text-red-500' : 'text-secondary'}`}>
                          {schedule.time}
                        </span>
                      </motion.div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Avantages */}
              <Card className="card-premium border-secondary/20">
                <CardHeader>
                  <CardTitle className="text-2xl text-gray-900 flex items-center">
                    <SparklesIcon className="w-6 h-6 mr-3 text-secondary" />
                    Pourquoi Nous Choisir ?
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {advantages.map((advantage, index) => (
                      <motion.div
                        key={advantage.text}
                        initial={{ opacity: 0, x: 20 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.5, delay: index * 0.1 }}
                        viewport={{ once: true }}
                        className="flex items-center space-x-3 p-3 rounded-lg bg-gray-50 hover:bg-gray-100 transition-colors"
                      >
                        <advantage.icon className={`w-5 h-5 ${advantage.color} flex-shrink-0`} />
                        <span className="text-gray-700">{advantage.text}</span>
                      </motion.div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </div>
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
              Réservation Rapide
            </Badge>
            <h2 className="text-4xl md:text-5xl font-serif font-bold mb-6 text-gray-900">
              Prêt pour une Nouvelle
              <span className="block text-secondary">Coiffure ?</span>
            </h2>
            <p className="text-xl text-gray-600 mb-8 leading-relaxed max-w-2xl mx-auto">
              Réservez dès maintenant votre rendez-vous et découvrez l'art de la coiffure premium
            </p>
            
            <div className="flex flex-wrap justify-center gap-6">
              <Button asChild className="btn-gold">
                <Link href="/booking">
                  <CalendarDaysIcon className="w-5 h-5 mr-2" />
                  Réserver Maintenant
                </Link>
              </Button>
              <Button asChild variant="outline" className="btn-gold-outline">
                <Link href="/gallery">
                  Voir Nos Réalisations
                </Link>
              </Button>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
} 