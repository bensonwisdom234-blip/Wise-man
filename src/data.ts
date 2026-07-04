import { Business, Service, Barber } from './types';

export const businessData: Business = {
  name: "Barber King",
  category: "Barber Shop",
  rating: 4.9,
  reviewCount: 488,
  address: {
    street: "74 Baker St",
    city: "London",
    postcode: "W1U 6TB",
    country: "United Kingdom",
    plusCode: "GR9V+WG"
  },
  phone: "+44 20 3302 5250",
  website: "https://barberkinglondon.com",
  hours: {
    monday: { open: "09:00", close: "19:00" },
    tuesday: { open: "09:00", close: "19:00" },
    wednesday: { open: "09:00", close: "19:00" },
    thursday: { open: "09:00", close: "19:00" },
    friday: { open: "09:00", close: "19:00" },
    saturday: { open: "09:00", close: "18:00" },
    sunday: { open: "10:00", close: "17:00" }
  }
};

export const servicesData: Service[] = [
  {
    id: "svc_001",
    name: "Classic Haircut",
    durationMinutes: 30,
    price: 25.00,
    currency: "GBP",
    description: "A precision cut tailored to your head shape, including hair wash and styling advice."
  },
  {
    id: "svc_002",
    name: "Skin Fade",
    durationMinutes: 40,
    price: 30.00,
    currency: "GBP",
    description: "High-contrast fade blending from skin level upwards, styled with premium pomade."
  },
  {
    id: "svc_003",
    name: "Beard Trim",
    durationMinutes: 20,
    price: 15.00,
    currency: "GBP",
    description: "Detailed beard shaping, line definition with trimmer, and therapeutic beard oil application."
  },
  {
    id: "svc_004",
    name: "Hot Towel Shave",
    durationMinutes: 30,
    price: 25.00,
    currency: "GBP",
    description: "Traditional straight razor wet shave with hot towels, soothing pre-shave cream, and cold compress."
  },
  {
    id: "svc_005",
    name: "Haircut + Beard Combo",
    durationMinutes: 50,
    price: 38.00,
    currency: "GBP",
    description: "The ultimate grooming package. Complete customized hair refresh combined with a detailed beard sculpt."
  }
];

export const barbersData: Barber[] = [
  {
    id: "brb_001",
    name: "Amjad",
    specialties: ["Skin Fade", "Classic Cuts"],
    photo: "A",
    rating: 4.9,
    experienceYears: 8
  },
  {
    id: "brb_002",
    name: "Sam",
    specialties: ["Kids Cuts", "Classic Cuts"],
    photo: "S",
    rating: 4.8,
    experienceYears: 5
  },
  {
    id: "brb_003",
    name: "Kadir",
    specialties: ["Detailing", "Beard Trim", "Hot Towel Shave"],
    photo: "K",
    rating: 4.9,
    experienceYears: 11
  }
];
