import React from 'react';
import { motion } from 'framer-motion';
import { Package, Users, AlertCircle, TrendingUp } from 'lucide-react';

import { Booking, User } from './types';

interface OverviewProps {
  bookings: Booking[];
  users: User[];
  pendingCount: number;
}

export const Overview: React.FC<OverviewProps> = ({ bookings, users, pendingCount }) => {
  return (
    <div className="space-y-8">
      {/* Premium Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { label: 'Total Revenue', value: '₹4.2L', icon: <TrendingUp className="w-5 h-5" />, color: 'from-emerald-500 to-teal-600', text: 'text-emerald-600', bg: 'bg-emerald-50' },
          { label: 'Total Bookings', value: bookings.length, icon: <Package className="w-5 h-5" />, color: 'from-blue-500 to-indigo-600', text: 'text-blue-600', bg: 'bg-blue-50' },
          { label: 'Active Users', value: users.length, icon: <Users className="w-5 h-5" />, color: 'from-purple-500 to-pink-600', text: 'text-purple-600', bg: 'bg-purple-50' },
          { label: 'Pending Tasks', value: pendingCount, icon: <AlertCircle className="w-5 h-5" />, color: 'from-orange-500 to-amber-600', text: 'text-orange-600', bg: 'bg-orange-50' }
        ].map((stat, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            whileHover={{ y: -4 }}
            className="bg-white p-6 rounded-[2rem] shadow-xl hover:shadow-2xl border border-gray-100 flex items-center gap-5 transition-all duration-300"
          >
            <div className={`w-14 h-14 bg-gradient-to-br ${stat.color} rounded-2xl flex items-center justify-center text-white shadow-lg`}>
              {stat.icon}
            </div>
            <div>
              <p className="text-xs text-gray-400 font-bold uppercase tracking-wider">{stat.label}</p>
              <p className="text-3xl font-black text-blue-950 mt-1">{stat.value}</p>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Recent Bookings card */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white rounded-[2.5rem] p-8 shadow-xl border border-gray-100"
        >
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-blue-950">Recent Bookings</h2>
            <span className="px-3 py-1 bg-blue-50 text-blue-600 text-xs font-bold rounded-lg">Realtime</span>
          </div>
          <div className="space-y-4">
            {bookings.slice(0, 5).map(booking => (
              <div key={booking.id} className="flex items-center justify-between p-4 bg-gray-50 hover:bg-gray-100/70 rounded-2xl transition-all">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center shadow-sm">
                    <Package className="w-5 h-5 text-blue-600" />
                  </div>
                  <div>
                    <p className="font-bold text-sm text-blue-950">{booking.destination || booking.name}</p>
                    <p className="text-[10px] text-gray-500">{new Date(booking.createdAt).toLocaleDateString()}</p>
                  </div>
                </div>
                <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${
                  booking.status === 'confirmed' ? 'bg-emerald-100 text-emerald-700' : 
                  booking.status === 'pending' ? 'bg-orange-100 text-orange-700' : 
                  'bg-rose-100 text-rose-700'
                }`}>
                  {booking.status}
                </span>
              </div>
            ))}
            {bookings.length === 0 && (
              <p className="text-sm text-gray-400 text-center py-6">No recent bookings found.</p>
            )}
          </div>
        </motion.div>

        {/* New Users card */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1 }}
          className="bg-white rounded-[2.5rem] p-8 shadow-xl border border-gray-100"
        >
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-blue-950">New Registered Users</h2>
            <span className="px-3 py-1 bg-purple-50 text-purple-600 text-xs font-bold rounded-lg">Users</span>
          </div>
          <div className="space-y-4">
            {users.slice(0, 5).map(u => (
              <div key={u.id} className="flex items-center justify-between p-4 bg-gray-50 hover:bg-gray-100/70 rounded-2xl transition-all">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center shadow-sm">
                    <Users className="w-5 h-5 text-purple-600" />
                  </div>
                  <div>
                    <p className="font-bold text-sm text-blue-950">{u.name}</p>
                    <p className="text-[10px] text-gray-500">{u.email}</p>
                  </div>
                </div>
                <span className="text-[10px] font-bold text-gray-400 uppercase bg-white px-2.5 py-1 rounded-lg border border-gray-100">{u.role}</span>
              </div>
            ))}
            {users.length === 0 && (
              <p className="text-sm text-gray-400 text-center py-6">No users found.</p>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
};
