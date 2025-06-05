'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { signOut } from 'next-auth/react';
import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { salonInfo } from '@/app/lib/config/info';
import { PremiumButton } from '@/components/ui/premium-button';
import { 
  Bars3Icon,
  XMarkIcon,
  UserIcon,
  CalendarDaysIcon,
  ScissorsIcon,
  InformationCircleIcon,
  PhoneIcon,
  ChatBubbleBottomCenterTextIcon,
  ArrowRightOnRectangleIcon,
  ArrowLeftOnRectangleIcon,
  SparklesIcon,
  HomeIcon,
  PhotoIcon,
  Cog6ToothIcon,
  StarIcon,
  UserCircleIcon,
  ClockIcon
} from '@heroicons/react/24/outline';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/app/hooks/useAuth';

export default function Navbar() {
  const pathname = usePathname();
  const { session, status } = useAuth();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  
  const menuRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);
  const userButtonRef = useRef<HTMLButtonElement>(null);

  // Gestion du scroll pour changer l'apparence de la navbar
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Fermeture du menu mobile au clic à l'extérieur
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && 
          buttonRef.current && 
          !menuRef.current.contains(event.target as Node) && 
          !buttonRef.current.contains(event.target as Node)) {
        setIsMenuOpen(false);
      }
      
      if (userMenuRef.current && 
          userButtonRef.current && 
          !userMenuRef.current.contains(event.target as Node) && 
          !userButtonRef.current.contains(event.target as Node)) {
        setIsUserMenuOpen(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Fermer le menu mobile lors du changement de route
  useEffect(() => {
    setIsMenuOpen(false);
    setIsUserMenuOpen(false);
  }, [pathname]);

  // Navigation principale - Suppression de "À Propos"
  const navLinks = [
    { 
      id: 'home', 
      href: '/', 
      label: 'Accueil',
      icon: HomeIcon,
      description: 'Page d\'accueil'
    },
    { 
      id: 'gallery', 
      href: '/gallery', 
      label: 'Galerie',
      icon: PhotoIcon,
      description: 'Nos réalisations'
    },
    { 
      id: 'testimonials', 
      href: '/testimonials', 
      label: 'Avis',
      icon: StarIcon,
      description: 'Témoignages clients'
    },
    { 
      id: 'contact', 
      href: '/contact', 
      label: 'Contact',
      icon: ChatBubbleBottomCenterTextIcon,
      description: 'Nous contacter'
    }
  ];

  // Liens utilisateur - Seulement "Réserver" maintenant (Mon espace supprimé)
  const userLinks = session ? [
    { 
      id: 'booking', 
      href: '/booking', 
      label: 'Réserver',
      icon: CalendarDaysIcon
    }
  ] : [];

  const handleSignOut = async () => {
    await signOut({ callbackUrl: '/' });
    setIsMenuOpen(false);
    setIsUserMenuOpen(false);
  };

  return (
    <motion.nav 
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.6, ease: "easeOut" }}
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled 
          ? 'bg-white/95 backdrop-blur-md shadow-lg border-b border-gray-200/50' 
          : 'bg-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-20">
          
          {/* Logo */}
          <motion.div
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="flex-shrink-0"
          >
            <Link 
              href="/" 
              className="flex items-center space-x-3 group"
            >
              <div className={`w-12 h-12 rounded-full flex items-center justify-center transition-all duration-300 ${
                isScrolled 
                  ? 'bg-gradient-to-br from-primary to-primary-dark shadow-lg' 
                  : 'bg-gradient-to-br from-primary to-primary-dark shadow-lg border border-gray-200'
              }`}>
                <ScissorsIcon className={`w-7 h-7 transition-colors duration-300 ${
                  isScrolled ? 'text-white' : 'text-white'
                }`} />
              </div>
              <div className="hidden sm:block">
                <h1 className={`text-2xl font-serif font-bold transition-colors duration-300 ${
                  isScrolled ? 'text-gray-900' : 'text-gray-900'
                }`}>
                  {salonInfo.name}
                </h1>
                <p className={`text-sm transition-colors duration-300 ${
                  isScrolled ? 'text-gray-600' : 'text-gray-700'
                }`}>
                  Salon de Coiffure Premium
                </p>
              </div>
            </Link>
          </motion.div>

          {/* Navigation Desktop */}
          <div className="hidden lg:flex items-center space-x-2">
            {navLinks.map((link, index) => {
              const Icon = link.icon;
              const isActive = pathname === link.href || 
                (link.href.includes('#') && pathname === '/' && link.href.includes(pathname));
              
              return (
                <motion.div
                  key={link.id}
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <Link
                    href={link.href}
                    className={`group relative px-4 py-3 rounded-xl transition-all duration-300 flex items-center space-x-2 ${
                      isActive 
                        ? 'bg-secondary/20 text-secondary shadow-gold border border-secondary/30'
                        : 'text-gray-700 hover:text-secondary hover:bg-secondary/10 hover:shadow-gold border border-transparent hover:border-secondary/20'
                    }`}
                  >
                    <Icon className={`w-5 h-5 transition-all duration-300 ${
                      isActive 
                        ? 'text-secondary'
                        : 'group-hover:text-secondary group-hover:scale-110'
                    }`} />
                    <span className="font-medium transition-all duration-300 group-hover:font-semibold">{link.label}</span>
                    
                    {/* Indicateur de navigation active */}
                    {isActive && (
                      <motion.div
                        layoutId="navbar-indicator"
                        className="absolute inset-x-0 bottom-0 h-0.5 bg-secondary rounded-full"
                        initial={false}
                        transition={{ type: "spring", stiffness: 500, damping: 30 }}
                      />
                    )}
                  </Link>
                </motion.div>
              );
            })}
          </div>

          {/* CTA & Auth Buttons */}
          <div className="flex items-center space-x-3">
            {/* Liens utilisateur connecté */}
            {session && (
              <div className="hidden lg:flex items-center space-x-2">
                {userLinks.map((link) => {
                  const Icon = link.icon;
                  const isActive = pathname === link.href;
                  
                  return (
                    <motion.div
                      key={link.id}
                      whileHover={{ y: -2 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      <Link
                        href={link.href}
                        className={`group relative px-4 py-3 rounded-xl transition-all duration-300 flex items-center space-x-2 ${
                          isActive 
                            ? 'bg-secondary/20 text-secondary shadow-gold border border-secondary/30'
                            : 'text-gray-700 hover:text-secondary hover:bg-secondary/10 hover:shadow-gold border border-transparent hover:border-secondary/20'
                        }`}
                      >
                        <Icon className={`w-5 h-5 transition-all duration-300 ${
                          isActive 
                            ? 'text-secondary'
                            : 'group-hover:text-secondary group-hover:scale-110'
                        }`} />
                        <span className="font-medium transition-all duration-300 group-hover:font-semibold">{link.label}</span>
                      </Link>
                    </motion.div>
                  );
                })}
              </div>
            )}

            {/* Boutons d'authentification */}
            <div className="hidden lg:flex items-center space-x-3">
              {session ? (
                <div className="relative">
                  {/* Menu utilisateur dropdown */}
                  <motion.button
                    ref={userButtonRef}
                    whileHover={{ y: -2 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                    className={`group relative px-4 py-3 rounded-xl transition-all duration-300 flex items-center space-x-2 ${
                      isUserMenuOpen || pathname === '/dashboard'
                        ? 'bg-secondary/20 text-secondary shadow-gold border border-secondary/30'
                        : 'text-gray-700 hover:text-secondary hover:bg-secondary/10 hover:shadow-gold border border-transparent hover:border-secondary/20'
                    }`}
                  >
                    <UserIcon className={`w-5 h-5 transition-all duration-300 ${
                      isUserMenuOpen || pathname === '/dashboard'
                        ? 'text-secondary'
                        : 'group-hover:text-secondary group-hover:scale-110'
                    }`} />
                    <span className="font-medium transition-all duration-300 group-hover:font-semibold">
                      {session.user?.name || session.user?.email?.split('@')[0] || 'Mon Profil'}
                    </span>
                    <motion.div
                      animate={{ rotate: isUserMenuOpen ? 180 : 0 }}
                      transition={{ duration: 0.2 }}
                      className={`w-4 h-4 transition-colors duration-300 ${
                        isUserMenuOpen || pathname === '/dashboard'
                          ? 'text-secondary'
                          : 'group-hover:text-secondary'
                      }`}
                    >
                      <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                      </svg>
                    </motion.div>
                    
                    {/* Indicateur si on est sur le dashboard */}
                    {pathname === '/dashboard' && (
                      <motion.div
                        layoutId="navbar-user-indicator"
                        className="absolute inset-x-0 bottom-0 h-0.5 bg-secondary rounded-full"
                        initial={false}
                        transition={{ type: "spring", stiffness: 500, damping: 30 }}
                      />
                    )}
                  </motion.button>

                  {/* Menu dropdown */}
                  <AnimatePresence>
                    {isUserMenuOpen && (
                      <motion.div
                        ref={userMenuRef}
                        initial={{ opacity: 0, y: 10, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 10, scale: 0.95 }}
                        transition={{ duration: 0.2, ease: "easeOut" }}
                        className="absolute right-0 top-full mt-2 w-64 bg-white rounded-xl shadow-xl border border-gray-200 overflow-hidden z-50"
                      >
                        {/* En-tête du menu */}
                        <div className="bg-gradient-to-r from-secondary/10 to-secondary/5 p-4 border-b border-gray-100">
                          <div className="flex items-center space-x-3">
                            <div className="w-12 h-12 bg-secondary/20 rounded-full flex items-center justify-center">
                              <UserIcon className="w-6 h-6 text-secondary" />
                            </div>
                            <div>
                              <p className="font-semibold text-gray-900">{session.user?.name || 'Utilisateur'}</p>
                              <p className="text-sm text-gray-600">{session.user?.email}</p>
                            </div>
                          </div>
                        </div>

                        {/* Options du menu */}
                        <div className="py-2">
                          <Link
                            href="/dashboard"
                            onClick={() => setIsUserMenuOpen(false)}
                            className="flex items-center space-x-3 px-4 py-3 text-gray-700 hover:bg-secondary/10 hover:text-secondary transition-all duration-200"
                          >
                            <div className="w-8 h-8 bg-secondary/10 rounded-lg flex items-center justify-center">
                              <UserCircleIcon className="w-5 h-5 text-secondary" />
                            </div>
                            <div>
                              <p className="font-medium">Mon Profil</p>
                              <p className="text-xs text-gray-500">Gérer mes informations</p>
                            </div>
                          </Link>
                          
                          <button
                            onClick={handleSignOut}
                            className="w-full flex items-center space-x-3 px-4 py-3 text-gray-700 hover:bg-red-50 hover:text-red-600 transition-all duration-200"
                          >
                            <div className="w-8 h-8 bg-red-100 rounded-lg flex items-center justify-center">
                              <ArrowRightOnRectangleIcon className="w-5 h-5 text-red-600" />
                            </div>
                            <div>
                              <p className="font-medium">Déconnexion</p>
                              <p className="text-xs text-gray-500">Quitter mon compte</p>
                            </div>
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ) : (
                <div className="flex items-center space-x-3">
                  <PremiumButton
                    variant="primary"
                    icon={CalendarDaysIcon}
                    href="/booking"
                    className="text-sm"
                  >
                    Réserver
                  </PremiumButton>
                  
                  <PremiumButton
                    variant="primary"
                    icon={ArrowLeftOnRectangleIcon}
                    href="/auth/signin"
                    className="text-sm"
                  >
                    Connexion
                  </PremiumButton>
                  
                </div>
              )}
            </div>

            {/* Menu Mobile Button */}
            <motion.button
              ref={buttonRef}
              whileTap={{ scale: 0.95 }}
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className={`lg:hidden p-2 rounded-xl transition-all duration-300 ${
                isScrolled 
                  ? 'bg-gray-100 text-gray-700 border border-gray-300 hover:bg-secondary/10 hover:border-secondary hover:text-secondary' 
                  : 'bg-secondary/20 text-secondary border border-secondary/30 hover:bg-secondary/30'
              }`}
            >
              <AnimatePresence mode="wait">
                {isMenuOpen ? (
                  <motion.div
                    key="close"
                    initial={{ rotate: -90, opacity: 0 }}
                    animate={{ rotate: 0, opacity: 1 }}
                    exit={{ rotate: 90, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    <XMarkIcon className="w-6 h-6" />
                  </motion.div>
                ) : (
                  <motion.div
                    key="menu"
                    initial={{ rotate: 90, opacity: 0 }}
                    animate={{ rotate: 0, opacity: 1 }}
                    exit={{ rotate: -90, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    <Bars3Icon className="w-6 h-6" />
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.button>
          </div>
        </div>
      </div>

      {/* Menu Mobile */}
      <AnimatePresence>
        {isMenuOpen && (
          <motion.div
            ref={menuRef}
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
            className="lg:hidden bg-white/95 backdrop-blur-md border-t border-gray-200"
          >
            <div className="max-w-7xl mx-auto px-4 py-6 space-y-4">
              
              {/* Navigation Links */}
              <div className="space-y-2">
                {navLinks.map((link, index) => {
                  const Icon = link.icon;
                  const isActive = pathname === link.href;
                  
                  return (
                    <motion.div
                      key={link.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.1 }}
                    >
                      <Link
                        href={link.href}
                        onClick={() => setIsMenuOpen(false)}
                        className={`flex items-center space-x-3 p-4 rounded-xl transition-all duration-300 ${
                          isActive 
                            ? 'bg-secondary/20 text-secondary border border-secondary/30' 
                            : 'text-gray-700 hover:text-secondary hover:bg-secondary/10 border border-transparent hover:border-secondary/20'
                        }`}
                      >
                        <Icon className="w-6 h-6" />
                        <div>
                          <span className="font-medium">{link.label}</span>
                          <p className="text-sm text-gray-600">{link.description}</p>
                        </div>
                      </Link>
                    </motion.div>
                  );
                })}
              </div>

              {/* User Links */}
              {session && userLinks.length > 0 && (
                <>
                  <div className="border-t border-gray-200 pt-4">
                    <p className="text-sm font-medium text-gray-600 mb-3 px-4">Actions Rapides</p>
                    <div className="space-y-2">
                      {userLinks.map((link, index) => {
                        const Icon = link.icon;
                        const isActive = pathname === link.href;
                        
                        return (
                          <motion.div
                            key={link.id}
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: (navLinks.length + index) * 0.1 }}
                          >
                            <Link
                              href={link.href}
                              onClick={() => setIsMenuOpen(false)}
                              className={`flex items-center space-x-3 p-4 rounded-xl transition-all duration-300 ${
                                isActive 
                                  ? 'bg-secondary/20 text-secondary border border-secondary/30' 
                                  : 'text-gray-700 hover:text-secondary hover:bg-secondary/10 border border-transparent hover:border-secondary/20'
                              }`}
                            >
                              <Icon className="w-6 h-6" />
                              <span className="font-medium">{link.label}</span>
                            </Link>
                          </motion.div>
                        );
                      })}
                    </div>
                  </div>
                </>
              )}

              {/* Auth Section */}
              <div className="border-t border-gray-200 pt-4">
                {session ? (
                  <div className="space-y-3">
                    {/* Profil utilisateur cliquable vers dashboard */}
                    <Link
                      href="/dashboard"
                      onClick={() => setIsMenuOpen(false)}
                      className={`flex items-center space-x-3 p-4 rounded-xl transition-all duration-300 ${
                        pathname === '/dashboard'
                          ? 'bg-secondary/20 text-secondary border border-secondary/30' 
                          : 'bg-gray-50 hover:bg-secondary/10 border border-gray-200 hover:border-secondary/30'
                      }`}
                    >
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 bg-secondary/20 rounded-full flex items-center justify-center">
                          <UserIcon className="w-6 h-6 text-secondary" />
                        </div>
                        <div>
                          <p className="font-medium text-gray-900">{session.user?.name || 'Mon Profil'}</p>
                          <p className="text-sm text-gray-600">{session.user?.email}</p>
                        </div>
                      </div>
                      <Cog6ToothIcon className="w-5 h-5 text-secondary ml-auto" />
                    </Link>
                    <Button
                      onClick={handleSignOut}
                      variant="outline"
                      className="w-full btn-gold-outline"
                    >
                      <ArrowRightOnRectangleIcon className="w-5 h-5 mr-2" />
                      Déconnexion
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div onClick={() => setIsMenuOpen(false)}>
                      <PremiumButton
                        variant="outline"
                        icon={ArrowLeftOnRectangleIcon}
                        href="/auth/signin"
                        className="w-full"
                      >
                        Connexion
                      </PremiumButton>
                    </div>
                    
                    <div onClick={() => setIsMenuOpen(false)}>
                      <PremiumButton
                        variant="primary"
                        icon={CalendarDaysIcon}
                        href="/booking"
                        className="w-full"
                      >
                        Réserver Maintenant
                      </PremiumButton>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.nav>
  );
} 
