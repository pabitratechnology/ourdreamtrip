import React, { useState, useRef, useMemo } from 'react';
import { 
  FileSpreadsheet, FileText, RefreshCw, Search, ChevronDown, 
  TrendingUp, DollarSign, Award, Percent, Users, Calendar,
  PieChart, BarChart3, CheckCircle2, Clock, XCircle, Sparkles, Filter,
  SlidersHorizontal, X, ArrowUpDown, ChevronLeft, ChevronRight, CheckSquare, Square,
  Eye, Zap, ShieldCheck, Tag, Target, ChevronRight as ArrowRight
} from 'lucide-react';
import { toast } from 'sonner';
import html2canvas from 'html2canvas-pro';
import jsPDF from 'jspdf';
import { QuotationItem, Booking, User } from './types';
import { useAuth } from '../../context/AuthContext';

interface SalesAnalyticsProps {
  quotations: QuotationItem[];
  bookings: Booking[];
  users: User[];
}

export const SalesAnalytics: React.FC<SalesAnalyticsProps> = ({
  quotations,
  bookings,
  users
}) => {
  const { user } = useAuth();
  const isSubAdmin = user?.role === 'subadmin';
  const printRef = useRef<HTMLDivElement>(null);
  
  // E-Commerce Filter States
  const [searchQuery, setSearchQuery] = useState('');
  const [timeRange, setTimeRange] = useState<'all' | 'today' | 'this_week' | 'this_month' | 'this_year'>('all');
  const [selectedStatuses, setSelectedStatuses] = useState<string[]>([]);
  const [selectedTypes, setSelectedTypes] = useState<string[]>([]);
  const [selectedReps, setSelectedReps] = useState<string[]>([]);
  const [minValuation, setMinValuation] = useState<string>('');
  const [maxValuation, setMaxValuation] = useState<string>('');
  const [sortBy, setSortBy] = useState<'newest' | 'oldest' | 'highest_val' | 'lowest_val' | 'highest_advance'>('newest');
  
  // UI & Interactive Drawer States
  const [showFilterDrawer, setShowFilterDrawer] = useState(false);
  const [activeChartView, setActiveChartView] = useState<'trend' | 'status' | 'category' | 'officer'>('trend');
  const [selectedQuoteDetail, setSelectedQuoteDetail] = useState<QuotationItem | null>(null);
  const [selectedQuoteIds, setSelectedQuoteIds] = useState<string[]>([]);
  const [downloadingPdf, setDownloadingPdf] = useState(false);

  // E-Commerce Pagination States
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  // Monthly Goal Target (e.g. ₹5,00,000 default target)
  const [monthlyTarget, setMonthlyTarget] = useState(500000);

  // Helper: Calculate total revenue from quotation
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

  // Helper: Get sales rep name (handles known & dynamic reps)
  const getRepName = (q: QuotationItem): string => {
    const rep = (q.representative || '').toLowerCase();
    const created = ((q as any).createdBy || '').toLowerCase();
    if (rep.includes('balaram') || rep.includes('sidyanta') || created.includes('balaram')) return 'Our Dream Trip Desk';
    if (rep.includes('bandana') || rep.includes('sahoo') || created.includes('bandana')) return 'Odisha Heritage Desk';
    if (rep.includes('bijaylaxmi') || created.includes('bijaylaxmi')) return 'Fleet & Concierge Desk';
    const rawRep = (q.representative || '').trim();
    if (rawRep && rawRep.toLowerCase() !== 'main admin' && rawRep.toLowerCase() !== 'admin') {
      return rawRep;
    }
    return 'Main Admin';
  };

  // Role-Scoped Quotations: Representatives ONLY see their own created/assigned quotations; Main Admin sees ALL
  const roleScopedQuotes = useMemo(() => {
    if (!isSubAdmin) return quotations;
    const userEmail = (user?.email || '').toLowerCase().trim();
    const userName = (user?.name || '').toLowerCase().trim();
    return quotations.filter(q => {
      const rep = (q.representative || '').toLowerCase();
      const created = ((q as any).createdBy || '').toLowerCase();
      if (userEmail.includes('balaram')) {
        return rep.includes('balaram') || rep.includes('sidyanta') || rep.includes('panda') || rep.includes('sid') || created.includes('balaram');
      }
      if (userEmail.includes('bandana')) {
        return rep.includes('bandana') || rep.includes('sahoo') || created.includes('bandana');
      }
      if (userEmail.includes('bijaylaxmi')) {
        return rep.includes('bijaylaxmi') || created.includes('bijaylaxmi');
      }
      return Boolean(
        (userEmail && (created === userEmail || created.includes(userEmail) || rep.includes(userEmail))) ||
        (userName && (rep.includes(userName) || created.includes(userName)))
      );
    });
  }, [quotations, isSubAdmin, user]);

  // Dynamic list of all representatives
  const allRepNames = useMemo(() => {
    const set = new Set<string>(['Main Admin', 'Our Dream Trip Desk', 'Odisha Heritage Desk', 'Fleet & Concierge Desk']);
    roleScopedQuotes.forEach(q => set.add(getRepName(q)));
    users.filter(u => u.role === 'subadmin' && u.name).forEach(u => {
      const l = u.name.toLowerCase();
      if (l.includes('balaram')) set.add('Our Dream Trip Desk');
      else if (l.includes('bandana')) set.add('Odisha Heritage Desk');
      else if (l.includes('bijaylaxmi')) set.add('Fleet & Concierge Desk');
      else set.add(u.name);
    });
    return Array.from(set);
  }, [roleScopedQuotes, users]);

  // Standardize Status
  const getNormalizedStatus = (status: string): 'confirmed' | 'pending' | 'cancelled' => {
    const s = (status || '').toLowerCase();
    if (s.includes('confirm') || s.includes('paid') || s.includes('advance') || s.includes('sent') || s.includes('complet')) return 'confirmed';
    if (s.includes('cancel') || s.includes('reject')) return 'cancelled';
    return 'pending';
  };

  // Facet Item Counts (Computed across role-scoped dataset)
  const facetCounts = useMemo(() => {
    let confirmed = 0, pending = 0, cancelled = 0;
    let etour = 0, ecab = 0;
    const repCounts: Record<string, number> = {};

    roleScopedQuotes.forEach(q => {
      const st = getNormalizedStatus(q.status);
      if (st === 'confirmed') confirmed++;
      else if (st === 'pending') pending++;
      else if (st === 'cancelled') cancelled++;

      const type = q.quotationType || 'E-Tour';
      if (type === 'E-Tour') etour++;
      else if (type === 'E-Cab') ecab++;

      const rep = getRepName(q);
      repCounts[rep] = (repCounts[rep] || 0) + 1;
    });

    return {
      status: { confirmed, pending, cancelled },
      type: { etour, ecab },
      repCounts
    };
  }, [roleScopedQuotes]);

  // Filtered & Sorted Quotations
  const filteredQuotes = useMemo(() => {
    return roleScopedQuotes.filter(q => {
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

      // Status Multi-select Facet
      if (selectedStatuses.length > 0) {
        const normSt = getNormalizedStatus(q.status);
        if (!selectedStatuses.includes(normSt)) return false;
      }

      // Type Multi-select Facet
      if (selectedTypes.length > 0) {
        const qType = q.quotationType || 'E-Tour';
        if (!selectedTypes.includes(qType)) return false;
      }

      // Rep Multi-select Facet
      if (selectedReps.length > 0) {
        const repName = getRepName(q);
        if (!selectedReps.includes(repName)) return false;
      }

      // Min/Max Valuation Filter
      const rate = calcRate(q);
      if (minValuation !== '' && rate < Number(minValuation)) return false;
      if (maxValuation !== '' && rate > Number(maxValuation)) return false;

      // Search Query
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        const guestName = (q.guestName || '').toLowerCase();
        const phone = (q.guestPhone || '').toLowerCase();
        const qId = (q.id || '').toLowerCase();
        if (!guestName.includes(query) && !phone.includes(query) && !qId.includes(query)) return false;
      }

      return true;
    }).sort((a, b) => {
      const dateA = new Date(a.createdAt || Date.now()).getTime();
      const dateB = new Date(b.createdAt || Date.now()).getTime();
      const valA = calcRate(a);
      const valB = calcRate(b);
      const advA = Number(a.advancePaid) || 0;
      const advB = Number(b.advancePaid) || 0;

      if (sortBy === 'newest') return dateB - dateA;
      if (sortBy === 'oldest') return dateA - dateB;
      if (sortBy === 'highest_val') return valB - valA;
      if (sortBy === 'lowest_val') return valA - valB;
      if (sortBy === 'highest_advance') return advB - advA;
      return 0;
    });
  }, [roleScopedQuotes, timeRange, selectedStatuses, selectedTypes, selectedReps, minValuation, maxValuation, searchQuery, sortBy]);

  // Paginated Proposals
  const paginatedQuotes = useMemo(() => {
    const startIdx = (currentPage - 1) * itemsPerPage;
    return filteredQuotes.slice(startIdx, startIdx + itemsPerPage);
  }, [filteredQuotes, currentPage, itemsPerPage]);

  const totalPages = Math.ceil(filteredQuotes.length / itemsPerPage) || 1;

  // Key Aggregates
  const totalValuation = useMemo(() => filteredQuotes.reduce((sum, q) => sum + calcRate(q), 0), [filteredQuotes]);
  const confirmedQuotes = useMemo(() => filteredQuotes.filter(q => getNormalizedStatus(q.status) === 'confirmed'), [filteredQuotes]);
  const pendingQuotes = useMemo(() => filteredQuotes.filter(q => getNormalizedStatus(q.status) === 'pending'), [filteredQuotes]);
  const cancelledQuotes = useMemo(() => filteredQuotes.filter(q => getNormalizedStatus(q.status) === 'cancelled'), [filteredQuotes]);

  const confirmedRevenue = useMemo(() => confirmedQuotes.reduce((sum, q) => sum + calcRate(q), 0), [confirmedQuotes]);
  const pendingRevenue = useMemo(() => pendingQuotes.reduce((sum, q) => sum + calcRate(q), 0), [pendingQuotes]);
  const totalAdvancePaid = useMemo(() => filteredQuotes.reduce((sum, q) => sum + (Number(q.advancePaid) || 0), 0), [filteredQuotes]);

  // Conversion & Target Progress
  const conversionRate = useMemo(() => {
    if (filteredQuotes.length === 0) return 0;
    return Math.round((confirmedQuotes.length / filteredQuotes.length) * 100);
  }, [filteredQuotes, confirmedQuotes]);

  const targetAchievedPct = useMemo(() => {
    if (monthlyTarget <= 0) return 0;
    return Math.min(100, Math.round((confirmedRevenue / monthlyTarget) * 100));
  }, [confirmedRevenue, monthlyTarget]);

  // Officer Leaderboard & Advanced Performance Matrix
  const repStats = useMemo(() => {
    const totalConfirmedRevAll = confirmedRevenue || 1;
    return allRepNames.map(repName => {
      const repQuotes = filteredQuotes.filter(q => getRepName(q) === repName);
      const repConfirmed = repQuotes.filter(q => getNormalizedStatus(q.status) === 'confirmed');
      const repPending = repQuotes.filter(q => getNormalizedStatus(q.status) === 'pending');
      const repCancelled = repQuotes.filter(q => getNormalizedStatus(q.status) === 'cancelled');
      const repPipeline = repQuotes.reduce((acc, q) => acc + calcRate(q), 0);
      const repRev = repConfirmed.reduce((acc, q) => acc + calcRate(q), 0);
      const repAdvance = repQuotes.reduce((acc, q) => acc + (Number(q.advancePaid) || 0), 0);
      const repConv = repQuotes.length > 0 ? Math.round((repConfirmed.length / repQuotes.length) * 100) : 0;
      const avgTicket = repConfirmed.length > 0 ? Math.round(repRev / repConfirmed.length) : 0;
      const sharePct = Math.round((repRev / totalConfirmedRevAll) * 100);
      return {
        name: repName,
        totalQuotes: repQuotes.length,
        confirmedCount: repConfirmed.length,
        pendingCount: repPending.length,
        cancelledCount: repCancelled.length,
        pipeline: repPipeline,
        revenue: repRev,
        advance: repAdvance,
        conversion: repConv,
        avgTicket,
        sharePct,
      };
    })
      .filter(r => !isSubAdmin || r.totalQuotes > 0)
      .sort((a, b) => b.revenue - a.revenue || b.totalQuotes - a.totalQuotes);
  }, [filteredQuotes, allRepNames, confirmedRevenue, isSubAdmin]);

  // Category Split
  const categoryStats = useMemo(() => {
    const etour = filteredQuotes.filter(q => (q.quotationType || 'E-Tour') === 'E-Tour');
    const ecab = filteredQuotes.filter(q => q.quotationType === 'E-Cab');
    
    const etourRev = etour.reduce((sum, q) => sum + calcRate(q), 0);
    const ecabRev = ecab.reduce((sum, q) => sum + calcRate(q), 0);
    
    return {
      etour: { count: etour.length, revenue: etourRev, percent: totalValuation > 0 ? Math.round((etourRev / totalValuation) * 100) : 0 },
      ecab: { count: ecab.length, revenue: ecabRev, percent: totalValuation > 0 ? Math.round((ecabRev / totalValuation) * 100) : 0 }
    };
  }, [filteredQuotes, totalValuation]);

  // Monthly Trend Data
  const trendData = useMemo(() => {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const currentYear = new Date().getFullYear();
    
    const monthlyData = months.map((month, idx) => {
      const quotesInMonth = filteredQuotes.filter(q => {
        const d = new Date(q.createdAt || Date.now());
        return d.getMonth() === idx && d.getFullYear() === currentYear;
      });
      
      const valuation = quotesInMonth.reduce((sum, q) => sum + calcRate(q), 0);
      const confirmed = quotesInMonth.filter(q => getNormalizedStatus(q.status) === 'confirmed')
        .reduce((sum, q) => sum + calcRate(q), 0);
        
      return { month, count: quotesInMonth.length, valuation, confirmed };
    });

    const maxValuation = Math.max(...monthlyData.map(d => d.valuation), 10000);
    return { monthlyData, maxValuation };
  }, [filteredQuotes]);

  // Toggle Facet Helpers
  const toggleStatusFacet = (st: string) => {
    setSelectedStatuses(prev => prev.includes(st) ? prev.filter(x => x !== st) : [...prev, st]);
    setCurrentPage(1);
  };

  const toggleTypeFacet = (tp: string) => {
    setSelectedTypes(prev => prev.includes(tp) ? prev.filter(x => x !== tp) : [...prev, tp]);
    setCurrentPage(1);
  };

  const toggleRepFacet = (rp: string) => {
    setSelectedReps(prev => prev.includes(rp) ? prev.filter(x => x !== rp) : [...prev, rp]);
    setCurrentPage(1);
  };

  // Clear All Filters
  const handleClearAllFilters = () => {
    setSearchQuery('');
    setTimeRange('all');
    setSelectedStatuses([]);
    setSelectedTypes([]);
    setSelectedReps([]);
    setMinValuation('');
    setMaxValuation('');
    setSortBy('newest');
    setCurrentPage(1);
    toast.info('All filters cleared!');
  };

  // Batch Selection Toggle
  const toggleSelectAll = () => {
    if (selectedQuoteIds.length === paginatedQuotes.length) {
      setSelectedQuoteIds([]);
    } else {
      setSelectedQuoteIds(paginatedQuotes.map(q => q.id));
    }
  };

  const toggleSelectQuote = (id: string) => {
    setSelectedQuoteIds(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
  };

  // Export CSV
  const handleExportCSV = (selectedOnly = false) => {
    const list = selectedOnly ? filteredQuotes.filter(q => selectedQuoteIds.includes(q.id)) : filteredQuotes;
    if (list.length === 0) {
      toast.error('No proposals selected to export!');
      return;
    }

    const headers = ['Quotation ID', 'Guest Name', 'Phone', 'Type', 'Representative', 'Status', 'Advance (INR)', 'Total Value (INR)'];
    const rows = list.map(q => [
      `"${q.id || ''}"`,
      `"${q.guestName || 'Guest'}"`,
      `"${q.guestPhone || ''}"`,
      `"${q.quotationType || 'E-Tour'}"`,
      `"${getRepName(q)}"`,
      `"${q.status || 'pending'}"`,
      `"${q.advancePaid || 0}"`,
      `"${calcRate(q)}"`
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Sales_Analytics_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success(`Exported ${list.length} proposal records to CSV!`);
  };

  // Export PDF
  const handleExportPDF = async () => {
    if (!printRef.current) return;
    setDownloadingPdf(true);
    toast.info('Generating Sales Analytics PDF Report...');
    try {
      const canvas = await html2canvas(printRef.current, { scale: 2, useCORS: true, logging: false });
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
      const imgWidth = 210;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      pdf.addImage(imgData, 'PNG', 0, 0, imgWidth, imgHeight);
      pdf.save(`Sales_Analytics_${new Date().toISOString().split('T')[0]}.pdf`);
      toast.success('Sales Report PDF downloaded successfully!');
    } catch (e) {
      toast.error('Failed to generate PDF Report.');
    } finally {
      setDownloadingPdf(false);
    }
  };

  const hasActiveFilters = searchQuery || timeRange !== 'all' || selectedStatuses.length > 0 || selectedTypes.length > 0 || selectedReps.length > 0 || minValuation || maxValuation;

  return (
    <div className="space-y-6 animate-fade-in" ref={printRef}>
      {/* Top Banner Header & Action Toolbar */}
      <div className="bg-gradient-to-r from-blue-900 via-indigo-950 to-slate-900 rounded-3xl p-6 text-white shadow-xl relative overflow-hidden flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="relative z-10 space-y-1">
          <div className="flex items-center gap-2">
            <span className="px-3 py-1 bg-blue-500/20 backdrop-blur-md border border-blue-400/30 rounded-full text-xs font-mono font-bold text-blue-300 uppercase tracking-widest flex items-center gap-1.5">
              <TrendingUp size={12} className="text-blue-400" /> Flipkart/Amazon-Grade Analytics
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white flex items-center gap-2">
            Sales Analytics &amp; Revenue Intelligence 📈
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 font-medium">
            Multi-faceted e-commerce filters, real-time conversion meters, valuation sliders, and rep performance audits.
          </p>
        </div>

        <div className="relative z-10 flex items-center gap-2 shrink-0">
          <button
            onClick={() => handleExportCSV(false)}
            className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-2xl text-xs font-bold uppercase tracking-wider transition-all shadow-lg flex items-center gap-2 cursor-pointer active:scale-95 border border-emerald-400/30"
          >
            <FileSpreadsheet size={15} /> Export CSV
          </button>
          <button
            onClick={handleExportPDF}
            disabled={downloadingPdf}
            className="px-4 py-2.5 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white rounded-2xl text-xs font-bold uppercase tracking-wider transition-all shadow-lg flex items-center gap-2 cursor-pointer active:scale-95 border border-orange-400/30 disabled:opacity-50"
          >
            {downloadingPdf ? <RefreshCw className="animate-spin" size={15} /> : <FileText size={15} />}
            <span>{downloadingPdf ? 'Generating...' : 'Export PDF'}</span>
          </button>
        </div>

        <div className="absolute -right-10 -bottom-10 w-48 h-48 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />
      </div>

      {/* Target Revenue Progress Meter */}
      <div className="bg-gradient-to-r from-slate-900 via-blue-950 to-indigo-950 rounded-3xl p-5 text-white shadow-lg space-y-3 border border-blue-900/50">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Target size={18} className="text-amber-400" />
            <h2 className="text-sm font-extrabold">Monthly Confirmed Revenue Goal Target</h2>
          </div>
          <div className="flex items-center gap-3 text-xs font-mono">
            <span className="text-slate-300">Achieved: <strong className="text-emerald-400">₹{confirmedRevenue.toLocaleString('en-IN')}</strong></span>
            <span className="text-slate-500">/</span>
            <span className="text-slate-300">Target: <strong className="text-white">₹{monthlyTarget.toLocaleString('en-IN')}</strong></span>
          </div>
        </div>

        <div className="w-full bg-white/10 h-3 rounded-full overflow-hidden p-0.5 border border-white/10">
          <div
            className="bg-gradient-to-r from-emerald-400 via-teal-400 to-amber-400 h-full rounded-full transition-all duration-700 shadow-md"
            style={{ width: `${targetAchievedPct}%` }}
          />
        </div>

        <div className="flex items-center justify-between text-[11px] text-slate-400 font-medium">
          <span>{targetAchievedPct}% Goal Target Reached</span>
          <span>
            {monthlyTarget > confirmedRevenue
              ? `Remaining Goal: ₹${(monthlyTarget - confirmedRevenue).toLocaleString('en-IN')}`
              : '🎉 Monthly Target Achieved!'}
          </span>
        </div>
      </div>

      {/* Primary KPI Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: TOTAL QUOTES */}
        <div className="bg-gradient-to-br from-blue-50 to-indigo-50/50 border border-blue-100 rounded-3xl p-6 shadow-sm hover:shadow-md transition-all group relative overflow-hidden">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-mono font-black uppercase tracking-wider text-blue-600 bg-blue-100/80 px-2.5 py-1 rounded-full">
              TOTAL QUOTES
            </span>
            <div className="w-10 h-10 rounded-2xl bg-blue-600/10 flex items-center justify-center text-blue-600 group-hover:scale-110 transition-transform">
              <FileText size={20} />
            </div>
          </div>
          <p className="text-3xl sm:text-4xl font-black text-blue-950 tracking-tight">
            {filteredQuotes.length}
          </p>
          <div className="mt-3 flex items-center justify-between text-xs text-slate-500 font-medium">
            <span>Pipeline Valuation</span>
            <span className="font-bold text-blue-700">₹{totalValuation.toLocaleString('en-IN')}</span>
          </div>
        </div>

        {/* Card 2: ENQUIRY / PENDING */}
        <div className="bg-gradient-to-br from-amber-50 to-orange-50/50 border border-amber-100 rounded-3xl p-6 shadow-sm hover:shadow-md transition-all group relative overflow-hidden">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-mono font-black uppercase tracking-wider text-amber-700 bg-amber-100/80 px-2.5 py-1 rounded-full">
              ENQUIRY (PENDING)
            </span>
            <div className="w-10 h-10 rounded-2xl bg-amber-600/10 flex items-center justify-center text-amber-600 group-hover:scale-110 transition-transform">
              <Clock size={20} />
            </div>
          </div>
          <p className="text-3xl sm:text-4xl font-black text-amber-950 tracking-tight">
            {pendingQuotes.length}
          </p>
          <div className="mt-3 flex items-center justify-between text-xs text-slate-500 font-medium">
            <span>Pending Value</span>
            <span className="font-bold text-amber-700">₹{pendingRevenue.toLocaleString('en-IN')}</span>
          </div>
        </div>

        {/* Card 3: CONFIRMED DEALS */}
        <div className="bg-gradient-to-br from-emerald-50 to-teal-50/50 border border-emerald-100 rounded-3xl p-6 shadow-sm hover:shadow-md transition-all group relative overflow-hidden">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-mono font-black uppercase tracking-wider text-emerald-700 bg-emerald-100/80 px-2.5 py-1 rounded-full">
              CONFIRMED DEALS
            </span>
            <div className="w-10 h-10 rounded-2xl bg-emerald-600/10 flex items-center justify-center text-emerald-600 group-hover:scale-110 transition-transform">
              <CheckCircle2 size={20} />
            </div>
          </div>
          <p className="text-3xl sm:text-4xl font-black text-emerald-950 tracking-tight">
            {confirmedQuotes.length}
          </p>
          <div className="mt-3 flex items-center justify-between text-xs text-slate-500 font-medium">
            <span>Confirmed Revenue</span>
            <span className="font-bold text-emerald-700">₹{confirmedRevenue.toLocaleString('en-IN')}</span>
          </div>
        </div>

        {/* Card 4: GROSS VALUATION & ADVANCE */}
        <div className="bg-gradient-to-br from-orange-50 to-amber-50/50 border border-orange-100 rounded-3xl p-6 shadow-sm hover:shadow-md transition-all group relative overflow-hidden">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-mono font-black uppercase tracking-wider text-orange-700 bg-orange-100/80 px-2.5 py-1 rounded-full">
              GROSS VALUATION
            </span>
            <div className="w-10 h-10 rounded-2xl bg-orange-600/10 flex items-center justify-center text-orange-600 group-hover:scale-110 transition-transform">
              <DollarSign size={20} />
            </div>
          </div>
          <p className="text-2xl sm:text-3xl font-black text-orange-950 tracking-tight">
            ₹{totalValuation.toLocaleString('en-IN')}
          </p>
          <div className="mt-3 flex items-center justify-between text-xs text-slate-500 font-medium">
            <span>Advance Collected</span>
            <span className="font-bold text-orange-700">₹{totalAdvancePaid.toLocaleString('en-IN')}</span>
          </div>
        </div>
      </div>

      {/* AMAZON/FLIPKART QUICK PRESET CHIPS TOOLBAR */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
        <span className="text-xs font-bold text-slate-500 flex items-center gap-1 shrink-0 uppercase tracking-wider font-mono">
          <Zap size={13} className="text-amber-500" /> Presets:
        </span>

        <button
          onClick={() => {
            setSelectedStatuses(['confirmed']);
            setCurrentPage(1);
          }}
          className={`px-3 py-1.5 rounded-2xl text-xs font-extrabold transition-all shrink-0 cursor-pointer border ${
            selectedStatuses.includes('confirmed') && selectedStatuses.length === 1
              ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
              : 'bg-white text-emerald-800 border-emerald-200 hover:bg-emerald-50'
          }`}
        >
          ✅ Confirmed Deals ({facetCounts.status.confirmed})
        </button>

        <button
          onClick={() => {
            setSelectedStatuses(['pending']);
            setCurrentPage(1);
          }}
          className={`px-3 py-1.5 rounded-2xl text-xs font-extrabold transition-all shrink-0 cursor-pointer border ${
            selectedStatuses.includes('pending') && selectedStatuses.length === 1
              ? 'bg-amber-600 text-white border-amber-600 shadow-sm'
              : 'bg-white text-amber-800 border-amber-200 hover:bg-amber-50'
          }`}
        >
          ⚡ Pending Follow-ups ({facetCounts.status.pending})
        </button>

        <button
          onClick={() => {
            setMinValuation('50000');
            setCurrentPage(1);
          }}
          className={`px-3 py-1.5 rounded-2xl text-xs font-extrabold transition-all shrink-0 cursor-pointer border ${
            minValuation === '50000'
              ? 'bg-purple-600 text-white border-purple-600 shadow-sm'
              : 'bg-white text-purple-800 border-purple-200 hover:bg-purple-50'
          }`}
        >
          🔥 High Value (&gt;₹50k)
        </button>

        <button
          onClick={() => {
            setSelectedTypes(['E-Tour']);
            setCurrentPage(1);
          }}
          className={`px-3 py-1.5 rounded-2xl text-xs font-extrabold transition-all shrink-0 cursor-pointer border ${
            selectedTypes.includes('E-Tour') && selectedTypes.length === 1
              ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
              : 'bg-white text-blue-800 border-blue-200 hover:bg-blue-50'
          }`}
        >
          🌴 Tour Packages ({facetCounts.type.etour})
        </button>

        <button
          onClick={() => {
            setSelectedTypes(['E-Cab']);
            setCurrentPage(1);
          }}
          className={`px-3 py-1.5 rounded-2xl text-xs font-extrabold transition-all shrink-0 cursor-pointer border ${
            selectedTypes.includes('E-Cab') && selectedTypes.length === 1
              ? 'bg-teal-600 text-white border-teal-600 shadow-sm'
              : 'bg-white text-teal-800 border-teal-200 hover:bg-teal-50'
          }`}
        >
          🚗 Cab Rentals ({facetCounts.type.ecab})
        </button>

        {hasActiveFilters && (
          <button
            onClick={handleClearAllFilters}
            className="px-3 py-1.5 rounded-2xl text-xs font-extrabold bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100 transition-all shrink-0 cursor-pointer"
          >
            ✕ Reset All
          </button>
        )}
      </div>

      {/* AMAZON/FLIPKART MULTI-FACET FILTER ENGINE */}
      <div className="bg-white rounded-3xl p-5 shadow-sm border border-slate-200/80 space-y-4">
        {/* Representative Quick-Filter Bar (Main Admin) or Personal Scope Banner (Representative) */}
        {isSubAdmin ? (
          <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 rounded-2xl bg-indigo-50 border border-indigo-200/80 text-indigo-900">
            <div className="flex items-center gap-2 text-xs font-black">
              <ShieldCheck size={16} className="text-indigo-600 shrink-0" />
              <span>Personal Representative Analytics — Showing only quotations created by or assigned to {user?.name || 'you'} ({roleScopedQuotes.length} total)</span>
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
            <button
              type="button"
              onClick={() => { setSelectedReps([]); setCurrentPage(1); }}
              className={`shrink-0 px-3.5 py-2 rounded-xl text-xs font-black border transition-all cursor-pointer flex items-center gap-1.5 ${
                selectedReps.length === 0
                  ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
                  : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
              }`}
            >
              <span>👔 All Representatives</span>
              <span className={`px-1.5 py-0.5 rounded-md text-[10px] ${selectedReps.length === 0 ? 'bg-white/20 text-white' : 'bg-slate-200 text-slate-700'}`}>
                {roleScopedQuotes.length}
              </span>
            </button>
            {allRepNames.map(repName => {
              const isSelected = selectedReps.includes(repName);
              const count = facetCounts.repCounts[repName] || 0;
              return (
                <button
                  key={repName}
                  type="button"
                  onClick={() => toggleRepFacet(repName)}
                  className={`shrink-0 px-3.5 py-2 rounded-xl text-xs font-black border transition-all cursor-pointer flex items-center gap-1.5 ${
                    isSelected
                      ? 'bg-amber-500 text-white border-amber-500 shadow-xs'
                      : 'bg-amber-50/70 text-slate-700 border-amber-200/80 hover:bg-amber-100'
                  }`}
                >
                  <span>{repName}</span>
                  <span className={`px-1.5 py-0.5 rounded-md text-[10px] ${isSelected ? 'bg-white/25 text-white' : 'bg-amber-200/70 text-amber-900'}`}>
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        )}
        {/* Search & Main Filter Controls Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-slate-100 pb-3">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" size={18} />
            <input
              type="text"
              placeholder="Search by Guest Name, Phone, or Quotation ID..."
              value={searchQuery}
              onChange={e => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full pl-11 pr-10 py-3 rounded-2xl border border-slate-200 text-xs sm:text-sm font-semibold focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 bg-slate-50/50 hover:bg-white text-slate-900 transition-all placeholder:text-slate-400"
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
            {/* Sorting Dropdown */}
            <div className="relative">
              <select
                value={sortBy}
                onChange={e => setSortBy(e.target.value as any)}
                className="px-3.5 py-2.5 rounded-2xl border border-slate-200 text-xs font-black text-slate-800 bg-slate-50 hover:bg-slate-100 focus:outline-none focus:border-blue-500 cursor-pointer appearance-none pr-8"
              >
                <option value="newest">📅 Newest First</option>
                <option value="oldest">🗓️ Oldest First</option>
                <option value="highest_val">💎 Highest Valuation</option>
                <option value="lowest_val">🏷️ Lowest Valuation</option>
                <option value="highest_advance">💰 Highest Advance</option>
              </select>
              <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" size={14} />
            </div>

            {/* Toggle Facet Drawer Button */}
            <button
              onClick={() => setShowFilterDrawer(!showFilterDrawer)}
              className={`px-4 py-2.5 rounded-2xl text-xs font-extrabold transition-all flex items-center gap-2 cursor-pointer border ${
                showFilterDrawer || hasActiveFilters
                  ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                  : 'bg-slate-100 text-slate-800 hover:bg-slate-200 border-slate-200'
              }`}
            >
              <SlidersHorizontal size={15} />
              <span>Facets &amp; Filters</span>
              {hasActiveFilters && (
                <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping" />
              )}
            </button>
          </div>
        </div>

        {/* Expandable Facet Filters Grid (Flipkart/Amazon Panel Style) */}
        {showFilterDrawer && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 p-4 rounded-2xl bg-slate-50/70 border border-slate-200/80 animate-fade-in text-xs">
            {/* Facet 1: Status Checkboxes */}
            <div className="space-y-2">
              <span className="font-extrabold text-blue-950 uppercase tracking-wider font-mono block border-b border-slate-200 pb-1">
                Status Facets
              </span>
              <div className="space-y-1.5 font-medium text-slate-700">
                <label className="flex items-center gap-2 cursor-pointer hover:text-blue-900">
                  <input
                    type="checkbox"
                    checked={selectedStatuses.includes('confirmed')}
                    onChange={() => toggleStatusFacet('confirmed')}
                    className="rounded text-blue-600 focus:ring-blue-500"
                  />
                  <span>✅ Confirmed ({facetCounts.status.confirmed})</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer hover:text-blue-900">
                  <input
                    type="checkbox"
                    checked={selectedStatuses.includes('pending')}
                    onChange={() => toggleStatusFacet('pending')}
                    className="rounded text-blue-600 focus:ring-blue-500"
                  />
                  <span>⏳ Pending ({facetCounts.status.pending})</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer hover:text-blue-900">
                  <input
                    type="checkbox"
                    checked={selectedStatuses.includes('cancelled')}
                    onChange={() => toggleStatusFacet('cancelled')}
                    className="rounded text-blue-600 focus:ring-blue-500"
                  />
                  <span>❌ Cancelled ({facetCounts.status.cancelled})</span>
                </label>
              </div>
            </div>

            {/* Facet 2: Category Checkboxes */}
            <div className="space-y-2">
              <span className="font-extrabold text-blue-950 uppercase tracking-wider font-mono block border-b border-slate-200 pb-1">
                Service Category
              </span>
              <div className="space-y-1.5 font-medium text-slate-700">
                <label className="flex items-center gap-2 cursor-pointer hover:text-blue-900">
                  <input
                    type="checkbox"
                    checked={selectedTypes.includes('E-Tour')}
                    onChange={() => toggleTypeFacet('E-Tour')}
                    className="rounded text-blue-600 focus:ring-blue-500"
                  />
                  <span>🌴 E-Tour Packages ({facetCounts.type.etour})</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer hover:text-blue-900">
                  <input
                    type="checkbox"
                    checked={selectedTypes.includes('E-Cab')}
                    onChange={() => toggleTypeFacet('E-Cab')}
                    className="rounded text-blue-600 focus:ring-blue-500"
                  />
                  <span>🚗 E-Cab Rentals ({facetCounts.type.ecab})</span>
                </label>
              </div>
            </div>

            {/* Facet 3: Representative Checkboxes (Main Admin Only) */}
            {!isSubAdmin && (
              <div className="space-y-2">
                <span className="font-extrabold text-blue-950 uppercase tracking-wider font-mono block border-b border-slate-200 pb-1">
                  Sales Representative
                </span>
                <div className="space-y-1.5 font-medium text-slate-700 max-h-36 overflow-y-auto pr-1">
                  {allRepNames.map(repName => (
                    <label key={repName} className="flex items-center gap-2 cursor-pointer hover:text-blue-900">
                      <input
                        type="checkbox"
                        checked={selectedReps.includes(repName)}
                        onChange={() => toggleRepFacet(repName)}
                        className="rounded text-blue-600 focus:ring-blue-500"
                      />
                      <span>👔 {repName} ({facetCounts.repCounts[repName] || 0})</span>
                    </label>
                  ))}
                </div>
              </div>
            )}

            {/* Facet 4: Valuation Min/Max Inputs */}
            <div className="space-y-2">
              <span className="font-extrabold text-blue-950 uppercase tracking-wider font-mono block border-b border-slate-200 pb-1">
                Valuation Range (₹)
              </span>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="number"
                  placeholder="Min ₹"
                  value={minValuation}
                  onChange={e => {
                    setMinValuation(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="px-2.5 py-1.5 rounded-xl border border-slate-200 bg-white text-xs focus:outline-none focus:border-blue-500 font-medium"
                />
                <input
                  type="number"
                  placeholder="Max ₹"
                  value={maxValuation}
                  onChange={e => {
                    setMaxValuation(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="px-2.5 py-1.5 rounded-xl border border-slate-200 bg-white text-xs focus:outline-none focus:border-blue-500 font-medium"
                />
              </div>

              {/* Time Range Horizon */}
              <div className="pt-2">
                <span className="font-extrabold text-slate-500 text-[10px] uppercase font-mono block mb-1">Time Horizon</span>
                <select
                  value={timeRange}
                  onChange={e => {
                    setTimeRange(e.target.value as any);
                    setCurrentPage(1);
                  }}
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
          </div>
        )}

        {/* Active Removable Filter Badges (Flipkart Style) */}
        {hasActiveFilters && (
          <div className="flex flex-wrap items-center gap-1.5 pt-1">
            <span className="text-[11px] font-bold text-slate-400 uppercase font-mono mr-1">Active Facets:</span>

            {selectedStatuses.map(st => (
              <span key={st} className="px-2.5 py-1 rounded-full bg-blue-100 text-blue-800 text-[11px] font-extrabold flex items-center gap-1">
                Status: {st}
                <button onClick={() => toggleStatusFacet(st)} className="hover:text-blue-950 cursor-pointer">✕</button>
              </span>
            ))}

            {selectedTypes.map(tp => (
              <span key={tp} className="px-2.5 py-1 rounded-full bg-teal-100 text-teal-800 text-[11px] font-extrabold flex items-center gap-1">
                Category: {tp}
                <button onClick={() => toggleTypeFacet(tp)} className="hover:text-teal-950 cursor-pointer">✕</button>
              </span>
            ))}

            {selectedReps.map(rp => (
              <span key={rp} className="px-2.5 py-1 rounded-full bg-indigo-100 text-indigo-800 text-[11px] font-extrabold flex items-center gap-1">
                Rep: {rp}
                <button onClick={() => toggleRepFacet(rp)} className="hover:text-indigo-950 cursor-pointer">✕</button>
              </span>
            ))}

            {minValuation && (
              <span className="px-2.5 py-1 rounded-full bg-amber-100 text-amber-800 text-[11px] font-extrabold flex items-center gap-1">
                Min: ₹{minValuation}
                <button onClick={() => setMinValuation('')} className="hover:text-amber-950 cursor-pointer">✕</button>
              </span>
            )}

            {maxValuation && (
              <span className="px-2.5 py-1 rounded-full bg-amber-100 text-amber-800 text-[11px] font-extrabold flex items-center gap-1">
                Max: ₹{maxValuation}
                <button onClick={() => setMaxValuation('')} className="hover:text-amber-950 cursor-pointer">✕</button>
              </span>
            )}

            {timeRange !== 'all' && (
              <span className="px-2.5 py-1 rounded-full bg-purple-100 text-purple-800 text-[11px] font-extrabold flex items-center gap-1">
                Horizon: {timeRange}
                <button onClick={() => setTimeRange('all')} className="hover:text-purple-950 cursor-pointer">✕</button>
              </span>
            )}
          </div>
        )}
      </div>

      {/* GRAPHICAL REPRESENTATIONS SUITE */}
      <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200/80 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div>
            <h2 className="text-base font-extrabold text-blue-950 flex items-center gap-2">
              <BarChart3 className="text-orange-500" size={18} /> Interactive Graphical Suite
            </h2>
            <p className="text-xs text-slate-500">Visual trend charts, funnel distribution, and representative benchmarks</p>
          </div>

          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-2xl shrink-0 overflow-x-auto">
            <button
              onClick={() => setActiveChartView('trend')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                activeChartView === 'trend' ? 'bg-white text-blue-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <TrendingUp size={13} /> Monthly Trend
            </button>

            <button
              onClick={() => setActiveChartView('status')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                activeChartView === 'status' ? 'bg-white text-blue-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <PieChart size={13} /> Status Donut
            </button>

            <button
              onClick={() => setActiveChartView('category')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                activeChartView === 'category' ? 'bg-white text-blue-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <BarChart3 size={13} /> Category Split
            </button>

            <button
              onClick={() => setActiveChartView('officer')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                activeChartView === 'officer' ? 'bg-white text-blue-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Users size={13} /> Officer Leaderboard
            </button>
          </div>
        </div>

        {/* View 1: Monthly Trend Chart */}
        {activeChartView === 'trend' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between text-xs text-slate-500 font-medium">
              <span className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-md bg-blue-600 inline-block" /> Total Valuation Pipeline
                <span className="w-3 h-3 rounded-md bg-emerald-500 inline-block ml-3" /> Confirmed Revenue
              </span>
              <span>Year {new Date().getFullYear()} Overview</span>
            </div>

            <div className="h-64 w-full bg-slate-50/60 rounded-2xl border border-slate-100 p-4 flex items-end justify-between gap-2 overflow-x-auto">
              {trendData.monthlyData.map((d, i) => {
                const totalHeight = Math.max(12, Math.round((d.valuation / trendData.maxValuation) * 180));
                const confirmedHeight = Math.max(0, Math.round((d.confirmed / trendData.maxValuation) * 180));

                return (
                  <div key={i} className="flex-1 min-w-[36px] flex flex-col items-center gap-2 group relative">
                    <div className="absolute -top-14 opacity-0 group-hover:opacity-100 transition-opacity bg-slate-900 text-white text-[10px] p-2 rounded-xl shadow-xl pointer-events-none z-20 whitespace-nowrap font-mono">
                      <p className="font-bold text-orange-400">{d.month} Proposals: {d.count}</p>
                      <p>Total: ₹{d.valuation.toLocaleString('en-IN')}</p>
                      <p className="text-emerald-400">Confirmed: ₹{d.confirmed.toLocaleString('en-IN')}</p>
                    </div>

                    <div className="w-full flex items-end justify-center gap-1 h-[190px] px-1">
                      <div style={{ height: `${totalHeight}px` }} className="w-1/2 bg-blue-500/80 group-hover:bg-blue-600 rounded-t-lg transition-all" />
                      <div style={{ height: `${confirmedHeight}px` }} className="w-1/2 bg-emerald-500/80 group-hover:bg-emerald-600 rounded-t-lg transition-all" />
                    </div>

                    <span className="text-[11px] font-mono font-bold text-slate-600 group-hover:text-blue-900">{d.month}</span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* View 2: Status Donut */}
        {activeChartView === 'status' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
            <div className="flex flex-col items-center justify-center p-4 bg-slate-50/50 rounded-2xl border border-slate-100 relative">
              <svg viewBox="0 0 100 100" className="w-48 h-48 -rotate-90">
                {(() => {
                  const total = filteredQuotes.length || 1;
                  const confirmedPct = (confirmedQuotes.length / total) * 220;
                  const pendingPct = (pendingQuotes.length / total) * 220;
                  const cancelledPct = (cancelledQuotes.length / total) * 220;

                  return (
                    <>
                      <circle cx="50" cy="50" r="35" fill="transparent" stroke="#10b981" strokeWidth="12" strokeDasharray={`${confirmedPct} 220`} strokeDashoffset="0" />
                      <circle cx="50" cy="50" r="35" fill="transparent" stroke="#f59e0b" strokeWidth="12" strokeDasharray={`${pendingPct} 220`} strokeDashoffset={`-${confirmedPct}`} />
                      <circle cx="50" cy="50" r="35" fill="transparent" stroke="#f43f5e" strokeWidth="12" strokeDasharray={`${cancelledPct} 220`} strokeDashoffset={`-${confirmedPct + pendingPct}`} />
                    </>
                  );
                })()}
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <span className="text-2xl font-black text-slate-900">{filteredQuotes.length}</span>
                <span className="text-[10px] font-mono uppercase text-slate-400 font-bold">Filtered Quotes</span>
              </div>
            </div>

            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-emerald-50/60 border border-emerald-100 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-3 h-3 rounded-full bg-emerald-500" />
                  <div>
                    <p className="text-xs font-bold text-emerald-950">Confirmed Deals</p>
                    <p className="text-[11px] text-emerald-700">Advance collected &amp; locked</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-base font-black text-emerald-900">{confirmedQuotes.length}</p>
                  <p className="text-[10px] font-mono font-bold text-emerald-700">
                    {filteredQuotes.length ? Math.round((confirmedQuotes.length / filteredQuotes.length) * 100) : 0}%
                  </p>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-amber-50/60 border border-amber-100 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-3 h-3 rounded-full bg-amber-500" />
                  <div>
                    <p className="text-xs font-bold text-amber-950">Pending Enquiries</p>
                    <p className="text-[11px] text-amber-700">Awaiting customer response</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-base font-black text-amber-900">{pendingQuotes.length}</p>
                  <p className="text-[10px] font-mono font-bold text-amber-700">
                    {filteredQuotes.length ? Math.round((pendingQuotes.length / filteredQuotes.length) * 100) : 0}%
                  </p>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-rose-50/60 border border-rose-100 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-3 h-3 rounded-full bg-rose-500" />
                  <div>
                    <p className="text-xs font-bold text-rose-950">Cancelled Proposals</p>
                    <p className="text-[11px] text-rose-700">Unconverted leads</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-base font-black text-rose-900">{cancelledQuotes.length}</p>
                  <p className="text-[10px] font-mono font-bold text-rose-700">
                    {filteredQuotes.length ? Math.round((cancelledQuotes.length / filteredQuotes.length) * 100) : 0}%
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* View 3: Category Split */}
        {activeChartView === 'category' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-5 rounded-3xl bg-gradient-to-br from-blue-50 to-indigo-50/40 border border-blue-100 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-xs font-extrabold">
                    🌴 E-Tour (Complete Packages)
                  </span>
                  <span className="text-xs font-mono font-bold text-blue-600">{categoryStats.etour.percent}% Share</span>
                </div>
                <div>
                  <p className="text-2xl font-black text-blue-950">₹{categoryStats.etour.revenue.toLocaleString('en-IN')}</p>
                  <p className="text-xs text-slate-500 font-medium">{categoryStats.etour.count} Tour Packages Created</p>
                </div>
                <div className="w-full bg-blue-200/60 h-2.5 rounded-full overflow-hidden">
                  <div className="bg-blue-600 h-full rounded-full" style={{ width: `${categoryStats.etour.percent}%` }} />
                </div>
              </div>

              <div className="p-5 rounded-3xl bg-gradient-to-br from-amber-50 to-orange-50/40 border border-amber-100 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="px-3 py-1 bg-amber-100 text-amber-800 rounded-full text-xs font-extrabold">
                    🚗 E-Cab (Cab Rentals Only)
                  </span>
                  <span className="text-xs font-mono font-bold text-amber-600">{categoryStats.ecab.percent}% Share</span>
                </div>
                <div>
                  <p className="text-2xl font-black text-amber-950">₹{categoryStats.ecab.revenue.toLocaleString('en-IN')}</p>
                  <p className="text-xs text-slate-500 font-medium">{categoryStats.ecab.count} Cab Rental Proposals</p>
                </div>
                <div className="w-full bg-amber-200/60 h-2.5 rounded-full overflow-hidden">
                  <div className="bg-amber-600 h-full rounded-full" style={{ width: `${categoryStats.ecab.percent}%` }} />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* View 4: Advanced Officer Leaderboard & Representative Performance Matrix */}
        {activeChartView === 'officer' && (
          <div className="space-y-4">
            {repStats.map((rep, idx) => {
              const maxRev = Math.max(...repStats.map(r => r.revenue), 1);
              const progressPct = Math.round((rep.revenue / maxRev) * 100);
              const isFocused = selectedReps.includes(rep.name);

              return (
                <div key={rep.name} className={`p-4 rounded-2xl border transition-all space-y-3 ${isFocused ? 'bg-amber-50/70 border-amber-300 shadow-xs' : 'bg-slate-50/70 border-slate-100'}`}>
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-2.5">
                      <span className="w-7 h-7 rounded-full bg-orange-500 text-white font-black flex items-center justify-center text-[11px]">
                        #{idx + 1}
                      </span>
                      <div>
                        <span className="font-extrabold text-blue-950 text-sm">{rep.name}</span>
                        <span className="ml-2 text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700">
                          {rep.sharePct}% Revenue Share
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {!isSubAdmin && (
                        <button
                          type="button"
                          onClick={() => { setSelectedReps(isFocused ? [] : [rep.name]); setCurrentPage(1); }}
                          className={`px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider cursor-pointer transition-colors ${
                            isFocused ? 'bg-slate-900 text-white' : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
                          }`}
                        >
                          {isFocused ? 'Show All' : 'Filter Rep'}
                        </button>
                      )}
                      <span className="font-mono font-black text-sm text-slate-900">₹{rep.revenue.toLocaleString('en-IN')}</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-6 gap-2 text-[11px]">
                    <div className="bg-white rounded-xl p-2 border border-slate-100">
                      <div className="text-slate-400 font-bold uppercase text-[9px]">Total Quotes</div>
                      <div className="font-black text-slate-800">{rep.totalQuotes}</div>
                    </div>
                    <div className="bg-white rounded-xl p-2 border border-slate-100">
                      <div className="text-slate-400 font-bold uppercase text-[9px]">Confirmed</div>
                      <div className="font-black text-emerald-600">{rep.confirmedCount}</div>
                    </div>
                    <div className="bg-white rounded-xl p-2 border border-slate-100">
                      <div className="text-slate-400 font-bold uppercase text-[9px]">Pending</div>
                      <div className="font-black text-amber-600">{rep.pendingCount}</div>
                    </div>
                    <div className="bg-white rounded-xl p-2 border border-slate-100">
                      <div className="text-slate-400 font-bold uppercase text-[9px]">Cancelled</div>
                      <div className="font-black text-rose-600">{rep.cancelledCount}</div>
                    </div>
                    <div className="bg-white rounded-xl p-2 border border-slate-100">
                      <div className="text-slate-400 font-bold uppercase text-[9px]">Conversion</div>
                      <div className="font-black text-blue-700">{rep.conversion}%</div>
                    </div>
                    <div className="bg-white rounded-xl p-2 border border-slate-100">
                      <div className="text-slate-400 font-bold uppercase text-[9px]">Avg Deal</div>
                      <div className="font-black text-slate-800">₹{rep.avgTicket.toLocaleString('en-IN')}</div>
                    </div>
                  </div>

                  <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                    <div className="bg-gradient-to-r from-orange-500 to-amber-500 h-full rounded-full transition-all duration-500" style={{ width: `${progressPct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* FLOATING BATCH ACTIONS TOOLBAR (WHEN ROWS SELECTED) */}
      {selectedQuoteIds.length > 0 && (
        <div className="bg-slate-900 text-white rounded-2xl p-4 shadow-2xl flex items-center justify-between animate-fade-in border border-slate-700">
          <div className="flex items-center gap-3">
            <span className="px-2.5 py-1 bg-orange-500 text-white font-black text-xs rounded-lg font-mono">
              {selectedQuoteIds.length} Selected
            </span>
            <span className="text-xs text-slate-300 font-medium hidden sm:inline">Bulk e-commerce action applied to selected proposal records</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => handleExportCSV(true)}
              className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold uppercase transition-all flex items-center gap-1.5 cursor-pointer"
            >
              <FileSpreadsheet size={14} /> Export Selected CSV
            </button>

            <button
              onClick={() => setSelectedQuoteIds([])}
              className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-bold transition-all cursor-pointer"
            >
              Deselect All
            </button>
          </div>
        </div>
      )}

      {/* FILTERED PROPOSAL LEDGER TABLE WITH PAGINATION */}
      <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200/80 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
          <div>
            <h2 className="text-base font-extrabold text-blue-950">Proposal Master Records Ledger</h2>
            <p className="text-xs text-slate-500">Click any row or view icon to open detailed quotation breakdown</p>
          </div>

          <div className="flex items-center gap-3">
            <span className="px-3 py-1 bg-slate-100 rounded-full text-xs font-bold text-slate-700 font-mono">
              Showing {filteredQuotes.length ? (currentPage - 1) * itemsPerPage + 1 : 0}-{Math.min(currentPage * itemsPerPage, filteredQuotes.length)} of {filteredQuotes.length} Proposals
            </span>

            {/* Rows Per Page Selector */}
            <div className="relative">
              <select
                value={itemsPerPage}
                onChange={e => {
                  setItemsPerPage(Number(e.target.value));
                  setCurrentPage(1);
                }}
                className="px-2.5 py-1 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 bg-slate-50 cursor-pointer pr-6"
              >
                <option value={10}>10 / page</option>
                <option value={25}>25 / page</option>
                <option value={50}>50 / page</option>
              </select>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-slate-50 text-slate-500 font-mono font-black uppercase border-b border-slate-200">
                <th className="p-3 w-10">
                  <button onClick={toggleSelectAll} className="cursor-pointer text-slate-600 hover:text-slate-900">
                    {selectedQuoteIds.length === paginatedQuotes.length && paginatedQuotes.length > 0 ? (
                      <CheckSquare size={16} className="text-blue-600" />
                    ) : (
                      <Square size={16} />
                    )}
                  </button>
                </th>
                <th className="p-3">ID / Date</th>
                <th className="p-3">Guest Details</th>
                <th className="p-3">Type &amp; Rep</th>
                <th className="p-3">Status</th>
                <th className="p-3">Advance Paid</th>
                <th className="p-3 text-right">Total Valuation</th>
                <th className="p-3 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {paginatedQuotes.length === 0 ? (
                <tr>
                  <td colSpan={8} className="text-center p-8 text-slate-400 font-medium">
                    No proposals found matching the selected filter criteria.
                  </td>
                </tr>
              ) : (
                paginatedQuotes.map((q, i) => {
                  const normStatus = getNormalizedStatus(q.status);
                  const rate = calcRate(q);
                  const isSelected = selectedQuoteIds.includes(q.id);

                  return (
                    <tr
                      key={i}
                      className={`hover:bg-blue-50/40 transition-colors cursor-pointer ${
                        isSelected ? 'bg-blue-50/70' : ''
                      }`}
                    >
                      <td className="p-3" onClick={e => e.stopPropagation()}>
                        <button onClick={() => toggleSelectQuote(q.id)} className="cursor-pointer">
                          {isSelected ? <CheckSquare size={16} className="text-blue-600" /> : <Square size={16} className="text-slate-400" />}
                        </button>
                      </td>

                      <td className="p-3" onClick={() => setSelectedQuoteDetail(q)}>
                        <span className="font-mono font-bold text-blue-950 block">{q.id || `QT-${i+1}`}</span>
                        <span className="text-[10px] text-slate-400">
                          {new Date(q.createdAt || Date.now()).toLocaleDateString('en-IN')}
                        </span>
                      </td>

                      <td className="p-3" onClick={() => setSelectedQuoteDetail(q)}>
                        <span className="font-bold text-slate-900 block">{q.guestName || 'Guest'}</span>
                        <span className="text-[10px] text-slate-500 block">{q.guestPhone || ''}</span>
                      </td>

                      <td className="p-3" onClick={() => setSelectedQuoteDetail(q)}>
                        <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-slate-100 text-slate-700 inline-block mb-0.5">
                          {q.quotationType || 'E-Tour'}
                        </span>
                        <span className="text-[10px] text-slate-500 block font-medium">{getRepName(q)}</span>
                      </td>

                      <td className="p-3" onClick={() => setSelectedQuoteDetail(q)}>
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

                      <td className="p-3 font-mono font-bold text-emerald-700" onClick={() => setSelectedQuoteDetail(q)}>
                        ₹{(Number(q.advancePaid) || 0).toLocaleString('en-IN')}
                      </td>

                      <td className="p-3 text-right font-black text-slate-900 font-mono text-sm" onClick={() => setSelectedQuoteDetail(q)}>
                        ₹{rate.toLocaleString('en-IN')}
                      </td>

                      <td className="p-3 text-center" onClick={e => e.stopPropagation()}>
                        <button
                          onClick={() => setSelectedQuoteDetail(q)}
                          className="p-1.5 rounded-xl bg-slate-100 hover:bg-blue-600 hover:text-white text-slate-600 transition-all cursor-pointer inline-flex items-center gap-1 text-[11px] font-bold"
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
                      ? 'bg-blue-600 text-white shadow-xs'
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

      {/* SLIDE-OVER DETAIL DRAWER MODAL (FLIPKART/AMAZON PRODUCT VIEW STYLE) */}
      {selectedQuoteDetail && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex justify-end animate-fade-in">
          <div className="bg-white w-full max-w-xl h-full shadow-2xl overflow-y-auto p-6 space-y-6 flex flex-col justify-between">
            <div className="space-y-6">
              {/* Drawer Header */}
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <div>
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-blue-100 text-blue-800 uppercase">
                    Quotation Breakdown
                  </span>
                  <h2 className="text-xl font-black text-blue-950 mt-1">{selectedQuoteDetail.id || 'QT-PROPOSAL'}</h2>
                </div>

                <button
                  onClick={() => setSelectedQuoteDetail(null)}
                  className="w-8 h-8 rounded-full bg-slate-100 text-slate-500 hover:bg-slate-200 hover:text-slate-900 flex items-center justify-center font-bold text-sm cursor-pointer"
                >
                  ✕
                </button>
              </div>

              {/* Guest & Status Overview Card */}
              <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200/80 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-500">Guest Name</span>
                  <span className="text-sm font-black text-slate-900">{selectedQuoteDetail.guestName || 'Guest'}</span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-500">Phone / Contact</span>
                  <span className="text-xs font-mono font-bold text-blue-900">{selectedQuoteDetail.guestPhone || 'N/A'}</span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-500">Quotation Brand &amp; Type</span>
                  <span className="px-2 py-0.5 bg-slate-200 text-slate-800 text-[10px] font-bold rounded-md">
                    {selectedQuoteDetail.quotationType || 'E-Tour'} ({selectedQuoteDetail.quotationBrand || 'Our Dream Trip'})
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-500">Assigned Representative</span>
                  <span className="text-xs font-bold text-slate-800">{getRepName(selectedQuoteDetail)}</span>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-slate-200">
                  <span className="text-xs font-bold text-slate-500">Proposal Status</span>
                  <span className="px-3 py-1 rounded-full text-xs font-black bg-emerald-100 text-emerald-800 border border-emerald-200">
                    {getNormalizedStatus(selectedQuoteDetail.status).toUpperCase()}
                  </span>
                </div>
              </div>

              {/* Financial Valuation Summary */}
              <div className="bg-gradient-to-br from-orange-50 to-amber-50 rounded-2xl p-4 border border-orange-200 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-orange-900">Total Valuation Rate</span>
                  <span className="text-xl font-black text-orange-950 font-mono">
                    ₹{calcRate(selectedQuoteDetail).toLocaleString('en-IN')}
                  </span>
                </div>

                <div className="flex items-center justify-between text-xs text-orange-800">
                  <span>Advance Payment Collected</span>
                  <span className="font-bold font-mono">₹{(Number(selectedQuoteDetail.advancePaid) || 0).toLocaleString('en-IN')}</span>
                </div>
              </div>

              {/* Itinerary & Pickup Notes */}
              <div className="space-y-2">
                <h4 className="text-xs font-extrabold text-slate-700 uppercase tracking-wider font-mono">Itinerary &amp; Travel Schedule</h4>
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs text-slate-600 space-y-1">
                  <p><strong>Pickup:</strong> {selectedQuoteDetail.pickupAddress || 'Bhubaneswar Airport/Station'}</p>
                  <p><strong>Travel Dates:</strong> {selectedQuoteDetail.pickupDate || 'N/A'} to {selectedQuoteDetail.returnDate || 'N/A'}</p>
                  <p><strong>Duration:</strong> {selectedQuoteDetail.durationDays || 1} Days / {selectedQuoteDetail.paxCount || 2} Pax</p>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100">
              <button
                onClick={() => setSelectedQuoteDetail(null)}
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
