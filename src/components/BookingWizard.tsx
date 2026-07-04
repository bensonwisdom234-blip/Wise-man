import React, { useState, useMemo } from 'react';
import { Calendar, Clock, User, Scissors, Check, ChevronLeft, ChevronRight, CheckCircle2, UserCheck, AlertCircle } from 'lucide-react';
import { Service, Barber, Appointment, Business } from '../types';

interface BookingWizardProps {
  business: Business;
  services: Service[];
  barbers: Barber[];
  existingAppointments: Appointment[];
  onBookingComplete: (newBooking: Appointment) => void;
  onCancel: () => void;
}

export default function BookingWizard({
  business,
  services,
  barbers,
  existingAppointments,
  onBookingComplete,
  onCancel
}: BookingWizardProps) {
  const [step, setStep] = useState<number>(1);
  const [selectedService, setSelectedService] = useState<Service | null>(null);
  const [selectedBarber, setSelectedBarber] = useState<Barber | null>(null);
  const [selectedDate, setSelectedDate] = useState<string>(''); // YYYY-MM-DD
  const [selectedTime, setSelectedTime] = useState<string>(''); // HH:MM
  
  // Customer Details Form
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    notes: ''
  });
  
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  // 1. Service Filter
  const [serviceCategory, setServiceCategory] = useState<'all' | 'hair' | 'beard' | 'combo'>('all');

  const filteredServices = useMemo(() => {
    if (serviceCategory === 'all') return services;
    if (serviceCategory === 'hair') {
      return services.filter(s => s.name.toLowerCase().includes('hair') || s.name.toLowerCase().includes('fade'));
    }
    if (serviceCategory === 'beard') {
      return services.filter(s => s.name.toLowerCase().includes('beard') || s.name.toLowerCase().includes('shave'));
    }
    if (serviceCategory === 'combo') {
      return services.filter(s => s.name.toLowerCase().includes('combo') || s.name.toLowerCase().includes('+'));
    }
    return services;
  }, [services, serviceCategory]);

  // 2. Dynamic Date List (Next 14 Days)
  const availableDates = useMemo(() => {
    const dates = [];
    const today = new Date();
    
    for (let i = 0; i < 14; i++) {
      const d = new Date();
      d.setDate(today.getDate() + i);
      
      const year = d.getFullYear();
      const month = String(d.getMonth() + 1).padStart(2, '0');
      const date = String(d.getDate()).padStart(2, '0');
      const dateString = `${year}-${month}-${date}`;
      
      const dayNames = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
      const dayName = dayNames[d.getDay()] as keyof typeof business.hours;
      const shopHours = business.hours[dayName];
      
      // Only include days when shop is open
      if (shopHours && shopHours.open && shopHours.close) {
        dates.push({
          dateString,
          dayName: d.toLocaleDateString('en-US', { weekday: 'short' }),
          dayNum: d.getDate(),
          monthName: d.toLocaleDateString('en-US', { month: 'short' }),
          fullLabel: d.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })
        });
      }
    }
    return dates;
  }, [business]);

  // Set default date to first available
  useState(() => {
    if (availableDates.length > 0) {
      setSelectedDate(availableDates[0].dateString);
    }
  });

  // 3. Dynamic Time Slots based on Date and Barber
  const availableTimeSlots = useMemo(() => {
    if (!selectedDate) return [];
    
    // Find the day of the week for the selectedDate
    const dateObj = new Date(selectedDate);
    const dayNames = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
    const dayName = dayNames[dateObj.getDay()] as keyof typeof business.hours;
    const hours = business.hours[dayName];
    
    if (!hours) return [];
    
    const [openH, openM] = hours.open.split(':').map(Number);
    const [closeH, closeM] = hours.close.split(':').map(Number);
    
    const startMinutes = openH * 60 + openM;
    const endMinutes = closeH * 60 + closeM;
    
    const slots: string[] = [];
    
    // Generate slots in 30 min intervals
    for (let m = startMinutes; m < endMinutes; m += 30) {
      const hStr = String(Math.floor(m / 60)).padStart(2, '0');
      const mStr = String(m % 60).padStart(2, '0');
      const timeStr = `${hStr}:${mStr}`;
      slots.push(timeStr);
    }
    
    // Filter slots that have already passed (if selectedDate is today)
    const todayStr = new Date().toISOString().split('T')[0];
    const filteredByTime = slots.filter(slot => {
      if (selectedDate === todayStr) {
        const now = new Date();
        const [slotH, slotM] = slot.split(':').map(Number);
        const slotTotalMinutes = slotH * 60 + slotM;
        const currentTotalMinutes = now.getHours() * 60 + now.getMinutes();
        return slotTotalMinutes > currentTotalMinutes;
      }
      return true;
    });

    // Filter slots already booked for the selected barber on this date
    return filteredByTime.filter(slot => {
      const isAlreadyBooked = existingAppointments.some(appt => {
        if (appt.date !== selectedDate || appptIsCancelled(appt)) return false;
        
        // Match specific barber or any barber conflict
        const matchesBarber = selectedBarber ? appt.barberId === selectedBarber.id : false;
        return appt.time === slot && (matchesBarber || !selectedBarber);
      });
      return !isAlreadyBooked;
    });
  }, [selectedDate, selectedBarber, business, existingAppointments]);

  function appptIsCancelled(appt: Appointment) {
    return appt.status === 'cancelled';
  }

  // Handle Form Validation
  const validateForm = () => {
    const errors: Record<string, string> = {};
    if (!formData.name.trim()) errors.name = 'Full name is required';
    if (!formData.email.trim()) {
      errors.email = 'Email address is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      errors.email = 'Please provide a valid email';
    }
    if (!formData.phone.trim()) {
      errors.phone = 'Phone number is required';
    } else if (formData.phone.replace(/[^0-9]/g, '').length < 8) {
      errors.phone = 'Provide a valid contact phone number';
    }
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleNext = () => {
    if (step === 1 && !selectedService) return;
    if (step === 2) {
      // If barber is not selected, we assign an 'Any Barber' pseudo-barber or kadir/first available
      if (!selectedBarber) {
        setSelectedBarber({
          id: 'brb_any',
          name: 'First Available Barber',
          specialties: ['Any Specialty'],
          photo: '💡'
        });
      }
    }
    if (step === 3 && (!selectedDate || !selectedTime)) return;
    if (step === 4) {
      if (!validateForm()) return;
    }
    
    setStep(prev => prev + 1);
  };

  const handleBack = () => {
    setStep(prev => prev - 1);
  };

  const handleConfirmBooking = () => {
    if (!selectedService || !selectedBarber || !selectedDate || !selectedTime) return;

    const newBooking: Appointment = {
      id: 'appt_' + Math.random().toString(36).substr(2, 9),
      customerName: formData.name,
      customerEmail: formData.email,
      customerPhone: formData.phone,
      serviceId: selectedService.id,
      barberId: selectedBarber.id,
      date: selectedDate,
      time: selectedTime,
      status: 'booked',
      notes: formData.notes,
      createdAt: new Date().toISOString()
    };

    onBookingComplete(newBooking);
    setStep(6); // Success step
  };

  const activeDateDetails = availableDates.find(d => d.dateString === selectedDate);

  return (
    <div className="bg-white rounded-3xl border border-charcoal-100 shadow-xl overflow-hidden max-w-4xl mx-auto">
      {/* Progress Bar */}
      <div className="bg-charcoal-50 px-6 py-4 border-b border-charcoal-100 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="p-1.5 bg-gold-100 text-gold-700 rounded-lg">
            <Scissors className="w-4 h-4" />
          </span>
          <h2 className="font-bold text-charcoal-900 tracking-tight">Book Grooming Session</h2>
        </div>
        {step < 6 && (
          <div className="flex items-center gap-1.5 text-xs text-charcoal-500 font-mono">
            <span className={`px-2 py-0.5 rounded-full ${step >= 1 ? 'bg-gold-500 text-charcoal-950 font-bold' : 'bg-charcoal-200'}`}>1</span>
            <span className="text-charcoal-300">•</span>
            <span className={`px-2 py-0.5 rounded-full ${step >= 2 ? 'bg-gold-500 text-charcoal-950 font-bold' : 'bg-charcoal-200'}`}>2</span>
            <span className="text-charcoal-300">•</span>
            <span className={`px-2 py-0.5 rounded-full ${step >= 3 ? 'bg-gold-500 text-charcoal-950 font-bold' : 'bg-charcoal-200'}`}>3</span>
            <span className="text-charcoal-300">•</span>
            <span className={`px-2 py-0.5 rounded-full ${step >= 4 ? 'bg-gold-500 text-charcoal-950 font-bold' : 'bg-charcoal-200'}`}>4</span>
            <span className="text-charcoal-300">•</span>
            <span className={`px-2 py-0.5 rounded-full ${step >= 5 ? 'bg-gold-500 text-charcoal-950 font-bold' : 'bg-charcoal-200'}`}>5</span>
          </div>
        )}
      </div>

      <div className="p-6 sm:p-10 min-h-[420px]">
        {/* STEP 1: SERVICE SELECTION */}
        {step === 1 && (
          <div>
            <div className="mb-6">
              <h3 className="text-2xl font-bold tracking-tight mb-2">Select a Service</h3>
              <p className="text-charcoal-500 text-sm">Choose from our premium barbershop grooming experiences.</p>
            </div>

            {/* Service Filters */}
            <div className="flex flex-wrap gap-2 mb-6">
              {(['all', 'hair', 'beard', 'combo'] as const).map(cat => (
                <button
                  key={cat}
                  onClick={() => setServiceCategory(cat)}
                  className={`px-4 py-1.5 rounded-full text-xs font-semibold capitalize tracking-wide transition-all cursor-pointer ${
                    serviceCategory === cat 
                      ? 'bg-charcoal-900 text-white' 
                      : 'bg-charcoal-50 text-charcoal-600 hover:bg-charcoal-100'
                  }`}
                >
                  {cat === 'combo' ? 'Combos' : cat}
                </button>
              ))}
            </div>

            <div className="space-y-3.5 max-h-[380px] overflow-y-auto pr-2">
              {filteredServices.map(svc => {
                const isSelected = selectedService?.id === svc.id;
                return (
                  <div
                    key={svc.id}
                    onClick={() => setSelectedService(svc)}
                    id={`service_item_${svc.id}`}
                    className={`p-4 rounded-2xl border-2 transition-all duration-200 cursor-pointer flex justify-between items-start gap-4 ${
                      isSelected 
                        ? 'border-gold-500 bg-gold-50/40 shadow-sm' 
                        : 'border-charcoal-100 hover:border-charcoal-200 hover:bg-charcoal-50/50'
                    }`}
                  >
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <h4 className="font-bold text-charcoal-950 text-base">{svc.name}</h4>
                        <span className="text-xs text-charcoal-400 bg-charcoal-50 px-2 py-0.5 rounded-full font-mono">
                          {svc.durationMinutes} mins
                        </span>
                      </div>
                      <p className="text-sm text-charcoal-500 mt-1.5 leading-relaxed font-light">
                        {svc.description || 'A professional tailored service with high attention to detail.'}
                      </p>
                    </div>
                    <div className="flex flex-col items-end justify-between h-full min-w-[70px]">
                      <span className="text-lg font-bold text-charcoal-950 font-mono">
                        £{svc.price.toFixed(2)}
                      </span>
                      {isSelected && (
                        <span className="p-1 bg-gold-500 rounded-full text-charcoal-950 mt-4">
                          <Check className="w-3.5 h-3.5 stroke-[3px]" />
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* STEP 2: BARBER SELECTION */}
        {step === 2 && (
          <div>
            <div className="mb-6">
              <h3 className="text-2xl font-bold tracking-tight mb-2">Select a Barber</h3>
              <p className="text-charcoal-500 text-sm">Choose your preferred grooming specialist or select First Available.</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {/* First Available Option */}
              <div
                onClick={() => setSelectedBarber(null)}
                id="barber_item_any"
                className={`p-5 rounded-2xl border-2 transition-all cursor-pointer flex flex-col justify-between items-center text-center h-full min-h-[180px] ${
                  selectedBarber === null 
                    ? 'border-gold-500 bg-gold-50/40' 
                    : 'border-charcoal-100 hover:border-charcoal-200 hover:bg-charcoal-50/50'
                }`}
              >
                <div className="w-14 h-14 rounded-full bg-charcoal-900 border border-charcoal-800 flex items-center justify-center text-white text-xl shadow-inner font-mono font-bold">
                  💡
                </div>
                <div className="mt-4 flex-1">
                  <h4 className="font-bold text-charcoal-950 text-base">First Available</h4>
                  <p className="text-xs text-charcoal-400 mt-1">Saves you time by picking the first free slot with any professional.</p>
                </div>
                {selectedBarber === null && (
                  <span className="p-1 bg-gold-500 rounded-full text-charcoal-950 mt-3">
                    <Check className="w-3.5 h-3.5 stroke-[3px]" />
                  </span>
                )}
              </div>

              {/* Barbers */}
              {barbers.map(brb => {
                const isSelected = selectedBarber?.id === brb.id;
                return (
                  <div
                    key={brb.id}
                    onClick={() => setSelectedBarber(brb)}
                    id={`barber_item_${brb.id}`}
                    className={`p-5 rounded-2xl border-2 transition-all cursor-pointer flex flex-col justify-between items-center text-center h-full min-h-[180px] ${
                      isSelected 
                        ? 'border-gold-500 bg-gold-50/40' 
                        : 'border-charcoal-100 hover:border-charcoal-200 hover:bg-charcoal-50/50'
                    }`}
                  >
                    <div className="w-14 h-14 rounded-full bg-gold-100 border-2 border-gold-400 flex items-center justify-center text-gold-900 text-lg font-bold font-mono shadow-sm">
                      {brb.photo}
                    </div>
                    <div className="mt-4 flex-1">
                      <h4 className="font-bold text-charcoal-950 text-base">{brb.name}</h4>
                      <p className="text-xs text-charcoal-500 mt-1 font-mono">{brb.experienceYears} Years Exp</p>
                      <div className="flex flex-wrap gap-1 justify-center mt-2">
                        {brb.specialties.map(spec => (
                          <span key={spec} className="bg-charcoal-50 text-charcoal-600 text-[10px] px-1.5 py-0.5 rounded">
                            {spec}
                          </span>
                        ))}
                      </div>
                    </div>
                    {isSelected && (
                      <span className="p-1 bg-gold-500 rounded-full text-charcoal-950 mt-3">
                        <Check className="w-3.5 h-3.5 stroke-[3px]" />
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* STEP 3: DATE & TIME SLOT PICKER */}
        {step === 3 && (
          <div>
            <div className="mb-6">
              <h3 className="text-2xl font-bold tracking-tight mb-2">Schedule Date & Time</h3>
              <p className="text-charcoal-500 text-sm">Select from the available grooming slots for {selectedBarber?.name || 'First Available Barber'}.</p>
            </div>

            {/* 1. Date Horizontal Scroll/Grid */}
            <div className="mb-8">
              <label className="block text-xs font-bold uppercase tracking-wider text-charcoal-400 mb-3 font-mono">Available Dates</label>
              <div className="grid grid-cols-3 sm:grid-cols-7 gap-2.5">
                {availableDates.map(d => {
                  const isSelected = selectedDate === d.dateString;
                  return (
                    <button
                      key={d.dateString}
                      onClick={() => {
                        setSelectedDate(d.dateString);
                        setSelectedTime(''); // Reset time on date change
                      }}
                      className={`p-3 rounded-2xl border-2 transition-all flex flex-col items-center justify-center cursor-pointer ${
                        isSelected 
                          ? 'border-gold-500 bg-gold-50/40 text-charcoal-950 font-bold' 
                          : 'border-charcoal-100 hover:border-charcoal-200 text-charcoal-600'
                      }`}
                    >
                      <span className="text-[10px] uppercase font-mono text-charcoal-400 tracking-wider mb-1">{d.dayName}</span>
                      <span className="text-xl font-bold font-mono tracking-tight">{d.dayNum}</span>
                      <span className="text-[10px] uppercase font-mono text-charcoal-400 tracking-wider mt-1">{d.monthName}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 2. Time Slots Grid */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-charcoal-400 mb-3 font-mono">
                Available Times for {activeDateDetails?.fullLabel}
              </label>
              
              {availableTimeSlots.length === 0 ? (
                <div className="p-8 border border-dashed border-charcoal-200 bg-charcoal-50/30 rounded-2xl flex flex-col items-center text-center">
                  <AlertCircle className="w-8 h-8 text-charcoal-400 mb-2" />
                  <p className="text-charcoal-600 font-medium">No slots available on this day</p>
                  <p className="text-xs text-charcoal-400 mt-1">Please try another date or select a different barber.</p>
                </div>
              ) : (
                <div className="grid grid-cols-4 sm:grid-cols-6 lg:grid-cols-8 gap-2">
                  {availableTimeSlots.map(time => {
                    const isSelected = selectedTime === time;
                    return (
                      <button
                        key={time}
                        onClick={() => setSelectedTime(time)}
                        className={`py-3 rounded-xl border font-mono text-sm transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-gold-500 border-gold-500 text-charcoal-950 font-bold shadow-md'
                            : 'border-charcoal-100 hover:border-charcoal-300 hover:bg-charcoal-50/50 text-charcoal-700'
                        }`}
                      >
                        {time}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}

        {/* STEP 4: CUSTOMER DETAILS */}
        {step === 4 && (
          <div className="max-w-xl mx-auto">
            <div className="mb-6 text-center">
              <h3 className="text-2xl font-bold tracking-tight mb-2">Tell Us About Yourself</h3>
              <p className="text-charcoal-500 text-sm">Please provide your details so we can organize and confirm your booking.</p>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-charcoal-600 mb-1.5 font-mono">Full Name</label>
                <input
                  type="text"
                  placeholder="John Doe"
                  value={formData.name}
                  onChange={e => setFormData({ ...formData, name: e.target.value })}
                  className={`w-full px-4 py-3 rounded-xl border bg-charcoal-50/50 text-charcoal-900 focus:bg-white focus:outline-none focus:ring-2 transition-all ${
                    formErrors.name ? 'border-red-500 focus:ring-red-100' : 'border-charcoal-100 focus:ring-gold-100 focus:border-gold-500'
                  }`}
                />
                {formErrors.name && <p className="text-xs text-red-500 mt-1 font-mono">{formErrors.name}</p>}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-charcoal-600 mb-1.5 font-mono">Email Address</label>
                  <input
                    type="email"
                    placeholder="john@example.com"
                    value={formData.email}
                    onChange={e => setFormData({ ...formData, email: e.target.value })}
                    className={`w-full px-4 py-3 rounded-xl border bg-charcoal-50/50 text-charcoal-900 focus:bg-white focus:outline-none focus:ring-2 transition-all ${
                      formErrors.email ? 'border-red-500 focus:ring-red-100' : 'border-charcoal-100 focus:ring-gold-100 focus:border-gold-500'
                    }`}
                  />
                  {formErrors.email && <p className="text-xs text-red-500 mt-1 font-mono">{formErrors.email}</p>}
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-charcoal-600 mb-1.5 font-mono">Phone Number</label>
                  <input
                    type="tel"
                    placeholder="+44 7700 900077"
                    value={formData.phone}
                    onChange={e => setFormData({ ...formData, phone: e.target.value })}
                    className={`w-full px-4 py-3 rounded-xl border bg-charcoal-50/50 text-charcoal-900 focus:bg-white focus:outline-none focus:ring-2 transition-all ${
                      formErrors.phone ? 'border-red-500 focus:ring-red-100' : 'border-charcoal-100 focus:ring-gold-100 focus:border-gold-500'
                    }`}
                  />
                  {formErrors.phone && <p className="text-xs text-red-500 mt-1 font-mono">{formErrors.phone}</p>}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-charcoal-600 mb-1.5 font-mono">Special Instructions (Optional)</label>
                <textarea
                  rows={3}
                  placeholder="e.g. skin fade low, scissor cut top, prefer quieter appointment..."
                  value={formData.notes}
                  onChange={e => setFormData({ ...formData, notes: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl border border-charcoal-100 bg-charcoal-50/50 text-charcoal-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-gold-100 focus:border-gold-500 transition-all resize-none"
                />
              </div>
            </div>
          </div>
        )}

        {/* STEP 5: REVIEW & CONFIRM */}
        {step === 5 && selectedService && selectedBarber && (
          <div className="max-w-2xl mx-auto">
            <div className="mb-6 text-center">
              <h3 className="text-2xl font-bold tracking-tight mb-2">Review & Confirm</h3>
              <p className="text-charcoal-500 text-sm">Please verify your booking parameters before committing.</p>
            </div>

            <div className="border border-charcoal-100 rounded-3xl bg-charcoal-50/30 p-6 space-y-6">
              {/* Service Details */}
              <div className="flex items-center justify-between border-b border-charcoal-100 pb-4">
                <div className="flex items-start gap-3">
                  <span className="p-2.5 bg-gold-100 text-gold-800 rounded-xl mt-0.5">
                    <Scissors className="w-5 h-5" />
                  </span>
                  <div>
                    <h4 className="font-bold text-charcoal-950 text-base">{selectedService.name}</h4>
                    <p className="text-xs text-charcoal-500 mt-0.5">{selectedService.durationMinutes} minutes duration</p>
                  </div>
                </div>
                <div className="text-xl font-extrabold text-charcoal-950 font-mono">
                  £{selectedService.price.toFixed(2)}
                </div>
              </div>

              {/* Barber Details */}
              <div className="flex items-center justify-between border-b border-charcoal-100 pb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-gold-100 border border-gold-300 flex items-center justify-center text-gold-900 text-sm font-bold font-mono">
                    {selectedBarber.photo}
                  </div>
                  <div>
                    <h4 className="font-bold text-charcoal-950 text-base">{selectedBarber.name}</h4>
                    <p className="text-xs text-charcoal-500 mt-0.5">Specialist Professional</p>
                  </div>
                </div>
                <div className="text-xs font-semibold uppercase tracking-wider text-charcoal-400 font-mono bg-charcoal-50 px-2.5 py-1 rounded-lg border border-charcoal-100">
                  Assigned
                </div>
              </div>

              {/* Date & Time Details */}
              <div className="flex items-center justify-between border-b border-charcoal-100 pb-4">
                <div className="flex items-start gap-3">
                  <span className="p-2.5 bg-gold-100 text-gold-800 rounded-xl mt-0.5">
                    <Calendar className="w-5 h-5" />
                  </span>
                  <div>
                    <h4 className="font-bold text-charcoal-950 text-base">
                      {activeDateDetails?.fullLabel}
                    </h4>
                    <p className="text-xs text-charcoal-500 mt-0.5">Arrival slot at {selectedTime}</p>
                  </div>
                </div>
                <div className="text-lg font-bold text-charcoal-950 font-mono flex items-center gap-1">
                  <Clock className="w-4 h-4 text-gold-600" />
                  {selectedTime}
                </div>
              </div>

              {/* Contact Details */}
              <div>
                <h5 className="text-xs font-bold uppercase tracking-wider text-charcoal-400 mb-2 font-mono">Contact Information</h5>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                  <div className="bg-white p-3 rounded-xl border border-charcoal-100">
                    <span className="text-[10px] text-charcoal-400 block font-mono">CLIENT NAME</span>
                    <span className="font-semibold text-charcoal-900">{formData.name}</span>
                  </div>
                  <div className="bg-white p-3 rounded-xl border border-charcoal-100">
                    <span className="text-[10px] text-charcoal-400 block font-mono">EMAIL ADDRESS</span>
                    <span className="font-semibold text-charcoal-900 truncate block">{formData.email}</span>
                  </div>
                  <div className="bg-white p-3 rounded-xl border border-charcoal-100 sm:col-span-2">
                    <span className="text-[10px] text-charcoal-400 block font-mono">CONTACT PHONE</span>
                    <span className="font-semibold text-charcoal-900">{formData.phone}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* STEP 6: BOOKING SUCCESS */}
        {step === 6 && selectedService && selectedBarber && (
          <div className="max-w-md mx-auto text-center py-8">
            <div className="flex justify-center mb-6">
              <div className="p-4 bg-emerald-50 text-emerald-500 rounded-full border border-emerald-100 shadow-md animate-bounce">
                <CheckCircle2 className="w-16 h-16" />
              </div>
            </div>
            
            <h3 className="text-3xl font-extrabold tracking-tight text-charcoal-950 mb-3">
              Booking Confirmed!
            </h3>
            
            <p className="text-charcoal-500 text-sm mb-6 leading-relaxed">
              Fantastic! Your appointment at Barber King is officially booked. A confirmation notification was sent to <span className="font-semibold text-charcoal-900">{formData.email}</span>.
            </p>

            <div className="border border-charcoal-100 rounded-2xl bg-charcoal-50/30 p-5 mb-8 text-left space-y-2.5">
              <div className="flex justify-between text-sm">
                <span className="text-charcoal-500">Service</span>
                <span className="font-bold text-charcoal-900">{selectedService.name}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-charcoal-500">Barber</span>
                <span className="font-bold text-charcoal-900">{selectedBarber.name}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-charcoal-500">Time Slot</span>
                <span className="font-bold text-charcoal-900 font-mono text-xs bg-gold-400 text-charcoal-950 px-2 py-0.5 rounded">
                  {selectedDate} @ {selectedTime}
                </span>
              </div>
            </div>

            <button
              onClick={onCancel}
              className="w-full bg-charcoal-900 hover:bg-charcoal-850 text-white font-bold py-3 px-6 rounded-xl transition-all shadow-md active:scale-95 cursor-pointer"
            >
              Back to Home
            </button>
          </div>
        )}
      </div>

      {/* Footer Navigation */}
      {step < 6 && (
        <div className="bg-charcoal-50 px-6 py-4 border-t border-charcoal-100 flex items-center justify-between">
          <button
            onClick={step === 1 ? onCancel : handleBack}
            className="flex items-center gap-1.5 text-sm font-semibold text-charcoal-600 hover:text-charcoal-900 transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
            {step === 1 ? 'Cancel' : 'Back'}
          </button>
          
          {step < 5 ? (
            <button
              onClick={handleNext}
              disabled={(step === 1 && !selectedService) || (step === 3 && (!selectedDate || !selectedTime))}
              className={`flex items-center gap-1.5 px-6 py-2.5 rounded-xl font-bold text-sm transition-all cursor-pointer ${
                ((step === 1 && !selectedService) || (step === 3 && (!selectedDate || !selectedTime)))
                  ? 'bg-charcoal-200 text-charcoal-400 cursor-not-allowed'
                  : 'bg-gold-500 hover:bg-gold-400 text-charcoal-950 shadow'
              }`}
            >
              Continue
              <ChevronRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              onClick={handleConfirmBooking}
              className="bg-gold-500 hover:bg-gold-400 text-charcoal-950 px-7 py-3 rounded-xl font-bold text-sm transition-all shadow-md flex items-center gap-2 cursor-pointer"
            >
              <UserCheck className="w-4 h-4" />
              Confirm Appointment
            </button>
          )}
        </div>
      )}
    </div>
  );
}
