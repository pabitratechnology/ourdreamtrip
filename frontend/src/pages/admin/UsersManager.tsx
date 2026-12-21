import React from 'react';
import { Edit2, Trash2 } from 'lucide-react';

import { User } from './types';

interface UsersManagerProps {
  users: User[];
  setEditingEntity: (entity: any) => void;
  setShowModal: (modal: string | null) => void;
  deleteEntity: (type: string, id: string) => void;
  onViewDetails: (id: string) => void;
}

export const UsersManager: React.FC<UsersManagerProps> = ({
  users,
  setEditingEntity,
  setShowModal,
  deleteEntity,
  onViewDetails
}) => {
  return (
    <div className="bg-white rounded-[2.5rem] overflow-hidden shadow-xl border border-gray-100">
      <div className="p-6 border-b border-gray-100 bg-gray-50/50 flex justify-between items-center">
        <div>
          <h2 className="text-lg font-bold text-blue-950">Registered Users</h2>
          <p className="text-xs text-gray-500 mt-1">Manage system administrators and customer accounts</p>
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead className="bg-gray-50 border-b border-gray-100">
            <tr>
              <th className="px-8 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">User</th>
              <th className="px-8 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Email</th>
              <th className="px-8 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Role</th>
              <th className="px-8 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {users.map((u) => (
              <tr 
                key={u.id} 
                onClick={() => onViewDetails(u.id)}
                className="hover:bg-gray-50/50 transition-colors cursor-pointer text-slate-700"
              >
                <td className="px-8 py-6 font-bold text-blue-950">{u.name}</td>
                <td className="px-8 py-6 text-sm text-slate-600">{u.email}</td>
                <td className="px-8 py-6 text-xs text-slate-500 font-bold uppercase tracking-wider">
                  <span className={`px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-wider ${
                    u.role === 'admin' 
                      ? 'bg-orange-100 text-orange-800' 
                      : u.role === 'subadmin'
                      ? 'bg-purple-100 text-purple-800'
                      : 'bg-blue-100 text-blue-800'
                  }`}>
                    {u.role}
                  </span>
                </td>
                <td className="px-8 py-6 text-right">
                  <div className="flex justify-end gap-2">
                    <button 
                      onClick={(e) => { e.stopPropagation(); setEditingEntity(u); setShowModal('users'); }} 
                      className="p-2 hover:bg-orange-50 text-orange-400 rounded-lg transition-all"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button 
                      onClick={(e) => { e.stopPropagation(); deleteEntity('user', u.id); }} 
                      className="p-2 hover:bg-red-50 text-red-400 rounded-lg transition-all"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {users.length === 0 && (
              <tr>
                <td colSpan={4} className="text-center py-20 text-sm text-gray-400">
                  No users registered in system.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
