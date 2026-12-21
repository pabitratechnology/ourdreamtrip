import React from 'react';
import { Edit2, Trash2, Phone, Award, ShieldCheck, User, Compass } from 'lucide-react';
import { Driver } from './types';

interface DriversManagerProps {
  drivers: Driver[];
  setEditingEntity: (entity: any) => void;
  setDriverImageUrl: (url: string) => void;
  setShowModal: (modal: string | null) => void;
  deleteEntity: (type: string, id: string) => void;
}

export const DriversManager: React.FC<DriversManagerProps> = ({
  drivers,
  setEditingEntity,
  setDriverImageUrl,
  setShowModal,
  deleteEntity
}) => {
  const getImageUrl = (imagePath?: string) => {
    if (!imagePath) return '';
    if (imagePath.startsWith('http://') || imagePath.startsWith('https://')) {
      return imagePath;
    }
    if (imagePath.startsWith('/')) {
      return imagePath;
    }
    if (imagePath.startsWith('api/uploads/')) {
      return `/${imagePath}`;
    }
    // If it's just a raw filename, prepend /uploads/
    return `/uploads/${imagePath}`;
  };

  // Metrics calculation
  const totalDrivers = drivers.length;
  const expertDriversCount = drivers.filter(d => {
    const yrs = parseInt(d.experience) || 0;
    return yrs >= 8;
  }).length;

  return (
    <div className="space-y-6">
      {/* Premium Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-[2rem] p-6 shadow-md border border-gray-100/80 flex items-center gap-4 relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-24 h-24 bg-orange-500/5 rounded-full -mr-6 -mt-6 transition-transform group-hover:scale-110" />
          <div className="w-12 h-12 bg-orange-100 rounded-2xl flex items-center justify-center text-orange-600 shrink-0">
            <Compass className="w-6 h-6" />
          </div>
          <div>
            <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Total Chauffeurs</p>
            <p className="text-2xl font-black text-blue-950 mt-1">{totalDrivers}</p>
          </div>
        </div>

        <div className="bg-white rounded-[2rem] p-6 shadow-md border border-gray-100/80 flex items-center gap-4 relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-24 h-24 bg-amber-500/5 rounded-full -mr-6 -mt-6 transition-transform group-hover:scale-110" />
          <div className="w-12 h-12 bg-amber-100 rounded-2xl flex items-center justify-center text-amber-600 shrink-0">
            <Award className="w-6 h-6" />
          </div>
          <div>
            <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Expert Staff (8+ Yrs)</p>
            <p className="text-2xl font-black text-blue-950 mt-1">{expertDriversCount}</p>
          </div>
        </div>

        <div className="bg-white rounded-[2rem] p-6 shadow-md border border-gray-100/80 flex items-center gap-4 relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/5 rounded-full -mr-6 -mt-6 transition-transform group-hover:scale-110" />
          <div className="w-12 h-12 bg-emerald-100 rounded-2xl flex items-center justify-center text-emerald-600 shrink-0">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Regulatory Credentials</p>
            <p className="text-xs font-bold text-emerald-700 mt-1.5 uppercase tracking-wider flex items-center gap-1">
              <span>100% Verified Govt. ID</span>
            </p>
          </div>
        </div>
      </div>

      {/* Main Grid View of Drivers */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {drivers.map((d) => {
          // Get initials for profile placeholder
          const initials = d.name
            .split(' ')
            .map((n) => n[0])
            .slice(0, 2)
            .join('')
            .toUpperCase();

          const yrs = parseInt(d.experience) || 0;

          return (
            <div 
              key={d.id}
              className="bg-white rounded-[2.2rem] shadow-sm border border-gray-100 p-6 flex flex-col justify-between hover:shadow-md transition-all duration-300 relative group"
            >
                {/* Top Row: Avatar & Action Buttons */}
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-amber-500/10 to-orange-500/15 border border-orange-500/20 flex items-center justify-center text-orange-600 font-extrabold text-sm relative overflow-hidden shrink-0">
                      {d.image ? (
                        <img src={getImageUrl(d.image)} alt={d.name} className="w-full h-full object-cover" />
                      ) : (
                        initials || <User size={18} />
                      )}
                      <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-emerald-500 rounded-full border-2 border-white flex items-center justify-center">
                        <div className="w-1.5 h-1.5 bg-white rounded-full animate-pulse" />
                      </div>
                    </div>
                    <div>
                      <h3 className="font-extrabold text-sm text-blue-950 group-hover:text-orange-600 transition-colors">{d.name}</h3>
                      <span className="text-[9px] font-black uppercase tracking-wider text-slate-400">
                        {yrs >= 10 ? 'Senior Captain' : 'Verified Chauffeur'}
                      </span>
                    </div>
                  </div>
  
                  <div className="flex gap-1.5 opacity-60 group-hover:opacity-100 transition-opacity">
                    <button 
                      onClick={() => { setEditingEntity(d); setDriverImageUrl(d.image || ''); setShowModal('drivers'); }}
                      className="p-1.5 hover:bg-orange-50 text-orange-500 rounded-lg transition-colors"
                      title="Edit Details"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button 
                      onClick={() => deleteEntity('driver', d.id)}
                      className="p-1.5 hover:bg-red-50 text-red-500 rounded-lg transition-colors"
                      title="Delete Driver"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
  
                {/* Middle Row: Info blocks */}
                <div className="my-5 space-y-2.5 pt-1 border-t border-gray-50">
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">License ID</span>
                    <span className="font-mono font-bold text-slate-700 text-[11px] bg-slate-50 px-2 py-0.5 rounded border border-gray-100">{d.license}</span>
                  </div>
                  {d.cabNo && (
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Cab Registration</span>
                      <span className="font-extrabold text-slate-800 text-[11px] bg-slate-50 px-2 py-0.5 rounded border border-gray-100">{d.cabNo}</span>
                    </div>
                  )}
                  {d.cabType && (
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Assigned Fleet</span>
                      <span className="font-black text-slate-900 text-[11.5px] text-right truncate max-w-[150px]" title={d.cabType}>{d.cabType}</span>
                    </div>
                  )}
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Experience</span>
                    <span className="font-black text-slate-900 flex items-center gap-1 text-[11.5px]">
                      <Award size={13} className="text-amber-500" /> {d.experience} Active Duty
                    </span>
                  </div>
                </div>
  
                {/* Bottom Row: Call Link */}
                <div className="mt-2">
                  <a 
                    href={`tel:${d.phone}`}
                    className="w-full flex items-center justify-center gap-2 bg-slate-50 hover:bg-orange-600 hover:text-white transition-all text-xs font-bold text-slate-600 py-3 rounded-xl border border-gray-100 hover:border-orange-600"
                  >
                    <Phone size={12} /> Call Chauffeur ({d.phone})
                  </a>
                </div>
              </div>
          );
        })}

        {drivers.length === 0 && (
          <div className="col-span-full bg-white rounded-[2.5rem] py-20 text-center border border-gray-150 shadow-sm flex flex-col items-center justify-center">
            <User className="w-12 h-12 text-gray-300 mb-3" />
            <p className="text-sm font-bold text-slate-400 uppercase tracking-widest">No Drivers Registered</p>
            <p className="text-xs text-gray-400 mt-1">Click the "Add Driver" button at the top to register a new driver.</p>
          </div>
        )}
      </div>
    </div>
  );
};
