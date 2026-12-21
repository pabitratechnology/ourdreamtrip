import React, { useState } from 'react';
import { Edit2, Trash2, Plus, X, Car, Bus, ChevronDown, ChevronRight, Search } from 'lucide-react';
import { Vehicle } from './types';

// ─── Fleet Catalog ──────────────────────────────────────────────────────────
// These are the canonical vehicle groups shown in the admin fleet view.
// Admin-added vehicles (from DB) are appended under their category.

export interface FleetVehicle {
  id: string;
  name: string;
  subtitle: string;
  category: string;
  capacity: string;
  type: string;
  number?: string;
  isCustom?: boolean; // DB-managed (admin added)
}

const CATEGORIES = [
  { id: 'traveller', label: 'Traveller & Winger', icon: '🚐', color: 'from-blue-600 to-blue-700' },
  { id: 'coach', label: 'Coaches & Buses', icon: '🚌', color: 'from-purple-600 to-purple-700' },
  { id: 'rental', label: 'Rental Cars', icon: '🚗', color: 'from-emerald-600 to-emerald-700' },
  { id: 'urbania', label: 'Urbania Luxury', icon: '✨', color: 'from-orange-500 to-orange-600' },
];

const CATALOG_VEHICLES: FleetVehicle[] = [
  // ── Traveller & Winger ──────────────────────────────────────────────────
  { id: 'cat-1',  name: '9 Seater Winger',      subtitle: 'Luxury for small groups',       category: 'traveller', capacity: '9+1',  type: 'Tata Winger AC'      },
  { id: 'cat-2',  name: '13 Seater Winger',     subtitle: 'Spacious AC van',               category: 'traveller', capacity: '13+1', type: 'Tata Winger AC'      },
  { id: 'cat-3',  name: '13 Seater Traveller',  subtitle: 'Versatile tourist van',         category: 'traveller', capacity: '13+1', type: 'Force Traveller'     },
  { id: 'cat-4',  name: '17 Seater Traveller',  subtitle: 'Premium group coach',           category: 'traveller', capacity: '17+1', type: 'Force Traveller'     },
  { id: 'cat-5',  name: '20 Seater Traveller',  subtitle: 'Large group comfort',           category: 'traveller', capacity: '20+1', type: 'Force Traveller'     },
  { id: 'cat-6',  name: '26 Seater Traveller',  subtitle: 'Grand event coach',             category: 'traveller', capacity: '26+1', type: 'Force Traveller'     },
  // ── Coaches & Buses ─────────────────────────────────────────────────────
  { id: 'cat-7',  name: '13 Seater SML',        subtitle: 'Compact group travel',          category: 'coach',     capacity: '13+1', type: 'SML Isuzu'           },
  { id: 'cat-8',  name: '18 Seater SML',        subtitle: 'Mid-sized group travel',        category: 'coach',     capacity: '18+1', type: 'SML Isuzu'           },
  { id: 'cat-9',  name: '28 Seater SML',        subtitle: 'Large group transport',         category: 'coach',     capacity: '28+1', type: 'SML Isuzu'           },
  { id: 'cat-10', name: '35 Seater SML',        subtitle: 'Corporate & events coach',      category: 'coach',     capacity: '35+1', type: 'SML Isuzu'           },
  { id: 'cat-11', name: '44 Seater Luxury Bus', subtitle: 'Premium bus travel',            category: 'coach',     capacity: '44+1', type: 'Bharat Benz Luxury'  },
  { id: 'cat-12', name: '44 Seater Volvo',      subtitle: 'Ultimate Volvo experience',     category: 'coach',     capacity: '44+1', type: 'Volvo 9400'          },
  { id: 'cat-13', name: '49 Seater Volvo',      subtitle: 'Max capacity Volvo bus',        category: 'coach',     capacity: '49+1', type: 'Volvo B9R'           },
  // ── Rental Cars ─────────────────────────────────────────────────────────
  { id: 'cat-14', name: 'AC Swift Dzire',       subtitle: 'Budget sedan city ride',        category: 'rental',    capacity: '4+1',  type: 'Maruti Swift Dzire'  },
  { id: 'cat-15', name: 'AC Hyundai Xcent',     subtitle: 'Comfortable compact sedan',     category: 'rental',    capacity: '4+1',  type: 'Hyundai Xcent'       },
  { id: 'cat-16', name: 'AC Honda Amaze',       subtitle: 'Smooth & reliable sedan',       category: 'rental',    capacity: '4+1',  type: 'Honda Amaze'         },
  { id: 'cat-17', name: 'AC Toyota Etios',      subtitle: 'Spacious family sedan',         category: 'rental',    capacity: '4+1',  type: 'Toyota Etios'        },
  { id: 'cat-18', name: 'AC Chevrolet Tavera',  subtitle: 'Sturdy family SUV',             category: 'rental',    capacity: '7+1',  type: 'Chevrolet Tavera'    },
  { id: 'cat-19', name: 'AC Toyota Innova',     subtitle: 'Popular family & tours SUV',    category: 'rental',    capacity: '7+1',  type: 'Toyota Innova'       },
  { id: 'cat-20', name: 'AC Innova Crysta',     subtitle: 'Premium family SUV',            category: 'rental',    capacity: '7+1',  type: 'Toyota Innova Crysta'},
  { id: 'cat-21', name: 'Mercedes Benz E-Class',subtitle: 'Executive luxury sedan',        category: 'rental',    capacity: '4+1',  type: 'Mercedes Benz E 250' },
  { id: 'cat-22', name: 'Audi A6',              subtitle: 'Ultra-premium luxury car',      category: 'rental',    capacity: '4+1',  type: 'Audi A6'             },
  { id: 'cat-23', name: 'Jaguar XF',            subtitle: 'VIP prestige vehicle',          category: 'rental',    capacity: '4+1',  type: 'Jaguar XF'           },
  // ── Urbania Luxury ──────────────────────────────────────────────────────
  { id: 'cat-24', name: '9 Seater Urbania',     subtitle: 'Premium luxury minibus',        category: 'urbania',   capacity: '9+1',  type: 'Force Urbania'       },
  { id: 'cat-25', name: '12 Seater Urbania',    subtitle: 'Spacious executive van',        category: 'urbania',   capacity: '12+1', type: 'Force Urbania'       },
  { id: 'cat-26', name: '13 Seater Urbania',    subtitle: 'Ultimate group comfort',        category: 'urbania',   capacity: '13+1', type: 'Force Urbania'       },
];

