'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { format, addDays } from 'date-fns';
import { fr } from 'date-fns/locale';
import { toast } from 'sonner';

export default function BookingConflictsPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [selectedDate, setSelectedDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [conflicts, setConflicts] = useState<any>(null);
  const [overlaps, setOverlaps] = useState<any[]>([]);
  const [bookingsCount, setBookingsCount] = useState(0);

  useEffect(() => {
    if (status === 'authenticated') {
      if (!(session.user as any).isStaff) {
        router.push('/');
      } else {
        checkConflicts();
      }
    } else if (status === 'unauthenticated') {
      router.push('/login');
    }
  }, [status, session, router, selectedDate]);

  const checkConflicts = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/admin/fix-booking-conflicts?date=${selectedDate}`);
      
      if (!response.ok) {
        throw new Error('Erreur lors de la vérification des conflits');
      }
      
      const data = await response.json();
      setBookingsCount(data.bookingsCount);
      setOverlaps(data.overlaps || []);
      
      // Vérifier également les conflits avec les disponibilités
      const availabilityResponse = await fetch(`/api/admin/sync-availability?date=${selectedDate}`);
      
      if (availabilityResponse.ok) {
        const availabilityData = await availabilityResponse.json();
        setConflicts(availabilityData);
      }
    } catch (error) {
      toast.error('Erreur lors de la vérification des conflits');
    } finally {
      setLoading(false);
    }
  };

  const fixConflicts = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/admin/fix-booking-conflicts', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ date: selectedDate }),
      });
      
      if (!response.ok) {
        throw new Error('Erreur lors de la correction des conflits');
      }
      
      const data = await response.json();
      toast.success('Conflits corrigés avec succès');
      
      // Synchroniser les disponibilités
      await fetch('/api/admin/sync-availability', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ date: selectedDate }),
      });
      
      // Rafraîchir les données
      checkConflicts();
    } catch (error) {
      toast.error('Erreur lors de la correction des conflits');
    } finally {
      setLoading(false);
    }
  };

  const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSelectedDate(e.target.value);
  };

  if (status === 'loading') {
    return <div className="flex justify-center items-center min-h-screen">Chargement...</div>;
  }

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-2xl font-bold mb-4">Gestion des conflits de réservation</h1>
      
      <div className="mb-6">
        <label className="block mb-2">Sélectionner une date :</label>
        <input
          type="date"
          value={selectedDate}
          onChange={handleDateChange}
          className="border rounded p-2 mr-2"
        />
        <button
          onClick={checkConflicts}
          disabled={loading}
          className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 disabled:opacity-50"
        >
          Vérifier les conflits
        </button>
      </div>
      
      {loading ? (
        <div className="text-center">Chargement des données...</div>
      ) : (
        <>
          <div className="mb-6">
            <h2 className="text-xl font-semibold mb-2">Réservations pour le {format(new Date(selectedDate), 'dd MMMM yyyy', { locale: fr })}</h2>
            <p>Nombre total de réservations : {bookingsCount}</p>
            
            {overlaps.length > 0 ? (
              <div className="mt-4">
                <h3 className="text-lg font-semibold text-red-600">Chevauchements détectés ({overlaps.length})</h3>
                <div className="mt-2 bg-red-50 p-4 rounded border border-red-200">
                  <ul className="list-disc pl-5">
                    {overlaps.map((overlap, index) => (
                      <li key={index} className="mb-2">
                        <div>
                          <strong>Réservation 1:</strong> {overlap.booking1.startTime} - {overlap.booking1.endTime} (ID: {overlap.booking1.id})
                        </div>
                        <div>
                          <strong>Réservation 2:</strong> {overlap.booking2.startTime} - {overlap.booking2.endTime} (ID: {overlap.booking2.id})
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ) : (
              <div className="mt-4 text-green-600">Aucun chevauchement détecté entre les réservations.</div>
            )}
            
            {conflicts && (
              <div className="mt-6">
                <h3 className="text-lg font-semibold">Conflits avec les disponibilités</h3>
                
                {conflicts.conflicts && conflicts.conflicts.length > 0 ? (
                  <div className="mt-2 bg-yellow-50 p-4 rounded border border-yellow-200">
                    <h4 className="font-semibold">Réservations sans créneau disponible ({conflicts.conflicts.length})</h4>
                    <ul className="list-disc pl-5 mt-2">
                      {conflicts.conflicts.map((conflict: any, index: number) => (
                        <li key={index} className="mb-2">
                          <div>
                            <strong>Réservation:</strong> {conflict.startTime} - {conflict.endTime} (ID: {conflict.bookingId})
                          </div>
                          <div>
                            <strong>Type:</strong> {conflict.type === 'missing_slot' ? 'Créneau inexistant' : 'Créneau non disponible'}
                          </div>
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : (
                  <div className="mt-2 text-green-600">Aucun conflit avec les disponibilités.</div>
                )}
              </div>
            )}
          </div>
          
          {(overlaps.length > 0 || (conflicts && conflicts.conflicts && conflicts.conflicts.length > 0)) && (
            <div className="mt-6">
              <button
                onClick={fixConflicts}
                disabled={loading}
                className="bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600 disabled:opacity-50"
              >
                Corriger les conflits
              </button>
              <p className="text-sm text-gray-600 mt-2">
                Cette action va tenter de corriger les conflits en marquant les créneaux comme réservés dans les disponibilités.
                Les réservations en conflit ne seront pas supprimées.
              </p>
            </div>
          )}
        </>
      )}
    </div>
  );
} 