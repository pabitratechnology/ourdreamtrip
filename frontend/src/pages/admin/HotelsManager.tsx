import React, { useState } from 'react';
import { Edit2, Trash2, Plus, Search, Building2, MapPin, Star, ShieldCheck, Info } from 'lucide-react';
import { Hotel } from './types';

interface HotelsManagerProps {
  hotels: Hotel[];
  onEditHotel: (hotel: Hotel) => void;
  deleteEntity: (type: string, id: string) => void;
  openAddModal: () => void;
}

const LOCATIONS = ['Bhubaneswar', 'Puri', 'Rourkela', 'Konark', 'Cuttack'];
const CATEGORIES = ['5★', '4★', '3★', '2★'];

export const HotelsManager: React.FC<HotelsManagerProps> = ({
  hotels = [],
  onEditHotel,
  deleteEntity,
  openAddModal
}) => {
  const [search, setSearch] = useState('');
  const [selectedLoc, setSelectedLoc] = useState('All');
  const [selectedCat, setSelectedCat] = useState('All');

  const safeHotels = Array.isArray(hotels) ? hotels : [];

  const availableLocations = React.useMemo(() => {
    const defaultLocs = ['Bhubaneswar', 'Puri', 'Rourkela', 'Konark', 'Cuttack'];
    const dynamicLocs = safeHotels.map(h => h?.location).filter(Boolean);
    return Array.from(new Set([...defaultLocs, ...dynamicLocs]));
  }, [safeHotels]);

  const filteredHotels = safeHotels.filter(h => {
    if (!h) return false;
    const nameStr = (h.name || '').toLowerCase();
    const descStr = (h.description || '').toLowerCase();
    const addrStr = (h.address || '').toLowerCase();
    const searchLower = (search || '').toLowerCase();

    const matchesSearch = nameStr.includes(searchLower) || 
                          descStr.includes(searchLower) ||
                          addrStr.includes(searchLower);
    const matchesLoc = selectedLoc === 'All' || h.location === selectedLoc;
    const matchesCat = selectedCat === 'All' || h.category === selectedCat;
    return matchesSearch && matchesLoc && matchesCat;
  });

  return (
    <div className="space-y-6">
      {/* Top Banner Card */}
      <div className="bg-gradient-to-r from-blue-950 to-blue-900 rounded-[2.5rem] p-8 text-white shadow-xl relative overflow-hidden border border-white/5">
        <div className="absolute right-0 top-0 translate-x-10 -translate-y-10 w-64 h-64 bg-orange-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/10 rounded-full text-xs font-black uppercase tracking-widest text-orange-400 mb-3">
              <Building2 size={12} /> hospitality database
            </div>
            <h2 className="text-2xl md:text-3xl font-black tracking-tight leading-none">Hotels Directory</h2>
            <p className="text-xs text-blue-200/80 mt-2 font-medium max-w-md leading-relaxed">
              Manage luxury, executive, and budget hotels across Odisha. These settings sync dynamically into the quotation editor and booking wizard.
            </p>
          </div>
          <div>
            <button
              onClick={openAddModal}
              className="flex items-center gap-2 px-6 py-3.5 bg-orange-500 hover:bg-orange-400 text-white text-xs font-black uppercase tracking-widest rounded-xl transition-all shadow-lg shadow-orange-950/40"
            >
              <Plus size={16} /> Add New Hotel
            </button>
          </div>
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-8 pt-6 border-t border-white/10">
          <div>
            <p className="text-[10px] font-black text-blue-200 uppercase tracking-widest">Total Properties</p>
            <p className="text-2xl font-black text-white mt-1">{hotels.length}</p>
          </div>
          <div>
            <p className="text-[10px] font-black text-blue-200 uppercase tracking-widest">5-Star Luxury</p>
            <p className="text-2xl font-black text-orange-400 mt-1">
              {hotels.filter(h => h.category === '5★').length}
            </p>
          </div>
          <div>
            <p className="text-[10px] font-black text-blue-200 uppercase tracking-widest">Verified Properties</p>
            <p className="text-2xl font-black text-emerald-400 mt-1">
              {hotels.filter(h => h.verified).length}
            </p>
          </div>
          <div>
            <p className="text-[10px] font-black text-blue-200 uppercase tracking-widest">Avg Starting Rate</p>
            <p className="text-2xl font-black text-white mt-1">₹4,500+</p>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm flex flex-col sm:flex-row gap-4 items-center justify-between">
        <div className="relative w-full sm:w-80">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={15} />
          <input
            type="text"
            placeholder="Search hotel name or address..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-2xl border border-gray-200 text-xs font-semibold text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-orange-500/20"
          />
        </div>

        <div className="flex flex-wrap gap-2 items-center w-full sm:w-auto">
          {/* Location filter */}
          <select
            value={selectedLoc}
            onChange={(e) => setSelectedLoc(e.target.value)}
            className="px-3.5 py-2.5 rounded-2xl border border-gray-200 text-xs font-bold text-gray-700 bg-gray-50 focus:outline-none focus:ring-2 focus:ring-orange-500/20 cursor-pointer"
          >
            <option value="All">All Locations</option>
            {availableLocations.map(l => (
              <option key={l} value={l}>{l}</option>
            ))}
          </select>

          {/* Category star filter */}
          <select
            value={selectedCat}
            onChange={(e) => setSelectedCat(e.target.value)}
            className="px-3.5 py-2.5 rounded-2xl border border-gray-200 text-xs font-bold text-gray-700 bg-gray-50 focus:outline-none focus:ring-2 focus:ring-orange-500/20 cursor-pointer"
          >
            <option value="All">All Categories</option>
            {CATEGORIES.map(c => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Grid of Hotels */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredHotels.map(hotel => {
          const amenitiesArr = Array.isArray(hotel.amenities)
            ? hotel.amenities
            : (() => {
                try {
                  return JSON.parse(hotel.amenities as string) || [];
                } catch {
                  return [];
                }
              })();

          return (
            <div 
              key={hotel.id} 
              className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden group hover:shadow-lg transition-all duration-200 flex flex-col"
            >
              {/* Hotel Image & Star Category */}
              <div className="h-48 relative overflow-hidden bg-slate-100 flex-shrink-0">
                {hotel.image ? (
                  <img 
                    src={hotel.image} 
                    alt={hotel.name} 
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-slate-300">
                    <Building2 size={40} />
                  </div>
                )}
                {/* Category Star */}
                <div className="absolute top-4 left-4 bg-blue-950/80 backdrop-blur-sm text-white px-3 py-1 rounded-full text-[10px] font-black tracking-wider flex items-center gap-1">
                  <Star size={10} className="fill-orange-400 text-orange-400" /> {hotel.category}
                </div>
                {/* Verified Shield */}
                {hotel.verified && (
                  <div className="absolute top-4 right-4 bg-emerald-500/90 text-white p-1.5 rounded-full shadow-sm">
                    <ShieldCheck size={14} />
                  </div>
                )}
              </div>

              {/* Hotel Details */}
              <div className="p-6 flex-1 flex flex-col justify-between">
                <div className="space-y-2">
                  <div className="flex items-center gap-1.5 text-orange-500 font-black text-[10px] tracking-wider uppercase">
                    <MapPin size={12} /> {hotel.location}
                  </div>
                  <h3 className="font-extrabold text-blue-950 text-base leading-snug group-hover:text-orange-500 transition-colors">
                    {hotel.name}
                  </h3>
                  <p className="text-slate-400 text-[11px] font-mono leading-none truncate" title={hotel.address}>
                    {hotel.address}
                  </p>
                  <p className="text-slate-600 text-xs leading-relaxed line-clamp-2 mt-2 font-medium">
                    {hotel.description || 'No description provided.'}
                  </p>
                </div>

                {/* Amenities & Footer Rate */}
                <div className="mt-4 pt-4 border-t border-slate-50 space-y-4">
                  {/* Amenities Tags */}
                  <div className="flex flex-wrap gap-1">
                    {amenitiesArr.slice(0, 4).map((a: string, idx: number) => (
                      <span key={idx} className="px-2 py-0.5 bg-blue-50 text-blue-700 text-[9px] font-black uppercase rounded-md tracking-wider">
                        {a}
                      </span>
                    ))}
                    {amenitiesArr.length > 4 && (
                      <span className="px-2 py-0.5 bg-slate-100 text-slate-500 text-[9px] font-bold rounded-md">
                        +{amenitiesArr.length - 4} More
                      </span>
                    )}
                  </div>

                  {/* Price & Action Buttons */}
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest leading-none">Starting Rate</p>
                      <p className="text-sm font-black text-blue-950 mt-0.5">{hotel.price}</p>
                    </div>

                    <div className="flex gap-1.5">
                      <button
                        onClick={() => onEditHotel(hotel)}
                        className="p-2 bg-orange-50 hover:bg-orange-100 text-orange-500 rounded-xl transition-colors"
                        title="Edit Hotel"
                      >
                        <Edit2 size={13} />
                      </button>
                      <button
                        onClick={() => deleteEntity('hotel', hotel.id)}
                        className="p-2 bg-red-50 hover:bg-red-100 text-red-500 rounded-xl transition-colors"
                        title="Delete Hotel"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {filteredHotels.length === 0 && (
        <div className="text-center py-16 bg-white border border-gray-100 rounded-3xl space-y-3">
          <Info className="mx-auto text-slate-300" size={32} />
          <p className="text-slate-400 font-bold text-xs uppercase tracking-widest">No hotels match your filters</p>
        </div>
      )}
    </div>
  );
};
