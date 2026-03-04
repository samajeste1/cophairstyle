// Directive indiquant que ce composant s'exécute côté client (navigateur)
'use client';

// Importation de la bibliothèque d'animations Framer Motion
import { motion } from 'framer-motion';
// Importation des informations du salon (téléphone, email, adresse, horaires) depuis la configuration
import { salonInfo } from '@/app/lib/config/info';
// Importation des icônes Heroicons utilisées dans la page
import {
  PhoneIcon,           // Icône de téléphone
  EnvelopeIcon,        // Icône d'enveloppe (email)
  MapPinIcon,          // Icône de localisation (adresse)
  ClockIcon,           // Icône d'horloge (horaires)
  CheckCircleIcon,     // Icône de coche dans un cercle (avantages)
  SparklesIcon,        // Icône d'étoiles (produits premium)
  HeartIcon,           // Icône de coeur (service attentionné)
  UserIcon,            // Icône d'utilisateur (équipe)
  ChatBubbleBottomCenterTextIcon, // Icône de bulle de conversation
  CalendarDaysIcon     // Icône de calendrier (réservation)
} from '@heroicons/react/24/outline';
// Importation des composants UI de carte et autres depuis la bibliothèque
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
// Importation du composant Badge pour les étiquettes stylisées
import { Badge } from '@/components/ui/badge';
// Importation du composant Button réutilisable
import { Button } from '@/components/ui/button';
// Importation du composant Separator (séparateur visuel)
import { Separator } from '@/components/ui/separator';
// Importation du formulaire de contact pour les particuliers
import ContactFormParticulier from '@/components/ui/ContactFormParticulier';
// Importation du composant Link de Next.js pour la navigation interne
import Link from 'next/link';

