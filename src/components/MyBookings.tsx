import React from 'react';
import { Calendar, Clock, User, Scissors, Trash2, XCircle, AlertCircle } from 'lucide-react';
import { Appointment, Service, Barber } from '../types';

interface MyBookingsProps {
  appointments: Appointment[];
  services: Service[];
  barbers: Barber[];
  onCancelAppointment: (id: string) => void;
}

export default function MyBookings({
  appointments,
  services,
  barbers,
  onCancelAppointment
}: MyBookingsProps) {
  
  // Sort: Active bookings first, then by date/time ascending
  const sortedAppointments = React.useMemo(() => {
    return [...appointments].sort((a, b) => {
      // Booked status first
      if (a.status === 'booked' && b.status !== 'booked') return -1;
      if (a.status !== 'booked' && b.status === 'booked') return 1;
      
      // Sort by date and time
      const dateTimeA = `${a.date}T${a.time}`;
      const dateTimeB = `${b.date}T${b.time}`;
      return dateTimeA.localeCompare(dateTimeB);
    });
  }, [appointments]);

  if (appointments.length === 0) {
    return (
      <div className="bg-white rounded-3xl border border-charcoal-100 p-10 text-center max-w-2xl mx-auto shadow-sm">
        <div className="flex justify-center mb-4">
          <div className="p-3 bg-charcoal-50 text-charcoal-400 rounded-full border border-charcoal-100">
            <Calendar className="w-8 h-8" />
          </div>
        </div>
        <h3 className="text-xl font-bold text-charcoal-900 mb-1">No Bookings Yet</h3>
        <p className="text-sm text-charcoal-500 max-w-sm mx-auto leading-relaxed mb-6 font-light">
          You haven't scheduled any grooming appointments with Barber King yet. Click book above to get started.
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-2xl font-bold tracking-tight text-charcoal-950">My Appointments</h3>
          <p className="text-xs text-charcoal-500 font-mono mt-0.5">Manage and track your upcoming grooming schedule.</p>
        </div>
        <span className="text-xs font-semibold px-2.5 py-1 bg-charcoal-100 text-charcoal-700 rounded-full font-mono border border-charcoal-200">
          Total: {appointments.length}
        </span>
      </div>

      <div className="space-y-4">
        {sortedAppointments.map(appt => {
          const service = services.find(s => s.id === appt.serviceId);
          const barber = barbers.find(b => b.id === appt.barberId) || {
            name: 'First Available Barber',
            photo: '💡'
          };
          const isBooked = appt.status === 'booked';
          const isCancelled = appt.status === 'cancelled';

          return (
            <div
              key={appt.id}
              id={`booking_card_${appt.id}`}
              className={`p-5 rounded-2xl border transition-all ${
                isCancelled 
                  ? 'bg-charcoal-50/50 border-charcoal-100 opacity-60' 
                  : 'bg-white border-charcoal-100 shadow-sm hover:shadow-md'
              }`}
            >
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                {/* Left: Info */}
                <div className="flex-1 space-y-3">
                  <div className="flex items-center gap-2">
                    <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded-md font-mono ${
                      isBooked 
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' 
                        : 'bg-charcoal-100 text-charcoal-600 border border-charcoal-200'
                    }`}>
                      {appt.status}
                    </span>
                    <span className="text-xs text-charcoal-400 font-mono">
                      Ref: {appt.id.toUpperCase()}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2 text-sm">
                    {/* Service */}
                    <div className="flex items-center gap-2">
                      <Scissors className="w-4 h-4 text-gold-600 shrink-0" />
                      <div>
                        <span className="text-[10px] text-charcoal-400 block font-mono">SERVICE</span>
                        <span className="font-bold text-charcoal-900">{service?.name || 'Custom Cut'}</span>
                      </div>
                    </div>

                    {/* Barber */}
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 rounded-full bg-gold-100 flex items-center justify-center text-[10px] font-bold text-gold-900 font-mono shrink-0">
                        {barber.photo}
                      </div>
                      <div>
                        <span className="text-[10px] text-charcoal-400 block font-mono">BARBER</span>
                        <span className="font-semibold text-charcoal-900">{barber.name}</span>
                      </div>
                    </div>

                    {/* Date */}
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-gold-600 shrink-0" />
                      <div>
                        <span className="text-[10px] text-charcoal-400 block font-mono">DATE</span>
                        <span className="font-semibold text-charcoal-900">{appt.date}</span>
                      </div>
                    </div>

                    {/* Time */}
                    <div className="flex items-center gap-2">
                      <Clock className="w-4 h-4 text-gold-600 shrink-0" />
                      <div>
                        <span className="text-[10px] text-charcoal-400 block font-mono">TIME</span>
                        <span className="font-mono font-bold text-charcoal-900">{appt.time}</span>
                      </div>
                    </div>
                  </div>

                  {appt.notes && (
                    <div className="text-xs text-charcoal-500 bg-charcoal-50 p-2 rounded-xl border border-charcoal-100/50 mt-1">
                      <span className="font-bold text-[9px] uppercase tracking-wider text-charcoal-400 block font-mono mb-0.5">Notes</span>
                      {appt.notes}
                    </div>
                  )}
                </div>

                {/* Right: Actions */}
                {isBooked && (
                  <button
                    onClick={() => onCancelAppointment(appt.id)}
                    id={`btn_cancel_booking_${appt.id}`}
                    className="w-full sm:w-auto px-4 py-2 text-xs font-bold text-red-600 hover:text-white hover:bg-red-600 border border-red-200 hover:border-red-600 rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <XCircle className="w-4 h-4" />
                    Cancel Slot
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
