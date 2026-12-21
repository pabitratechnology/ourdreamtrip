import React from 'react';
import { Edit2, Trash2 } from 'lucide-react';

import { Offer } from './types';

interface OffersManagerProps {
  offers: Offer[];
  setEditingEntity: (entity: any) => void;
  setShowModal: (modal: string | null) => void;
  deleteEntity: (type: string, id: string) => void;
}

export const OffersManager: React.FC<OffersManagerProps> = ({
  offers,
  setEditingEntity,
  setShowModal,
  deleteEntity
}) => {
  return (
    <div className="bg-white rounded-[2.5rem] overflow-hidden shadow-xl border border-gray-100">
      <div className="p-6 border-b border-gray-100 bg-gray-50/50">
        <h2 className="text-lg font-bold text-blue-950">Special Promo Offers</h2>
        <p className="text-xs text-gray-500 mt-1">Manage discounts and seasonal promo codes</p>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead className="bg-gray-50 border-b border-gray-100">
            <tr>
              <th className="px-8 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Offer</th>
              <th className="px-8 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Code</th>
              <th className="px-8 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Discount</th>
              <th className="px-8 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {offers.map((o) => (
              <tr key={o.id} className="hover:bg-gray-50/50 transition-colors">
                <td className="px-8 py-5">
                  <div className="font-bold text-blue-950">{o.title}</div>
                  <div className="text-xs text-gray-500 mt-0.5">{o.description}</div>
                </td>
                <td className="px-8 py-5">
                  <span className="px-2.5 py-1 bg-orange-50 text-orange-600 rounded-lg font-mono font-bold text-xs border border-orange-100">
                    {o.code}
                  </span>
                </td>
                <td className="px-8 py-5 text-sm text-slate-700 font-bold">{o.discount}</td>
                <td className="px-8 py-5 text-right">
                  <div className="flex justify-end gap-2">
                    <button 
                      onClick={() => { setEditingEntity(o); setShowModal('offers'); }} 
                      className="p-2 hover:bg-orange-50 text-orange-400 rounded-lg transition-all"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button 
                      onClick={() => deleteEntity('offer', o.id)} 
                      className="p-2 hover:bg-red-50 text-red-400 rounded-lg transition-all"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {offers.length === 0 && (
              <tr>
                <td colSpan={4} className="text-center py-20 text-sm text-gray-400">
                  No promotional offers found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
