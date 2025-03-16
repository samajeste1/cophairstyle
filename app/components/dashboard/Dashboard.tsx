'use client';

import { User } from 'next-auth';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { useState, useEffect } from 'react';
import { 
  CalendarIcon, 
  ClockIcon, 
  UserIcon, 
  CreditCardIcon, 
  MapPinIcon,
  ArrowRightIcon,
  ChartBarIcon,
  BellIcon,
  DocumentTextIcon,
  HomeIcon,
  SparklesIcon
} from '@heroicons/react/24/outline';
import RecentBookings from './RecentBookings';
import DashboardStats from './DashboardStats';
import ReservationList from '../reservations/ReservationList';
import ProfileForm from '../profile/ProfileForm';

// Composant pour les factures
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { useState as useStateInvoices } from 'react';
import { DocumentArrowDownIcon } from '@heroicons/react/24/outline';
import { toast } from 'sonner';

interface Invoice {
  _id: string;
  bookingId: string;
  date: string;
  pickupAddress: string;
  dropoffAddress: string;
  price: number;
  invoiceNumber: string;
  invoiceUrl: string;
  issuedAt: string;
}

function InvoicesTab() {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchInvoices = async () => {
      try {
        setLoading(true);
        // Utiliser l'API des réservations existante
        const response = await fetch('/api/reservations/list?page=1&limit=50');
        if (!response.ok) throw new Error('Erreur lors de la récupération des factures');
        
        const data = await response.json();
        
        // Filtrer seulement les réservations qui ont des factures
        const reservationsWithInvoices = data.reservations.filter(
          (reservation: any) => reservation.invoice?.url
        );
        
        // Transformer les réservations en format facture
        const formattedInvoices = reservationsWithInvoices.map((reservation: any) => ({
          _id: reservation._id,
          bookingId: reservation._id,
          date: reservation.date,
          pickupAddress: reservation.pickupAddress,
          dropoffAddress: reservation.dropoffAddress,
          price: reservation.price || reservation.amount,
          invoiceNumber: reservation.invoice.number,
          invoiceUrl: reservation.invoice.url,
          issuedAt: reservation.invoice.issuedAt || new Date(reservation.createdAt).toISOString(),
        }));
        
        setInvoices(formattedInvoices);
      } catch (error) {
        console.error('Erreur:', error);
        toast.error('Impossible de charger vos factures');
      } finally {
        setLoading(false);
      }
    };

    fetchInvoices();
  }, []);

  const handleDownloadInvoice = (invoiceUrl: string) => {
    window.open(invoiceUrl, '_blank');
  };

  const formatDate = (dateString: string) => {
    try {
      return format(new Date(dateString), 'dd MMMM yyyy', { locale: fr });
    } catch (error) {
      return dateString;
    }
  };

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-serif font-bold text-primary mb-6">Vos factures</h2>
      
      {loading ? (
        <div className="flex justify-center items-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-4 border-primary border-t-transparent"></div>
        </div>
      ) : invoices.length === 0 ? (
        <div className="text-center py-8">
          <p className="text-gray-500 mb-4">Aucune facture disponible pour le moment.</p>
          <p className="text-sm text-gray-400">Les factures sont générées automatiquement après le paiement de vos réservations.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {invoices.map((invoice) => (
            <div
              key={invoice._id}
              className="border border-gray-200 rounded-xl shadow-luxury hover:shadow-luxury-hover p-5 transition-all duration-300 hover:border-secondary/20"
            >
              <div className="flex flex-col md:flex-row justify-between">
                <div className="space-y-2">
                  <div className="flex items-center space-x-2">
                    <CalendarIcon className="h-5 w-5 text-primary" />
                    <span className="font-medium text-primary">
                      {formatDate(invoice.date)}
                    </span>
                  </div>
                  
                  <div className="space-y-1">
                    <div className="flex items-start">
                      <MapPinIcon className="h-5 w-5 text-secondary mr-2 flex-shrink-0 mt-0.5" />
                      <div className="text-sm text-gray-700">
                        {invoice.pickupAddress}
                      </div>
                    </div>
                    <div className="flex items-start">
                      <MapPinIcon className="h-5 w-5 text-primary mr-2 flex-shrink-0 mt-0.5" />
                      <div className="text-sm text-gray-700">
                        {invoice.dropoffAddress}
                      </div>
                    </div>
                  </div>
                </div>
                
                <div className="mt-4 md:mt-0 md:text-right">
                  <div className="font-medium text-primary">Facture #{invoice.invoiceNumber}</div>
                  <div className="text-xl font-bold text-secondary mt-1">{invoice.price} €</div>
                  <button
                    onClick={() => handleDownloadInvoice(invoice.invoiceUrl)}
                    className="mt-3 inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-primary hover:bg-primary-dark focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary transition-colors"
                  >
                    <DocumentArrowDownIcon className="h-5 w-5 mr-2" />
                    Télécharger
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function ProfileTab({ user }: { user: User }) {
  const [profileData, setProfileData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        setLoading(true);
        const response = await fetch('/api/user/profile');
        const data = await response.json();
        setProfileData(data);
      } catch (error) {
        console.error('Erreur lors du chargement du profil:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-4 border-primary border-t-transparent"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center mb-8">
        <img 
          src={user.image || '/default-avatar.png'} 
          alt="Photo de profil" 
          className="w-20 h-20 rounded-full mr-4 border-2 border-secondary/20"
        />
        <div>
          <h3 className="text-lg font-medium text-primary">{user.name}</h3>
          <p className="text-sm text-gray-500">{user.email}</p>
        </div>
      </div>
      
      <ProfileForm initialData={profileData} />
    </div>
  );
}

interface DashboardProps {
  user: User;
}

type Tab = 'home' | 'reservations' | 'invoices' | 'profile';

function calculateLoyaltyLevel(points: number): number {
  if (points >= 1000) return 3;
  if (points >= 500) return 2;
  if (points >= 100) return 1;
  return 0;
}

function calculateLoyaltyProgress(points: number): number {
  if (points >= 1000) return 100;
  if (points >= 500) return 50 + (points - 500) / 10;
  if (points >= 100) return (points - 100) / 8;
  return points;
}

function getNextLevelMessage(points: number): string {
  if (points >= 1000) {
    return "Félicitations ! Vous avez atteint le niveau maximum.";
  }
  if (points >= 500) {
    return `Plus que ${1000 - points} points pour atteindre le niveau 3.`;
  }
  if (points >= 100) {
    return `Plus que ${500 - points} points pour atteindre le niveau 2.`;
  }
  return `Plus que ${100 - points} points pour atteindre le niveau 1.`;
}

export default function Dashboard({ user }: DashboardProps) {
  const [activeTab, setActiveTab] = useState<Tab>('home');
  const [stats, setStats] = useState<{
    totalBookings: number;
    completedBookings: number;
    pendingBookings: number;
    confirmedBookings: number;
    totalSpent: number;
    totalDistance: number;
    loyaltyPoints: number;
  }>({
    totalBookings: 0,
    completedBookings: 0,
    pendingBookings: 0,
    confirmedBookings: 0,
    totalSpent: 0,
    totalDistance: 0,
    loyaltyPoints: 0
  });
  
  // Fetch stats when component mounts
  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await fetch('/api/bookings/stats');
        if (response.ok) {
          const data = await response.json();
          setStats(data);
        }
      } catch (error) {
        console.error('Error fetching stats:', error);
      }
    };
    
    fetchStats();
  }, []);
  
  // Détecter le paramètre tab dans l'URL et définir l'onglet actif
  useEffect(() => {
    // Récupérer le paramètre tab de l'URL si présent
    const params = new URLSearchParams(window.location.search);
    const tabParam = params.get('tab');
    
    // Si le paramètre tab est valide, définir l'onglet actif
    if (tabParam && ['reservations', 'invoices', 'profile'].includes(tabParam)) {
      setActiveTab(tabParam as Tab);
      
      // Mettre à jour l'URL sans le paramètre pour éviter les problèmes de navigation
      const newUrl = window.location.pathname;
      window.history.replaceState({}, '', newUrl);
    }
  }, []);

  const renderTabContent = () => {
    switch (activeTab) {
      case 'home':
        return (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Stats Cards - Maintenant au milieu en mode desktop */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="lg:col-span-12 mb-6"
            >
              <DashboardStats />
            </motion.div>

            {/* Actions rapides - Colonne de gauche en desktop */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="lg:col-span-8 bg-white rounded-xl shadow-luxury overflow-hidden"
            >
              <div className="p-6">
                <h2 className="text-xl font-serif font-bold text-primary mb-6">Actions rapides</h2>
                <div className="space-y-4">
                  <button
                    onClick={() => setActiveTab('reservations')}
                    className="w-full flex items-center p-4 rounded-lg bg-background-light hover:bg-secondary/10 transition-colors group"
                  >
                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center mr-4 group-hover:bg-secondary/20">
                      <CalendarIcon className="h-5 w-5 text-primary" />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-medium">Mes réservations</h3>
                      <p className="text-sm text-gray-500">Voir l'historique complet</p>
                    </div>
                    <ArrowRightIcon className="h-5 w-5 text-gray-400 group-hover:text-secondary" />
                  </button>

                  <button
                    onClick={() => setActiveTab('profile')}
                    className="w-full flex items-center p-4 rounded-lg bg-background-light hover:bg-secondary/10 transition-colors group"
                  >
                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center mr-4 group-hover:bg-secondary/20">
                      <UserIcon className="h-5 w-5 text-primary" />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-medium">Mon profil</h3>
                      <p className="text-sm text-gray-500">Gérer mes informations</p>
                    </div>
                    <ArrowRightIcon className="h-5 w-5 text-gray-400 group-hover:text-secondary" />
                  </button>

                  <button
                    onClick={() => setActiveTab('invoices')}
                    className="w-full flex items-center p-4 rounded-lg bg-background-light hover:bg-secondary/10 transition-colors group"
                  >
                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center mr-4 group-hover:bg-secondary/20">
                      <DocumentTextIcon className="h-5 w-5 text-primary" />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-medium">Mes factures</h3>
                      <p className="text-sm text-gray-500">Consulter et télécharger</p>
                    </div>
                    <ArrowRightIcon className="h-5 w-5 text-gray-400 group-hover:text-secondary" />
                  </button>

                  <Link
                    href="/booking"
                    className="w-full flex items-center p-4 rounded-lg bg-secondary text-primary hover:bg-secondary-light transition-colors group"
                  >
                    <div className="w-10 h-10 rounded-full bg-white/30 flex items-center justify-center mr-4">
                      <ClockIcon className="h-5 w-5 text-primary" />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-medium">Nouvelle réservation</h3>
                      <p className="text-sm text-primary/80">Prendre rendez-vous</p>
                    </div>
                    <ArrowRightIcon className="h-5 w-5 text-primary" />
                  </Link>
                </div>
              </div>
            </motion.div>

            {/* Loyalty Points - À droite des actions rapides */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="lg:col-span-4 bg-primary text-white rounded-xl shadow-luxury overflow-hidden h-fit"
            >
              <div className="p-20">
                <h2 className="text-xl font-serif font-bold mb-6">Programme fidélité</h2>
                <div className="flex items-center mb-6">
                  <div className="w-16 h-16 rounded-full bg-secondary flex items-center justify-center mr-4">
                    <SparklesIcon className="h-8 w-8 text-primary" />
                  </div>
                  <div>
                    <div className="text-3xl font-bold">{stats?.loyaltyPoints || 0}</div>
                    <div className="text-gray-300">Points fidélité</div>
                  </div>
                </div>
                
                <div className="mb-6">
                  <div className="flex justify-between text-sm mb-2">
                    <span>Progression</span>
                    <span>Niveau {calculateLoyaltyLevel(stats?.loyaltyPoints || 0)}</span>
                  </div>
                  <div className="w-full bg-white/20 rounded-full h-2">
                    <div 
                      className="bg-secondary h-2 rounded-full gold-shine" 
                      style={{ width: `${calculateLoyaltyProgress(stats?.loyaltyPoints || 0)}%` }}
                    ></div>
                  </div>
                </div>
                
                <div className="text-sm text-gray-300 mb-4">
                  {getNextLevelMessage(stats?.loyaltyPoints || 0)}
                </div>
                
                <button className="w-full py-2 px-4 bg-white/10 hover:bg-white/20 text-white rounded-lg transition-colors text-sm">
                  En savoir plus
                </button>
              </div>
            </motion.div>

            {/* Recent Bookings - Occupe toute la largeur en dessous */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.3 }}
              className="lg:col-span-12 bg-white rounded-xl shadow-luxury overflow-hidden"
            >
              <div className="p-6">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-xl font-serif font-bold text-primary">Réservations récentes</h2>
                  <button
                    onClick={() => setActiveTab('reservations')}
                    className="text-sm font-medium text-secondary hover:text-secondary-dark flex items-center"
                  >
                    Voir tout
                    <ArrowRightIcon className="ml-1 h-4 w-4" />
                  </button>
                </div>
                <RecentBookings setActiveTab={setActiveTab} />
              </div>
            </motion.div>
          </div>
        );
      case 'reservations':
        return (
          <div className="bg-white rounded-xl shadow-luxury overflow-hidden p-6">
            <div className="flex items-center mb-6 space-x-4">
              <button 
                onClick={() => setActiveTab('home')}
                className="inline-flex items-center px-4 py-2 border border-primary/20 text-sm font-medium rounded-md text-primary bg-white hover:bg-primary/5 transition-colors"
              >
                <HomeIcon className="h-4 w-4 mr-2" />
                Retour
              </button>
              <h2 className="text-xl font-serif font-bold text-primary">Historique des réservations</h2>
            </div>
            <ReservationList userEmail={user.email} />
          </div>
        );
      case 'invoices':
        return (
          <div className="bg-white rounded-xl shadow-luxury overflow-hidden p-6">
            <div className="flex items-center mb-6 space-x-4">
              <button 
                onClick={() => setActiveTab('home')}
                className="inline-flex items-center px-4 py-2 border border-primary/20 text-sm font-medium rounded-md text-primary bg-white hover:bg-primary/5 transition-colors"
              >
                <HomeIcon className="h-4 w-4 mr-2" />
                Retour
              </button>
              <h2 className="text-xl font-serif font-bold text-primary">Mes factures</h2>
            </div>
            <InvoicesTab />
          </div>
        );
      case 'profile':
        return (
          <div className="bg-white rounded-xl shadow-luxury overflow-hidden p-6">
            <div className="flex items-center mb-6 space-x-4">
              <button 
                onClick={() => setActiveTab('home')}
                className="inline-flex items-center px-4 py-2 border border-primary/20 text-sm font-medium rounded-md text-primary bg-white hover:bg-primary/5 transition-colors"
              >
                <HomeIcon className="h-4 w-4 mr-2" />
                Retour
              </button>
              <h2 className="text-xl font-serif font-bold text-primary">Mon profil</h2>
            </div>
            <ProfileTab user={user} />
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-background-light luxury-bg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome Message */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-8"
        >
          <h1 className="text-3xl font-serif font-bold text-primary mb-2">
            Bienvenue, {user.name || 'Cher client'}
          </h1>
          <div className="w-20 h-1 bg-secondary mb-4"></div>
          <p className="text-gray-600">
            Votre espace personnel pour gérer vos rendez-vous et votre profil.
          </p>
        </motion.div>

        {renderTabContent()}
      </div>
    </div>
  );
} 