import React, { useState, useEffect } from 'react';
import { X, Check, Star, Calculator } from 'lucide-react';
import { PricingItem } from './types';
import { GrammarlyAssistant } from '../../components/GrammarlyAssistant';

interface VehicleEditorModalProps {
  isOpen: boolean;
  onClose: () => void;
  editingEntity: PricingItem | null;
  onSave: (data: any) => void;
}

const CATEGORY_PRESETS = [
  { id: 'SEDAN CAR', label: 'Sedan Car', icon: '🚗', defaultCap: '4+1', desc: 'Economical & comfortable sedans for city travel & airport transfers.' },
  { id: 'SUV CAR', label: 'SUV Car', icon: '🚙', defaultCap: '7+1', desc: 'Spacious SUVs perfect for family trips & group tours with luggage.' },
  { id: 'LUXURY CAR', label: 'Luxury Car', icon: '👑', defaultCap: '4+1', desc: 'Executive luxury sedans for weddings, VIP events & corporate travel.' },
  { id: 'AC WINGER / TRAVELLER', label: 'Winger / Traveller', icon: '🚐', defaultCap: '13+1', desc: 'Group travel vans & Force Travellers for tours & events.' },
  { id: 'URBANIA', label: 'Force Urbania', icon: '🚐✨', defaultCap: '9+1', desc: 'Premium Urbania luxury vans with ultra-plush seating & amenities.' },
  { id: 'COACH / BUS', label: 'Coach / Bus', icon: '🚌', defaultCap: '44+1', desc: 'Large luxury buses & Volvo coaches for events & big groups.' },
];

const EMOJI_ICONS = ['🚗', '🚙', '🚘', '👑', '🚐', '🚐✨', '🚌', '🏎️', '🚙💨'];

