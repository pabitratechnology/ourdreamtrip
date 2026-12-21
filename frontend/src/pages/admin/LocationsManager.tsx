import React, { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { Location } from './types';

interface LocationsManagerProps {
  locations: Location[];
  onAddLocation: (name: string) => Promise<void>;
  onDeleteLocation: (id: string) => Promise<void>;
}

export const LocationsManager: React.FC<LocationsManagerProps> = ({
  locations,
  onAddLocation,
  onDeleteLocation
}) => {
  const [newLocationName, setNewLocationName] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLocationName.trim()) return;
    setSubmitting(true);
    try {
      await onAddLocation(newLocationName.trim());
      setNewLocationName('');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Add Location Form Card */}
      <div className="bg-white rounded-[2.5rem] p-6 shadow-xl border border-gray-100">
        <h3 className="text-base font-bold text-blue-950 mb-4">Add New Location</h3>
        <form onSubmit={handleSubmit} className="flex gap-3 max-w-md">
          <input
            type="text"
            placeholder="e.g. Puri Beach"
            value={newLocationName}
            onChange={(e) => setNewLocationName(e.target.value)}
            disabled={submitting}
            className="flex-1 px-4 py-2.5 rounded-xl border border-gray-200 text-xs focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/30 transition-all bg-white text-slate-800 placeholder-gray-400 font-bold"
          />
          <button
            type="submit"
            disabled={submitting || !newLocationName.trim()}
            className="flex items-center gap-1.5 px-5 py-2.5 bg-gradient-to-r from-orange-600 to-amber-600 text-white rounded-xl text-xs font-black hover:opacity-95 transition-all shadow-md shadow-orange-600/10 disabled:opacity-50"
          >
            <Plus size={14} /> Add
          </button>
        </form>
      </div>

      {/* Locations List Card */}
      <div className="bg-white rounded-[2.5rem] overflow-hidden shadow-xl border border-gray-100">
        <div className="p-6 border-b border-gray-100 bg-gray-50/50">
          <h2 className="text-lg font-bold text-blue-950">Manage Locations</h2>
          <p className="text-xs text-gray-500 mt-1">Configure drop-down destinations for travel quotations</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="px-8 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Location / Destination</th>
                <th className="px-8 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider text-right font-bold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {locations.map((loc) => (
                <tr key={loc.id} className="hover:bg-gray-50/50 transition-colors">
                  <td className="px-8 py-5 font-bold text-blue-950 text-xs">{loc.name}</td>
                  <td className="px-8 py-5 text-right">
                    <button 
                      onClick={() => onDeleteLocation(loc.id)} 
                      className="p-2 hover:bg-red-50 text-red-400 rounded-lg transition-all"
                      title="Delete Location"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
              {locations.length === 0 && (
                <tr>
                  <td colSpan={2} className="text-center py-20 text-xs text-gray-400 italic">
                    No custom locations added yet. Standard templates will fall back to defaults.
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
