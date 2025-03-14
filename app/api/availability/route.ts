import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/lib/utils/authOptions';
import dbConnect from '@/app/lib/dbConnect';
import mongoose from 'mongoose';
import { updateTimeSlotsWithBookings, generateDefaultTimeSlots } from '@/app/lib/utils/availability-utils';
import AvailabilityModel from '@/app/models/Availability';

// Vérifier si l'utilisateur est staff
async function isAuthorized() {
  const session = await getServerSession(authOptions);
  return session?.user?.isStaff === true;
}

// GET /api/availability - Récupérer les disponibilités pour une ou plusieurs dates
export async function GET(request: Request) {
  try {
    // Récupérer les paramètres de requête
    const { searchParams } = new URL(request.url);
    const dateStr = searchParams.get('date');
    const datesStr = searchParams.get('dates');
    
    // Vérifier si au moins un des paramètres date ou dates est fourni
    if (!dateStr && !datesStr) {
      return NextResponse.json(
        { error: 'Le paramètre date ou dates est requis' },
        { status: 400 }
      );
    }
    
    await dbConnect();
    
    // Si le paramètre dates est fourni, récupérer les disponibilités pour plusieurs dates
    if (datesStr) {
      const dates = datesStr.split(',');
      console.log('Recherche des disponibilités pour plusieurs dates:', dates);
      
      const availabilities = [];
      
      // Récupérer les disponibilités pour chaque date
      for (const date of dates) {
        const dayStart = new Date(date);
        dayStart.setHours(0, 0, 0, 0);
        
        const dayEnd = new Date(date);
        dayEnd.setHours(23, 59, 59, 999);
        
        // Rechercher une disponibilité existante pour cette date
        // Utiliser as any pour contourner l'erreur TypeScript
        const availability = await (AvailabilityModel as any).findOne({
          date: {
            $gte: dayStart,
            $lt: dayEnd
          }
        });
        
        if (availability) {
          // Mettre à jour les créneaux avec les réservations existantes
          const updatedAvailability = await updateTimeSlotsWithBookings(availability, date);
          availabilities.push(updatedAvailability);
        } else {
          // Créer une disponibilité par défaut pour cette date
          const defaultTimeSlots = generateDefaultTimeSlots();
          const newAvailability = {
            _id: `default_${date}`,
            date: dayStart,
            timeSlots: defaultTimeSlots,
            isDefault: true // Indiquer que c'est une disponibilité par défaut
          };
          availabilities.push(newAvailability);
        }
      }
      
      return NextResponse.json(availabilities);
    }
    
    // Sinon, traiter une seule date (comportement existant)
    const dayStart = new Date(dateStr);
    dayStart.setHours(0, 0, 0, 0);
    
    const dayEnd = new Date(dateStr);
    dayEnd.setHours(23, 59, 59, 999);
    
    console.log('Recherche des disponibilités pour', dateStr, '(', dayStart.toISOString(), ')');
    
    // Rechercher une disponibilité existante pour cette date
    // Utiliser as any pour contourner l'erreur TypeScript
    const availability = await (AvailabilityModel as any).findOne({
      date: {
        $gte: dayStart,
        $lt: dayEnd
      }
    });
    
    if (!availability) {
      return NextResponse.json(
        { error: 'Aucune disponibilité trouvée pour cette date' },
        { status: 404 }
      );
    }
    
    // Mettre à jour les créneaux avec les réservations existantes
    const updatedAvailability = await updateTimeSlotsWithBookings(availability, dateStr);
    
    return NextResponse.json(updatedAvailability);
  } catch (error) {
    console.error('Erreur lors de la récupération des disponibilités:', error);
    return NextResponse.json(
      { error: 'Erreur lors de la récupération des disponibilités' },
      { status: 500 }
    );
  }
}

