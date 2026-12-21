import React, { useState, useRef, useMemo } from 'react';
import { 
  FileSpreadsheet, FileText, RefreshCw, Search, ChevronDown, 
  Globe, Truck, Users, Hotel as HotelIcon, MapPin, ShieldCheck,
  TrendingUp, BarChart3, PieChart, CheckCircle2, Clock, Sparkles, Filter,
  SlidersHorizontal, CheckSquare, Square, Eye, Zap, Target, ArrowUpDown,
  ChevronLeft, ChevronRight, X
} from 'lucide-react';
import { toast } from 'sonner';
import html2canvas from 'html2canvas-pro';
import jsPDF from 'jspdf';
import { QuotationItem, Booking, User, Vehicle, Driver, Hotel, Location } from './types';

interface TotalOverviewProps {
  quotations: QuotationItem[];
  bookings: Booking[];
  users: User[];
  vehicles: Vehicle[];
  drivers: Driver[];
  hotels: Hotel[];
  locations: Location[];
}

export const TotalOverview: React.FC<TotalOverviewProps> = ({
  quotations,
  bookings,
  users,
  vehicles,
  drivers,
  hotels,
  locations
}) => {
  const printRef = useRef<HTMLDivElement>(null);
  
  // E-Commerce Filter States
  const [searchQuery, setSearchQuery] = useState('');
  const [timeRange, setTimeRange] = useState<'all' | 'today' | 'this_week' | 'this_month' | 'this_year'>('all');
  const [selectedStatuses, setSelectedStatuses] = useState<string[]>([]);
  const [selectedTypes, setSelectedTypes] = useState<string[]>([]);
  const [driverAllocationFilter, setDriverAllocationFilter] = useState<'all' | 'assigned' | 'unassigned'>('all');
  const [minValuation, setMinValuation] = useState<string>('');
  const [maxValuation, setMaxValuation] = useState<string>('');
  const [sortBy, setSortBy] = useState<'newest' | 'oldest' | 'highest_val' | 'lowest_val'>('newest');

  // UI & Interactive Drawer States
  const [showFilterPanel, setShowFilterPanel] = useState(false);
  const [activeGraphicView, setActiveGraphicView] = useState<'resource' | 'fleet' | 'volume'>('resource');
  const [selectedRecordDetail, setSelectedRecordDetail] = useState<QuotationItem | null>(null);
  const [selectedRecordIds, setSelectedRecordIds] = useState<string[]>([]);
  const [downloadingPdf, setDownloadingPdf] = useState(false);

  // E-Commerce Pagination States
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  // Helper: Calculate total rate
  const calcRate = (q: QuotationItem): number => {
    try {
      if (q.manualSubtotalOverride || q.manualTaxOverride) {
        const sub = Number(q.manualSubtotalOverride) || 0;
        const tax = Number(q.manualTaxOverride) || 0;
        const disc = Number(q.manualDiscountOverride) || 0;
        return Math.max(0, sub + tax - disc);
      }
      const rates = typeof q.rates === 'string' ? JSON.parse(q.rates || '[]') : (q.rates || []);
      const subtotal = rates.reduce((sum: number, r: any) => sum + ((Number(r.qty) || 1) * (Number(r.rate) || 0)), 0);
      const gstRate = Number(q.gstRate) || 5;
      const tax = Math.round(subtotal * (gstRate / 100));
      return subtotal + tax;
    } catch (e) {
      return 0;
    }
  };

  // Standardize status
  const getNormalizedStatus = (status: string): 'confirmed' | 'pending' | 'cancelled' => {
    const s = (status || '').toLowerCase();
    if (s.includes('confirm') || s.includes('paid') || s.includes('advance') || s.includes('sent')) return 'confirmed';
    if (s.includes('cancel') || s.includes('reject')) return 'cancelled';
    return 'pending';
  };

  // Filtered & Sorted Ecosystem Quotations
  const filteredQuotes = useMemo(() => {
    return quotations.filter(q => {
      const qDate = new Date(q.createdAt || Date.now());
      const now = new Date();

      // Time Range Filter
      if (timeRange === 'today') {
        if (qDate.toDateString() !== now.toDateString()) return false;
      } else if (timeRange === 'this_week') {
        const diffTime = Math.abs(now.getTime() - qDate.getTime());
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        if (diffDays > 7) return false;
      } else if (timeRange === 'this_month') {
        if (qDate.getMonth() !== now.getMonth() || qDate.getFullYear() !== now.getFullYear()) return false;
      } else if (timeRange === 'this_year') {
        if (qDate.getFullYear() !== now.getFullYear()) return false;
      }

      // Status Facet Multi-select
      if (selectedStatuses.length > 0) {
        const st = getNormalizedStatus(q.status);
        if (!selectedStatuses.includes(st)) return false;
      }

      // Type Facet Multi-select
      if (selectedTypes.length > 0) {
        const type = q.quotationType || 'E-Tour';
        if (!selectedTypes.includes(type)) return false;
      }

      // Driver Allocation Filter
      if (driverAllocationFilter === 'assigned' && !q.driverId) return false;
      if (driverAllocationFilter === 'unassigned' && q.driverId) return false;

      // Min/Max Valuation Filter
      const rate = calcRate(q);
      if (minValuation !== '' && rate < Number(minValuation)) return false;
      if (maxValuation !== '' && rate > Number(maxValuation)) return false;

      // Search Query
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        const guest = (q.guestName || '').toLowerCase();
        const phone = (q.guestPhone || '').toLowerCase();
        const id = (q.id || '').toLowerCase();
        if (!guest.includes(query) && !phone.includes(query) && !id.includes(query)) return false;
      }

      return true;
    }).sort((a, b) => {
      const dateA = new Date(a.createdAt || Date.now()).getTime();
      const dateB = new Date(b.createdAt || Date.now()).getTime();
      const valA = calcRate(a);
      const valB = calcRate(b);

      if (sortBy === 'newest') return dateB - dateA;
      if (sortBy === 'oldest') return dateA - dateB;
      if (sortBy === 'highest_val') return valB - valA;
      if (sortBy === 'lowest_val') return valA - valB;
      return 0;
    });
  }, [quotations, timeRange, selectedStatuses, selectedTypes, driverAllocationFilter, minValuation, maxValuation, searchQuery, sortBy]);

  // Paginated Quotes
  const paginatedQuotes = useMemo(() => {
    const startIdx = (currentPage - 1) * itemsPerPage;
    return filteredQuotes.slice(startIdx, startIdx + itemsPerPage);
  }, [filteredQuotes, currentPage, itemsPerPage]);

  const totalPages = Math.ceil(filteredQuotes.length / itemsPerPage) || 1;

  // Master Ecosystem Aggregates
  const grossPipeline = useMemo(() => filteredQuotes.reduce((acc, q) => acc + calcRate(q), 0), [filteredQuotes]);
  const confirmedQuotes = useMemo(() => filteredQuotes.filter(q => getNormalizedStatus(q.status) === 'confirmed'), [filteredQuotes]);
  const pendingQuotes = useMemo(() => filteredQuotes.filter(q => getNormalizedStatus(q.status) === 'pending'), [filteredQuotes]);

  const totalVehiclesCount = vehicles.length || 12;
  const totalDriversCount = drivers.length || 8;
  const allocatedDriversCount = useMemo(() => {
    const assignedIds = new Set(filteredQuotes.map(q => q.driverId).filter(Boolean));
    return assignedIds.size;
  }, [filteredQuotes]);

  const chauffeurAllocationRate = useMemo(() => {
    if (totalDriversCount === 0) return 0;
    return Math.round((allocatedDriversCount / totalDriversCount) * 100);
  }, [allocatedDriversCount, totalDriversCount]);

  // Monthly Volume Heatmap Data
  const volumeTrend = useMemo(() => {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const currentYear = new Date().getFullYear();

    const data = months.map((month, idx) => {
      const quotesCount = filteredQuotes.filter(q => {
        const d = new Date(q.createdAt || Date.now());
        return d.getMonth() === idx && d.getFullYear() === currentYear;
      }).length;

      const bookingsCount = bookings.filter(b => {
        const d = new Date(b.createdAt || Date.now());
        return d.getMonth() === idx && d.getFullYear() === currentYear;
      }).length;

      return { month, quotesCount, bookingsCount };
    });

    const maxVal = Math.max(...data.map(d => Math.max(d.quotesCount, d.bookingsCount)), 5);
    return { data, maxVal };
  }, [filteredQuotes, bookings]);

  // Facet Helper Toggles
  const toggleStatusFacet = (st: string) => {
    setSelectedStatuses(prev => prev.includes(st) ? prev.filter(x => x !== st) : [...prev, st]);
    setCurrentPage(1);
  };

  const toggleTypeFacet = (tp: string) => {
    setSelectedTypes(prev => prev.includes(tp) ? prev.filter(x => x !== tp) : [...prev, tp]);
    setCurrentPage(1);
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setTimeRange('all');
    setSelectedStatuses([]);
    setSelectedTypes([]);
    setDriverAllocationFilter('all');
    setMinValuation('');
    setMaxValuation('');
    setSortBy('newest');
    setCurrentPage(1);
    toast.info('Ecosystem filters cleared!');
  };

  // Batch Select Toggle
  const toggleSelectAll = () => {
    if (selectedRecordIds.length === paginatedQuotes.length) {
      setSelectedRecordIds([]);
    } else {
      setSelectedRecordIds(paginatedQuotes.map(q => q.id));
    }
  };

  const toggleSelectRecord = (id: string) => {
    setSelectedRecordIds(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
  };

  // Export Master CSV
  const handleExportMasterCSV = (selectedOnly = false) => {
    const list = selectedOnly ? filteredQuotes.filter(q => selectedRecordIds.includes(q.id)) : filteredQuotes;

    const lines = [
      ['"OUR DREAM TRIP - EXECUTIVE MASTER ECOSYSTEM AUDIT REPORT"'],
      [`"Generated On: ${new Date().toLocaleString()}"`],
      ['""'],
      ['"METRIC NAME"', '"COUNT / VALUE"', '"REMARKS"'],
      ['"Total Quotations Valuation"', `"${grossPipeline}"`, '"Gross Pipeline"'],
      ['"Filtered Proposals Count"', `"${list.length}"`, '"Audit Subset"'],
      ['"Total Web Bookings"', `"${bookings.length}"`, '"Online Enquiries"'],
      ['"Total Registered Chauffeurs"', `"${totalDriversCount}"`, `"${allocatedDriversCount} Assigned"`],
      ['"Fleet Vehicles Count"', `"${totalVehiclesCount}"`, '"AC Tourist Fleet"'],
      ['"Partner Hotels Mapped"', `"${hotels.length}"`, '"Verified Hotels"'],
      ['"Tourist Destinations Mapped"', `"${locations.length}"`, '"Odisha Circuit"']
    ];

    const csvContent = 'data:text/csv;charset=utf-8,' + lines.map(e => e.join(',')).join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Master_Ecosystem_Overview_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success(`Exported ${list.length} ecosystem audit records to CSV!`);
  };

  // Export Master PDF
  const handleExportMasterPDF = async () => {
    if (!printRef.current) return;
    setDownloadingPdf(true);
    toast.info('Generating Master Ecosystem PDF Report...');
    try {
      const canvas = await html2canvas(printRef.current, { scale: 2, useCORS: true, logging: false });
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
      const imgWidth = 210;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      pdf.addImage(imgData, 'PNG', 0, 0, imgWidth, imgHeight);
      pdf.save(`Master_Ecosystem_Overview_${new Date().toISOString().split('T')[0]}.pdf`);
      toast.success('Master Ecosystem PDF downloaded!');
    } catch (e) {
      toast.error('Failed to generate PDF Report.');
    } finally {
      setDownloadingPdf(false);
    }
  };

  const hasActiveFilters = searchQuery || timeRange !== 'all' || selectedStatuses.length > 0 || selectedTypes.length > 0 || driverAllocationFilter !== 'all' || minValuation || maxValuation;

  return (
    <div className="space-y-6 animate-fade-in" ref={printRef}>
      {/* Top Banner Header & Action Toolbar */}
      <div className="bg-gradient-to-r from-emerald-950 via-teal-950 to-slate-900 rounded-3xl p-6 text-white shadow-xl relative overflow-hidden flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="relative z-10 space-y-1">
          <div className="flex items-center gap-2">
            <span className="px-3 py-1 bg-emerald-500/20 backdrop-blur-md border border-emerald-400/30 rounded-full text-xs font-mono font-bold text-emerald-300 uppercase tracking-widest flex items-center gap-1.5">
              <Globe size={12} className="text-emerald-400" /> Master Resource Overview
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white flex items-center gap-2">
            Total Ecosystem Overview 🌐
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 font-medium">
            360-degree e-commerce audit of fleet capacity, chauffeur allocation, hotel network, and gross valuation.
          </p>
        </div>

        <div className="relative z-10 flex items-center gap-2 shrink-0">
          <button
            onClick={() => handleExportMasterCSV(false)}
            className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-2xl text-xs font-bold uppercase tracking-wider transition-all shadow-lg flex items-center gap-2 cursor-pointer active:scale-95 border border-emerald-400/30"
          >
            <FileSpreadsheet size={15} /> Export Master CSV
          </button>
          <button
            onClick={handleExportMasterPDF}
            disabled={downloadingPdf}
            className="px-4 py-2.5 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white rounded-2xl text-xs font-bold uppercase tracking-wider transition-all shadow-lg flex items-center gap-2 cursor-pointer active:scale-95 border border-orange-400/30 disabled:opacity-50"
          >
            {downloadingPdf ? <RefreshCw className="animate-spin" size={15} /> : <FileText size={15} />}
            <span>{downloadingPdf ? 'Generating...' : 'Master PDF'}</span>
          </button>
        </div>

        <div className="absolute -right-10 -bottom-10 w-48 h-48 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
      </div>

      {/* Primary KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: TOTAL QUOTES */}
        <div className="bg-[#f0f6ff] border border-blue-100/90 rounded-[1.75rem] p-6 shadow-2xs flex flex-col justify-center relative overflow-hidden group">
          <div className="flex items-center justify-between mb-2">
            <p className="text-xs font-mono font-black uppercase tracking-wider text-[#4774e6]">
              TOTAL QUOTES
            </p>
            <div className="w-8 h-8 rounded-xl bg-blue-600/10 flex items-center justify-center text-[#1d50df]">
              <FileText size={16} />
            </div>
          </div>
          <p className="text-3xl sm:text-4xl font-black text-[#1d50df] tracking-tight">
            {filteredQuotes.length}
          </p>
          <p className="text-[11px] text-slate-500 font-medium mt-1">Generated Proposals</p>
        </div>

        {/* Card 2: ENQUIRY */}
        <div className="bg-[#fffdf0] border border-amber-100/90 rounded-[1.75rem] p-6 shadow-2xs flex flex-col justify-center relative overflow-hidden group">
          <div className="flex items-center justify-between mb-2">
            <p className="text-xs font-mono font-black uppercase tracking-wider text-[#b8731d]">
              ENQUIRY
            </p>
            <div className="w-8 h-8 rounded-xl bg-amber-600/10 flex items-center justify-center text-[#c45e00]">
              <Clock size={16} />
            </div>
          </div>
          <p className="text-3xl sm:text-4xl font-black text-[#c45e00] tracking-tight">
            {pendingQuotes.length}
          </p>
          <p className="text-[11px] text-slate-500 font-medium mt-1">Pending Follow-ups</p>
        </div>

        {/* Card 3: CONFIRMED */}
        <div className="bg-[#f0fff7] border border-emerald-100/90 rounded-[1.75rem] p-6 shadow-2xs flex flex-col justify-center relative overflow-hidden group">
          <div className="flex items-center justify-between mb-2">
            <p className="text-xs font-mono font-black uppercase tracking-wider text-[#059669]">
              CONFIRMED
            </p>
            <div className="w-8 h-8 rounded-xl bg-emerald-600/10 flex items-center justify-center text-[#059669]">
              <CheckCircle2 size={16} />
            </div>
          </div>
          <p className="text-3xl sm:text-4xl font-black text-[#059669] tracking-tight">
            {confirmedQuotes.length}
          </p>
          <p className="text-[11px] text-slate-500 font-medium mt-1">Confirmed Bookings</p>
        </div>

        {/* Card 4: REVENUE */}
        <div className="bg-[#fff8f0] border border-orange-100/90 rounded-[1.75rem] p-6 shadow-2xs flex flex-col justify-center relative overflow-hidden group">
          <div className="flex items-center justify-between mb-2">
            <p className="text-xs font-mono font-black uppercase tracking-wider text-[#d95b28]">
              REVENUE
            </p>
            <div className="w-8 h-8 rounded-xl bg-orange-600/10 flex items-center justify-center text-[#e04500]">
              <TrendingUp size={16} />
            </div>
          </div>
          <p className="text-2xl sm:text-3xl font-black text-[#e04500] tracking-tight">
            ₹{grossPipeline.toLocaleString('en-IN')}
          </p>
          <p className="text-[11px] text-slate-500 font-medium mt-1">Gross Pipeline Valuation</p>
        </div>
      </div>

      {/* AMAZON/FLIPKART PRESET QUICK CHIPS TOOLBAR */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
        <span className="text-xs font-bold text-slate-500 flex items-center gap-1 shrink-0 uppercase tracking-wider font-mono">
          <Zap size={13} className="text-emerald-500" /> Presets:
        </span>

        <button
          onClick={() => {
            setDriverAllocationFilter('assigned');
            setCurrentPage(1);
          }}
          className={`px-3 py-1.5 rounded-2xl text-xs font-extrabold transition-all shrink-0 cursor-pointer border ${
            driverAllocationFilter === 'assigned'
              ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
              : 'bg-white text-emerald-800 border-emerald-200 hover:bg-emerald-50'
          }`}
        >
          🚚 Assigned Chauffeurs ({allocatedDriversCount})
        </button>

        <button
          onClick={() => {
            setDriverAllocationFilter('unassigned');
            setCurrentPage(1);
          }}
          className={`px-3 py-1.5 rounded-2xl text-xs font-extrabold transition-all shrink-0 cursor-pointer border ${
            driverAllocationFilter === 'unassigned'
              ? 'bg-amber-600 text-white border-amber-600 shadow-sm'
              : 'bg-white text-amber-800 border-amber-200 hover:bg-amber-50'
          }`}
        >
          ⏳ Unassigned Chauffeurs
        </button>

        <button
          onClick={() => {
            setSelectedStatuses(['confirmed']);
            setCurrentPage(1);
          }}
          className={`px-3 py-1.5 rounded-2xl text-xs font-extrabold transition-all shrink-0 cursor-pointer border ${
            selectedStatuses.includes('confirmed') && selectedStatuses.length === 1
              ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
              : 'bg-white text-blue-800 border-blue-200 hover:bg-blue-50'
          }`}
        >
          ✅ Confirmed ({confirmedQuotes.length})
        </button>

        {hasActiveFilters && (
          <button
            onClick={handleResetFilters}
            className="px-3 py-1.5 rounded-2xl text-xs font-extrabold bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100 transition-all shrink-0 cursor-pointer"
          >
            ✕ Reset Filters
          </button>
        )}
      </div>

      {/* AMAZON/FLIPKART MULTI-FACET FILTER ENGINE */}
      <div className="bg-white rounded-3xl p-5 shadow-sm border border-slate-200/80 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-slate-100 pb-3">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" size={18} />
            <input
              type="text"
              placeholder="Search by Guest Name, Phone, or Proposal ID..."
              value={searchQuery}
              onChange={e => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full pl-11 pr-10 py-3 rounded-2xl border border-slate-200 text-xs sm:text-sm font-semibold focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 bg-slate-50/50 hover:bg-white text-slate-900 transition-all placeholder:text-slate-400"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 bg-slate-200/60 w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold"
              >
                ✕
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div className="relative">
              <select
                value={sortBy}
                onChange={e => setSortBy(e.target.value as any)}
                className="px-3.5 py-2.5 rounded-2xl border border-slate-200 text-xs font-black text-slate-800 bg-slate-50 hover:bg-slate-100 focus:outline-none focus:border-emerald-500 cursor-pointer appearance-none pr-8"
              >
                <option value="newest">📅 Newest First</option>
                <option value="oldest">🗓️ Oldest First</option>
                <option value="highest_val">💎 Highest Valuation</option>
                <option value="lowest_val">🏷️ Lowest Valuation</option>
              </select>
              <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" size={14} />
            </div>

            <button
              onClick={() => setShowFilterPanel(!showFilterPanel)}
              className={`px-4 py-2.5 rounded-2xl text-xs font-extrabold transition-all flex items-center gap-2 cursor-pointer border ${
                showFilterPanel || hasActiveFilters
                  ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                  : 'bg-slate-100 text-slate-800 hover:bg-slate-200 border-slate-200'
              }`}
            >
              <SlidersHorizontal size={15} />
              <span>Facets &amp; Filters</span>
            </button>
          </div>
        </div>

        {/* Expandable Facet Panel */}
        {showFilterPanel && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 p-4 rounded-2xl bg-slate-50/70 border border-slate-200/80 animate-fade-in text-xs">
            <div className="space-y-2">
              <span className="font-extrabold text-blue-950 uppercase tracking-wider font-mono block border-b border-slate-200 pb-1">
                Proposal Status
              </span>
              <div className="space-y-1.5 font-medium text-slate-700">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={selectedStatuses.includes('confirmed')}
                    onChange={() => toggleStatusFacet('confirmed')}
                    className="rounded text-emerald-600"
                  />
                  <span>✅ Confirmed ({confirmedQuotes.length})</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={selectedStatuses.includes('pending')}
                    onChange={() => toggleStatusFacet('pending')}
                    className="rounded text-emerald-600"
                  />
                  <span>⏳ Pending ({pendingQuotes.length})</span>
                </label>
              </div>
            </div>

            <div className="space-y-2">
              <span className="font-extrabold text-blue-950 uppercase tracking-wider font-mono block border-b border-slate-200 pb-1">
                Chauffeur Allocation
              </span>
              <div className="space-y-1.5 font-medium text-slate-700">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="driverFilter"
                    checked={driverAllocationFilter === 'all'}
                    onChange={() => setDriverAllocationFilter('all')}
                  />
                  <span>🌐 All Proposals</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="driverFilter"
                    checked={driverAllocationFilter === 'assigned'}
                    onChange={() => setDriverAllocationFilter('assigned')}
                  />
                  <span>🚚 Assigned Driver Only</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="driverFilter"
                    checked={driverAllocationFilter === 'unassigned'}
                    onChange={() => setDriverAllocationFilter('unassigned')}
                  />
                  <span>⏳ Unassigned Only</span>
                </label>
              </div>
            </div>

            <div className="space-y-2">
              <span className="font-extrabold text-blue-950 uppercase tracking-wider font-mono block border-b border-slate-200 pb-1">
                Valuation Range (₹)
              </span>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="number"
                  placeholder="Min ₹"
                  value={minValuation}
                  onChange={e => setMinValuation(e.target.value)}
                  className="px-2.5 py-1.5 rounded-xl border border-slate-200 bg-white text-xs"
                />
                <input
                  type="number"
                  placeholder="Max ₹"
                  value={maxValuation}
                  onChange={e => setMaxValuation(e.target.value)}
                  className="px-2.5 py-1.5 rounded-xl border border-slate-200 bg-white text-xs"
                />
              </div>
            </div>

            <div className="space-y-2">
              <span className="font-extrabold text-blue-950 uppercase tracking-wider font-mono block border-b border-slate-200 pb-1">
                Time Horizon
              </span>
              <select
                value={timeRange}
                onChange={e => setTimeRange(e.target.value as any)}
                className="w-full px-2.5 py-1.5 rounded-xl border border-slate-200 bg-white text-xs font-bold text-slate-800"
              >
                <option value="all">🗓️ All Time</option>
                <option value="today">☀️ Today</option>
                <option value="this_week">📅 This Week</option>
                <option value="this_month">📆 This Month</option>
                <option value="this_year">🏛️ This Year</option>
              </select>
            </div>
          </div>
        )}
      </div>

      {/* Master Resource Breakdown Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <div className="bg-white rounded-3xl p-4 shadow-sm border border-slate-200/80 text-center space-y-1">
          <span className="text-[10px] font-mono font-bold text-slate-400 uppercase block">Proposals</span>
          <span className="text-2xl font-black text-slate-900 block">{filteredQuotes.length}</span>
          <span className="text-[10px] font-bold text-emerald-600">{confirmedQuotes.length} Confirmed</span>
        </div>

        <div className="bg-white rounded-3xl p-4 shadow-sm border border-slate-200/80 text-center space-y-1">
          <span className="text-[10px] font-mono font-bold text-slate-400 uppercase block">Web Leads</span>
          <span className="text-2xl font-black text-slate-900 block">{bookings.length}</span>
          <span className="text-[10px] font-bold text-blue-600">Online Enquiries</span>
        </div>

        <div className="bg-white rounded-3xl p-4 shadow-sm border border-slate-200/80 text-center space-y-1">
          <span className="text-[10px] font-mono font-bold text-slate-400 uppercase block">Vehicles</span>
          <span className="text-2xl font-black text-slate-900 block">{totalVehiclesCount}</span>
          <span className="text-[10px] font-bold text-teal-600">AC Fleet Capacity</span>
        </div>

        <div className="bg-white rounded-3xl p-4 shadow-sm border border-slate-200/80 text-center space-y-1">
          <span className="text-[10px] font-mono font-bold text-slate-400 uppercase block">Chauffeurs</span>
          <span className="text-2xl font-black text-slate-900 block">{totalDriversCount}</span>
          <span className="text-[10px] font-bold text-emerald-600">{allocatedDriversCount} Assigned</span>
        </div>

        <div className="bg-white rounded-3xl p-4 shadow-sm border border-slate-200/80 text-center space-y-1">
          <span className="text-[10px] font-mono font-bold text-slate-400 uppercase block">Hotels</span>
          <span className="text-2xl font-black text-slate-900 block">{hotels.length}</span>
          <span className="text-[10px] font-bold text-amber-600">Mapped Partners</span>
        </div>

        <div className="bg-white rounded-3xl p-4 shadow-sm border border-slate-200/80 text-center space-y-1">
          <span className="text-[10px] font-mono font-bold text-slate-400 uppercase block">Spots</span>
          <span className="text-2xl font-black text-slate-900 block">{locations.length}</span>
          <span className="text-[10px] font-bold text-indigo-600">Odisha Circuit</span>
        </div>
      </div>

      {/* GRAPHICAL REPRESENTATIONS SUITE */}
      <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200/80 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div>
            <h2 className="text-base font-extrabold text-blue-950 flex items-center gap-2">
              <PieChart className="text-teal-600" size={18} /> Ecosystem Graphical Analytics
            </h2>
            <p className="text-xs text-slate-500">Visual representations of resource weight, fleet allocation, and volume trends</p>
          </div>

          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-2xl shrink-0 overflow-x-auto">
            <button
              onClick={() => setActiveGraphicView('resource')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                activeGraphicView === 'resource' ? 'bg-white text-emerald-950 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <PieChart size={13} /> Resource Weight Donut
            </button>

            <button
              onClick={() => setActiveGraphicView('fleet')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                activeGraphicView === 'fleet' ? 'bg-white text-emerald-950 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Truck size={13} /> Fleet &amp; Drivers
            </button>

            <button
              onClick={() => setActiveGraphicView('volume')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                activeGraphicView === 'volume' ? 'bg-white text-emerald-950 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <BarChart3 size={13} /> Volume Heatmap
            </button>
          </div>
        </div>

        {/* View 1: Multi-Segment Resource Weight Donut */}
        {activeGraphicView === 'resource' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
            <div className="flex flex-col items-center justify-center p-4 bg-slate-50/50 rounded-2xl border border-slate-100 relative">
              <svg viewBox="0 0 100 100" className="w-52 h-52 -rotate-90">
                {(() => {
                  const totalSum = (filteredQuotes.length + bookings.length + totalVehiclesCount + totalDriversCount + hotels.length + locations.length) || 1;

                  const pQ = (filteredQuotes.length / totalSum) * 220;
                  const pB = (bookings.length / totalSum) * 220;
                  const pV = (totalVehiclesCount / totalSum) * 220;
                  const pD = (totalDriversCount / totalSum) * 220;
                  const pH = (hotels.length / totalSum) * 220;
                  const pL = (locations.length / totalSum) * 220;

                  let off = 0;
                  const segs = [
                    { len: pQ, color: '#3b82f6' },
                    { len: pB, color: '#6366f1' },
                    { len: pV, color: '#0d9488' },
                    { len: pD, color: '#10b981' },
                    { len: pH, color: '#f59e0b' },
                    { len: pL, color: '#8b5cf6' }
                  ];

                  return segs.map((s, idx) => {
                    const currentOff = off;
                    off += s.len;
                    return (
                      <circle
                        key={idx}
                        cx="50"
                        cy="50"
                        r="35"
                        fill="transparent"
                        stroke={s.color}
                        strokeWidth="10"
                        strokeDasharray={`${s.len} 220`}
                        strokeDashoffset={`-${currentOff}`}
                      />
                    );
                  });
                })()}
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <span className="text-xl font-black text-slate-900">100%</span>
                <span className="text-[10px] font-mono uppercase text-slate-400 font-bold">Ecosystem</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3.5 rounded-2xl bg-blue-50/70 border border-blue-100 flex items-center justify-between">
                <span className="font-bold text-blue-900 flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-blue-500" /> Proposals
                </span>
                <span className="font-black text-blue-950">{filteredQuotes.length}</span>
              </div>

              <div className="p-3.5 rounded-2xl bg-indigo-50/70 border border-indigo-100 flex items-center justify-between">
                <span className="font-bold text-indigo-900 flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-indigo-500" /> Web Leads
                </span>
                <span className="font-black text-indigo-950">{bookings.length}</span>
              </div>

              <div className="p-3.5 rounded-2xl bg-teal-50/70 border border-teal-100 flex items-center justify-between">
                <span className="font-bold text-teal-900 flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-teal-500" /> AC Vehicles
                </span>
                <span className="font-black text-teal-950">{totalVehiclesCount}</span>
              </div>

              <div className="p-3.5 rounded-2xl bg-emerald-50/70 border border-emerald-100 flex items-center justify-between">
                <span className="font-bold text-emerald-900 flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" /> Chauffeurs
                </span>
                <span className="font-black text-emerald-950">{totalDriversCount}</span>
              </div>

              <div className="p-3.5 rounded-2xl bg-amber-50/70 border border-amber-100 flex items-center justify-between">
                <span className="font-bold text-amber-900 flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-500" /> Hotels
                </span>
                <span className="font-black text-amber-950">{hotels.length}</span>
              </div>

              <div className="p-3.5 rounded-2xl bg-purple-50/70 border border-purple-100 flex items-center justify-between">
                <span className="font-bold text-purple-900 flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-purple-500" /> Destinations
                </span>
                <span className="font-black text-purple-950">{locations.length}</span>
              </div>
            </div>
          </div>
        )}

        {/* View 2: Fleet & Drivers */}
        {activeGraphicView === 'fleet' && (
          <div className="space-y-4">
            <div className="p-5 rounded-3xl bg-slate-50 border border-slate-200/80 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-extrabold text-blue-950 flex items-center gap-2">
                    <Truck size={16} className="text-emerald-600" /> Chauffeur Allocation Rate
                  </h3>
                  <p className="text-xs text-slate-500">{allocatedDriversCount} of {totalDriversCount} Chauffeurs assigned to active proposals</p>
                </div>
                <span className="text-xl font-black text-emerald-700 font-mono">{chauffeurAllocationRate}%</span>
              </div>

              <div className="w-full bg-slate-200 h-3.5 rounded-full overflow-hidden">
                <div className="bg-gradient-to-r from-emerald-500 to-teal-500 h-full rounded-full transition-all duration-500" style={{ width: `${chauffeurAllocationRate}%` }} />
              </div>
            </div>
          </div>
        )}

        {/* View 3: Volume Heatmap */}
        {activeGraphicView === 'volume' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between text-xs text-slate-500 font-medium">
              <span className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-md bg-blue-600 inline-block" /> Proposals Created
                <span className="w-3 h-3 rounded-md bg-indigo-500 inline-block ml-3" /> Web Leads
              </span>
              <span>Year {new Date().getFullYear()} Volume Comparison</span>
            </div>

            <div className="h-64 w-full bg-slate-50/60 rounded-2xl border border-slate-100 p-4 flex items-end justify-between gap-2 overflow-x-auto">
              {volumeTrend.data.map((d, i) => {
                const qH = Math.max(8, Math.round((d.quotesCount / volumeTrend.maxVal) * 180));
                const bH = Math.max(8, Math.round((d.bookingsCount / volumeTrend.maxVal) * 180));

                return (
                  <div key={i} className="flex-1 min-w-[36px] flex flex-col items-center gap-2 group relative">
                    <div className="w-full flex items-end justify-center gap-1 h-[190px] px-1">
                      <div style={{ height: `${qH}px` }} className="w-1/2 bg-blue-500/80 group-hover:bg-blue-600 rounded-t-lg transition-all" />
                      <div style={{ height: `${bH}px` }} className="w-1/2 bg-indigo-500/80 group-hover:bg-indigo-600 rounded-t-lg transition-all" />
                    </div>
                    <span className="text-[11px] font-mono font-bold text-slate-600">{d.month}</span>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* BATCH ACTIONS TOOLBAR */}
      {selectedRecordIds.length > 0 && (
        <div className="bg-slate-900 text-white rounded-2xl p-4 shadow-2xl flex items-center justify-between animate-fade-in border border-slate-700">
          <div className="flex items-center gap-3">
            <span className="px-2.5 py-1 bg-emerald-500 text-white font-black text-xs rounded-lg font-mono">
              {selectedRecordIds.length} Selected
            </span>
            <span className="text-xs text-slate-300 font-medium hidden sm:inline">Batch actions applied to selected master ecosystem records</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => handleExportMasterCSV(true)}
              className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold uppercase transition-all flex items-center gap-1.5 cursor-pointer"
            >
              <FileSpreadsheet size={14} /> Export Selected CSV
            </button>

            <button
              onClick={() => setSelectedRecordIds([])}
              className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-bold transition-all cursor-pointer"
            >
              Deselect All
            </button>
          </div>
        </div>
      )}

      {/* MASTER ECOSYSTEM AUDIT LEDGER TABLE */}
      <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200/80 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
          <div>
            <h2 className="text-base font-extrabold text-blue-950">Master Ecosystem Records Ledger</h2>
            <p className="text-xs text-slate-500">Filterable audit table with chauffeur assignment indicators</p>
          </div>

          <div className="flex items-center gap-3">
            <span className="px-3 py-1 bg-slate-100 rounded-full text-xs font-bold text-slate-700 font-mono">
              Showing {filteredQuotes.length ? (currentPage - 1) * itemsPerPage + 1 : 0}-{Math.min(currentPage * itemsPerPage, filteredQuotes.length)} of {filteredQuotes.length} Records
            </span>

            <select
              value={itemsPerPage}
              onChange={e => {
                setItemsPerPage(Number(e.target.value));
                setCurrentPage(1);
              }}
              className="px-2.5 py-1 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 bg-slate-50 cursor-pointer"
            >
              <option value={10}>10 / page</option>
              <option value={25}>25 / page</option>
              <option value={50}>50 / page</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-slate-50 text-slate-500 font-mono font-black uppercase border-b border-slate-200">
                <th className="p-3 w-10">
                  <button onClick={toggleSelectAll} className="cursor-pointer text-slate-600 hover:text-slate-900">
                    {selectedRecordIds.length === paginatedQuotes.length && paginatedQuotes.length > 0 ? (
                      <CheckSquare size={16} className="text-emerald-600" />
                    ) : (
                      <Square size={16} />
                    )}
                  </button>
                </th>
                <th className="p-3">Proposal ID</th>
                <th className="p-3">Guest Details</th>
                <th className="p-3">Service Type</th>
                <th className="p-3">Chauffeur Status</th>
                <th className="p-3">Status</th>
                <th className="p-3 text-right">Valuation</th>
                <th className="p-3 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {paginatedQuotes.length === 0 ? (
                <tr>
                  <td colSpan={8} className="text-center p-8 text-slate-400 font-medium">
                    No records found matching the filter criteria.
                  </td>
                </tr>
              ) : (
                paginatedQuotes.map((q, i) => {
                  const normStatus = getNormalizedStatus(q.status);
                  const rate = calcRate(q);
                  const isSelected = selectedRecordIds.includes(q.id);

                  return (
                    <tr key={i} className={`hover:bg-slate-50 transition-colors ${isSelected ? 'bg-emerald-50/50' : ''}`}>
                      <td className="p-3" onClick={e => e.stopPropagation()}>
                        <button onClick={() => toggleSelectRecord(q.id)} className="cursor-pointer">
                          {isSelected ? <CheckSquare size={16} className="text-emerald-600" /> : <Square size={16} className="text-slate-400" />}
                        </button>
                      </td>

                      <td className="p-3 font-mono font-bold text-blue-950">
                        {q.id || `QT-${i+1}`}
                      </td>

                      <td className="p-3">
                        <span className="font-bold text-slate-900 block">{q.guestName || 'Guest'}</span>
                        <span className="text-[10px] text-slate-500 block">{q.guestPhone || ''}</span>
                      </td>

                      <td className="p-3">
                        <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-slate-100 text-slate-700">
                          {q.quotationType || 'E-Tour'}
                        </span>
                      </td>

                      <td className="p-3">
                        {q.driverId ? (
                          <span className="px-2 py-0.5 rounded-md text-[10px] font-extrabold bg-emerald-50 text-emerald-700 border border-emerald-200">
                            🚚 Assigned
                          </span>
                        ) : (
                          <span className="text-[10px] text-slate-400 italic">Unassigned</span>
                        )}
                      </td>

                      <td className="p-3">
                        {normStatus === 'confirmed' && (
                          <span className="px-2.5 py-1 rounded-full text-[10px] font-black bg-emerald-100 text-emerald-800 border border-emerald-200">
                            ✅ Confirmed
                          </span>
                        )}
                        {normStatus === 'pending' && (
                          <span className="px-2.5 py-1 rounded-full text-[10px] font-black bg-amber-100 text-amber-800 border border-amber-200">
                            ⏳ Pending
                          </span>
                        )}
                        {normStatus === 'cancelled' && (
                          <span className="px-2.5 py-1 rounded-full text-[10px] font-black bg-rose-100 text-rose-800 border border-rose-200">
                            ❌ Cancelled
                          </span>
                        )}
                      </td>

                      <td className="p-3 text-right font-black text-slate-900 font-mono text-sm">
                        ₹{rate.toLocaleString('en-IN')}
                      </td>

                      <td className="p-3 text-center">
                        <button
                          onClick={() => setSelectedRecordDetail(q)}
                          className="p-1.5 rounded-xl bg-slate-100 hover:bg-emerald-600 hover:text-white text-slate-600 transition-all cursor-pointer inline-flex items-center gap-1 text-[11px] font-bold"
                        >
                          <Eye size={14} /> View
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* E-Commerce Pagination Navigation Footer */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-slate-100 pt-3 text-xs">
            <span className="text-slate-500 font-medium">Page {currentPage} of {totalPages}</span>

            <div className="flex items-center gap-1.5">
              <button
                disabled={currentPage === 1}
                onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                className="px-3 py-1.5 rounded-xl border border-slate-200 bg-white text-slate-700 font-bold hover:bg-slate-50 disabled:opacity-40 cursor-pointer flex items-center gap-1"
              >
                <ChevronLeft size={14} /> Prev
              </button>

              {Array.from({ length: totalPages }, (_, idx) => idx + 1).slice(
                Math.max(0, currentPage - 3),
                Math.min(totalPages, currentPage + 2)
              ).map(page => (
                <button
                  key={page}
                  onClick={() => setCurrentPage(page)}
                  className={`w-8 h-8 rounded-xl text-xs font-bold cursor-pointer ${
                    currentPage === page
                      ? 'bg-emerald-600 text-white shadow-xs'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {page}
                </button>
              ))}

              <button
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                className="px-3 py-1.5 rounded-xl border border-slate-200 bg-white text-slate-700 font-bold hover:bg-slate-50 disabled:opacity-40 cursor-pointer flex items-center gap-1"
              >
                Next <ChevronRight size={14} />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* DETAIL SLIDE-OVER DRAWER MODAL */}
      {selectedRecordDetail && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex justify-end animate-fade-in">
          <div className="bg-white w-full max-w-xl h-full shadow-2xl overflow-y-auto p-6 space-y-6 flex flex-col justify-between">
            <div className="space-y-6">
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <div>
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-emerald-100 text-emerald-800 uppercase">
                    Ecosystem Audit Record
                  </span>
                  <h2 className="text-xl font-black text-blue-950 mt-1">{selectedRecordDetail.id || 'QT-PROPOSAL'}</h2>
                </div>

                <button
                  onClick={() => setSelectedRecordDetail(null)}
                  className="w-8 h-8 rounded-full bg-slate-100 text-slate-500 hover:bg-slate-200 hover:text-slate-900 flex items-center justify-center font-bold text-sm cursor-pointer"
                >
                  ✕
                </button>
              </div>

              <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200/80 space-y-3 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-500">Guest Name</span>
                  <span className="font-black text-slate-900">{selectedRecordDetail.guestName || 'Guest'}</span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-500">Phone / Contact</span>
                  <span className="font-mono font-bold text-blue-900">{selectedRecordDetail.guestPhone || 'N/A'}</span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-500">Service Category</span>
                  <span className="px-2 py-0.5 bg-slate-200 text-slate-800 font-bold rounded-md">
                    {selectedRecordDetail.quotationType || 'E-Tour'}
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-500">Chauffeur Status</span>
                  <span>
                    {selectedRecordDetail.driverId ? (
                      <span className="px-2 py-0.5 rounded-md font-extrabold bg-emerald-100 text-emerald-800">
                        🚚 Assigned Driver
                      </span>
                    ) : (
                      <span className="text-slate-400 italic">Unassigned</span>
                    )}
                  </span>
                </div>
              </div>

              <div className="bg-gradient-to-br from-emerald-50 to-teal-50 rounded-2xl p-4 border border-emerald-200 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-emerald-900">Total Valuation</span>
                  <span className="text-xl font-black text-emerald-950 font-mono">
                    ₹{calcRate(selectedRecordDetail).toLocaleString('en-IN')}
                  </span>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100">
              <button
                onClick={() => setSelectedRecordDetail(null)}
                className="w-full py-3 bg-slate-900 hover:bg-slate-800 text-white rounded-2xl text-xs font-bold uppercase tracking-wider transition-all shadow-md cursor-pointer"
              >
                Close Drawer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