interface VehiclesManagerProps {
  vehicles: Vehicle[];
  setEditingEntity: (entity: any) => void;
  setShowModal: (modal: string | null) => void;
  deleteEntity: (type: string, id: string) => void;
}

export const VehiclesManager: React.FC<VehiclesManagerProps> = ({
  vehicles,
  setEditingEntity,
  setShowModal,
  deleteEntity,
}) => {
  const [expandedCats, setExpandedCats] = useState<Set<string>>(new Set(CATEGORIES.map(c => c.id)));
  const [search, setSearch] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingVehicleItem, setEditingVehicleItem] = useState<FleetVehicle | null>(null);
  const [newVehicle, setNewVehicle] = useState({ name: '', subtitle: '', category: 'traveller', capacity: '', type: '', number: '' });
  const [localCustom, setLocalCustom] = useState<FleetVehicle[]>([]);

  const toggleCat = (id: string) => {
    setExpandedCats(prev => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const handleOpenAdd = () => {
    setEditingVehicleItem(null);
    setNewVehicle({ name: '', subtitle: '', category: 'traveller', capacity: '', type: '', number: '' });
    setShowAddForm(true);
  };

  const handleOpenEdit = (v: FleetVehicle) => {
    setEditingVehicleItem(v);
    setNewVehicle({
      name: v.name || '',
      subtitle: v.subtitle || '',
      category: v.category || 'traveller',
      capacity: v.capacity || '',
      type: v.type || '',
      number: v.number || ''
    });
    setShowAddForm(true);
  };

  const handleAddCustom = () => {
    if (!newVehicle.name.trim() || !newVehicle.capacity.trim()) return;

    const entry: FleetVehicle = {
      id: editingVehicleItem ? editingVehicleItem.id : `custom-${Date.now()}`,
      name: newVehicle.name.trim(),
      subtitle: newVehicle.subtitle.trim() || newVehicle.type.trim(),
      category: newVehicle.category,
      capacity: newVehicle.capacity.trim(),
      type: newVehicle.type.trim(),
      number: newVehicle.number.trim(),
      isCustom: true,
    };

    setLocalCustom(prev => {
      const idx = prev.findIndex(p => p.id === entry.id);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = entry;
        return next;
      }
      return [entry, ...prev];
    });

    setEditingEntity(null);
    setNewVehicle({ name: '', subtitle: '', category: 'traveller', capacity: '', type: '', number: '' });
    setEditingVehicleItem(null);
    setShowAddForm(false);
  };

  // Merge catalog + DB vehicles (custom) into one list per category
  const allVehicles: FleetVehicle[] = [
    ...CATALOG_VEHICLES,
    ...localCustom,
    ...vehicles.map(v => ({
      id: v.id,
      name: v.name,
      subtitle: v.type,
      category: 'rental', // Default category for DB-only vehicles
      capacity: String(v.capacity),
      type: v.type,
      number: v.number,
      isCustom: true,
    } as FleetVehicle)),
  ];

  const filtered = search.trim()
    ? allVehicles.filter(v =>
        v.name.toLowerCase().includes(search.toLowerCase()) ||
        v.type.toLowerCase().includes(search.toLowerCase()) ||
        v.category.toLowerCase().includes(search.toLowerCase())
      )
    : allVehicles;

  const byCategory = CATEGORIES.map(cat => ({
    ...cat,
    vehicles: filtered.filter(v => v.category === cat.id),
  }));

  const totalCount = allVehicles.length;

  return (
    <div className="space-y-6">
      {/* Header Card */}
      <div className="bg-white rounded-[2.5rem] overflow-hidden shadow-xl border border-gray-100">
        <div className="p-6 border-b border-gray-100 bg-gradient-to-r from-blue-950 to-blue-900">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-black text-white tracking-tight">Fleet Management</h2>
              <p className="text-xs text-blue-200/80 mt-1 font-medium">
                {totalCount} vehicles across {CATEGORIES.length} categories
              </p>
            </div>
            <div className="flex items-center gap-3">
              {/* Search */}
              <div className="relative hidden sm:flex">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-blue-300" />
                <input
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  placeholder="Search fleet..."
                  className="pl-9 pr-4 py-2 bg-white/10 border border-white/20 rounded-xl text-xs text-white placeholder-blue-300 focus:outline-none focus:border-orange-400 w-44"
                />
              </div>
              <button
                onClick={() => setShowAddForm(true)}
                className="flex items-center gap-2 px-5 py-2.5 bg-orange-500 hover:bg-orange-400 text-white text-xs font-black uppercase tracking-widest rounded-xl transition-all shadow-lg shadow-orange-900/30"
              >
                <Plus className="w-3.5 h-3.5" /> Add Vehicle
              </button>
            </div>
          </div>

          {/* Stats Row */}
          <div className="grid grid-cols-4 gap-3 mt-6">
            {CATEGORIES.map(cat => {
              const count = allVehicles.filter(v => v.category === cat.id).length;
              return (
                <div key={cat.id} className="bg-white/10 backdrop-blur-sm rounded-2xl p-3 border border-white/10">
                  <div className="text-lg mb-0.5">{cat.icon}</div>
                  <div className="text-lg font-black text-white">{count}</div>
                  <div className="text-[9px] font-bold text-blue-200/70 uppercase tracking-widest leading-tight">{cat.label}</div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Mobile search */}
        <div className="px-6 pt-4 sm:hidden">
          <div className="relative flex">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search fleet..."
              className="pl-9 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs text-gray-700 focus:outline-none focus:border-orange-400 w-full"
            />
          </div>
        </div>

        {/* Category Sections */}
        <div className="divide-y divide-gray-100">
          {byCategory.map(cat => (
            <div key={cat.id}>
              {/* Category Header */}
              <button
                onClick={() => toggleCat(cat.id)}
                className="w-full flex items-center justify-between px-6 py-4 hover:bg-gray-50/60 transition-colors group"
              >
                <div className="flex items-center gap-3">
                  <div className={`w-8 h-8 rounded-xl bg-gradient-to-br ${cat.color} flex items-center justify-center text-sm shadow-md`}>
                    {cat.icon}
                  </div>
                  <div className="text-left">
                    <h3 className="text-sm font-black text-blue-950">{cat.label}</h3>
                    <p className="text-[10px] text-gray-400 font-medium">{cat.vehicles.length} vehicles</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 bg-gray-100 text-gray-600 text-[10px] font-bold rounded-full">
                    {cat.vehicles.length}
                  </span>
                  {expandedCats.has(cat.id)
                    ? <ChevronDown className="w-4 h-4 text-gray-400 group-hover:text-orange-500 transition-colors" />
                    : <ChevronRight className="w-4 h-4 text-gray-400 group-hover:text-orange-500 transition-colors" />
                  }
                </div>
              </button>

              {/* Vehicle Grid */}
              {expandedCats.has(cat.id) && (
                <div className="px-6 pb-5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
                    {cat.vehicles.map(v => (
                      <VehicleCard
                        key={v.id}
                        vehicle={v}
                        catColor={cat.color}
                        catIcon={cat.icon}
                        onEdit={() => handleOpenEdit(v)}
                        onDelete={() => deleteEntity('vehicle', v.id)}
                      />
                    ))}

                    {/* "Add to this category" shortcut */}
                    <button
                      onClick={() => {
                        setEditingVehicleItem(null);
                        setNewVehicle(p => ({ name: '', subtitle: '', category: cat.id, capacity: '', type: '', number: '' }));
                        setShowAddForm(true);
                      }}
                      className="flex flex-col items-center justify-center gap-2 min-h-[100px] border-2 border-dashed border-gray-200 rounded-2xl hover:border-orange-400 hover:bg-orange-50/30 transition-all group"
                    >
                      <Plus className="w-5 h-5 text-gray-300 group-hover:text-orange-400 transition-colors" />
                      <span className="text-[10px] font-bold text-gray-300 group-hover:text-orange-400 uppercase tracking-widest transition-colors">
                        Add to {cat.label}
                      </span>
                    </button>
                  </div>

                  {cat.vehicles.length === 0 && !search && (
                    <div className="text-center py-8 text-sm text-gray-400">
                      No vehicles in this category yet.
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* ── Add / Edit Vehicle Modal ── */}
      {showAddForm && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[300] flex items-center justify-center p-4">
          <div className="bg-white rounded-[2rem] w-full max-w-lg shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
            {/* Modal Header */}
            <div className="bg-gradient-to-r from-blue-950 to-blue-900 px-8 py-6 flex items-center justify-between">
              <div>
                <h3 className="text-lg font-black text-white">
                  {editingVehicleItem ? `Edit Vehicle: ${editingVehicleItem.name}` : 'Add New Vehicle to Fleet'}
                </h3>
                <p className="text-xs text-blue-200/70 mt-0.5">
                  {editingVehicleItem ? 'Update specifications and capacity' : 'Expand the fleet catalog'}
                </p>
              </div>
              <button
                onClick={() => { setShowAddForm(false); setEditingVehicleItem(null); }}
                className="w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Form */}
            <div className="p-8 space-y-4">
              {/* Category */}
              <div>
                <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Category</label>
                <div className="grid grid-cols-2 gap-2">
                  {CATEGORIES.map(cat => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setNewVehicle(p => ({ ...p, category: cat.id }))}
                      className={`flex items-center gap-2 px-4 py-3 rounded-xl border-2 text-xs font-bold transition-all ${
                        newVehicle.category === cat.id
                          ? 'border-orange-500 bg-orange-50 text-orange-700'
                          : 'border-gray-100 bg-gray-50 text-gray-500 hover:border-orange-200'
                      }`}
                    >
                      <span>{cat.icon}</span>
                      <span className="text-left leading-tight">{cat.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Name */}
              <div>
                <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Vehicle Name *</label>
                <input
                  value={newVehicle.name}
                  onChange={e => setNewVehicle(p => ({ ...p, name: e.target.value }))}
                  placeholder="e.g. 20 Seater Traveller"
                  className="w-full px-5 py-3 rounded-xl border border-gray-200 text-sm text-gray-800 focus:outline-none focus:border-orange-500 transition-colors"
                />
              </div>

              {/* Subtitle */}
              <div>
                <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Short Description</label>
                <input
                  value={newVehicle.subtitle}
                  onChange={e => setNewVehicle(p => ({ ...p, subtitle: e.target.value }))}
                  placeholder="e.g. Ideal for large pilgrim groups"
                  className="w-full px-5 py-3 rounded-xl border border-gray-200 text-sm text-gray-800 focus:outline-none focus:border-orange-500 transition-colors"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                {/* Type / Brand */}
                <div>
                  <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Type / Brand</label>
                  <input
                    value={newVehicle.type}
                    onChange={e => setNewVehicle(p => ({ ...p, type: e.target.value }))}
                    placeholder="e.g. Force Traveller"
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm text-gray-800 focus:outline-none focus:border-orange-500 transition-colors"
                  />
                </div>
                {/* Capacity */}
                <div>
                  <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Capacity *</label>
                  <input
                    value={newVehicle.capacity}
                    onChange={e => setNewVehicle(p => ({ ...p, capacity: e.target.value }))}
                    placeholder="e.g. 20+1"
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm text-gray-800 focus:outline-none focus:border-orange-500 transition-colors"
                  />
                </div>
              </div>

              {/* Registration Number (optional) */}
              <div>
                <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Registration No. (optional)</label>
                <input
                  value={newVehicle.number}
                  onChange={e => setNewVehicle(p => ({ ...p, number: e.target.value }))}
                  placeholder="e.g. OD-05-AB-1234"
                  className="w-full px-5 py-3 rounded-xl border border-gray-200 text-sm text-gray-800 focus:outline-none focus:border-orange-500 transition-colors"
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  className="flex-1 py-3 border-2 border-gray-200 text-gray-500 text-xs font-black uppercase tracking-widest rounded-xl hover:border-gray-300 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleAddCustom}
                  disabled={!newVehicle.name.trim() || !newVehicle.capacity.trim()}
                  className="flex-1 py-3 bg-orange-500 hover:bg-orange-600 disabled:opacity-40 disabled:cursor-not-allowed text-white text-xs font-black uppercase tracking-widest rounded-xl transition-all shadow-lg shadow-orange-500/25"
                >
                  {editingVehicleItem ? 'Save Vehicle Changes' : 'Add to Fleet'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// ── Vehicle Card Sub-component ────────────────────────────────────────────────
interface VehicleCardProps {
  vehicle: FleetVehicle;
  catColor: string;
  catIcon: string;
  onEdit?: () => void;
  onDelete?: () => void;
}

const VehicleCard: React.FC<VehicleCardProps> = ({ vehicle, catColor, catIcon, onEdit, onDelete }) => (
  <div 
    onClick={onEdit}
    className="relative group bg-white hover:bg-orange-500/5 border border-slate-200/80 hover:border-orange-300 hover:shadow-xl rounded-2xl p-4.5 transition-all duration-200 cursor-pointer flex flex-col justify-between"
  >
    <div>
      {/* Top Header Row */}
      <div className="flex items-start justify-between gap-2 mb-2">
        <div className="pr-2">
          <h4 className="text-sm font-black text-blue-950 group-hover:text-orange-600 transition-colors leading-tight">
            {vehicle.name}
          </h4>
          <p className="text-[10px] text-slate-400 font-bold leading-relaxed mt-0.5">
            {vehicle.subtitle}
          </p>
        </div>
        <div className={`w-8 h-8 rounded-xl bg-gradient-to-br ${catColor} flex items-center justify-center text-sm shadow-sm shrink-0`}>
          {catIcon}
        </div>
      </div>

      {/* Meta Row: Capacity + Type + Status */}
      <div className="flex items-center gap-1.5 flex-wrap my-3">
        <span className="px-2 py-0.5 bg-blue-50 text-blue-700 text-[9px] font-black uppercase tracking-wider rounded-md border border-blue-100">
          {vehicle.capacity} seats
        </span>
        {vehicle.type && (
          <span className="px-2 py-0.5 bg-slate-100 text-slate-600 text-[9px] font-extrabold rounded-md truncate max-w-[8rem]">
            {vehicle.type}
          </span>
        )}
        <span className={`px-2 py-0.5 text-[8px] font-black uppercase tracking-widest rounded-md ${
          vehicle.isCustom 
            ? 'bg-purple-50 text-purple-700 border border-purple-200' 
            : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
        }`}>
          {vehicle.isCustom ? 'Custom' : 'Standard'}
        </span>
      </div>

      {vehicle.number && (
        <div className="text-[10px] font-mono text-slate-400 bg-slate-50 px-2 py-1 rounded-md border border-slate-100 inline-block mb-2">
          {vehicle.number}
        </div>
      )}
    </div>

    {/* Footer Action Row with Explicit Visible Edit Button */}
    <div className="pt-3 border-t border-slate-100 flex items-center justify-between mt-1">
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          if (onEdit) onEdit();
        }}
        className="px-3 py-1.5 bg-orange-500 hover:bg-orange-600 text-white rounded-xl text-xs font-black transition-all flex items-center gap-1.5 shadow-xs shadow-orange-500/20"
      >
        <Edit2 size={12} strokeWidth={2.5} /> Edit Vehicle
      </button>

      {onDelete && vehicle.isCustom && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onDelete();
          }}
          className="p-1.5 hover:bg-red-50 text-slate-300 hover:text-red-600 rounded-lg transition-colors"
          title="Delete Custom Vehicle"
        >
          <Trash2 size={13} />
        </button>
      )}
    </div>
  </div>
);
