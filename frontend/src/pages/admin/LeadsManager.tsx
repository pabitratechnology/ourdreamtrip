import React from 'react';
import { Phone, Mail } from 'lucide-react';

import { Booking } from './types';

interface LeadsManagerProps {
  leads: Booking[];
  updateBookingStatus: (id: string, status: string) => void;
}

export const LeadsManager: React.FC<LeadsManagerProps> = ({ leads, updateBookingStatus }) => {
  return (
    <div className="bg-white rounded-[2.5rem] overflow-hidden shadow-xl border border-gray-100">
      <div className="p-6 border-b border-gray-100 bg-gray-50/50">
        <h2 className="text-lg font-bold text-blue-950">Guest Leads & Inquiries</h2>
        <p className="text-xs text-gray-500 mt-1">Manage guest requests submitted from forms</p>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead className="bg-gray-50 border-b border-gray-100">
            <tr>
              <th className="px-8 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Contact Info</th>
              <th className="px-8 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Requirement</th>
              <th className="px-8 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Travel Date</th>
              <th className="px-8 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Pax</th>
              <th className="px-8 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider text-right">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {leads.map((lead) => (
              <tr key={lead.id} className="hover:bg-orange-50/30 transition-colors">
                <td className="px-8 py-6">
                  <div className="font-bold text-blue-950">{lead.name}</div>
                  <div className="flex flex-col gap-0.5 mt-1">
                    <a href={`tel:${lead.phone}`} className="text-[10px] text-orange-600 font-black flex items-center gap-1 hover:underline">
                      <Phone size={10} /> {lead.phone}
                    </a>
                    <a href={`mailto:${lead.email}`} className="text-[10px] text-gray-500 flex items-center gap-1 hover:underline">
                      <Mail size={10} /> {lead.email}
                    </a>
                  </div>
                </td>
                <td className="px-8 py-6">
                  <div className="px-3 py-1 bg-blue-50 text-blue-700 rounded-lg text-[10px] font-black uppercase w-fit">
                    {lead.destination}
                  </div>
                </td>
                <td className="px-8 py-6 text-sm text-gray-600 italic">
                  {new Date(lead.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                </td>
                <td className="px-8 py-6">
                  <span className="px-3 py-1 bg-slate-100 text-slate-600 rounded-full text-[10px] font-bold">
                    {lead.travelers} Pax
                  </span>
                </td>
                <td className="px-8 py-6 text-right">
                  <select 
                    value={lead.status}
                    onChange={(e) => updateBookingStatus(lead.id, e.target.value)}
                    className={`px-4 py-2 rounded-xl text-[9px] font-black uppercase tracking-widest outline-none cursor-pointer ${
                      lead.status === 'confirmed' ? 'bg-green-100 text-green-700' : 
                      lead.status === 'pending' ? 'bg-orange-100 text-orange-700' : 
                      'bg-red-100 text-red-700'
                    }`}
                  >
                    <option value="pending">New Lead (Pending)</option>
                    <option value="confirmed">Contacted (Confirmed)</option>
                    <option value="cancelled">Closed (Cancelled)</option>
                  </select>
                </td>
              </tr>
            ))}
            {leads.length === 0 && (
              <tr>
                <td colSpan={5} className="text-center py-20 text-sm text-gray-400">
                  No guest leads found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
