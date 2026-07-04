import React, { useState, useEffect } from 'react';
import { Star, MapPin, Phone, Globe, Clock, ShieldCheck, ChevronRight } from 'lucide-react';
import { Business } from '../types';

interface HeroProps {
  business: Business;
  onStartBooking: () => void;
  onOpenAdmin: () => void;
}

export default function Hero({ business, onStartBooking, onOpenAdmin }: HeroProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [currentDayHours, setCurrentDayHours] = useState('');

  useEffect(() => {
    const checkOpenStatus = () => {
      const now = new Date();
      const days = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
      const currentDay = days[now.getDay()] as keyof typeof business.hours;
      const hours = business.hours[currentDay];
      
      if (!hours) {
        setIsOpen(false);
        setCurrentDayHours('Closed today');
        return;
      }

      const openStr = hours.open; // "09:00"
      const closeStr = hours.close; // "19:00"
      setCurrentDayHours(`${currentDay.charAt(0).toUpperCase() + currentDay.slice(1)}: ${openStr} - ${closeStr}`);

      const [openH, openM] = openStr.split(':').map(Number);
      const [closeH, closeM] = closeStr.split(':').map(Number);

      const currentH = now.getHours();
      const currentM = now.getMinutes();

      const openTimeInMinutes = openH * 60 + openM;
      const closeTimeInMinutes = closeH * 60 + closeM;
      const currentTimeInMinutes = currentH * 60 + currentM;

      if (currentTimeInMinutes >= openTimeInMinutes && currentTimeInMinutes < closeTimeInMinutes) {
        setIsOpen(true);
      } else {
        setIsOpen(false);
      }
    };

    checkOpenStatus();
    // Update status every minute
    const interval = setInterval(checkOpenStatus, 60000);
    return () => clearInterval(interval);
  }, [business]);

  return (
    <div className="relative overflow-hidden bg-charcoal-950 text-white py-16 px-6 sm:px-12 rounded-3xl shadow-2xl mb-10 border border-charcoal-800">
      {/* Visual Background Elements */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-gold-500/10 rounded-full blur-3xl -mr-20 -mt-20"></div>
      <div className="absolute bottom-0 left-0 w-72 h-72 bg-gold-600/5 rounded-full blur-3xl -ml-20 -mb-20"></div>
      
      {/* Decorative Barber Pole Stripes */}
      <div className="absolute right-0 top-0 bottom-0 w-2 flex flex-col justify-between opacity-30 select-none overflow-hidden">
        {Array.from({ length: 15 }).map((_, i) => (
          <div 
            key={i} 
            className={`w-full h-8 transform -skew-y-12 ${
              i % 3 === 0 ? 'bg-red-500' : i % 3 === 1 ? 'bg-white' : 'bg-blue-600'
            }`}
          />
        ))}
      </div>

      <div className="max-w-4xl mx-auto relative z-10">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
          <div className="flex items-center gap-2 bg-charcoal-900 border border-charcoal-800 px-3 py-1.5 rounded-full text-xs font-medium text-gold-400">
            <span className="relative flex h-2 w-2">
              <span className={`animate-ping absolute inline-flex h-full w-full rounded-full ${isOpen ? 'bg-emerald-400' : 'bg-amber-400'} opacity-75`}></span>
              <span className={`relative inline-flex rounded-full h-2 w-2 ${isOpen ? 'bg-emerald-500' : 'bg-amber-500'}`}></span>
            </span>
            {isOpen ? 'Open Now' : 'Closed Now'} • {currentDayHours}
          </div>
          
          <button 
            onClick={onOpenAdmin}
            id="btn_admin_portal_toggle"
            className="text-xs text-charcoal-400 hover:text-gold-400 transition-colors font-mono tracking-wider uppercase border border-charcoal-800 hover:border-gold-500/30 px-3 py-1 rounded"
          >
            Staff Dashboard
          </button>
        </div>

        <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight mb-4 text-white">
          {business.name}
        </h1>

        <p className="text-lg text-charcoal-300 max-w-2xl mb-8 leading-relaxed font-light">
          London's premier grooming destination on Baker Street. We combine traditional high-end barbering techniques with modern style aesthetics to keep you looking your absolute best.
        </p>

        {/* Info Highlights */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10 border-t border-charcoal-800/80 pt-8">
          {/* Rating */}
          <div className="flex items-start gap-3">
            <div className="p-2.5 bg-charcoal-900 rounded-xl border border-charcoal-800 text-gold-400">
              <Star className="w-5 h-5 fill-gold-400" />
            </div>
            <div>
              <div className="text-sm text-charcoal-400">Rating</div>
              <div className="text-base font-semibold text-white flex items-center gap-1.5">
                {business.rating} <span className="text-xs text-charcoal-500 font-normal">({business.reviewCount} reviews)</span>
              </div>
            </div>
          </div>

          {/* Address */}
          <div className="flex items-start gap-3">
            <div className="p-2.5 bg-charcoal-900 rounded-xl border border-charcoal-800 text-gold-400">
              <MapPin className="w-5 h-5" />
            </div>
            <div>
              <div className="text-sm text-charcoal-400">Location</div>
              <div className="text-base font-semibold text-white truncate" title={`${business.address.street}, ${business.address.city}`}>
                {business.address.street}, {business.address.city}
              </div>
            </div>
          </div>

          {/* Phone */}
          <div className="flex items-start gap-3">
            <div className="p-2.5 bg-charcoal-900 rounded-xl border border-charcoal-800 text-gold-400">
              <Phone className="w-5 h-5" />
            </div>
            <div>
              <div className="text-sm text-charcoal-400">Phone</div>
              <a href={`tel:${business.phone}`} className="text-base font-semibold text-white hover:text-gold-400 transition-colors block">
                {business.phone}
              </a>
            </div>
          </div>

          {/* Website */}
          <div className="flex items-start gap-3">
            <div className="p-2.5 bg-charcoal-900 rounded-xl border border-charcoal-800 text-gold-400">
              <Globe className="w-5 h-5" />
            </div>
            <div>
              <div className="text-sm text-charcoal-400">Website</div>
              <a 
                href={business.website} 
                target="_blank" 
                rel="noopener noreferrer" 
                className="text-base font-semibold text-white hover:text-gold-400 transition-colors block truncate"
              >
                {business.website.replace('https://', '')}
              </a>
            </div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 items-stretch sm:items-center">
          <button
            onClick={onStartBooking}
            id="btn_hero_book_now"
            className="bg-gold-500 hover:bg-gold-400 text-charcoal-950 px-8 py-4 rounded-xl font-bold transition-all transform active:scale-95 shadow-lg shadow-gold-500/20 hover:shadow-gold-500/40 flex items-center justify-center gap-2 text-base cursor-pointer"
          >
            Book An Appointment
            <ChevronRight className="w-5 h-5" />
          </button>
          
          <div className="flex items-center justify-center gap-2 text-xs text-charcoal-400 bg-charcoal-900/40 px-4 py-2.5 rounded-xl border border-charcoal-800/50">
            <ShieldCheck className="w-4 h-4 text-emerald-500" />
            <span>Instant Confirmation • No Prepayment Required</span>
          </div>
        </div>
      </div>
    </div>
  );
}
