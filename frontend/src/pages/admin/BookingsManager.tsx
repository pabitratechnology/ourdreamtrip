import React, { useState } from 'react';
import { Search, Mail, Phone, ChevronRight, FileSpreadsheet } from 'lucide-react';
import { toast } from 'sonner';

import { Booking } from './types';

interface BookingsManagerProps {
  bookings: Booking[];
  updateBookingStatus: (id: string, status: string) => void;
  openQuotationWizard: (booking: Booking) => void;
  setSelectedBookingDetail: (booking: Booking) => void;
}

export const BookingsManager: React.FC<BookingsManagerProps> = ({
  bookings,
  updateBookingStatus,
  openQuotationWizard,
  setSelectedBookingDetail
}) => {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');

  const parseHotelDetails = (detailsStr: string | undefined) => {
    if (!detailsStr) return null;
    try {
      return JSON.parse(detailsStr);
    } catch (e) {
      return null;
    }
  };

  const hotelBookingsCount = bookings.filter(b => b.type === 'Hotel Booking').length;
  const generalBookingsCount = bookings.filter(b => b.type !== 'Hotel Booking').length;
  const pendingCount = bookings.filter(b => b.status === 'pending').length;
  const confirmedCount = bookings.filter(b => b.status === 'confirmed').length;

  // Filter logic
  const filteredBookings = bookings.filter(b => {
    const hotelInfo = b.type === 'Hotel Booking' ? parseHotelDetails(b.details) : null;
    const hotelName = hotelInfo?.hotelName || '';
    const s = (search || '').toLowerCase();
    
    const matchesSearch = 
      String(b.name || '').toLowerCase().includes(s) ||
      String(b.email || '').toLowerCase().includes(s) ||
      String(b.phone || '').toLowerCase().includes(s) ||
      String(b.destination || '').toLowerCase().includes(s) ||
      String(b.id || '').toLowerCase().includes(s) ||
      String(hotelName || '').toLowerCase().includes(s);

    const matchesStatus = statusFilter === 'all' || b.status === statusFilter;
    
    let matchesType = true;
    if (typeFilter === 'hotel') matchesType = b.type === 'Hotel Booking';
    if (typeFilter === 'general') matchesType = b.type !== 'Hotel Booking';

    return matchesSearch && matchesStatus && matchesType;
  });

  const exportBookingsToCSV = () => {
    const headers = [
      "Booking ID",
      "Booking Type",
      "Hotel Name",
      "Customer Name",
      "Email",
      "Phone",
      "Stay Dates",
      "Guests",
      "Payment Method",
      "Status",
      "Created At"
    ];
    
    const rows = filteredBookings.map(b => {
      const hotelInfo = b.type === 'Hotel Booking' ? parseHotelDetails(b.details) : null;
      const hotelName = hotelInfo ? hotelInfo.hotelName : "N/A";
      const dates = hotelInfo ? `${hotelInfo.checkIn} to ${hotelInfo.checkOut}` : b.date;
      const guests = hotelInfo ? `${hotelInfo.adults} Adults, ${hotelInfo.children} Children` : `${b.travelers} Pax`;
      const payMethod = hotelInfo ? hotelInfo.paymentMethod : "N/A";
      
      return [
        b.id,
        b.type,
        hotelName,
        b.name,
        b.email,
        b.phone,
        dates,
        guests,
        payMethod,
        b.status,
        new Date(b.createdAt).toLocaleString()
      ];
    });

    const csvContent = [
      headers.join(','),
      ...rows.map(e => e.map(val => `"${String(val).replace(/"/g, '""')}"`).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `royal_journey_bookings_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success('CSV Exported Successfully');
  };

  return (
    <div className="bg-white rounded-[2.5rem] overflow-hidden shadow-xl border border-gray-100">
      <div className="border-b border-gray-100">
        {/* Quick Stats Row */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-px bg-gray-100">
          {[
            { label: 'Total', value: bookings.length, color: 'text-blue-600', bg: 'bg-blue-50' },
            { label: 'Hotel Stays', value: hotelBookingsCount, color: 'text-emerald-600', bg: 'bg-emerald-50' },
            { label: 'Pending', value: pendingCount, color: 'text-orange-600', bg: 'bg-orange-50' },
            { label: 'Confirmed', value: confirmedCount, color: 'text-green-600', bg: 'bg-green-50' },
          ].map((s, i) => (
            <div key={i} className={`${s.bg} px-6 py-4 flex items-center gap-3`}>
              <p className={`text-2xl font-black ${s.color}`}>{s.value}</p>
              <p className="text-[10px] font-black uppercase text-gray-500 tracking-widest">{s.label}</p>
            </div>
          ))}
        </div>

        {/* Type Filter Pills + Search + Export */}
        <div className="p-6 bg-gray-50/50 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
          {/* Type pills */}
          <div className="flex flex-wrap gap-2">
            {[
              { key: 'all', label: 'All Bookings', count: bookings.length },
              { key: 'hotel', label: 'Hotel Stays', count: hotelBookingsCount },
              { key: 'general', label: 'Other Bookings', count: generalBookingsCount },
            ].map(pill => (
              <button
                key={pill.key}
                onClick={() => setTypeFilter(pill.key)}
                className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest transition-all border ${
                  typeFilter === pill.key
                    ? 'bg-blue-950 text-white border-blue-950 shadow-md'
                    : 'bg-white text-gray-500 border-gray-200 hover:border-gray-300'
                }`}
              >
                {pill.label} <span className={`ml-1 px-1.5 py-0.5 rounded text-[9px] ${
                  typeFilter === pill.key ? 'bg-white/20 text-white' : 'bg-gray-100 text-gray-500'
                }`}>{pill.count}</span>
              </button>
            ))}
          </div>

          {/* Search + Status + Export */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full lg:w-auto">
            <div className="relative w-full sm:w-64">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={14} />
              <input
                type="text"
                placeholder="Search name, hotel, email..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full bg-white border border-gray-200 rounded-xl py-2.5 pl-10 pr-4 text-xs font-semibold focus:outline-none focus:border-orange-500 shadow-sm"
              />
            </div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="bg-white border border-gray-200 rounded-xl py-2.5 px-4 text-xs font-semibold focus:outline-none focus:border-orange-500 shadow-sm cursor-pointer"
            >
              <option value="all">All Statuses</option>
              <option value="pending">Pending</option>
              <option value="confirmed">Confirmed</option>
              <option value="cancelled">Cancelled</option>
            </select>
            <button
              onClick={exportBookingsToCSV}
              className="px-5 py-2.5 bg-blue-950 text-white rounded-xl text-xs font-black uppercase tracking-widest hover:bg-blue-900 transition-all shadow-md whitespace-nowrap"
            >
              Export CSV
            </button>
          </div>
        </div>

        {/* Results count */}
        <div className="px-6 pb-3 text-[10px] font-bold text-gray-400 uppercase tracking-wider">
          Showing {filteredBookings.length} of {bookings.length} bookings
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead className="bg-gray-50 border-b border-gray-100">
            <tr>
              <th className="px-8 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Booking ID</th>
              <th className="px-8 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Hotel / Service</th>
              <th className="px-8 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Customer</th>
              <th className="px-8 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Contact</th>
              <th className="px-8 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Stay Dates</th>
              <th className="px-8 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Guests</th>
              <th className="px-8 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Payment</th>
              <th className="px-8 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Status</th>
              <th className="px-8 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Created</th>
              <th className="px-8 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {filteredBookings.map((booking) => {
              const hotelInfo = booking.type === 'Hotel Booking' ? parseHotelDetails(booking.details) : null;
              return (
                <tr 
                  key={booking.id} 
                  onClick={() => setSelectedBookingDetail(booking)} 
                  className="hover:bg-blue-50/40 transition-colors text-slate-700 cursor-pointer"
                >
                  <td className="px-8 py-6 font-mono text-[10px] text-slate-500 font-bold whitespace-nowrap">
                    #{booking.id.slice(0, 8)}...
                  </td>
                  <td className="px-8 py-6">
                    {booking.type === 'Hotel Booking' && hotelInfo ? (
                      <div className="space-y-1">
                        <div className="font-black text-sm text-blue-950 flex items-center gap-1.5 whitespace-nowrap">
                          {hotelInfo.hotelName}
                          {hotelInfo.provisional && (
                            <span className="px-2 py-0.5 bg-amber-100 text-amber-800 text-[8px] font-black uppercase tracking-wider rounded-md border border-amber-200">Provisional</span>
                          )}
                        </div>
                        <div className="text-[10px] bg-emerald-50 text-emerald-800 px-2 py-0.5 rounded-md font-bold uppercase tracking-wider w-fit">{hotelInfo.roomType}</div>
                      </div>
                    ) : (
                      <div className="space-y-1">
                        <div className="font-bold text-sm text-blue-950">{booking.destination}</div>
                        <div className="text-[9px] text-gray-500 font-black uppercase tracking-wider">{booking.type}</div>
                      </div>
                    )}
                  </td>
                  <td className="px-8 py-6">
                    <div className="flex items-center gap-2">
                      <div className="font-bold text-sm text-blue-950 whitespace-nowrap">
                        {booking.name}
                      </div>
                      {booking.userId ? (
                        <span className="text-[8px] bg-blue-100 text-blue-600 px-1.5 py-0.5 rounded-md font-black uppercase">MEMBER</span>
                      ) : (
                        <span className="text-[8px] bg-gray-100 text-gray-500 px-1.5 py-0.5 rounded-md font-black uppercase">GUEST</span>
                      )}
                    </div>
                  </td>
                  <td className="px-8 py-6">
                    <div className="flex flex-col gap-1">
                      <a 
                        href={`mailto:${booking.email}`} 
                        onClick={(e) => e.stopPropagation()} 
                        className="text-xs text-blue-600 hover:underline flex items-center gap-1"
                      >
                        <Mail size={12} className="shrink-0" /> {booking.email}
                      </a>
                      <a 
                        href={`tel:${booking.phone}`} 
                        onClick={(e) => e.stopPropagation()} 
                        className="text-xs text-blue-600 hover:underline flex items-center gap-1"
                      >
                        <Phone size={12} className="shrink-0" /> {booking.phone}
                      </a>
                    </div>
                  </td>
                  <td className="px-8 py-6 text-xs font-semibold text-slate-600 whitespace-nowrap">
                    {booking.type === 'Hotel Booking' && hotelInfo ? (
                      <div className="flex flex-col gap-0.5 text-[10px]">
                        <span>In: <span className="font-bold text-blue-950">{hotelInfo.checkIn}</span></span>
                        <span>Out: <span className="font-bold text-blue-950">{hotelInfo.checkOut}</span></span>
                      </div>
                    ) : (
                      <span>{booking.date}</span>
                    )}
                  </td>
                  <td className="px-8 py-6 text-xs text-slate-600 font-bold whitespace-nowrap">
                    {booking.type === 'Hotel Booking' && hotelInfo ? (
                      <span>{hotelInfo.adults} Ad, {hotelInfo.children} Ch</span>
                    ) : (
                      <span>{booking.travelers} Pax</span>
                    )}
                  </td>
                  <td className="px-8 py-6 text-xs font-black uppercase tracking-wider text-slate-500 whitespace-nowrap">
                    {booking.type === 'Hotel Booking' && hotelInfo ? (
                      <span className="px-2.5 py-1 bg-slate-100 rounded-lg border">{hotelInfo.paymentMethod}</span>
                    ) : (
                      <span>N/A</span>
                    )}
                  </td>
                  <td className="px-8 py-6" onClick={(e) => e.stopPropagation()}>
                    <select 
                      value={booking.status}
                      onChange={(e) => updateBookingStatus(booking.id, e.target.value)}
                      className={`px-3 py-1.5 rounded-xl text-[10px] font-black uppercase outline-none border cursor-pointer ${
                        booking.status === 'confirmed' ? 'bg-emerald-50 border-emerald-200 text-emerald-700' : 
                        booking.status === 'pending' ? 'bg-orange-50 border-orange-200 text-orange-700' : 
                        'bg-rose-50 border-rose-200 text-rose-700'
                      }`}
                    >
                      <option value="pending">Pending</option>
                      <option value="confirmed">Confirmed</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                  </td>
                  <td className="px-8 py-6 text-[10px] text-gray-400 font-bold whitespace-nowrap">
                    {new Date(booking.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}
                  </td>
                  <td className="px-8 py-6 text-right" onClick={(e) => e.stopPropagation()}>
                    <div className="flex justify-end items-center gap-1">
                      <button
                        onClick={(e) => { e.stopPropagation(); openQuotationWizard(booking); }}
                        className="px-3 py-1.5 bg-orange-50 hover:bg-orange-100 text-orange-700 rounded-lg text-[10px] font-black uppercase tracking-wider transition-all flex items-center gap-1 whitespace-nowrap"
                        title="Generate Quotation"
                      >
                        <FileSpreadsheet className="w-3.5 h-3.5" /> Quote
                      </button>
                      <button
                        onClick={(e) => { e.stopPropagation(); setSelectedBookingDetail(booking); }}
                        className="p-2 hover:bg-blue-50 text-gray-300 hover:text-blue-600 rounded-lg transition-all"
                        title="View Full Details"
                      >
                        <ChevronRight className="w-5 h-5" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
            {filteredBookings.length === 0 && (
              <tr>
                <td colSpan={10} className="text-center py-20 text-sm text-gray-400">
                  No bookings found matching search filters.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
