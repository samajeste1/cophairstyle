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
  HomeIcon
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
      <h2 className="text-xl font-semibold mb-6">Vos factures</h2>
      
      {loading ? (
        <div className="flex justify-center items-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-red-500"></div>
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
              className="border border-gray-200 rounded-lg p-5 hover:shadow-md transition-shadow"
            >
              <div className="flex flex-col md:flex-row justify-between">
                <div className="space-y-2">
                  <div className="flex items-center space-x-2">
                    <CalendarIcon className="h-5 w-5 text-gray-500" />
                    <span className="font-medium">
                      {formatDate(invoice.date)}
                    </span>
                  </div>
                  
                  <div className="space-y-1">
                    <div className="flex items-start">
                      <MapPinIcon className="h-5 w-5 text-red-500 mr-2 flex-shrink-0 mt-0.5" />
                      <div className="text-sm text-gray-700">
                        {invoice.pickupAddress}
                      </div>
                    </div>
                    <div className="flex items-start">
                      <MapPinIcon className="h-5 w-5 text-green-500 mr-2 flex-shrink-0 mt-0.5" />
                      <div className="text-sm text-gray-700">
                        {invoice.dropoffAddress}
                      </div>
                    </div>
                  </div>
                </div>
                
                <div className="mt-4 md:mt-0 md:text-right">
                  <div className="font-medium">Facture #{invoice.invoiceNumber}</div>
                  <div className="text-xl font-bold text-gray-900 mt-1">{invoice.price} €</div>
                  <button
                    onClick={() => handleDownloadInvoice(invoice.invoiceUrl)}
                    className="mt-3 inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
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
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-red-500"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center mb-8">
        <img 
          src={user.image || '/default-avatar.png'} 
          alt="Photo de profil" 
          className="w-20 h-20 rounded-full mr-4"
        />
        <div>
          <h3 className="text-lg font-medium">{user.name}</h3>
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

export default function Dashboard({ user }: DashboardProps) {
  const [activeTab, setActiveTab] = useState<Tab>('home');
  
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
          <div className="space-y-8">
            {/* Quick Actions */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="bg-white rounded-xl shadow-sm overflow-hidden"
            >
              <div className="p-6">
                <h2 className="text-lg font-medium text-gray-900 mb-4">Actions rapides</h2>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                  <Link href="/booking" className="flex flex-col items-center p-4 bg-red-50 rounded-lg hover:bg-red-100 transition-colors">
                    <CalendarIcon className="h-8 w-8 text-red-500 mb-2" />
                    <span className="text-sm font-medium text-gray-900">Nouvelle réservation</span>
                  </Link>
                  <button 
                    onClick={() => setActiveTab('reservations')}
                    className="flex flex-col items-center p-4 bg-blue-50 rounded-lg hover:bg-blue-100 transition-colors w-full"
                  >
                    <ClockIcon className="h-8 w-8 text-blue-500 mb-2" />
                    <span className="text-sm font-medium text-gray-900">Historique</span>
                  </button>
                  <button 
                    onClick={() => setActiveTab('profile')}
                    className="flex flex-col items-center p-4 bg-green-50 rounded-lg hover:bg-green-100 transition-colors w-full"
                  >
                    <UserIcon className="h-8 w-8 text-green-500 mb-2" />
                    <span className="text-sm font-medium text-gray-900">Mon profil</span>
                  </button>
                  <Link href="/dashboard/testimonials" className="flex flex-col items-center p-4 bg-purple-50 rounded-lg hover:bg-purple-100 transition-colors">
                    <ChartBarIcon className="h-8 w-8 text-purple-500 mb-2" />
                    <span className="text-sm font-medium text-gray-900">Avis clients</span>
                  </Link>
                </div>
              </div>
            </motion.div>

            {/* Stats */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="bg-white rounded-xl shadow-sm overflow-hidden"
            >
              <div className="p-6">
                <h2 className="text-lg font-medium text-gray-900 mb-4">Statistiques</h2>
                <DashboardStats />
              </div>
            </motion.div>

            {/* Recent Bookings */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.3 }}
              className="bg-white rounded-xl shadow-sm overflow-hidden"
            >
              <div className="p-6">
                <div className="flex justify-between items-center mb-4">
                  <h2 className="text-lg font-medium text-gray-900">Réservations récentes</h2>
                  <button
                    onClick={() => setActiveTab('reservations')}
                    className="text-sm font-medium text-red-600 hover:text-red-500 flex items-center"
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
          <div className="bg-white rounded-xl shadow-sm overflow-hidden p-6">
            <div className="flex items-center mb-4 space-x-4">
              <button 
                onClick={() => setActiveTab('home')}
                className="inline-flex items-center px-3 py-2 border border-gray-300 text-sm leading-4 font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
              >
                <HomeIcon className="h-4 w-4 mr-1" />
                Retour
              </button>
              <h2 className="text-xl font-semibold">Historique des réservations</h2>
            </div>
            <ReservationList userEmail={user.email} />
          </div>
        );
      case 'invoices':
        return (
          <div className="bg-white rounded-xl shadow-sm overflow-hidden p-6">
            <div className="flex items-center mb-4 space-x-4">
              <button 
                onClick={() => setActiveTab('home')}
                className="inline-flex items-center px-3 py-2 border border-gray-300 text-sm leading-4 font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
              >
                <HomeIcon className="h-4 w-4 mr-1" />
                Retour
              </button>
            </div>
            <InvoicesTab />
          </div>
        );
      case 'profile':
        return (
          <div className="bg-white rounded-xl shadow-sm overflow-hidden p-6">
            <div className="flex items-center mb-4 space-x-4">
              <button 
                onClick={() => setActiveTab('home')}
                className="inline-flex items-center px-3 py-2 border border-gray-300 text-sm leading-4 font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
              >
                <HomeIcon className="h-4 w-4 mr-1" />
                Retour
              </button>
              <h2 className="text-xl font-semibold">Mon profil</h2>
            </div>
            <ProfileTab user={user} />
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome Message */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-8"
        >
          <h1 className="text-2xl font-bold text-gray-900">
            Bienvenue, {user.name || 'Cher client'}
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Voici votre tableau de bord personnel pour gérer vos réservations et votre profil.
          </p>
        </motion.div>

        {renderTabContent()}
      </div>
    </div>
  );
} 