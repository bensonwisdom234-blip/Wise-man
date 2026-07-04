export interface TimeSlot {
  open: string;
  close: string;
}

export interface BusinessHours {
  monday: TimeSlot;
  tuesday: TimeSlot;
  wednesday: TimeSlot;
  thursday: TimeSlot;
  friday: TimeSlot;
  saturday: TimeSlot;
  sunday: TimeSlot;
}

export interface Address {
  street: string;
  city: string;
  postcode: string;
  country: string;
  plusCode: string;
}

export interface Business {
  name: string;
  category: string;
  rating: number;
  reviewCount: number;
  address: Address;
  phone: string;
  website: string;
  hours: BusinessHours;
}

export interface Service {
  id: string;
  name: string;
  durationMinutes: number;
  price: number;
  currency: string;
  description?: string;
}

export interface Barber {
  id: string;
  name: string;
  specialties: string[];
  photo: string;
  rating?: number;
  experienceYears?: number;
}

export interface Appointment {
  id: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  serviceId: string;
  barberId: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:MM
  status: 'booked' | 'completed' | 'cancelled';
  notes?: string;
  createdAt: string;
}