// Définition et exportation par défaut du composant de la page Contact
export default function ContactPage() {
  // Tableau des informations de contact (téléphone, email, adresse) avec icônes et liens
  const contactInfo = [
    {
      // Icône de téléphone pour cette carte de contact
      icon: PhoneIcon,
      // Titre de la section contact
      title: "Téléphone",
      // Numéro de téléphone formaté pour l'affichage
      value: salonInfo.phoneDisplay,
      // Description incitant à appeler
      description: "Appelez-nous pour un rendez-vous",
      // Lien cliquable pour lancer un appel téléphonique
      href: `tel:${salonInfo.phone}`
    },
    {
      // Icône d'enveloppe pour l'email
      icon: EnvelopeIcon,
      // Titre de la section email
      title: "Email",
      // Adresse email du salon
      value: salonInfo.email,
      // Description incitant à écrire
      description: "Écrivez-nous vos questions",
      // Lien cliquable pour ouvrir le client email
      href: `mailto:${salonInfo.email}`
    },
    {
      // Icône de localisation pour l'adresse
      icon: MapPinIcon,
      // Titre de la section adresse
      title: "Adresse",
      // Adresse physique du salon
      value: salonInfo.address,
      // Description incitant à venir
      description: "Venez nous rendre visite",
      // Lien vers la section carte de la page
      href: "#map"
    }
  ];

  // Tableau des horaires d'ouverture du salon
  const hours = [
    // Horaires du lundi au vendredi
    { day: "Lundi - Vendredi", time: salonInfo.hours.monday_friday },
    // Horaires du samedi
    { day: "Samedi", time: salonInfo.hours.saturday },
    // Horaires du dimanche (généralement fermé)
    { day: "Dimanche", time: salonInfo.hours.sunday }
  ];

  // Tableau des avantages du salon avec icônes et couleurs associées
  const advantages = [
    // Avantage 1 : expertise professionnelle avec icône de coche verte
    { icon: CheckCircleIcon, text: "Expertise professionnelle reconnue", color: "text-green-500" },
    // Avantage 2 : service personnalisé avec icône de coeur rouge
    { icon: HeartIcon, text: "Service personnalisé et attentionné", color: "text-red-500" },
    // Avantage 3 : produits haut de gamme avec icône d'étoiles dorées
    { icon: SparklesIcon, text: "Produits haut de gamme exclusifs", color: "text-secondary" },
    // Avantage 4 : équipe passionnée avec icône d'utilisateur bleue
    { icon: UserIcon, text: "Équipe passionnée et créative", color: "text-blue-500" }
  ];

  // Animation variants identiques à la page d'accueil - animation d'apparition du bas vers le haut
  const fadeInUp = {
    // État initial : invisible et décalé de 60px vers le bas
    initial: { opacity: 0, y: 60 },
    // État final : visible et en position normale
    animate: { opacity: 1, y: 0 },
    // Configuration de la transition : durée de 0.6s avec accélération "easeOut"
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

  // Rendu principal de la page Contact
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
            {/* Animation d'apparition du bas vers le haut pour le contenu principal */}
            <motion.div variants={fadeInUp}>
              {/* Badge décoratif avec icône de conversation */}
              <Badge className="mb-6 px-4 py-2 bg-primary/10 text-primary border-primary/20 hover:bg-primary/20 hover:border-primary/30 transition-all duration-300">
                <ChatBubbleBottomCenterTextIcon className="w-4 h-4 mr-2" />
                Contactez-nous
              </Badge>
              {/* Titre principal de la page avec dégradé de couleurs */}
              <h1 className="text-5xl md:text-6xl lg:text-7xl font-serif font-bold text-gray-900 leading-tight">
                {/* Première ligne du titre avec effet dégradé sur le texte */}
                <span className="bg-gradient-to-r from-primary via-primary-dark to-secondary bg-clip-text text-transparent">
                  Restons en
                </span>
                {/* Deuxième ligne du titre en couleur secondaire */}
                <span className="block text-secondary">Contact</span>
              </h1>
              {/* Sous-titre descriptif avec mise en avant du texte important */}
              <p className="text-xl lg:text-2xl text-gray-600 mt-6 font-light max-w-2xl mx-auto leading-relaxed">
                Une question, une demande de rendez-vous ou simplement envie d'échanger ?
                {/* Texte mis en valeur avec la couleur primaire */}
                <span className="text-primary font-medium"> Nous sommes là </span>
                pour vous accompagner.
              </p>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Section du contenu principal : formulaire et informations de contact */}
      <section className="py-20">
        {/* Conteneur centré avec largeur maximale */}
        <div className="max-w-7xl mx-auto px-4">
          {/* Grille responsive : 1 colonne sur mobile, 2 colonnes sur grand écran */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">

            {/* Colonne gauche : Formulaire de contact avec animation d'entrée depuis la gauche */}
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8 }}
              viewport={{ once: true }}
            >
              {/* En-tête de la section formulaire */}
              <div className="mb-8">
                {/* Badge décoratif avec icône de conversation */}
                <Badge className="mb-4 bg-secondary/10 text-secondary border-secondary/30">
                  <ChatBubbleBottomCenterTextIcon className="w-4 h-4 mr-2" />
                  Écrivez-nous
                </Badge>
                {/* Titre de la section formulaire */}
                <h2 className="text-3xl md:text-4xl font-serif font-bold text-gray-900 mb-4">
                  Envoyez-nous un
                  {/* Sous-titre en couleur secondaire */}
                  <span className="block text-secondary">Message</span>
                </h2>
                {/* Description invitant à utiliser le formulaire */}
                <p className="text-gray-600 leading-relaxed">
                  Partagez vos questions, demandes spéciales ou prenez rendez-vous directement via notre formulaire sécurisé.
                </p>
              </div>
              {/* Composant du formulaire de contact pour les particuliers */}
              <ContactFormParticulier />
            </motion.div>

            {/* Colonne droite : Informations de contact avec animation d'entrée depuis la droite */}
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              viewport={{ once: true }}
              className="space-y-8"
            >
              {/* Sous-section des coordonnées */}
              <div>
                {/* Badge décoratif pour les coordonnées */}
                <Badge className="mb-4 bg-secondary/10 text-secondary border-secondary/30">
                  <UserIcon className="w-4 h-4 mr-2" />
                  Nos Coordonnées
                </Badge>
                {/* Titre de la section coordonnées */}
                <h2 className="text-3xl md:text-4xl font-serif font-bold text-gray-900 mb-6">
                  Trouvez-nous
                  {/* Sous-titre en couleur secondaire */}
                  <span className="block text-secondary">Facilement</span>
                </h2>

                {/* Conteneur des cartes de contact empilées verticalement */}
                <div className="space-y-4">
                  {/* Boucle sur chaque information de contact (téléphone, email, adresse) */}
                  {contactInfo.map((info, index) => (
                    // Lien animé pour chaque carte de contact
                    <motion.a
                      key={info.title}
                      href={info.href}
                      initial={{ opacity: 0, y: 20 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.5, delay: index * 0.1 }}
                      viewport={{ once: true }}
                      className="group block"
                    >
                      {/* Carte de contact avec ombre et effet d'élévation au survol */}
                      <Card className="bg-white border-gray-200 shadow-lg hover-lift">
                        <CardContent className="p-6">
                          {/* Disposition horizontale de l'icône et du texte */}
                          <div className="flex items-start space-x-4">
                            {/* Conteneur de l'icône avec fond coloré et transition au survol */}
                            <div className="p-3 bg-secondary/10 rounded-lg group-hover:bg-secondary/20 transition-colors">
                              {/* Icône dynamique correspondant au type de contact */}
                              <info.icon className="w-6 h-6 text-secondary" />
                            </div>
                            {/* Conteneur du texte */}
                            <div className="flex-1">
                              {/* Titre de la carte (Téléphone, Email, Adresse) */}
                              <h4 className="font-semibold text-gray-900 mb-1">{info.title}</h4>
                              {/* Valeur du contact (numéro, email, adresse) en couleur secondaire */}
                              <p className="text-secondary font-medium mb-1">{info.value}</p>
                              {/* Description de l'action associée */}
                              <p className="text-sm text-gray-600">{info.description}</p>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    </motion.a>
                  ))}
                </div>
              </div>

              {/* Carte des horaires d'ouverture */}
              <Card className="bg-white border-gray-200 shadow-lg">
                <CardHeader>
                  {/* Titre avec icône d'horloge */}
                  <CardTitle className="text-2xl text-gray-900 flex items-center">
                    <ClockIcon className="w-6 h-6 mr-3 text-secondary" />
                    Horaires d'Ouverture
                  </CardTitle>
                  {/* Sous-titre de la carte */}
                  <CardDescription className="text-gray-600">
                    Nous vous accueillons
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {/* Conteneur des lignes d'horaires */}
                  <div className="space-y-4">
                    {/* Boucle sur chaque jour/plage horaire */}
                    {hours.map((schedule, index) => (
                      // Ligne animée pour chaque horaire avec animation au défilement
                      <motion.div
                        key={schedule.day}
                        initial={{ opacity: 0, x: 20 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.5, delay: index * 0.1 }}
                        viewport={{ once: true }}
                        className="flex justify-between items-center p-3 rounded-lg bg-gray-50 hover:bg-gray-100 transition-colors"
                      >
                        {/* Nom du jour ou de la plage de jours */}
                        <span className="text-gray-700 font-medium">{schedule.day}</span>
                        {/* Horaires avec couleur rouge si fermé, secondaire sinon */}
                        <span className={`font-semibold ${schedule.time === 'Fermé' ? 'text-red-500' : 'text-secondary'}`}>
                          {schedule.time}
                        </span>
                      </motion.div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Carte des avantages du salon */}
              <Card className="bg-white border-gray-200 shadow-lg">
                <CardHeader>
                  {/* Titre avec icône d'étoiles */}
                  <CardTitle className="text-2xl text-gray-900 flex items-center">
                    <SparklesIcon className="w-6 h-6 mr-3 text-secondary" />
                    Pourquoi Nous Choisir ?
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {/* Conteneur des lignes d'avantages */}
                  <div className="space-y-4">
                    {/* Boucle sur chaque avantage */}
                    {advantages.map((advantage, index) => (
                      // Ligne animée pour chaque avantage avec animation au défilement
                      <motion.div
                        key={advantage.text}
                        initial={{ opacity: 0, x: 20 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.5, delay: index * 0.1 }}
                        viewport={{ once: true }}
                        className="flex items-center space-x-3 p-3 rounded-lg bg-gray-50 hover:bg-gray-100 transition-colors"
                      >
                        {/* Icône de l'avantage avec sa couleur spécifique */}
                        <advantage.icon className={`w-5 h-5 ${advantage.color} flex-shrink-0`} />
                        {/* Texte de l'avantage */}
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

      {/* Section d'appel à l'action (CTA) en bas de page */}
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
              Réservation Rapide
            </Badge>
            {/* Titre de la section CTA */}
            <h2 className="text-4xl md:text-5xl font-serif font-bold mb-6 text-gray-900">
              Prêt pour une Nouvelle
              {/* Sous-titre en couleur secondaire */}
              <span className="block text-secondary">Coiffure ?</span>
            </h2>
            {/* Texte d'accroche invitant à réserver */}
            <p className="text-xl text-gray-600 mb-8 leading-relaxed max-w-2xl mx-auto">
              Réservez dès maintenant votre rendez-vous et découvrez l'art de la coiffure premium
            </p>

            {/* Conteneur des boutons CTA centrés */}
            <div className="flex flex-wrap justify-center gap-6">
              {/* Bouton principal de réservation avec style doré */}
              <Button asChild className="btn-gold">
                <Link href="/booking">
                  {/* Icône de calendrier avant le texte */}
                  <CalendarDaysIcon className="w-5 h-5 mr-2" />
                  Réserver Maintenant
                </Link>
              </Button>
              {/* Bouton secondaire vers la galerie avec bordure dorée */}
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
