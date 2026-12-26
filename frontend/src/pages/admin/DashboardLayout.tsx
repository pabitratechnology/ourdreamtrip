import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  LayoutDashboard, Package, UserPlus, FileSpreadsheet, Users, 
  Map, Car, Truck, Tag, FileText, Coins, LogOut, Menu, X, Shield,
  MapPin, Building, RotateCw, UserCheck, Gamepad2, BarChart3, PieChart, Globe
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import '../../styles/admin-tw.css';

interface TabItem {
  id: string;
  label: string;
  icon: React.ReactNode;
  badge?: number;
}

interface DashboardLayoutProps {
  activeTab: string;
  setActiveTab: (tab: any) => void;
  pendingBookingsCount?: number;
  handleLogout: () => void;
  onRefresh?: () => void;
  children: React.ReactNode;
}

export const DashboardLayout: React.FC<DashboardLayoutProps> = ({
  activeTab,
  setActiveTab,
  pendingBookingsCount = 0,
  handleLogout,
  onRefresh,
  children
}) => {
  const { user } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const isBandana = user?.email === 'ourdreamtrip1@gmail.com';
  const isBalaram = user?.email === 'ourdreamtrip1@gmail.com';
  const isBijaylaxmi = user?.email === 'ourdreamtrip1@gmail.com';
  const isSubAdmin = user?.role === 'subadmin';

  const handleManualRefresh = () => {
    if (onRefresh) {
      setIsRefreshing(true);
      onRefresh();
      setTimeout(() => setIsRefreshing(false), 600);
    }
  };

  const allTabs: TabItem[] = [
    { id: 'overview', label: 'Overview', icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'bookings', label: 'Bookings', icon: <Package className="w-4 h-4" />, badge: pendingBookingsCount },
    { id: 'leads', label: 'Leads', icon: <UserPlus className="w-4 h-4" /> },
    { id: 'quotations', label: 'Quotations', icon: <FileSpreadsheet className="w-4 h-4" /> },
    { id: 'users', label: 'Users', icon: <Users className="w-4 h-4" /> },
    { id: 'packages', label: 'Packages', icon: <Map className="w-4 h-4" /> },
    { id: 'hotels', label: 'Hotels', icon: <Building className="w-4 h-4" /> },
    { id: 'locations', label: 'Locations', icon: <MapPin className="w-4 h-4" /> },
    { id: 'vehicles', label: 'Vehicles', icon: <Car className="w-4 h-4" /> },
    { id: 'drivers', label: 'Drivers', icon: <Truck className="w-4 h-4" /> },
    { id: 'offers', label: 'Offers', icon: <Tag className="w-4 h-4" /> },
    { id: 'blogs', label: 'Blogs', icon: <FileText className="w-4 h-4" /> },
    { id: 'pricing', label: 'Price Chart', icon: <Coins className="w-4 h-4" /> },
    { id: 'sales_analytics', label: 'Sales Analytics 📈', icon: <BarChart3 className="w-4 h-4" /> },
    { id: 'total_overview', label: 'Total Ecosystem Overview 📊', icon: <PieChart className="w-4 h-4" /> },
    { id: 'profile', label: 'My Profile', icon: <UserCheck className="w-4 h-4" /> },
    { id: 'game', label: 'Free Time Arcade 🎮', icon: <Gamepad2 className="w-4 h-4" /> }
  ];

  const tabs = isSubAdmin 
    ? allTabs.filter(t => !['users', 'sales_analytics', 'total_overview'].includes(t.id)) 
    : allTabs;

  const sidebarContent = (
    <div className="flex flex-col h-full bg-white rounded-[2rem] p-6 shadow-xl border border-gray-100/50">
      {/* Brand Identity */}
      <div className="flex items-center gap-3 px-3 py-4 border-b border-gray-100 mb-6">
        <div className="w-9 h-9 bg-gradient-to-tr from-orange-500 to-amber-500 rounded-xl flex items-center justify-center text-white shadow-md">
          <Shield className="w-5 h-5" />
        </div>
        <div>
          <h2 className="font-extrabold text-blue-950 text-sm leading-tight">Our Dream Trip</h2>
          <span className="text-[10px] font-bold text-orange-600 tracking-wider uppercase">Admin Portal</span>
        </div>
      </div>

      {/* Navigation Links */}
      <div className="flex-1 space-y-1.5 overflow-y-auto pr-1">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => {
                setActiveTab(tab.id);
                setMobileOpen(false);
              }}
              className={`w-full flex items-center justify-between px-4 py-3 rounded-xl font-bold text-xs transition-all ${
                isActive 
                  ? 'bg-gradient-to-r from-orange-600 to-amber-600 text-white shadow-lg shadow-orange-600/20' 
                  : 'text-gray-500 hover:text-blue-950 hover:bg-gray-50'
              }`}
            >
              <div className="flex items-center gap-3">
                {tab.icon}
                <span>{tab.label}</span>
              </div>
              {tab.badge !== undefined && tab.badge > 0 && (
                <span className={`px-1.5 py-0.5 rounded-full text-[9px] font-black ${
                  isActive ? 'bg-white text-orange-600' : 'bg-orange-100 text-orange-600'
                }`}>
                  {tab.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Bottom Profile / Logout */}
      <div className="border-t border-gray-150 pt-4 mt-6">
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-4 py-3 text-red-600 hover:bg-red-50 rounded-xl font-bold text-xs transition-all"
        >
          <LogOut className="w-4 h-4" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#f8f6f2] font-sans pb-24">
      

      {/* Top Mobile Bar */}
      <header className="lg:hidden fixed top-0 left-0 right-0 h-16 bg-white border-b border-gray-150 px-4 flex items-center justify-between z-50">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-gradient-to-tr from-orange-500 to-amber-500 rounded-lg flex items-center justify-center text-white">
            <Shield className="w-4.5 h-4.5" />
          </div>
          <span className="font-extrabold text-blue-950 text-sm">ODT Admin</span>
        </div>
        <div className="flex items-center gap-2">
          {onRefresh && (
            <button
              onClick={handleManualRefresh}
              className="p-2 text-gray-600 hover:bg-gray-100 rounded-xl transition-colors flex items-center gap-1 text-xs font-bold"
              title="Sync Data from Server"
            >
              <RotateCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin text-orange-600' : ''}`} />
            </button>
          )}
          <button 
            onClick={() => setMobileOpen(!mobileOpen)}
            className="p-2 text-blue-950 hover:bg-gray-100 rounded-xl"
          >
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </header>

      {/* Desktop Layout */}
      <div className="w-full max-w-[1920px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-12 pt-6 lg:pt-12">
        {/* Banner Hero */}
        <motion.div 
          initial={{ opacity: 0, y: -15 }}
          animate={{ opacity: 1, y: 0 }}
          className="hidden lg:block mb-8 bg-blue-950 rounded-[2.5rem] p-8 shadow-xl relative overflow-hidden group"
        >
          <div className="absolute top-0 right-0 w-80 h-80 bg-white/5 rounded-full -mr-36 -mt-36 transition-transform duration-1000 group-hover:scale-105" />
          <div className="relative z-10 flex items-center justify-between">
            <div className="flex items-center gap-6">
              <div className="w-16 h-16 bg-gradient-to-br from-orange-500 to-amber-600 rounded-2xl flex items-center justify-center text-white shadow-lg">
                <Shield className="w-8 h-8" />
              </div>
              <div>
                <div className="flex items-center gap-2.5">
                  <h1 className="text-2xl font-black text-white">
                    {isBandana ? 'Welcome, Odisha Heritage Desk' : isBalaram ? 'Welcome, Our Dream Trip Desk' : isBijaylaxmi ? 'Welcome, Fleet & Concierge Desk' : 'Admin Control Center'}
                  </h1>
                  {isSubAdmin ? (
                    <span className="px-2.5 py-0.5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-lg text-[10px] font-black uppercase tracking-wider shadow-sm border border-blue-400/30">
                      👩‍💼 Sub-Admin Panel
                    </span>
                  ) : (
                    <span className="px-2.5 py-0.5 bg-gradient-to-r from-amber-500 to-orange-500 text-white rounded-lg text-[10px] font-black uppercase tracking-wider shadow-sm border border-amber-400/30">
                      👑 Super Admin
                    </span>
                  )}
                </div>
                <p className="text-blue-200/80 text-xs mt-0.5">
                  {isSubAdmin ? `Logged in as ${user?.email} — Sales & Quotation Management Console` : 'Odisha Tourism & Tour Quotations Management Portal'}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              {onRefresh && (
                <button
                  onClick={handleManualRefresh}
                  className="flex items-center gap-2 px-4 py-2.5 bg-white/10 hover:bg-white/20 text-white rounded-2xl border border-white/10 text-xs font-bold transition-all shadow-sm"
                  title="Refresh and sync data from server database"
                >
                  <RotateCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin text-orange-400' : ''}`} />
                  <span>Sync Server Data</span>
                </button>
              )}
              <div className="bg-white/10 px-5 py-2.5 rounded-2xl border border-white/10">
                <p className="text-[9px] font-bold text-orange-400 uppercase tracking-widest mb-0.5">System Status</p>
                <div className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-ping" />
                  <span className="text-xs font-black text-white">ONLINE</span>
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Inner Content Grid */}
        <div className="flex flex-col lg:flex-row gap-8 items-start pt-16 lg:pt-0">
          {/* Desktop Sidebar */}
          <aside className="hidden lg:block w-72 shrink-0 sticky top-6">
            {sidebarContent}
          </aside>

          {/* Main Workspace */}
          <main className="flex-1 min-w-0 w-full">
            {children}
          </main>
        </div>
      </div>

      {/* Mobile Drawer Overlay */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div 
              key="drawer-overlay"
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.4 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 bg-black z-40 lg:hidden"
            />
            <motion.div 
              key="drawer-sidebar"
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed top-16 left-0 bottom-0 w-72 bg-white z-50 lg:hidden shadow-2xl p-4"
            >
              {sidebarContent}
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Persistent Admin Footer Navigation Bar */}
      <nav
        aria-label="Admin Quick Footer Navigation"
        className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-gray-200 shadow-[0_-8px_30px_rgba(15,23,42,0.08)]"
      >
        <div className="max-w-[1920px] mx-auto px-2 sm:px-6 h-16 flex items-center justify-between gap-1 sm:gap-2">
          <div className="flex items-center justify-around sm:justify-start gap-1 sm:gap-2 flex-1 overflow-x-auto no-scrollbar">
            {[
              { id: 'overview', label: 'Overview', icon: <LayoutDashboard className="w-4 h-4" /> },
              { id: 'bookings', label: 'Bookings', icon: <Package className="w-4 h-4" />, badge: pendingBookingsCount },
              { id: 'quotations', label: 'Quotations', icon: <FileSpreadsheet className="w-4 h-4" /> },
              { id: 'packages', label: 'Packages', icon: <Map className="w-4 h-4" /> },
              { id: 'blogs', label: 'Blogs', icon: <FileText className="w-4 h-4" /> },
              { id: 'leads', label: 'Leads', icon: <UserPlus className="w-4 h-4" /> }
            ].map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(item.id);
                    setMobileOpen(false);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className={`relative flex flex-col sm:flex-row items-center justify-center gap-0.5 sm:gap-2 px-2.5 sm:px-4 py-1.5 sm:py-2 rounded-xl text-[10px] sm:text-xs font-extrabold transition-all shrink-0 ${
                    isActive
                      ? 'bg-gradient-to-r from-orange-600 to-amber-500 text-white shadow-md shadow-orange-500/20'
                      : 'text-slate-600 hover:text-blue-950 hover:bg-slate-100'
                  }`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                  {item.badge !== undefined && item.badge > 0 && (
                    <span
                      className={`px-1.5 py-0.2 rounded-full text-[9px] font-black ${
                        isActive ? 'bg-white text-orange-600' : 'bg-orange-600 text-white'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <div className="hidden md:flex items-center gap-2 shrink-0 pl-2 border-l border-gray-200">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-950 text-xs font-extrabold transition-colors"
            >
              <Globe className="w-3.5 h-3.5" />
              <span>View Website</span>
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-extrabold transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen(!mobileOpen)}
            className="lg:hidden flex flex-col items-center justify-center gap-0.5 px-2.5 py-1.5 rounded-xl text-[10px] font-extrabold text-blue-950 bg-slate-100 hover:bg-slate-200 shrink-0"
          >
            <Menu className="w-4 h-4" />
            <span>Menu</span>
          </button>
        </div>
      </nav>
    </div>
  );
};
