'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { signOut } from 'next-auth/react';
import { useState, useRef, useEffect } from 'react';
import { StarIcon, DocumentTextIcon } from '@heroicons/react/24/outline';
import { ArrowRightOnRectangleIcon, ArrowLeftOnRectangleIcon } from '@heroicons/react/24/outline';
import { useAuth } from '@/app/hooks/useAuth';
import React from 'react';

export default function Navbar() {
  const pathname = usePathname();
  const { session, status, router } = useAuth();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  
  // Ajout des refs
  const menuRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  // Gestionnaire de clic en dehors du menu
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && 
          buttonRef.current && 
          !menuRef.current.contains(event.target as Node) && 
          !buttonRef.current.contains(event.target as Node)) {
        setIsMenuOpen(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Liste des liens avec IDs uniques
  const navLinks = [
    ...(session ? [
      { id: 'dashboard', href: '/dashboard', label: 'Tableau de bord' },
    ] : []),
  ];

  return (
    <nav className="bg-white shadow-luxury relative">
      <div className="max-w-8xl mx-auto px-5">
        <div className="flex justify-between h-16 items-center">
          {/* Menu Mobile et Navigation */}
          <div className="flex items-center pl-0">
            <button 
              ref={buttonRef}
              className="md:hidden p-2 rounded-md hover:bg-background-light transition-colors"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              aria-label="Menu"
            >
              <span className="sr-only">Menu</span>
              <svg className="h-6 w-6 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>

            {/* Navigation Desktop */}
            <div className="hidden md:flex items-center space-x-2 pl-0">
              {navLinks.map((link, index) => (
                <React.Fragment key={link.id}>
                  <Link
                    href={link.href}
                    className={`text-gray-900 hover:text-primary px-4 py-3 text-base font-medium transition-colors rounded-lg ${
                      pathname === link.href ? 'text-primary bg-primary/5' : ''
                    }`}
                  >
                    {link.label}
                  </Link>
                  {index < navLinks.length - 1 && (
                    <span key={`separator-${link.id}`} className="text-gray-300">|</span>
                  )}
                </React.Fragment>
              ))}
            </div>
          </div>

          {/* Logo */}
          <Link href="/" className="absolute left-1/2 transform -translate-x-1/2 text-3xl font-serif font-bold text-primary hover:text-primary-dark transition-colors">
            CopHairstyle
          </Link>

          {/* Bouton Connexion/Déconnexion - Desktop (icône seulement) */}
          <div className="hidden md:block">
            {session ? (
              <button
                onClick={() => signOut({ callbackUrl: '/' })}
                className="bg-primary text-white p-3 rounded-full hover:bg-primary-dark transition-colors flex items-center justify-center shadow-sm hover:shadow-md"
                aria-label="Se déconnecter"
              >
                <ArrowRightOnRectangleIcon className="h-6 w-6" />
              </button>
            ) : (
              <Link
                href="/auth/signin"
                className="bg-secondary text-primary p-3 rounded-full hover:bg-secondary-light transition-colors flex items-center justify-center shadow-sm hover:shadow-md"
                aria-label="Se connecter"
              >
                <ArrowLeftOnRectangleIcon className="h-6 w-6" />
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* Menu Mobile */}
      {isMenuOpen && (
        <>
          {/* Overlay */}
          <div 
            className="fixed top-16 left-4 right-4 
                      rounded-2xl 
                      bg-black/25 backdrop-blur-sm md:hidden
                      shadow-luxury
                      transition-all duration-1000 ease-in-out"
            style={{
              height: 'auto',
              maxHeight: 'calc(100vh - 5rem)',
              transform: isMenuOpen ? 'translateX(0)' : 'translateX(-120%)'
            }}
            onClick={() => setIsMenuOpen(false)}
          />
          
          {/* Menu Content */}
          <div 
            ref={menuRef}
            className="md:hidden fixed top-16 left-4 right-4
                      rounded-2xl
                      transform transition-all duration-1000 ease-in-out 
                      z-50 overflow-hidden
                      shadow-luxury"
            style={{
              height: 'auto',
              maxHeight: 'calc(100vh - 5rem)',
              transform: isMenuOpen ? 'translateX(0)' : 'translateX(-120%)'
            }}
          >
            <div className="absolute inset-0 bg-gradient-to-b from-transparent via-white/80 to-white/80 backdrop-blur-md" />

            <div className="relative overflow-y-auto">
              <div className="px-6 py-4 space-y-4">
                {navLinks.map((link) => (
                  <Link
                    key={link.id}
                    href={link.href}
                    className={`block py-2 text-gray-900 hover:text-primary transition-colors ${
                      pathname === link.href ? 'font-semibold text-primary' : ''
                    }`}
                    onClick={() => setIsMenuOpen(false)}
                  >
                    {link.href === '/testimonials' ? (
                      <span className="flex items-center gap-2">
                        <StarIcon className="h-5 w-5" />
                        {link.label}
                      </span>
                    ) : (
                      link.label
                    )}
                  </Link>
                ))}
                
                {/* Bouton Connexion/Déconnexion dans le menu mobile */}
                {session ? (
                  <button
                    onClick={() => {
                      setIsMenuOpen(false);
                      signOut({ callbackUrl: '/' });
                    }}
                    className="w-full text-left flex items-center gap-2 py-2 text-gray-900 hover:text-primary transition-colors"
                  >
                    <ArrowRightOnRectangleIcon className="h-5 w-5" />
                    Se déconnecter
                  </button>
                ) : (
                  <Link
                    href="/auth/signin"
                    className="flex items-center gap-2 py-2 text-gray-900 hover:text-primary transition-colors"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    <ArrowLeftOnRectangleIcon className="h-5 w-5" />
                    Se connecter
                  </Link>
                )}
              </div>
            </div>
          </div>
        </>
      )}
    </nav>
  );
}