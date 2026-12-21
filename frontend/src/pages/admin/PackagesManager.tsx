import React, { useState } from 'react';
import { Edit2, Trash2, Map, Plus, Search, Compass, Tag } from 'lucide-react';
import { Package } from './types';

interface PackagesManagerProps {
  packages: Package[];
  setEditingEntity: (entity: any) => void;
  setPackageImageUrl: (url: string) => void;
  setShowModal: (modal: string | null) => void;
  deleteEntity: (type: string, id: string) => void;
  openAddModal?: () => void;
}

export const PackagesManager: React.FC<PackagesManagerProps> = ({
  packages = [],
  setEditingEntity,
  setPackageImageUrl,
  setShowModal,
  deleteEntity,
  openAddModal
}) => {
  const [search, setSearch] = useState('');

  const safePackages = Array.isArray(packages) ? packages : [];

  const handleOpenAdd = () => {
    if (openAddModal) {
      openAddModal();
    } else {
      setEditingEntity(null);
      setPackageImageUrl('');
      setShowModal('packages');
    }
  };

  const filteredPackages = safePackages.filter(p => {
    if (!p) return false;
    const titleStr = (p.title || '').toLowerCase();
    const descStr = (p.description || '').toLowerCase();
    const searchLower = search.toLowerCase();
    return titleStr.includes(searchLower) || descStr.includes(searchLower);
  });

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
    return `/uploads/${imagePath}`;
  };

  return (
    <div className="space-y-6">
      {/* Top Banner Card */}
      <div className="bg-gradient-to-r from-blue-950 via-slate-900 to-indigo-950 rounded-[2.5rem] p-8 text-white shadow-xl relative overflow-hidden border border-white/5">
        <div className="absolute right-0 top-0 translate-x-10 -translate-y-10 w-64 h-64 bg-orange-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/10 rounded-full text-xs font-black uppercase tracking-widest text-orange-400 mb-3">
              <Compass size={12} /> Tour Packages Catalog
            </div>
            <h2 className="text-2xl md:text-3xl font-black tracking-tight leading-none">Travel Tour Packages</h2>
            <p className="text-xs text-blue-200/80 mt-2 font-medium max-w-md leading-relaxed">
              Create and manage private holiday packages, itineraries, inclusions, and pax pricing. Syncs live to client view.
            </p>
          </div>
          <div>
            <button
              onClick={handleOpenAdd}
              className="flex items-center gap-2 px-6 py-3.5 bg-orange-500 hover:bg-orange-400 text-white text-xs font-black uppercase tracking-widest rounded-xl transition-all shadow-lg shadow-orange-950/40"
            >
              <Plus size={16} /> Add New Package
            </button>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mt-8 pt-6 border-t border-white/10">
          <div>
            <p className="text-[10px] font-black text-blue-200 uppercase tracking-widest">Total Packages</p>
            <p className="text-2xl font-black text-white mt-1">{safePackages.length}</p>
          </div>
          <div>
            <p className="text-[10px] font-black text-blue-200 uppercase tracking-widest">Active Search Results</p>
            <p className="text-2xl font-black text-orange-400 mt-1">{filteredPackages.length}</p>
          </div>
          <div>
            <p className="text-[10px] font-black text-blue-200 uppercase tracking-widest">Server Auto-Sync</p>
            <p className="text-2xl font-black text-emerald-400 mt-1">Active (3s)</p>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm flex flex-col sm:flex-row gap-4 items-center justify-between">
        <div className="relative w-full sm:w-96">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={15} />
          <input
            type="text"
            placeholder="Search package title or description..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-2xl border border-gray-200 text-xs font-semibold text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-orange-500/20"
          />
        </div>
        <div className="text-xs font-bold text-slate-400 flex items-center gap-2">
          <Tag size={14} className="text-orange-500" /> Showing {filteredPackages.length} packages
        </div>
      </div>

      {/* Packages Table */}
      <div className="bg-white rounded-[2.5rem] overflow-hidden shadow-xl border border-gray-100">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="px-8 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Package</th>
                <th className="px-8 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Duration</th>
                <th className="px-8 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Price / Person</th>
                <th className="px-8 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredPackages.map((p) => (
                <tr key={p.id} className="hover:bg-gray-50/50 transition-colors">
                  <td className="px-8 py-5">
                    <div className="flex items-center gap-3">
                      {p.image ? (
                        <img src={getImageUrl(p.image)} className="w-12 h-12 rounded-xl object-cover shadow-sm border border-gray-100" alt={p.title} />
                      ) : (
                        <div className="w-12 h-12 rounded-xl bg-orange-50 flex items-center justify-center text-orange-600 shadow-sm border border-orange-100">
                          <Map className="w-5 h-5" />
                        </div>
                      )}
                      <div>
                        <div className="font-bold text-blue-950">{p.title}</div>
                        <div className="text-xs text-gray-500 line-clamp-1 max-w-[400px] mt-0.5">{p.description}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-8 py-5 text-sm text-slate-600 font-semibold">{p.duration}</td>
                  <td className="px-8 py-5 font-black text-orange-700">₹{p.price}</td>
                  <td className="px-8 py-5 text-right">
                    <div className="flex justify-end gap-2">
                      <button 
                        onClick={() => { setEditingEntity(p); setPackageImageUrl(p.image || ''); setShowModal('packages'); }} 
                        className="p-2 hover:bg-orange-50 text-orange-400 hover:text-orange-600 rounded-lg transition-all"
                        title="Edit Package"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button 
                        onClick={() => deleteEntity('package', p.id)} 
                        className="p-2 hover:bg-red-50 text-red-400 hover:text-red-600 rounded-lg transition-all"
                        title="Delete Package"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredPackages.length === 0 && (
                <tr>
                  <td colSpan={4} className="text-center py-20 text-sm text-gray-400">
                    No packages matching your search.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
