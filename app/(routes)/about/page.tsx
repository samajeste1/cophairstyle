'use client';

import Image from 'next/image';
import { motion } from 'framer-motion';

export default function AboutPage() {
  const phoneNumber = process.env.NEXT_PUBLIC_PHONE_NUMBER || "+33 1 23 45 67 89";

  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section */}
      <section className="relative h-[35vh]">
        <div className="absolute inset-0">
          <Image
            src="/images/barber.jpg"  // image de la page about en entete
            alt="Coiffeur"
            fill
            className="object-cover"
            priority
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black/70 to-black/50" />
        </div>
        <div className="relative h-full flex items-center">
          <div className="container mx-auto px-4">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1 }}
              className="max-w-3xl"
            >
              <h1 className="text-5xl font-bold text-white mb-6">
                Votre Coiffeur de <span className="text-red-500">Confiance</span>
              </h1>
              <div className="w-20 h-1 bg-red-500 mb-6"></div>
            </motion.div>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto py-16 px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="space-y-6"
          >
            <h2 className="text-3xl font-bold text-black mb-4">
              L'Excellence à Votre Service
            </h2>
            <p className="text-gray-700 leading-relaxed text-lg">
              Avec l'expérience d'un coiffeur chevronné ayant fait plusieurs instituts et gravi les échelons,
              je suis ambitieux et déterminé à vous offrir un service de coiffure haut de gamme et personnalisé.
              Ponctualité, discrétion et professionnalisme sont les maîtres mots
              de mon engagement envers vous.
            </p>

            <div className="space-y-4">
              {services.map((service, index) => (
                <motion.div
                  key={service}
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  viewport={{ once: true }}
                  className="flex items-center bg-gray-50 p-4 rounded-lg transition-transform hover:scale-105"
                >
                  <div className="flex-shrink-0">
                    <div className="w-6 h-6 text-red-500">
                      <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                    </div>
                  </div>
                  <span className="ml-3 text-gray-700 font-medium">{service}</span>
                </motion.div>
              ))}
            </div>

            <motion.div
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              transition={{ duration: 0.8 }}
              viewport={{ once: true }}
              className="pt-6 border-t border-gray-200"
            >
              <p className="text-gray-600 mb-4">
                Besoin d'informations supplémentaires ?
              </p>
              <a 
                href={`https://wa.me/${phoneNumber.replace(/\D/g, '')}?text=Bonjour,%20je%20souhaite%20des%20informations%20sur%20vos%20services%20de%20coiffure.`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center px-6 py-3 rounded-full text-white bg-green-500 hover:bg-green-600 transition-colors duration-200 text-lg font-medium"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 448 512"
                  className="h-5 w-5 mr-2 fill-current"
                >
                  <path d="M380.9 97.1C339 55.1 283.2 32 223.9 32c-122.4 0-222 99.6-222 222 0 39.1 10.2 77.3 29.6 111L0 480l117.7-30.9c32.4 17.7 68.9 27 106.1 27h.1c122.3 0 224.1-99.6 224.1-222 0-59.3-25.2-115-67.1-157zm-157 341.6c-33.2 0-65.7-8.9-94-25.7l-6.7-4-69.8 18.3L72 359.2l-4.4-7c-18.5-29.4-28.2-63.3-28.2-98.2 0-101.7 82.8-184.5 184.6-184.5 49.3 0 95.6 19.2 130.4 54.1 34.8 34.9 56.2 81.2 56.1 130.5 0 101.8-84.9 184.6-186.6 184.6zm101.2-138.2c-5.5-2.8-32.8-16.2-37.9-18-5.1-1.9-8.8-2.8-12.5 2.8-3.7 5.6-14.3 18-17.6 21.8-3.2 3.7-6.5 4.2-12 1.4-32.6-16.3-54-29.1-75.5-66-5.7-9.8 5.7-9.1 16.3-30.3 1.8-3.7.9-6.9-.5-9.7-1.4-2.8-12.5-30.1-17.1-41.2-4.5-10.8-9.1-9.3-12.5-9.5-3.2-.2-6.9-.2-10.6-.2-3.7 0-9.7 1.4-14.8 6.9-5.1 5.6-19.4 19-19.4 46.3 0 27.3 19.9 53.7 22.6 57.4 2.8 3.7 39.1 59.7 94.8 83.8 35.2 15.2 49 16.5 66.6 13.9 10.7-1.6 32.8-13.4 37.4-26.4 4.6-13 4.6-24.1 3.2-26.4-1.3-2.5-5-3.9-10.5-6.6z"/>
                </svg>
                Contacter sur WhatsApp
              </a>
            </motion.div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="relative h-[700px] rounded-2xl overflow-hidden"
          >
            <Image
              src="/images/barber.jpg"  // image de la page about du coiffeur
              alt="Coiffeur"
              fill
              className="object-cover object-top rounded-lg shadow-lg"
              priority
            />
          </motion.div>
        </div>
      </div>
    </div>
  );
}

const services = [
  "Service 24/7",
  "Expérimenté",
  "Réservation flexible"
]; 