// POST /api/availability - Créer ou mettre à jour les disponibilités pour une date
export async function POST(req: Request) {
  try {
    // Vérifier l'autorisation
    if (!await isAuthorized()) {
      return NextResponse.json(
        { error: 'Non autorisé' },
        { status: 401 }
      );
    }

    await dbConnect();
    
    const body = await req.json();
    const { date, timeSlots, dateStr, startTime } = body;
    
    // Cas 1: Mise à jour d'un créneau spécifique (dateStr et startTime fournis)
    if (dateStr && startTime) {
      console.log(`Mise à jour du créneau ${startTime} pour la date ${dateStr}`);
      
      // Convertir la date en début et fin de journée
      const dayStart = new Date(dateStr);
      dayStart.setHours(0, 0, 0, 0);
      
      const dayEnd = new Date(dateStr);
      dayEnd.setHours(23, 59, 59, 999);
      
      // Rechercher une disponibilité existante pour cette date
      let availability = await (AvailabilityModel as any).findOne({
        date: {
          $gte: dayStart,
          $lt: dayEnd
        }
      });
      
      if (availability) {
        // Trouver le créneau horaire à mettre à jour
        const timeSlot = availability.timeSlots.find(
          (slot: any) => slot.startTime === startTime
        );
        
        if (timeSlot) {
          // Inverser la disponibilité du créneau
          timeSlot.isAvailable = !timeSlot.isAvailable;
          console.log(`Créneau ${startTime} mis à jour: disponible = ${timeSlot.isAvailable}`);
        } else {
          console.log(`Créneau ${startTime} non trouvé, création d'un nouveau créneau`);
          // Créer un nouveau créneau
          const [hours, minutes] = startTime.split(':').map(Number);
          const endHour = minutes === 30 ? hours + 1 : hours;
          const endMinutes = minutes === 30 ? '00' : '30';
          
          availability.timeSlots.push({
            startTime,
            endTime: `${endHour.toString().padStart(2, '0')}:${endMinutes}`,
            isAvailable: true,
            isBooked: false
          });
        }
        
        await availability.save();
      } else {
        // Créer une nouvelle disponibilité avec des créneaux par défaut
        const defaultTimeSlots = generateDefaultTimeSlots();
        
        // Mettre à jour le créneau spécifique
        const timeSlot = defaultTimeSlots.find(slot => slot.startTime === startTime);
        if (timeSlot) {
          timeSlot.isAvailable = true;
        }
        
        // Créer la nouvelle disponibilité
        availability = await (AvailabilityModel as any).create({
          date: dayStart,
          timeSlots: defaultTimeSlots
        });
      }
      
      return NextResponse.json(availability);
    }
    
    // Cas 2: Mise à jour complète des disponibilités (date et timeSlots fournis)
    if (!date) {
      return NextResponse.json(
        { error: 'Date requise' },
        { status: 400 }
      );
    }
    
    // Convertir la date en début et fin de journée
    const dateObj = new Date(date);
    const dayStart = new Date(dateObj);
    dayStart.setHours(0, 0, 0, 0);
    
    const dayEnd = new Date(dateObj);
    dayEnd.setHours(23, 59, 59, 999);
    
    // Rechercher une disponibilité existante pour cette date
    // Utiliser as any pour contourner l'erreur TypeScript
    let availability = await (AvailabilityModel as any).findOne({
      date: {
        $gte: dayStart,
        $lt: dayEnd
      }
    });
    
    if (availability) {
      // Mettre à jour les créneaux horaires existants
      availability.timeSlots = timeSlots || availability.timeSlots;
      await availability.save();
    } else {
      // Créer une nouvelle disponibilité
      const newTimeSlots = timeSlots || generateDefaultTimeSlots();
      
      // Utiliser as any pour contourner l'erreur TypeScript
      availability = await (AvailabilityModel as any).create({
        date: dayStart,
        timeSlots: newTimeSlots
      });
    }
    
    return NextResponse.json(availability);
  } catch (error) {
    console.error('Erreur lors de la création/mise à jour des disponibilités:', error);
    return NextResponse.json(
      { error: 'Erreur lors de la création/mise à jour des disponibilités' },
      { status: 500 }
    );
  }
} 