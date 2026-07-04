import React, { useState, useEffect, useMemo } from 'react';
import { Calendar, ClipboardList, ShieldAlert, Sparkles, Star, MapPin, Phone, Clock, Compass, Grid, Laptop } from 'lucide-react';
import { businessData, servicesData, barbersData } from './data';
import { Appointment } from './types';

// Components
import Hero from './components/Hero';
import BookingWizard from './components/BookingWizard';
import MyBookings from './components/MyBookings';
import AdminPanel from './components/AdminPanel';

// Smart relative date generator for seed data
const getRelativeDateStr = (offsetDays: number) => {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return d.toISOString().split('T')[0];
};

const INITIAL_MOCK_APPOINTMENTS: Appointment[] = [
  // 2 days ago (completed)
  {
    id: 'appt_seed_1',
    customerName: 'Thomas Shelby',
    customerEmail: 'tommy@shelby.co.uk',
    customerPhone: '+44 7700 900011',
    serviceId: 'svc_001', // Classic Haircut
    barberId: 'brb_001', // Amjad
    date: getRelativeDateStr(-2),
    time: '10:00',
    status: 'completed',
    notes: 'Keep it tight on sides, slicked back.',
    createdAt: new Date().toISOString()
  },
  {
    id: 'appt_seed_2',
    customerName: 'Arthur Shelby',
    customerEmail: 'arthur@shelby.co.uk',
    customerPhone: '+44 7700 900022',
    serviceId: 'svc_005', // Haircut + Beard Combo
    barberId: 'brb_003', // Kadir
    date: getRelativeDateStr(-2),
    time: '14:30',
    status: 'completed',
    notes: 'Beard trim with hot towel shave style combo.',
    createdAt: new Date().toISOString()
  },
  // Yesterday (completed)
  {
    id: 'appt_seed_3',
    customerName: 'John Watson',
    customerEmail: 'watson@bakerst.org',
    customerPhone: '+44 7700 900033',
    serviceId: 'svc_001', // Classic Haircut
    barberId: 'brb_002', // Sam
    date: getRelativeDateStr(-1),
    time: '11:00',
    status: 'completed',
    notes: 'Traditional gentlemen cut.',
    createdAt: new Date().toISOString()
  },
  {
    id: 'appt_seed_4',
    customerName: 'Sherlock Holmes',
    customerEmail: 'sherlock@bakerst.org',
    customerPhone: '+44 20 7946 0958',
    serviceId: 'svc_004', // Hot Towel Shave
    barberId: 'brb_003', // Kadir
    date: getRelativeDateStr(-1),
    time: '16:00',
    status: 'completed',
    notes: 'Enjoys the hot towels.',
    createdAt: new Date().toISOString()
  },
  {
    id: 'appt_seed_5',
    customerName: 'James Moriarty',
    customerEmail: 'jim@moriarty.net',
    customerPhone: '+44 7700 900044',
    serviceId: 'svc_002', // Skin Fade
    barberId: 'brb_001', // Amjad
    date: getRelativeDateStr(-1),
    time: '17:30',
    status: 'completed',
    notes: 'High fade, sharp parting.',
    createdAt: new Date().toISOString()
  },
  // Today (upcoming)
  {
    id: 'appt_seed_6',
    customerName: 'Mycroft Holmes',
    customerEmail: 'mycroft@diogenes.gov.uk',
    customerPhone: '+44 7700 900055',
    serviceId: 'svc_001', // Classic Haircut
    barberId: 'brb_002', // Sam
    date: getRelativeDateStr(0),
    time: '10:30',
    status: 'booked',
    notes: 'Very quiet, no chit chat please.',
    createdAt: new Date().toISOString()
  },
  {
    id: 'appt_seed_7',
    customerName: 'Winston Churchill',
    customerEmail: 'winston@downingst.gov.uk',
    customerPhone: '+44 7700 900066',
    serviceId: 'svc_003', // Beard Trim
    barberId: 'brb_003', // Kadir
    date: getRelativeDateStr(0),
    time: '15:00',
    status: 'booked',
    notes: 'Beard trimming.',
    createdAt: new Date().toISOString()
  },
  // Tomorrow (upcoming)
  {
    id: 'appt_seed_8',
    customerName: 'David Beckham',
    customerEmail: 'beckham@david.com',
    customerPhone: '+44 7700 900077',
    serviceId: 'svc_002', // Skin Fade
    barberId: 'brb_001', // Amjad
    date: getRelativeDateStr(1),
    time: '12:00',
    status: 'booked',
    notes: 'Low skin fade, texture top.',
    createdAt: new Date().toISOString()
  },
  {
    id: 'appt_seed_9',
    customerName: 'Harry Kane',
    customerEmail: 'harry@kane.com',
    customerPhone: '+44 7700 900088',
    serviceId: 'svc_005', // Haircut + Beard Combo
    barberId: 'brb_003', // Kadir
    date: getRelativeDateStr(1),
    time: '16:30',
    status: 'booked',
    notes: 'Standard prep look.',
    createdAt: new Date().toISOString()
  },
  // Day after tomorrow (upcoming)
  {
    id: 'appt_seed_10',
    customerName: 'George Clooney',
    customerEmail: 'george@clooney.com',
    customerPhone: '+44 7700 900099',
    serviceId: 'svc_001', // Classic Haircut
    barberId: 'brb_002', // Sam
    date: getRelativeDateStr(2),
    time: '14:00',
    status: 'booked',
    notes: 'Slight trim on sides.',
    createdAt: new Date().toISOString()
  }
];