export const VehicleEditorModal: React.FC<VehicleEditorModalProps> = ({
  isOpen,
  onClose,
  editingEntity,
  onSave,
}) => {
  const [category, setCategory] = useState('SEDAN CAR');
  const [icon, setIcon] = useState('🚗');
  const [vehicleName, setVehicleName] = useState('');
  const [description, setDescription] = useState('');
  const [capacity, setCapacity] = useState('4+1');
  const [h8, setH8] = useState('2,000');
  const [h12, setH12] = useState('2,500');
  const [extraKm, setExtraKm] = useState('13 / km');
  const [extraHr, setExtraHr] = useState('150 / hr');
  const [night, setNight] = useState('250');
  const [popular, setPopular] = useState(0);
  const [sortOrder, setSortOrder] = useState(0);

  useEffect(() => {
    if (editingEntity) {
      setCategory(editingEntity.category || 'SEDAN CAR');
      setIcon(editingEntity.icon || '🚗');
      setVehicleName(editingEntity.vehicleName || '');
      setDescription(editingEntity.description || '');
      setCapacity(editingEntity.capacity || '4+1');
      setH8(editingEntity.h8 || '2,000');
      setH12(editingEntity.h12 || '2,500');
      setExtraKm(editingEntity.extraKm || '13 / km');
      setExtraHr(editingEntity.extraHr || '150 / hr');
      setNight(editingEntity.night || '250');
      setPopular(editingEntity.popular ? 1 : 0);
      setSortOrder(editingEntity.sortOrder ?? 0);
    } else {
      setCategory('SEDAN CAR');
      setIcon('🚗');
      setVehicleName('');
      setDescription('Economical & comfortable sedans for city travel & airport transfers.');
      setCapacity('4+1');
      setH8('2,000');
      setH12('2,500');
      setExtraKm('13 / km');
      setExtraHr('150 / hr');
      setNight('250');
      setPopular(0);
      setSortOrder(0);
    }
  }, [editingEntity, isOpen]);

  if (!isOpen) return null;

  const handleCategorySelect = (preset: typeof CATEGORY_PRESETS[0]) => {
    setCategory(preset.id);
    setIcon(preset.icon);
    if (!editingEntity) {
      setCapacity(preset.defaultCap);
      setDescription(preset.desc);
    }
  };

  const parseNum = (str: string) => {
    const digits = (str || '').replace(/[^0-9.]/g, '');
    return parseFloat(digits) || 0;
  };

  const sample8hVal = parseNum(h8);
  const sample12hVal = parseNum(h12);
  const sampleExtraKmVal = parseNum(extraKm);
  const sampleNightVal = parseNum(night);

  const sampleExtraKmCost = 30 * sampleExtraKmVal;
  const sampleTripEst = sample12hVal + sampleExtraKmCost + sampleNightVal;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!vehicleName.trim()) return;

    const payload = {
      category,
      icon,
      vehicleName: vehicleName.trim(),
      description: description.trim() || 'Standard tour vehicle',
      capacity: capacity.trim() || '4+1',
      h8: h8.trim(),
      h12: h12.trim(),
      extraKm: extraKm.trim(),
      extraHr: extraHr.trim(),
      night: night.trim(),
      popular: Number(popular),
      sortOrder: Number(sortOrder)
    };

    onSave(payload);
  };

  return (
    <div className="fixed inset-0 bg-blue-950/60 backdrop-blur-md z-[300] flex items-center justify-center p-4 overflow-y-auto">
      <div 
        className="bg-white rounded-[2.5rem] w-full max-w-3xl shadow-2xl overflow-hidden border border-slate-100 animate-in fade-in zoom-in duration-200 my-8"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="bg-gradient-to-r from-blue-950 via-slate-900 to-blue-900 px-8 py-6 text-white relative">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-orange-500/20 border border-orange-500/30 flex items-center justify-center text-2xl shadow-inner">
                {icon}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-xl font-black tracking-tight">
                    {editingEntity ? 'Edit Vehicle Pricing & Specs' : 'Add Vehicle to Fleet Catalog'}
                  </h3>
                  {popular === 1 && (
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase bg-amber-400/20 border border-amber-400/40 text-amber-300 flex items-center gap-1">
                      <Star size={10} className="fill-amber-300" /> Popular
                    </span>
                  )}
                </div>
                <p className="text-xs text-blue-200/80 mt-0.5">
                  Configure local hourly packages, excess mileage charges, and passenger specs
                </p>
              </div>
            </div>

            <button
              onClick={onClose}
              type="button"
              className="w-10 h-10 rounded-2xl bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal Form Body */}
        <form onSubmit={handleSubmit} className="p-8 space-y-6 max-h-[80vh] overflow-y-auto">
          {/* Section 1: Vehicle Category & Icon Picker */}
          <div className="space-y-3">
            <label className="block text-[11px] font-black text-slate-400 uppercase tracking-widest">
              1. Select Vehicle Category & Class *
            </label>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {CATEGORY_PRESETS.map((preset) => {
                const isSelected = category === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => handleCategorySelect(preset)}
                    className={`p-3.5 rounded-2xl border-2 text-left transition-all relative flex flex-col justify-between ${
                      isSelected
                        ? 'border-orange-500 bg-orange-500/5 shadow-md shadow-orange-500/10'
                        : 'border-slate-100 bg-slate-50/50 hover:border-slate-300 hover:bg-white'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xl">{preset.icon}</span>
                      {isSelected && (
                        <div className="w-4 h-4 rounded-full bg-orange-500 text-white flex items-center justify-center">
                          <Check size={10} strokeWidth={4} />
                        </div>
                      )}
                    </div>
                    <div>
                      <p className={`text-xs font-black ${isSelected ? 'text-orange-950' : 'text-slate-800'}`}>
                        {preset.label}
                      </p>
                      <p className="text-[9px] text-slate-400 font-bold uppercase mt-0.5">Cap: {preset.defaultCap}</p>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Quick Emoji Icon selector */}
            <div className="flex items-center gap-2 pt-1">
              <span className="text-[10px] font-bold text-slate-400 uppercase">Icon Emoji:</span>
              <div className="flex items-center gap-1.5 flex-wrap">
                {EMOJI_ICONS.map((e) => (
                  <button
                    key={e}
                    type="button"
                    onClick={() => setIcon(e)}
                    className={`w-8 h-8 rounded-xl border text-sm flex items-center justify-center transition-all ${
                      icon === e ? 'border-orange-500 bg-orange-100 scale-110 shadow-xs' : 'border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    {e}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Section 2: Vehicle Title, Specs & Description */}
          <div className="bg-slate-50/80 p-5 rounded-2xl border border-slate-150 space-y-4">
            <p className="text-[11px] font-black text-slate-400 uppercase tracking-widest">
              2. Vehicle Specs & Identity
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Vehicle Model Name *
                </label>
                <input
                  type="text"
                  required
                  value={vehicleName}
                  onChange={(e) => setVehicleName(e.target.value)}
                  placeholder="e.g. AC Toyota Innova Crysta"
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm font-bold text-slate-900 focus:outline-none focus:border-orange-500 bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Passenger Capacity *
                </label>
                <input
                  type="text"
                  required
                  value={capacity}
                  onChange={(e) => setCapacity(e.target.value)}
                  placeholder="e.g. 7+1"
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm font-bold text-slate-900 focus:outline-none focus:border-orange-500 bg-white"
                />
              </div>
            </div>

            <div>
              <GrammarlyAssistant
                label="Category Description / Marketing Tagline (Grammarly AI Checked)"
                placeholder="e.g. Premium family SUV with captain seats and dual AC..."
                rows={2}
                text={description}
                onUpdateText={setDescription}
              />
            </div>
          </div>

          {/* Section 3: Tariff & Price Chart Rates */}
          <div className="bg-orange-50/30 p-5 rounded-2xl border border-orange-100 space-y-4">
            <div className="flex items-center justify-between">
              <p className="text-[11px] font-black text-orange-950 uppercase tracking-widest flex items-center gap-1.5">
                <Calculator size={14} className="text-orange-600" /> 3. Rental Tariff & Excess Overtime Rates
              </p>
              <span className="text-[10px] font-extrabold px-2.5 py-0.5 bg-orange-100 text-orange-800 rounded-full">
                INR (₹) Standard
              </span>
            </div>

            {/* Standard Local Packages */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  8 Hours / 80 Km Package Rate (₹) *
                </label>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 font-bold text-slate-400 text-sm">₹</span>
                  <input
                    type="text"
                    required
                    value={h8}
                    onChange={(e) => setH8(e.target.value)}
                    placeholder="e.g. 1,900"
                    className="w-full pl-8 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm font-black text-slate-900 focus:outline-none focus:border-orange-500 bg-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  12 Hours / 120 Km Package Rate (₹) *
                </label>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 font-bold text-slate-400 text-sm">₹</span>
                  <input
                    type="text"
                    required
                    value={h12}
                    onChange={(e) => setH12(e.target.value)}
                    placeholder="e.g. 2,350"
                    className="w-full pl-8 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm font-black text-slate-900 focus:outline-none focus:border-orange-500 bg-white"
                  />
                </div>
              </div>
            </div>

            {/* Excess Charges */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  Extra Km Charge *
                </label>
                <input
                  type="text"
                  required
                  value={extraKm}
                  onChange={(e) => setExtraKm(e.target.value)}
                  placeholder="e.g. 12 / km"
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-900 focus:outline-none focus:border-orange-500 bg-white"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  Extra Hour Charge *
                </label>
                <input
                  type="text"
                  required
                  value={extraHr}
                  onChange={(e) => setExtraHr(e.target.value)}
                  placeholder="e.g. 150 / hr"
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-900 focus:outline-none focus:border-orange-500 bg-white"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  Driver Night Allowance (₹) *
                </label>
                <input
                  type="text"
                  required
                  value={night}
                  onChange={(e) => setNight(e.target.value)}
                  placeholder="e.g. 250"
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-900 focus:outline-none focus:border-orange-500 bg-white"
                />
              </div>
            </div>
          </div>

          {/* Section 4: Live Trip Estimator & Feature Toggle */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-stretch">
            {/* Live Estimator Card */}
            <div className="md:col-span-2 bg-gradient-to-br from-blue-950 to-slate-900 text-white p-5 rounded-2xl border border-blue-900 shadow-md space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-black uppercase tracking-widest text-blue-300">
                  Live Billing Preview (Sample 150 Km / 12H Trip)
                </span>
                <span className="px-2 py-0.5 bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 rounded text-[9px] font-bold">
                  Auto Estimator
                </span>
              </div>

              <div className="flex items-baseline justify-between pt-1">
                <div>
                  <p className="text-xs text-slate-300">12H Base: ₹{sample12hVal.toLocaleString('en-IN')}</p>
                  <p className="text-xs text-slate-300">+ 30 Excess Km (@ ₹{sampleExtraKmVal}): ₹{sampleExtraKmCost.toLocaleString('en-IN')}</p>
                  <p className="text-xs text-slate-300">+ Night Allowance: ₹{sampleNightVal.toLocaleString('en-IN')}</p>
                </div>
                <div className="text-right">
                  <p className="text-[9px] text-blue-300 uppercase font-bold">Est. Total Trip Bill</p>
                  <p className="text-2xl font-black text-amber-400">₹{sampleTripEst.toLocaleString('en-IN')}</p>
                </div>
              </div>
            </div>

            {/* Popular Toggle & Sort */}
            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-150 flex flex-col justify-between space-y-3">
              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5">
                  Featured / Priority
                </label>

                <label className="flex items-center justify-between p-2.5 bg-white rounded-xl border border-slate-200 cursor-pointer">
                  <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                    <Star size={14} className={popular === 1 ? 'text-amber-500 fill-amber-500' : 'text-slate-400'} />
                    Popular Choice
                  </span>
                  <input
                    type="checkbox"
                    checked={popular === 1}
                    onChange={(e) => setPopular(e.target.checked ? 1 : 0)}
                    className="w-4 h-4 text-orange-500 rounded focus:ring-orange-500"
                  />
                </label>
              </div>

              <div>
                <label className="block text-[9px] font-bold text-slate-400 uppercase mb-1">
                  Display Sort Order
                </label>
                <input
                  type="number"
                  value={sortOrder}
                  onChange={(e) => setSortOrder(parseInt(e.target.value, 10) || 0)}
                  className="w-full px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-bold text-slate-800 bg-white"
                />
              </div>
            </div>
          </div>

          {/* Submit Actions */}
          <div className="flex items-center justify-end gap-3 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-3 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50 transition-colors"
            >
              Cancel
            </button>

            <button
              type="submit"
              className="px-8 py-3.5 bg-gradient-to-r from-orange-500 to-amber-600 hover:from-orange-600 hover:to-amber-700 text-white rounded-xl text-xs font-black uppercase tracking-wider transition-all shadow-lg shadow-orange-500/20 flex items-center gap-2"
            >
              <Check size={16} strokeWidth={3} />
              {editingEntity ? 'Save Vehicle Updates' : 'Add Vehicle to Catalog'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
