import React, { useState, useMemo } from 'react';
import { Calendar, Clock, User, Scissors, TrendingUp, DollarSign, CheckCircle2, XCircle, Search, Sparkles, Filter, Plus, ClipboardList, RefreshCw, AlertCircle } from 'lucide-react';
import { Appointment, Service, Barber } from '../types';

interface AdminPanelProps {
  appointments: Appointment[];
  services: Service[];
  barbers: Barber[];
  onAddAppointment: (newBooking: Appointment) => void;
  onUpdateStatus: (id: string, status: 'booked' | 'completed' | 'cancelled') => void;
  onDeleteBooking: (id: string) => void;
  onResetMockData: () => void;
}

export default function AdminPanel({
  appointments,
  services,
  barbers,
  onAddAppointment,
  onUpdateStatus,
  onDeleteBooking,
  onResetMockData
}: AdminPanelProps) {
  // Filters & State
  const [searchTerm, setSearchTerm] = useState('');
  const [dateFilter, setDateFilter] = useState<'all' | 'today' | 'tomorrow'>('all');
  const [barberFilter, setBarberFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  
  // Show / Hide Walk-In Form Modal/Drawer
  const [showWalkInForm, setShowWalkInForm] = useState(false);
  const [walkInName, setWalkInName] = useState('Walk-In Client');
  const [walkInService, setWalkInService] = useState<string>(services[0]?.id || '');
  const [walkInBarber, setWalkInBarber] = useState<string>(barbers[0]?.id || '');
  const [walkInTime, setWalkInTime] = useState('10:00');
  const [walkInDate, setWalkInDate] = useState(() => new Date().toISOString().split('T')[0]);

  // Today and Tomorrow string calculations
  const todayStr = useMemo(() => new Date().toISOString().split('T')[0], []);
  const tomorrowStr = useMemo(() => {
    const tom = new Date();
    tom.setDate(tom.getDate() + 1);
    return tom.toISOString().split('T')[0];
  }, []);

  // 1. Core Analytics Calculations
  const stats = useMemo(() => {
    const active = appointments.filter(a => a.status === 'booked');
    const completed = appointments.filter(a => a.status === 'completed');
    const cancelled = appointments.filter(a => a.status === 'cancelled');
    
    // Estimate total revenue (Active + Completed)
    let totalRevenue = 0;
    appointments.forEach(appt => {
      if (appt.status !== 'cancelled') {
        const svc = services.find(s => s.id === appt.serviceId);
        if (svc) totalRevenue += svc.price;
      }
    });

    return {
      total: appointments.length,
      activeCount: active.length,
      completedCount: completed.length,
      cancelledCount: cancelled.length,
      revenue: totalRevenue
    };
  }, [appointments, services]);

  // 2. Popular Services Stats (Visual Metrics)
  const serviceStats = useMemo(() => {
    const counts: Record<string, number> = {};
    // Initialize
    services.forEach(s => { counts[s.id] = 0; });
    
    appointments.forEach(appt => {
      if (appt.status !== 'cancelled') {
        counts[appt.serviceId] = (counts[appt.serviceId] || 0) + 1;
      }
    });

    return services.map(s => ({
      id: s.id,
      name: s.name,
      count: counts[s.id] || 0,
      revenue: (counts[s.id] || 0) * s.price
    })).sort((a, b) => b.count - a.count);
  }, [appointments, services]);

  // 3. Barber Bookings Distribution
  const barberStats = useMemo(() => {
    const counts: Record<string, number> = {};
    barbers.forEach(b => { counts[b.id] = 0; });
    counts['brb_any'] = 0; // Pseudo Any Barber

    appointments.forEach(appt => {
      if (appt.status !== 'cancelled') {
        counts[appt.barberId] = (counts[appt.barberId] || 0) + 1;
      }
    });

    return [
      ...barbers.map(b => ({
        id: b.id,
        name: b.name,
        photo: b.photo,
        count: counts[b.id] || 0
      })),
      {
        id: 'brb_any',
        name: 'First Available',
        photo: '💡',
        count: counts['brb_any'] || 0
      }
    ].sort((a, b) => b.count - a.count);
  }, [appointments, barbers]);

  // 4. Busiest Time Periods Breakdown
  // Morning: 09:00 - 12:00, Midday: 12:00 - 15:00, Afternoon: 15:00 - 17:00, Evening: 17:00+
  const timePeriodStats = useMemo(() => {
    let morning = 0;
    let midday = 0;
    let afternoon = 0;
    let evening = 0;

    appointments.forEach(appt => {
      if (appt.status !== 'cancelled') {
        const hour = parseInt(appt.time.split(':')[0]);
        if (hour < 12) morning++;
        else if (hour < 15) midday++;
        else if (hour < 17) afternoon++;
        else evening++;
      }
    });

    const totalPeriodBookings = morning + midday + afternoon + evening || 1;

    return [
      { name: 'Morning (09:00-12:00)', count: morning, pct: Math.round((morning / totalPeriodBookings) * 100) },
      { name: 'Mid-Day (12:00-15:00)', count: midday, pct: Math.round((midday / totalPeriodBookings) * 100) },
      { name: 'Afternoon (15:00-17:00)', count: afternoon, pct: Math.round((afternoon / totalPeriodBookings) * 100) },
      { name: 'Evening (17:00-Close)', count: evening, pct: Math.round((evening / totalPeriodBookings) * 100) }
    ];
  }, [appointments]);

  // 5. Filtered Master Appointment Agenda list
  const filteredAppointments = useMemo(() => {
    return appointments.filter(appt => {
      // Search term
      const clientName = appt.customerName.toLowerCase();
      const clientEmail = appt.customerEmail.toLowerCase();
      const clientPhone = appt.customerPhone;
      const term = searchTerm.toLowerCase();
      const matchesSearch = clientName.includes(term) || clientEmail.includes(term) || clientPhone.includes(term) || appt.id.toLowerCase().includes(term);

      // Date Filter
      let matchesDate = true;
      if (dateFilter === 'today') matchesDate = appt.date === todayStr;
      else if (dateFilter === 'tomorrow') matchesDate = appt.date === tomorrowStr;

      // Barber Filter
      const matchesBarber = barberFilter === 'all' ? true : appt.barberId === barberFilter;

      // Status Filter
      const matchesStatus = statusFilter === 'all' ? true : appt.status === statusFilter;

      return matchesSearch && matchesDate && matchesBarber && matchesStatus;
    }).sort((a, b) => {
      // Sort upcoming dates/times first
      const dateTimeA = `${a.date}T${a.time}`;
      const dateTimeB = `${b.date}T${b.time}`;
      return dateTimeB.localeCompare(dateTimeA); // Newest booking dates first in admin
    });
  }, [appointments, searchTerm, dateFilter, barberFilter, statusFilter, todayStr, tomorrowStr]);

  // Handle Walk-In Form submission
  const handleAddWalkIn = (e: React.FormEvent) => {
    e.preventDefault();
    if (!walkInName.trim() || !walkInService || !walkInTime) return;

    const newBooking: Appointment = {
      id: 'walk_' + Math.random().toString(36).substr(2, 9),
      customerName: walkInName,
      customerEmail: 'walkin@barberking.com',
      customerPhone: '+44 0000 000000',
      serviceId: walkInService,
      barberId: walkInBarber,
      date: walkInDate,
      time: walkInTime,
      status: 'booked',
      notes: 'Walk-in logged via admin console',
      createdAt: new Date().toISOString()
    };

    onAddAppointment(newBooking);
    
    // Reset form states
    setWalkInName('Walk-In Client');
    setShowWalkInForm(false);
  };

  // Predefined time slots for Walk-In selector
  const walkInTimes = [
    '09:00', '09:30', '10:00', '10:30', '11:00', '11:30',
    '12:00', '12:30', '13:00', '13:30', '14:00', '14:30',
    '15:00', '15:30', '16:00', '16:30', '17:00', '17:30',
    '18:00', '18:30'
  ];

  return (
    <div className="space-y-10">
      {/* Top Banner / Headline */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-extrabold tracking-tight text-charcoal-950 flex items-center gap-2">
            Grooming Command Console
            <Sparkles className="w-5 h-5 text-gold-500 fill-gold-500/10 animate-pulse" />
          </h2>
          <p className="text-sm text-charcoal-500 leading-relaxed font-light mt-1">
            Real-time insights, schedules, and analytics for Barber King London.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => setShowWalkInForm(true)}
            id="btn_admin_add_walkin"
            className="bg-gold-500 hover:bg-gold-400 text-charcoal-950 px-4 py-2.5 rounded-xl font-bold text-xs shadow-md flex items-center gap-1.5 transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Add Walk-In
          </button>
          
          <button
            onClick={onResetMockData}
            id="btn_admin_reset_mock"
            className="text-xs font-mono font-medium text-charcoal-500 hover:text-gold-600 border border-charcoal-200 hover:border-gold-300 bg-white px-3 py-2.5 rounded-xl flex items-center gap-1.5 transition-all cursor-pointer"
            title="Reset system database with sample bookings"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Reset Data
          </button>
        </div>
      </div>

      {/* 1. Core Analytics Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        {/* Total revenue estimation */}
        <div className="bg-white p-5 rounded-2xl border border-charcoal-100 shadow-sm flex items-start justify-between">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-charcoal-400 block font-mono">Estimated Revenue</span>
            <span className="text-2xl font-black text-charcoal-950 block mt-1 font-mono">£{stats.revenue.toFixed(2)}</span>
            <span className="text-[10px] text-emerald-600 mt-1.5 inline-flex items-center gap-0.5 font-bold">
              <TrendingUp className="w-3 h-3" /> +15.4% this week
            </span>
          </div>
          <span className="p-2.5 bg-gold-50 text-gold-700 rounded-xl border border-gold-100">
            <DollarSign className="w-5 h-5" />
          </span>
        </div>

        {/* Total appointments */}
        <div className="bg-white p-5 rounded-2xl border border-charcoal-100 shadow-sm flex items-start justify-between">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-charcoal-400 block font-mono">Total Bookings</span>
            <span className="text-2xl font-black text-charcoal-950 block mt-1 font-mono">{stats.total}</span>
            <span className="text-[10px] text-charcoal-500 mt-1.5 block font-light">All-time logs</span>
          </div>
          <span className="p-2.5 bg-charcoal-50 text-charcoal-600 rounded-xl border border-charcoal-100">
            <ClipboardList className="w-5 h-5" />
          </span>
        </div>

        {/* Active Booked */}
        <div className="bg-white p-5 rounded-2xl border border-charcoal-100 shadow-sm flex items-start justify-between">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-charcoal-400 block font-mono">Active Scheduled</span>
            <span className="text-2xl font-black text-emerald-600 block mt-1 font-mono">{stats.activeCount}</span>
            <span className="text-[10px] text-emerald-600 font-bold mt-1.5 block">Awaiting service</span>
          </div>
          <span className="p-2.5 bg-emerald-50 text-emerald-600 rounded-xl border border-emerald-100">
            <Clock className="w-5 h-5" />
          </span>
        </div>

        {/* Completed */}
        <div className="bg-white p-5 rounded-2xl border border-charcoal-100 shadow-sm flex items-start justify-between">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-charcoal-400 block font-mono">Serviced & Paid</span>
            <span className="text-2xl font-black text-gold-600 block mt-1 font-mono">{stats.completedCount}</span>
            <span className="text-[10px] text-charcoal-400 mt-1.5 block">Loyal customers</span>
          </div>
          <span className="p-2.5 bg-gold-50 text-gold-600 rounded-xl border border-gold-100">
            <CheckCircle2 className="w-5 h-5" />
          </span>
        </div>

        {/* Cancelled */}
        <div className="bg-white p-5 rounded-2xl border border-charcoal-100 shadow-sm col-span-2 lg:col-span-1 flex items-start justify-between">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-charcoal-400 block font-mono">No-shows / Cancelled</span>
            <span className="text-2xl font-black text-red-500 block mt-1 font-mono">{stats.cancelledCount}</span>
            <span className="text-[10px] text-red-500 font-medium mt-1.5 block">Cancelled slot logs</span>
          </div>
          <span className="p-2.5 bg-red-50 text-red-500 rounded-xl border border-red-100">
            <XCircle className="w-5 h-5" />
          </span>
        </div>
      </div>

      {/* 2. Visual Charts & Metrics Rows */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Popular Services custom bar visualizer */}
        <div className="bg-white p-6 rounded-3xl border border-charcoal-100 shadow-sm space-y-5">
          <div>
            <h4 className="font-bold text-charcoal-900 text-base">Popular Services</h4>
            <p className="text-xs text-charcoal-400 font-mono mt-0.5">Ranked by client booking frequencies.</p>
          </div>

          <div className="space-y-4">
            {serviceStats.map((item, index) => {
              // Find max count to set proportional width
              const maxCount = serviceStats[0]?.count || 1;
              const barWidth = `${Math.max(8, Math.round((item.count / maxCount) * 100))}%`;

              return (
                <div key={item.id} className="space-y-1">
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-bold text-charcoal-800">{item.name}</span>
                    <span className="font-mono text-charcoal-500 font-medium">{item.count} bookings ({`£${item.revenue}`})</span>
                  </div>
                  <div className="w-full h-2.5 bg-charcoal-50 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-gold-500 rounded-full transition-all duration-500" 
                      style={{ width: barWidth }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Busiest hours / Time period blocks */}
        <div className="bg-white p-6 rounded-3xl border border-charcoal-100 shadow-sm space-y-5">
          <div>
            <h4 className="font-bold text-charcoal-900 text-base">Busiest Time Slots</h4>
            <p className="text-xs text-charcoal-400 font-mono mt-0.5">Hourly load factors throughout operating days.</p>
          </div>

          <div className="space-y-4">
            {timePeriodStats.map((item, index) => {
              return (
                <div key={item.name} className="space-y-1.5">
                  <div className="flex justify-between text-xs items-center">
                    <span className="font-semibold text-charcoal-800">{item.name}</span>
                    <span className="font-mono font-bold text-charcoal-950">{item.count} slots ({item.pct}%)</span>
                  </div>
                  <div className="w-full h-2.5 bg-charcoal-50 rounded-full overflow-hidden">
                    <div 
                      className={`h-full rounded-full transition-all duration-500 ${
                        index === 0 ? 'bg-amber-400' : index === 1 ? 'bg-amber-500' : index === 2 ? 'bg-gold-500' : 'bg-charcoal-800'
                      }`}
                      style={{ width: `${item.pct || 4}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Barber Workloads */}
        <div className="bg-white p-6 rounded-3xl border border-charcoal-100 shadow-sm space-y-5">
          <div>
            <h4 className="font-bold text-charcoal-900 text-base">Barber Schedule Load</h4>
            <p className="text-xs text-charcoal-400 font-mono mt-0.5">Active assigned bookings per team member.</p>
          </div>

          <div className="space-y-3.5">
            {barberStats.map(item => {
              const maxCount = barberStats[0]?.count || 1;
              const barWidth = `${Math.max(5, Math.round((item.count / maxCount) * 100))}%`;

              return (
                <div key={item.id} className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-gold-50 border border-gold-200 flex items-center justify-center text-xs font-bold font-mono text-gold-900">
                    {item.photo}
                  </div>
                  <div className="flex-1 space-y-1">
                    <div className="flex justify-between text-xs font-semibold">
                      <span className="text-charcoal-800">{item.name}</span>
                      <span className="font-mono text-charcoal-500">{item.count} appts</span>
                    </div>
                    <div className="w-full h-2 bg-charcoal-50 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-gold-500 rounded-full" 
                        style={{ width: barWidth }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* 3. Walk-In Interactive Log Drawer/Form */}
      {showWalkInForm && (
        <div className="bg-gold-50/40 p-6 rounded-3xl border-2 border-gold-400/50 shadow-inner space-y-5 relative">
          <button 
            onClick={() => setShowWalkInForm(false)}
            className="absolute top-4 right-4 text-charcoal-400 hover:text-charcoal-800 font-mono text-sm uppercase px-2 py-1"
          >
            Close ×
          </button>

          <div>
            <h4 className="text-lg font-bold text-charcoal-950 flex items-center gap-1.5">
              <Plus className="w-5 h-5 text-gold-600" /> Log Walk-In Grooming Slot
            </h4>
            <p className="text-xs text-charcoal-500 font-light mt-0.5">Instantly block out active barbershop schedules for visual tracking.</p>
          </div>

          <form onSubmit={handleAddWalkIn} className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-3.5 items-end">
            {/* Client Name */}
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-charcoal-500 mb-1 font-mono">Client Name</label>
              <input
                type="text"
                value={walkInName}
                onChange={e => setWalkInName(e.target.value)}
                className="w-full text-xs font-semibold px-3 py-2 border border-charcoal-200 rounded-lg bg-white focus:outline-none focus:ring-1 focus:ring-gold-500"
              />
            </div>

            {/* Service */}
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-charcoal-500 mb-1 font-mono">Service</label>
              <select
                value={walkInService}
                onChange={e => setWalkInService(e.target.value)}
                className="w-full text-xs font-semibold px-3 py-2 border border-charcoal-200 rounded-lg bg-white focus:outline-none focus:ring-1 focus:ring-gold-500"
              >
                {services.map(s => (
                  <option key={s.id} value={s.id}>{s.name} (£{s.price})</option>
                ))}
              </select>
            </div>

            {/* Barber */}
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-charcoal-500 mb-1 font-mono">Barber</label>
              <select
                value={walkInBarber}
                onChange={e => setWalkInBarber(e.target.value)}
                className="w-full text-xs font-semibold px-3 py-2 border border-charcoal-200 rounded-lg bg-white focus:outline-none focus:ring-1 focus:ring-gold-500"
              >
                {barbers.map(b => (
                  <option key={b.id} value={b.id}>{b.name}</option>
                ))}
                <option value="brb_any">First Available</option>
              </select>
            </div>

            {/* Time Slot */}
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-charcoal-500 mb-1 font-mono">Time Slot</label>
              <select
                value={walkInTime}
                onChange={e => setWalkInTime(e.target.value)}
                className="w-full text-xs font-mono font-bold px-3 py-2 border border-charcoal-200 rounded-lg bg-white focus:outline-none focus:ring-1 focus:ring-gold-500"
              >
                {walkInTimes.map(time => (
                  <option key={time} value={time}>{time}</option>
                ))}
              </select>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              className="w-full bg-charcoal-900 hover:bg-charcoal-950 text-white font-bold py-2 rounded-lg text-xs transition-all shadow cursor-pointer h-[34px] flex items-center justify-center gap-1"
            >
              <Plus className="w-4 h-4" /> Save Booking
            </button>
          </form>
        </div>
      )}

      {/* 4. Filterable Master Appointments Schedule Grid */}
      <div className="bg-white border border-charcoal-100 rounded-3xl shadow-sm overflow-hidden space-y-4">
        {/* Filters Top Bar */}
        <div className="p-5 border-b border-charcoal-100 bg-charcoal-50/40 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-charcoal-400" />
            <h4 className="font-bold text-charcoal-900 text-sm">Appointments Ledger</h4>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Search Input */}
            <div className="relative min-w-[200px]">
              <Search className="w-3.5 h-3.5 text-charcoal-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search clients / references..."
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                className="w-full text-xs px-8 py-2 border border-charcoal-200 rounded-xl bg-white focus:outline-none focus:ring-1 focus:ring-gold-500"
              />
            </div>

            {/* Date Quick Filter */}
            <select
              value={dateFilter}
              onChange={e => setDateFilter(e.target.value as any)}
              className="text-xs px-2.5 py-2 border border-charcoal-200 rounded-xl bg-white focus:outline-none font-semibold text-charcoal-700"
            >
              <option value="all">All Dates</option>
              <option value="today">Today</option>
              <option value="tomorrow">Tomorrow</option>
            </select>

            {/* Barber Filter */}
            <select
              value={barberFilter}
              onChange={e => setBarberFilter(e.target.value)}
              className="text-xs px-2.5 py-2 border border-charcoal-200 rounded-xl bg-white focus:outline-none font-semibold text-charcoal-700"
            >
              <option value="all">All Barbers</option>
              {barbers.map(b => (
                <option key={b.id} value={b.id}>{b.name}</option>
              ))}
              <option value="brb_any">First Available</option>
            </select>

            {/* Status Filter */}
            <select
              value={statusFilter}
              onChange={e => setStatusFilter(e.target.value)}
              className="text-xs px-2.5 py-2 border border-charcoal-200 rounded-xl bg-white focus:outline-none font-semibold text-charcoal-700"
            >
              <option value="all">All Statuses</option>
              <option value="booked">Booked</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>
        </div>

        {/* Schedule List */}
        <div className="px-5 pb-5">
          {filteredAppointments.length === 0 ? (
            <div className="py-12 text-center border border-dashed border-charcoal-200 rounded-2xl bg-charcoal-50/20">
              <AlertCircle className="w-8 h-8 text-charcoal-300 mx-auto mb-2" />
              <p className="text-charcoal-600 font-medium text-sm">No appointments match the selected filters</p>
              <p className="text-xs text-charcoal-400 mt-0.5">Try searching with a different term or relaxing filters.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-charcoal-100 text-charcoal-400 font-bold uppercase tracking-wider font-mono">
                    <th className="py-3 px-2">Ref</th>
                    <th className="py-3 px-2">Client Details</th>
                    <th className="py-3 px-2">Date & Slot</th>
                    <th className="py-3 px-2">Service Requested</th>
                    <th className="py-3 px-2">Barber Assigned</th>
                    <th className="py-3 px-2">Status</th>
                    <th className="py-3 px-2 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-charcoal-100/50">
                  {filteredAppointments.map(appt => {
                    const service = services.find(s => s.id === appt.serviceId);
                    const barber = barbers.find(b => b.id === appt.barberId) || {
                      name: 'First Available Barber',
                      photo: '💡'
                    };

                    return (
                      <tr key={appt.id} className="hover:bg-charcoal-50/40 transition-colors">
                        {/* ID Ref */}
                        <td className="py-3.5 px-2 font-mono font-semibold text-charcoal-500">
                          {appt.id.replace('walk_', 'W-').replace('appt_', '').toUpperCase()}
                        </td>

                        {/* Client name / details */}
                        <td className="py-3.5 px-2">
                          <div className="font-bold text-charcoal-900">{appt.customerName}</div>
                          <div className="text-[10px] text-charcoal-400 mt-0.5 font-mono">{appt.customerPhone}</div>
                        </td>

                        {/* Date & Time */}
                        <td className="py-3.5 px-2">
                          <div className="font-semibold text-charcoal-800">{appt.date}</div>
                          <div className="font-mono text-xs text-gold-600 font-bold mt-0.5 flex items-center gap-1">
                            <Clock className="w-3 h-3" /> {appt.time}
                          </div>
                        </td>

                        {/* Service name */}
                        <td className="py-3.5 px-2">
                          <div className="font-bold text-charcoal-900 flex items-center gap-1.5">
                            <Scissors className="w-3.5 h-3.5 text-gold-500 shrink-0" />
                            {service?.name || 'Custom Grooming'}
                          </div>
                          <div className="text-[10px] font-semibold text-charcoal-500 font-mono mt-0.5">
                            £{service?.price.toFixed(2)} • {service?.durationMinutes} mins
                          </div>
                        </td>

                        {/* Barber */}
                        <td className="py-3.5 px-2">
                          <div className="flex items-center gap-2">
                            <div className="w-5 h-5 rounded-full bg-gold-100 flex items-center justify-center text-[9px] font-bold text-gold-950 font-mono">
                              {barber.photo}
                            </div>
                            <span className="font-semibold text-charcoal-800">{barber.name}</span>
                          </div>
                        </td>

                        {/* Status badge */}
                        <td className="py-3.5 px-2">
                          <span className={`text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full ${
                            appt.status === 'booked' 
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-100'
                              : appt.status === 'completed'
                              ? 'bg-gold-50 text-gold-800 border border-gold-100'
                              : 'bg-red-50 text-red-600 border border-red-100'
                          }`}>
                            {appt.status}
                          </span>
                        </td>

                        {/* Actions */}
                        <td className="py-3.5 px-2 text-right">
                          <div className="flex items-center justify-end gap-1">
                            {appt.status === 'booked' && (
                              <>
                                <button
                                  onClick={() => onUpdateStatus(appt.id, 'completed')}
                                  className="p-1 text-emerald-600 hover:bg-emerald-50 rounded border border-transparent hover:border-emerald-100"
                                  title="Mark Completed"
                                >
                                  <CheckCircle2 className="w-4 h-4" />
                                </button>
                                <button
                                  onClick={() => onUpdateStatus(appt.id, 'cancelled')}
                                  className="p-1 text-red-500 hover:bg-red-50 rounded border border-transparent hover:border-red-100"
                                  title="Cancel Appointment"
                                >
                                  <XCircle className="w-4 h-4" />
                                </button>
                              </>
                            )}
                            <button
                              onClick={() => onDeleteBooking(appt.id)}
                              className="p-1 text-charcoal-400 hover:text-red-500 hover:bg-charcoal-50 rounded"
                              title="Delete Record"
                            >
                              <XCircle className="w-4 h-4 text-charcoal-300 hover:text-red-600" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