export default function App() {
  const [activeTab, setActiveTab] = useState<'home' | 'book' | 'my-bookings' | 'admin'>('home');
  const [appointments, setAppointments] = useState<Appointment[]>([]);

  // Load appointments from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('barber_king_appointments');
    if (saved) {
      try {
        setAppointments(JSON.parse(saved));
      } catch (e) {
        console.error('Failed to parse appointments, seeding defaults.');
        setAppointments(INITIAL_MOCK_APPOINTMENTS);
      }
    } else {
      // Seed initial data
      setAppointments(INITIAL_MOCK_APPOINTMENTS);
      localStorage.setItem('barber_king_appointments', JSON.stringify(INITIAL_MOCK_APPOINTMENTS));
    }
  }, []);

  // Sync to localStorage
  const saveAppointments = (newAppts: Appointment[]) => {
    setAppointments(newAppts);
    localStorage.setItem('barber_king_appointments', JSON.stringify(newAppts));
  };

  const handleAddAppointment = (newAppt: Appointment) => {
    const updated = [newAppt, ...appointments];
    saveAppointments(updated);
  };

  const handleCancelAppointment = (id: string) => {
    const updated = appointments.map(appt => 
      appt.id === id ? { ...appt, status: 'cancelled' as const } : appt
    );
    saveAppointments(updated);
  };

  const handleUpdateStatus = (id: string, status: 'booked' | 'completed' | 'cancelled') => {
    const updated = appointments.map(appt => 
      appt.id === id ? { ...appt, status } : appt
    );
    saveAppointments(updated);
  };

  const handleDeleteBooking = (id: string) => {
    const updated = appointments.filter(appt => appt.id !== id);
    saveAppointments(updated);
  };

  const handleResetMockData = () => {
    saveAppointments(INITIAL_MOCK_APPOINTMENTS);
  };

  return (
    <div className="min-h-screen flex flex-col bg-amber-50/20">
      {/* Premium Elegant Navigation */}
      <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-charcoal-100/50">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <div 
            onClick={() => setActiveTab('home')} 
            className="flex items-center gap-2 cursor-pointer group"
          >
            <div className="w-10 h-10 rounded-full bg-charcoal-950 flex items-center justify-center text-white font-bold tracking-widest text-sm border-2 border-gold-500 shadow-md group-hover:bg-gold-500 group-hover:text-charcoal-950 transition-all duration-300">
              BK
            </div>
            <div>
              <h1 className="font-extrabold tracking-tight text-charcoal-950 text-lg leading-tight">Barber King</h1>
              <p className="text-[10px] text-charcoal-400 font-mono tracking-widest uppercase">Baker St • London</p>
            </div>
          </div>

          <div className="flex items-center gap-1 sm:gap-2">
            <button
              onClick={() => setActiveTab('home')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'home' 
                  ? 'bg-charcoal-900 text-white' 
                  : 'text-charcoal-600 hover:bg-charcoal-50'
              }`}
            >
              Overview
            </button>
            <button
              onClick={() => setActiveTab('book')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'book' 
                  ? 'bg-charcoal-900 text-white' 
                  : 'text-charcoal-600 hover:bg-charcoal-50'
              }`}
            >
              Book Cut
            </button>
            <button
              onClick={() => setActiveTab('my-bookings')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'my-bookings' 
                  ? 'bg-charcoal-900 text-white' 
                  : 'text-charcoal-600 hover:bg-charcoal-50'
              }`}
            >
              My Sessions
            </button>
            <button
              onClick={() => setActiveTab('admin')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'admin' 
                  ? 'bg-gold-500 text-charcoal-950' 
                  : 'text-charcoal-500 hover:bg-charcoal-50'
              }`}
            >
              Console
            </button>
          </div>
        </div>
      </nav>

      {/* Main Container */}
      <main className="flex-grow max-w-6xl w-full mx-auto px-6 py-8">
        {activeTab === 'home' && (
          <div className="space-y-12">
            <Hero 
              business={businessData} 
              onStartBooking={() => setActiveTab('book')} 
              onOpenAdmin={() => setActiveTab('admin')}
            />

            {/* Specialties & Introduction Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
              {/* Services pricing teaser list */}
              <div className="bg-white p-6 sm:p-8 rounded-3xl border border-charcoal-100 shadow-sm space-y-6">
                <div>
                  <h3 className="text-xl font-bold tracking-tight text-charcoal-950">Grooming & Cuts Menu</h3>
                  <p className="text-xs text-charcoal-400 font-mono mt-0.5">Top-tier tailoring pricing</p>
                </div>

                <div className="divide-y divide-charcoal-100/60 space-y-4">
                  {servicesData.map((svc, i) => (
                    <div key={svc.id} className={`flex justify-between items-start gap-4 ${i > 0 ? 'pt-4' : ''}`}>
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <h4 className="font-bold text-charcoal-900 text-sm">{svc.name}</h4>
                          <span className="text-[10px] bg-charcoal-50 text-charcoal-500 px-1.5 py-0.5 rounded font-mono">
                            {svc.durationMinutes}m
                          </span>
                        </div>
                        <p className="text-xs text-charcoal-400 mt-1 font-light leading-relaxed">{svc.description}</p>
                      </div>
                      <div className="font-mono font-bold text-charcoal-950 text-sm">
                        £{svc.price.toFixed(2)}
                      </div>
                    </div>
                  ))}
                </div>

                <button
                  onClick={() => setActiveTab('book')}
                  className="w-full bg-charcoal-900 hover:bg-charcoal-850 text-white text-xs font-bold py-3.5 rounded-xl transition-all tracking-wider uppercase cursor-pointer flex items-center justify-center gap-1.5"
                >
                  Schedule Your Appointment
                </button>
              </div>

              {/* Master Barbers Presentation Cards */}
              <div className="space-y-6">
                <div>
                  <h3 className="text-xl font-bold tracking-tight text-charcoal-950">Our Master Barbers</h3>
                  <p className="text-xs text-charcoal-400 font-mono mt-0.5">Highly specialized design experts</p>
                </div>

                <div className="grid grid-cols-1 gap-4">
                  {barbersData.map(barber => (
                    <div 
                      key={barber.id} 
                      className="bg-white p-5 rounded-2xl border border-charcoal-100 shadow-sm flex items-start gap-4 hover:shadow-md transition-all"
                    >
                      <div className="w-12 h-12 rounded-full bg-gold-100 border-2 border-gold-300 flex items-center justify-center text-gold-900 text-base font-bold font-mono shadow-inner shrink-0">
                        {barber.photo}
                      </div>
                      <div className="flex-grow space-y-2">
                        <div className="flex justify-between items-center">
                          <h4 className="font-bold text-charcoal-950 text-base">{barber.name}</h4>
                          <div className="flex items-center gap-1 text-gold-500">
                            <Star className="w-3.5 h-3.5 fill-gold-500" />
                            <span className="text-xs font-bold font-mono text-charcoal-800">{barber.rating}</span>
                          </div>
                        </div>

                        <p className="text-xs text-charcoal-400 font-light leading-relaxed">
                          With {barber.experienceYears} years of high-end experience, specializing in providing {barber.specialties.join(' & ')} to absolute perfection.
                        </p>

                        <div className="flex flex-wrap gap-1.5">
                          {barber.specialties.map(spec => (
                            <span 
                              key={spec} 
                              className="text-[10px] bg-charcoal-50 text-charcoal-600 px-2 py-0.5 rounded font-medium border border-charcoal-100"
                            >
                              {spec}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'book' && (
          <BookingWizard
            business={businessData}
            services={servicesData}
            barbers={barbersData}
            existingAppointments={appointments}
            onBookingComplete={handleAddAppointment}
            onCancel={() => setActiveTab('home')}
          />
        )}

        {activeTab === 'my-bookings' && (
          <MyBookings
            appointments={appointments}
            services={servicesData}
            barbers={barbersData}
            onCancelAppointment={handleCancelAppointment}
          />
        )}

        {activeTab === 'admin' && (
          <AdminPanel
            appointments={appointments}
            services={servicesData}
            barbers={barbersData}
            onAddAppointment={handleAddAppointment}
            onUpdateStatus={handleUpdateStatus}
            onDeleteBooking={handleDeleteBooking}
            onResetMockData={handleResetMockData}
          />
        )}
      </main>

      {/* Styled Luxury Footer */}
      <footer className="bg-charcoal-950 text-charcoal-400 py-12 px-6 mt-16 border-t border-charcoal-850">
        <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <h4 className="text-white font-extrabold tracking-tight mb-3">Barber King London</h4>
            <p className="text-sm font-light leading-relaxed mb-4 max-w-xs">
              Modern precision cuts combined with traditional wet shaves in the heart of London.
            </p>
            <div className="text-xs font-mono tracking-widest text-gold-500 uppercase">
              74 Baker St • W1U 6TB
            </div>
          </div>

          <div>
            <h4 className="text-white font-bold text-sm tracking-wide mb-3 uppercase">Operating Hours</h4>
            <div className="space-y-1.5 text-xs font-mono">
              <div className="flex justify-between"><span>Mon - Fri</span><span className="text-white">09:00 - 19:00</span></div>
              <div className="flex justify-between"><span>Saturday</span><span className="text-white">09:00 - 18:00</span></div>
              <div className="flex justify-between"><span>Sunday</span><span className="text-white">10:00 - 17:00</span></div>
            </div>
          </div>

          <div>
            <h4 className="text-white font-bold text-sm tracking-wide mb-3 uppercase">Connect With Us</h4>
            <p className="text-xs leading-relaxed mb-3">Give us a call or visit our website to explore styling articles.</p>
            <div className="space-y-1 text-xs">
              <div className="flex items-center gap-2">
                <Phone className="w-3.5 h-3.5 text-gold-500" />
                <a href={`tel:${businessData.phone}`} className="hover:text-gold-400 transition-colors">{businessData.phone}</a>
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="w-3.5 h-3.5 text-gold-500" />
                <span>{businessData.address.street}, {businessData.address.postcode}</span>
              </div>
            </div>
          </div>
        </div>
        
        <div className="max-w-6xl mx-auto border-t border-charcoal-850 mt-10 pt-6 flex flex-col sm:flex-row justify-between items-center gap-4 text-xs">
          <p>© {new Date().getFullYear()} Barber King London Ltd. All rights reserved.</p>
          <div className="flex items-center gap-4 text-charcoal-500 font-mono">
            <span>Powered by Client Side Persistence</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
