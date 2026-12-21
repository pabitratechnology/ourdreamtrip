import React, { useState } from 'react';
import { Edit2, Trash2, Plus, Search, Star, Car, Filter, ChevronRight, Check } from 'lucide-react';
import { PricingItem } from './types';
import { VehicleEditorModal } from './VehicleEditorModal';

interface PricingManagerProps {
  pricing: PricingItem[];
  setEditingEntity: (entity: any) => void;
  setShowModal: (modal: string | null) => void;
  deleteEntity: (type: string, id: string) => void;
  onSavePricing?: (data: any) => Promise<void> | void;
}

const CATEGORIES = [
  { id: 'ALL', label: 'All Fleet', icon: '🚘' },
  { id: 'SEDAN CAR', label: 'Sedans', icon: '🚗' },
  { id: 'SUV CAR', label: 'SUVs', icon: '🚙' },
  { id: 'LUXURY CAR', label: 'Luxury', icon: '👑' },
  { id: 'AC WINGER / TRAVELLER', label: 'Travellers', icon: '🚐' },
  { id: 'URBANIA', label: 'Urbania', icon: '🚐✨' },
  { id: 'COACH / BUS', label: 'Coaches', icon: '🚌' },
];

export const PricingManager: React.FC<PricingManagerProps> = ({
  pricing,
  setEditingEntity,
  setShowModal,
  deleteEntity,
  onSavePricing
}) => {
  const [activeCategory, setActiveCategory] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [editingVehicle, setEditingVehicle] = useState<PricingItem | null>(null);

  const handleOpenAddModal = () => {
    setEditingVehicle(null);
    setEditingEntity(null);
    setIsEditorOpen(true);
  };

  const handleOpenEditModal = (p: PricingItem) => {
    setEditingVehicle(p);
    setEditingEntity(p);
    setIsEditorOpen(true);
  };

  const handleSaveModal = (data: any) => {
    if (onSavePricing) {
      onSavePricing(data);
    } else {
      // Fallback trigger for parent modal handler
      setShowModal('pricing');
    }
    setIsEditorOpen(false);
  };

  const filteredPricing = pricing.filter((p) => {
    const matchesCat = activeCategory === 'ALL' || p.category === activeCategory;
    const matchesSearch = !searchQuery.trim() || 
      (p.vehicleName || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (p.category || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (p.description || '').toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCat && matchesSearch;
  });

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Upper Control Bar */}
      <div className="bg-white rounded-[2.5rem] overflow-hidden shadow-xl border border-slate-100 p-6 md:p-8 space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-6">
          <div>
            <div className="flex items-center gap-2">
              <div className="p-2.5 bg-orange-500/10 text-orange-600 rounded-2xl">
                <Car size={22} />
              </div>
              <div>
                <h2 className="text-xl font-black text-blue-950 tracking-tight">Fleet Tariff & Vehicle Pricing Chart</h2>
                <p className="text-xs text-slate-500 font-medium mt-0.5">
                  Manage local 8H/80K & 12H/120K packages, excess km/hr surcharges, and vehicle specs
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Search Input */}
            <div className="relative flex-1 sm:w-64">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search vehicle model..."
                className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-bold text-slate-800 focus:outline-none focus:border-orange-500 focus:bg-white transition-all"
              />
            </div>

            <button
              onClick={handleOpenAddModal}
              className="px-5 py-3 bg-gradient-to-r from-orange-500 to-amber-600 hover:from-orange-600 hover:to-amber-700 text-white rounded-2xl text-xs font-black uppercase tracking-wider transition-all shadow-lg shadow-orange-500/20 flex items-center gap-2 shrink-0"
            >
              <Plus size={16} strokeWidth={3} /> Add New Vehicle
            </button>
          </div>
        </div>

        {/* Category Filter Chips */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
          {CATEGORIES.map((cat) => {
            const isSelected = activeCategory === cat.id;
            const count = cat.id === 'ALL' 
              ? pricing.length 
              : pricing.filter(p => p.category === cat.id).length;

            return (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                className={`px-4 py-2.5 rounded-2xl text-xs font-black transition-all flex items-center gap-2 shrink-0 ${
                  isSelected
                    ? 'bg-blue-950 text-white shadow-md shadow-blue-950/20 scale-102'
                    : 'bg-slate-50 hover:bg-slate-100 text-slate-600 border border-slate-200/60'
                }`}
              >
                <span>{cat.icon}</span>
                <span>{cat.label}</span>
                <span className={`px-2 py-0.5 rounded-full text-[10px] ${
                  isSelected ? 'bg-white/20 text-white' : 'bg-slate-200 text-slate-700'
                }`}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Vehicles Grid / Table List */}
      <div className="bg-white rounded-[2.5rem] overflow-hidden shadow-xl border border-slate-100">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/80 border-b border-slate-150 text-[10px] font-black uppercase tracking-widest text-slate-400">
                <th className="px-6 py-4">Vehicle Model & Category</th>
                <th className="px-6 py-4 text-center">Capacity</th>
                <th className="px-6 py-4 text-center">8 Hours / 80 Km</th>
                <th className="px-6 py-4 text-center">12 Hours / 120 Km</th>
                <th className="px-6 py-4 text-center">Excess Surcharges</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs font-semibold">
              {filteredPricing.map((p) => {
                const isPopular = p.popular === 1 || p.popular === true;
                return (
                  <tr key={p.id} className="hover:bg-orange-500/5 transition-colors group">
                    {/* Vehicle Title & Category */}
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3.5">
                        <div className="w-11 h-11 rounded-2xl bg-slate-100 border border-slate-200 flex items-center justify-center text-xl shrink-0 group-hover:scale-105 transition-transform">
                          {p.icon || '🚗'}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-black text-sm text-blue-950 group-hover:text-orange-600 transition-colors">
                              {p.vehicleName}
                            </span>
                            {isPopular && (
                              <span className="px-2 py-0.5 rounded-full text-[9px] font-black uppercase bg-amber-100 text-amber-800 border border-amber-300 flex items-center gap-1">
                                <Star size={9} className="fill-amber-500 text-amber-500" /> Popular
                              </span>
                            )}
                          </div>
                          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mt-0.5">
                            {p.category} &bull; <span className="normal-case font-medium text-slate-500">{p.description}</span>
                          </p>
                        </div>
                      </div>
                    </td>

                    {/* Capacity */}
                    <td className="px-6 py-4 text-center">
                      <span className="px-3 py-1 bg-slate-100 border border-slate-200 text-slate-800 rounded-xl text-xs font-black">
                        {p.capacity || '4+1'}
                      </span>
                    </td>

                    {/* 8H / 80K Rate */}
                    <td className="px-6 py-4 text-center">
                      <div className="inline-block bg-blue-50/70 border border-blue-100 px-3.5 py-1.5 rounded-xl">
                        <span className="text-xs font-black text-blue-950">₹{p.h8}</span>
                        <span className="block text-[9px] text-blue-400 font-bold">8H / 80K</span>
                      </div>
                    </td>

                    {/* 12H / 120K Rate */}
                    <td className="px-6 py-4 text-center">
                      <div className="inline-block bg-amber-50/70 border border-amber-100 px-3.5 py-1.5 rounded-xl">
                        <span className="text-xs font-black text-amber-950">₹{p.h12}</span>
                        <span className="block text-[9px] text-amber-600 font-bold">12H / 120K</span>
                      </div>
                    </td>

                    {/* Extra Rates */}
                    <td className="px-6 py-4 text-center">
                      <div className="text-[11px] text-slate-600 space-y-0.5">
                        <p><span className="font-bold text-slate-400">Extra Km:</span> <span className="font-extrabold text-slate-900">{p.extraKm}</span></p>
                        <p><span className="font-bold text-slate-400">Extra Hr:</span> <span className="font-bold text-slate-800">{p.extraHr}</span></p>
                        <p><span className="font-bold text-slate-400">Night Halt:</span> <span className="font-bold text-slate-800">₹{p.night}</span></p>
                      </div>
                    </td>

                    {/* Actions */}
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => handleOpenEditModal(p)}
                          className="px-3.5 py-2 bg-orange-50 hover:bg-orange-500 text-orange-600 hover:text-white rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 shadow-xs"
                          title="Edit Vehicle Pricing & Specs"
                        >
                          <Edit2 size={13} /> Edit
                        </button>

                        <button
                          onClick={() => deleteEntity('pricing', p.id)}
                          className="p-2 hover:bg-red-50 text-slate-400 hover:text-red-600 rounded-xl transition-all"
                          title="Delete Vehicle"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}

              {filteredPricing.length === 0 && (
                <tr>
                  <td colSpan={6} className="text-center py-16 text-slate-400">
                    <Car size={32} className="mx-auto mb-2 opacity-40" />
                    <p className="font-bold text-sm">No vehicles matched your search or category filter.</p>
                    <p className="text-xs text-slate-400 mt-1">Try selecting "All Fleet" or click "Add New Vehicle" above.</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Advanced Vehicle Editor Modal */}
      <VehicleEditorModal
        isOpen={isEditorOpen}
        onClose={() => setIsEditorOpen(false)}
        editingEntity={editingVehicle}
        onSave={handleSaveModal}
      />
    </div>
  );
};
