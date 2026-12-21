import React, { useEffect, useRef, useState } from 'react';
import { useParams, Link, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft, Copy, CheckCircle, Send, Printer, Download, Mail,
  Users, Clock, BedDouble, FileText, Compass, Check, X,
  Building2, Utensils, Car, Phone, MapPin, ShieldCheck, Calendar,
  CreditCard, Sparkles, MessageCircle
} from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '../../context/AuthContext';
import '../../styles/admin-tw.css';

/* ── Types ─────────────────────────────────── */
interface LocationItem {
  id?: string;
  name: string;
  arrivalTime?: string;
  departureTime?: string;
  description?: string;
}
interface ItineraryDay {
  date: string;
  title: string;
  pickupTime?: string;
  dropTime?: string;
  stay?: string;
  meals?: string;
  description: string;
  locations?: LocationItem[];
}
interface HotelItem {
  hotelName: string;
  checkIn: string;
  checkOut: string;
  nights: number;
  roomCategory?: string;
  category?: string;
  roomsCount?: number;
  roomType?: string;
  mealPlan?: string;
}
interface RateItem {
  cabName: string;
  qty: number;
  rate: number;
}
interface Quotation {
  id: string;
  quoteNo?: string;
  packageTitle?: string;
  destination?: string;
  guestName: string;
  guestPhone: string;
  guestEmail: string;
  gstin?: string;
  companyName?: string;
  address?: string;
  paxCount: number;
  adultCount?: number;
  childCount?: number;
  kidsNote?: string;
  durationDays: number;
  pickupDate: string;
  pickupAddress: string;
  returnDate: string;
  returnAddress: string;
  itinerary: string | ItineraryDay[];
  hotelDetails: string | HotelItem[];
  inclusions: string | string[];
  exclusions: string | string[];
  rates: string | RateItem[];
  status: string;
  createdAt: string;
  gstRate?: number;
  discountType?: string;
  discountValue?: number;
  discountReason?: string;
  couponCode?: string;
  manualSubtotalOverride?: number | string;
  manualDiscountOverride?: number | string;
  manualTaxOverride?: number | string;
  advancePaid?: number;
  paymentMode?: string;
  paymentRef?: string;
  paymentDate?: string;
  paymentHistory?: string | any[];
  representative?: string;
  driverName?: string;
  driverPhone?: string;
  driverLicense?: string;
  driverExperience?: string;
  driverCabNo?: string;
  driverCabType?: string;
  customDriverName?: string;
  customDriverPhone?: string;
  customVehicleModel?: string;
  customVehicleNumber?: string;
  kmLimit?: string;
  extraKmRate?: string;
  rentalLocationNote?: string;
  quotationType?: string;
  clientCategory?: string;
  agencyName?: string;
  agencyContactPerson?: string;
  agencyPhone?: string;
  baseAmount?: number;
  vehicleType?: string;
  hotelCategory?: string;
}

/* ── Helpers ───────────────────────────────── */
const safeJSON = (s: any): any[] => {
  if (Array.isArray(s)) return s;
  if (typeof s === 'object' && s !== null) return [];
  try {
    const parsed = JSON.parse(s || '[]');
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const getRepresentativeDetails = (name?: string) => {
  const n = (name || '').toLowerCase();
  if (n.includes('bandana') || n.includes('heritage') || n.includes('odisha_specialist')) {
    return {
      name: 'Odisha Heritage Desk',
      title: 'Senior Tour Specialist',
      phone: '+91 77900 08877',
      email: 'ourdreamtrip1@gmail.com',
      avatarUrl: '/images/logo.png',
      licNo: 'ODT/OD-MEMBER/0002'
    };
  }
  if (n.includes('bijaylaxmi') || n.includes('fleet') || n.includes('concierge')) {
    return {
      name: 'Fleet & Concierge Desk',
      title: 'Transport Relationship Officer',
      phone: '+91 77900 08877',
      email: 'ourdreamtrip1@gmail.com',
      avatarUrl: '/images/logo.png',
      licNo: 'ODT/OD-MEMBER/0003'
    };
  }
  if (n.includes('both')) {
    return {
      name: 'Our Dream Trip Joint Support Team',
      title: 'Senior Tour & Fleet Executives',
      phone: '+91 77900 08877',
      email: 'ourdreamtrip1@gmail.com',
      avatarUrl: '/images/logo.png',
      licNo: 'ODT/OD-TEAM/01'
    };
  }
  return {
    name: 'Our Dream Trip Desk',
    title: 'Founder & Tour Director',
    phone: '+91 77900 08877',
    email: 'ourdreamtrip1@gmail.com',
    avatarUrl: '/images/logo.png',
    licNo: 'ODT/OD-MEMBER/0001'
  };
};

const PAGE_THEMES = {
  ocean_sapphire: {
    label: '🌊 Ocean Sapphire & Gold',
    shellBg: '#e2e8f0',
    sheetBg: '#ffffff',
    accentBar: 'linear-gradient(180deg, #031538 0%, #06245f 60%, #f59e0b 100%)',
    headerBg: '#06245f',
    accent: '#f59e0b',
    accentSoft: '#fffbeb',
    primary: '#06245f',
    muted: '#64748b',
    border: '#e2e8f0',
    isDark: false
  },
  temple_gold: {
    label: '🛕 Konark Temple Gold',
    shellBg: '#fef3c7',
    sheetBg: '#fffdf9',
    accentBar: 'linear-gradient(180deg, #78350f 0%, #b45309 60%, #f59e0b 100%)',
    headerBg: '#78350f',
    accent: '#d97706',
    accentSoft: '#fef3c7',
    primary: '#451a03',
    muted: '#78716c',
    border: '#fde68a',
    isDark: false
  },
  emerald_lagoon: {
    label: '🌿 Chilika Emerald',
    shellBg: '#d1fae5',
    sheetBg: '#ffffff',
    accentBar: 'linear-gradient(180deg, #022c22 0%, #065f46 60%, #10b981 100%)',
    headerBg: '#064e3b',
    accent: '#10b981',
    accentSoft: '#ecfdf5',
    primary: '#064e3b',
    muted: '#475569',
    border: '#a7f3d0',
    isDark: false
  },
  obsidian_exec: {
    label: '🖤 Obsidian Executive',
    shellBg: '#020617',
    sheetBg: '#0f172a',
    accentBar: 'linear-gradient(180deg, #09090b 0%, #1e293b 60%, #fbbf24 100%)',
    headerBg: '#1e293b',
    accent: '#fbbf24',
    accentSoft: '#1e293b',
    primary: '#f8fafc',
    muted: '#94a3b8',
    border: '#334155',
    isDark: true
  }
};

export default function QuotationPreview() {
  const { id } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const { token } = useAuth();
  const pagesContainerRef = useRef<HTMLDivElement>(null);

  const [q, setQ] = useState<Quotation | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [themeKey, setThemeKey] = useState<keyof typeof PAGE_THEMES>('ocean_sapphire');
  const [sendingEmail, setSendingEmail] = useState(false);
  const [downloadingPdf, setDownloadingPdf] = useState(false);

  const theme = PAGE_THEMES[themeKey];

  useEffect(() => {
    const tParam = searchParams.get('theme') as keyof typeof PAGE_THEMES | null;
    if (tParam && PAGE_THEMES[tParam]) setThemeKey(tParam);
  }, [searchParams]);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    fetch(`/api/admin/quotations/view/${id}`)
      .then(async res => {
        if (!res.ok) throw new Error('Quotation not found');
        return res.json();
      })
      .then(data => {
        setQ(data?.quotation || data);
        setError('');
      })
      .catch(err => setError(err.message || 'Could not load quotation'))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-100 flex items-center justify-center p-6">
        <div className="bg-white rounded-3xl p-8 shadow-xl text-center space-y-3">
          <div className="w-10 h-10 border-4 border-amber-500 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="font-bold text-slate-700 text-sm">Preparing 4-Page Executive Proposal...</p>
        </div>
      </div>
    );
  }

  if (error || !q) {
    return (
      <div className="min-h-screen bg-slate-100 flex items-center justify-center p-6">
        <div className="bg-white rounded-3xl p-8 shadow-xl text-center max-w-md space-y-4">
          <X className="w-12 h-12 text-rose-500 mx-auto" />
          <h2 className="text-xl font-black text-slate-900">Quotation Not Found</h2>
          <p className="text-sm text-slate-500">{error || 'This quotation link may have expired or been removed.'}</p>
          <Link to="/admin" className="inline-flex items-center gap-2 px-5 py-2.5 bg-blue-950 text-white rounded-xl text-xs font-bold">
            <ArrowLeft size={14} /> Return to Admin Portal
          </Link>
        </div>
      </div>
    );
  }

  const itinerary = safeJSON(q.itinerary) as ItineraryDay[];
  const hotels = safeJSON(q.hotelDetails) as HotelItem[];
  const inclusions = safeJSON(q.inclusions) as string[];
  const exclusions = safeJSON(q.exclusions) as string[];
  const rates = safeJSON(q.rates) as RateItem[];
  const paymentHistory = safeJSON(q.paymentHistory);
  const rep = getRepresentativeDetails(q.representative);

  const computedSubtotal = rates.length > 0
    ? rates.reduce((sum, r) => sum + (Number(r.qty) || 1) * (Number(r.rate) || 0), 0)
    : Number(q.baseAmount) || 0;

  const subtotal = q.manualSubtotalOverride !== undefined && q.manualSubtotalOverride !== ''
    ? Number(q.manualSubtotalOverride)
    : computedSubtotal;

  const autoDiscount = q.discountType === 'percent'
    ? Math.round((subtotal * (Number(q.discountValue) || 0)) / 100)
    : (q.discountType === 'flat' ? (Number(q.discountValue) || 0) : 0);

  const discount = q.manualDiscountOverride !== undefined && q.manualDiscountOverride !== ''
    ? Number(q.manualDiscountOverride)
    : autoDiscount;

  const taxable = Math.max(0, subtotal - discount);
  const gstRate = Number(q.gstRate ?? 5);
  const gstAmount = q.manualTaxOverride !== undefined && q.manualTaxOverride !== ''
    ? Number(q.manualTaxOverride)
    : Math.round((taxable * gstRate) / 100);

  const grandTotal = taxable + gstAmount;
  const advancePaid = Number(q.advancePaid) || 0;
  const balanceDue = Math.max(0, grandTotal - advancePaid);

  const isConfirmed = q.status === 'confirmed';
  const displayId = q.quoteNo || q.id;
  const driverName = q.customDriverName || q.driverName || 'Assigned Prior to Departure';
  const driverPhone = q.customDriverPhone || q.driverPhone || '+91 77900 08877';
  const vehicleModel = q.customVehicleModel || q.driverCabType || q.vehicleType || (rates[0]?.cabName) || 'Sanitized Private AC Cab';
  const vehicleNumber = q.customVehicleNumber || q.driverCabNo || 'Verified Commercial Plate';
  const totalPages = 4;

  const handleCopyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    toast.success('Proposal link copied to clipboard!');
  };

  const handleShareWhatsApp = () => {
    const cleanPhone = (q.guestPhone || '').replace(/\D/g, '');
    const waNum = cleanPhone.length === 10 ? `91${cleanPhone}` : cleanPhone;
    const msg = encodeURIComponent(
      `*OUR DREAM TRIP - ${isConfirmed ? 'BOOKING CONFIRMATION' : 'TOUR PROPOSAL'} (${displayId})*\n\n` +
      `Dear *${q.guestName}*,\n` +
      `Package: *${q.packageTitle || q.destination || 'Custom Odisha Tour'}*\n` +
      `Duration: ${q.durationDays || itinerary.length || 1} Days | Guests: ${q.paxCount || 2} Pax\n` +
      `Total Investment: *₹${grandTotal.toLocaleString('en-IN')}* (incl. GST)\n` +
      (advancePaid > 0 ? `Advance Paid: ₹${advancePaid.toLocaleString('en-IN')} | Balance Due: ₹${balanceDue.toLocaleString('en-IN')}\n` : '') +
      `\nView Full 4-Page Proposal:\n${window.location.href}\n\n` +
      `Desk: +91 77900 08877 | www.ourdreamtrip.com`
    );
    window.open(waNum ? `https://wa.me/${waNum}?text=${msg}` : `https://wa.me/?text=${msg}`, '_blank');
  };

  const handleSendEmail = async () => {
    setSendingEmail(true);
    try {
      const res = await fetch(`/api/admin/quotations/${q.id}/send`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        body: JSON.stringify({ email: q.guestEmail })
      });
      if (res.ok) {
        toast.success(`Quotation #${displayId} marked as Sent!`);
        setQ(prev => prev ? { ...prev, status: 'sent' } : prev);
      } else {
        toast.error('Failed to update quotation send status');
      }
    } catch {
      toast.error('Network error while updating status');
    } finally {
      setSendingEmail(false);
    }
  };

  const handleDownloadPdf = async () => {
    if (!pagesContainerRef.current) return;
    setDownloadingPdf(true);
    toast.loading('Exporting 4-Page A4 PDF...', { id: 'pdf-gen' });
    try {
      const [{ default: html2canvas }, { default: jsPDF }] = await Promise.all([
        import('html2canvas-pro'),
        import('jspdf')
      ]);
      const pageNodes = pagesContainerRef.current.querySelectorAll('.a4-sheet-page');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pdfW = pdf.internal.pageSize.getWidth();
      const pdfH = pdf.internal.pageSize.getHeight();

      for (let i = 0; i < pageNodes.length; i++) {
        const node = pageNodes[i] as HTMLElement;
        const canvas = await html2canvas(node, { scale: 2, useCORS: true, logging: false });
        const imgData = canvas.toDataURL('image/jpeg', 0.95);
        const renderH = Math.min(pdfH, (canvas.height * pdfW) / canvas.width);
        if (i > 0) pdf.addPage();
        pdf.addImage(imgData, 'JPEG', 0, 0, pdfW, renderH);
      }

      const filename = isConfirmed
        ? `Our_Dream_Trip_Booking_Confirmation_${displayId}.pdf`
        : `Our_Dream_Trip_Quotation_${displayId}.pdf`;
      pdf.save(filename);
      toast.success('4-Page A4 PDF downloaded!', { id: 'pdf-gen' });
    } catch (err) {
      console.error(err);
      toast.error('PDF export failed — use Print → Save as PDF instead.', { id: 'pdf-gen' });
    } finally {
      setDownloadingPdf(false);
    }
  };

  const PageFooter = ({ pageNum }: { pageNum: number }) => (
    <div
      className="mt-6 pt-3.5 border-t flex items-center justify-between text-[10px] font-bold uppercase tracking-wider"
      style={{ borderColor: theme.border, color: theme.muted }}
    >
      <span>Our Dream Trip - Holidays &amp; Tours &nbsp;|&nbsp; Ref: {displayId}</span>
      <span className="px-2.5 py-0.5 rounded-full border text-[9px]" style={{ borderColor: theme.border }}>
        Page {pageNum} of {totalPages}
      </span>
    </div>
  );

  const PageHeaderMini = ({ title, subtitle }: { title: string; subtitle: string }) => (
    <div className="flex items-center justify-between pb-4 mb-5 border-b-2" style={{ borderColor: theme.accent }}>
      <div className="flex items-center gap-3">
        <img src="/images/logo.png" alt="Our Dream Trip" className="w-10 h-10 rounded-xl object-contain bg-white border p-1" crossOrigin="anonymous" />
        <div>
          <h3 className="text-base font-black tracking-tight" style={{ color: theme.primary }}>{title}</h3>
          <p className="text-[11px] font-semibold" style={{ color: theme.muted }}>{subtitle}</p>
        </div>
      </div>
      <div className="text-right">
        <span className="text-[10px] font-black uppercase tracking-widest block" style={{ color: theme.accent }}>OUR DREAM TRIP</span>
        <span className="text-[11px] font-mono font-bold" style={{ color: theme.muted }}>#{displayId}</span>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen py-6 px-3 sm:px-6 transition-colors" style={{ backgroundColor: theme.shellBg }}>
      {/* ── FLOATING ACTION TOOLBAR (NO-PRINT) ── */}
      <div className="no-print max-w-[920px] mx-auto mb-6 bg-white/95 backdrop-blur-md border border-slate-200 rounded-2xl p-3.5 shadow-xl flex flex-wrap items-center justify-between gap-3 sticky top-3 z-50">
        <div className="flex items-center gap-2.5 flex-wrap">
          <Link
            to="/admin#quotations"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold"
          >
            <ArrowLeft size={14} /> Back to Admin
          </Link>
          <select
            value={themeKey}
            onChange={e => setThemeKey(e.target.value as keyof typeof PAGE_THEMES)}
            className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-bold text-slate-800 outline-none cursor-pointer"
          >
            {Object.entries(PAGE_THEMES).map(([k, val]) => (
              <option key={k} value={k}>{val.label}</option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button type="button" onClick={handleCopyLink} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold">
            <Copy size={13} /> Copy Link
          </button>
          <button type="button" onClick={handleShareWhatsApp} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold">
            <MessageCircle size={13} /> WhatsApp
          </button>
          <button type="button" onClick={handleSendEmail} disabled={sendingEmail} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold">
            <Send size={13} /> {sendingEmail ? 'Sending...' : 'Mark Sent'}
          </button>
          <button type="button" onClick={handleDownloadPdf} disabled={downloadingPdf} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-black">
            <Download size={13} /> Download 4-Page PDF
          </button>
          <button type="button" onClick={() => window.print()} className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold">
            <Printer size={13} /> Print
          </button>
        </div>
      </div>

      {/* ── 4-PAGE A4 EDITORIAL PROPOSAL SHEETS ── */}
      <div ref={pagesContainerRef} className="max-w-[960px] mx-auto space-y-4 print:space-y-0">

        {/* ==================== PAGE 1 OF 4: COVER, GUEST DOSSIER, HOSPITALITY & FLEET ==================== */}
        <section
          className="a4-sheet-page relative rounded-2xl shadow-2xl overflow-hidden flex flex-col p-6 sm:p-8 pl-9 sm:pl-11 border print:shadow-none print:rounded-none print:break-after-page"
          style={{ backgroundColor: theme.sheetBg, borderColor: theme.border }}
        >
          {/* Left Vertical Brand Accent Strip */}
          <div className="absolute left-0 top-0 bottom-0 w-2.5" style={{ background: theme.accentBar }} />

          {/* Split Editorial Cover Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5 pb-6 border-b-2" style={{ borderColor: theme.border }}>
            <div className="flex items-center gap-4">
              <img
                src="/images/logo.png"
                alt="Our Dream Trip Logo"
                className="w-20 h-20 rounded-2xl object-contain bg-white border shadow-sm p-1.5 shrink-0"
                crossOrigin="anonymous"
              />
              <div>
                <span
                  className="inline-block px-3 py-0.5 rounded-full text-[10px] font-black uppercase tracking-widest mb-1.5"
                  style={{ backgroundColor: theme.accentSoft, color: theme.accent, border: `1px solid ${theme.border}` }}
                >
                  {isConfirmed ? 'CONFIRMED BOOKING VOUCHER' : (q.quotationType || 'OFFICIAL TOUR PROPOSAL')}
                </span>
                <h1 className="text-2xl sm:text-3xl font-black tracking-tight" style={{ color: theme.primary }}>
                  OUR DREAM TRIP
                </h1>
                <p className="text-xs font-bold" style={{ color: theme.muted }}>
                  Holidays &amp; Tours · Premier Govt. Regd. DMC for Odisha &amp; India
                </p>
                <p className="text-[11px] mt-1 font-medium" style={{ color: theme.muted }}>
                  📞 +91 77900 08877 &nbsp;|&nbsp; ✉️ ourdreamtrip1@gmail.com &nbsp;|&nbsp; 🌐 www.ourdreamtrip.com
                </p>
              </div>
            </div>

            <div className="rounded-2xl p-4 text-white min-w-[210px] shadow-lg" style={{ backgroundColor: theme.headerBg }}>
              <span className="text-[9px] font-black uppercase tracking-widest text-amber-300 block">Proposal Reference</span>
              <strong className="text-sm font-mono block mt-0.5">#{displayId}</strong>
              <span className="text-[10px] text-white/75 block mt-1">
                Date: {new Date(q.createdAt || Date.now()).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
              </span>
              <div className="mt-2.5 pt-2 border-t border-white/15 flex items-baseline justify-between">
                <span className="text-[10px] text-amber-300 font-bold uppercase">Package Total</span>
                <strong className="text-xl font-black">₹{grandTotal.toLocaleString('en-IN')}</strong>
              </div>
            </div>
          </div>

          {/* Warm Personalized Welcome */}
          <div className="my-6 rounded-2xl p-5 border" style={{ backgroundColor: theme.accentSoft, borderColor: theme.border }}>
            <p className="text-xs font-black uppercase tracking-wider mb-1" style={{ color: theme.accent }}>
              Namaste &amp; Warm Greetings from Our Dream Trip!
            </p>
            <p className="text-sm leading-relaxed" style={{ color: theme.primary }}>
              Dear <strong>{q.guestName || 'Valued Guest'}</strong>, thank you for choosing <strong>Our Dream Trip</strong>. We have crafted a customized, transparent, and comfort-first holiday proposal for <strong>{q.packageTitle || q.destination || 'your upcoming journey'}</strong>.
            </p>
          </div>

          {/* 2-Column Guest & Trip Specification */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-6">
            <div className="rounded-2xl p-5 border space-y-3" style={{ borderColor: theme.border }}>
              <h3 className="text-xs font-black uppercase tracking-wider flex items-center gap-2 pb-2 border-b" style={{ color: theme.primary, borderColor: theme.border }}>
                <Users size={14} style={{ color: theme.accent }} /> Guest &amp; Contact Dossier
              </h3>
              <div className="space-y-2 text-xs">
                <div className="flex justify-between"><span style={{ color: theme.muted }}>Guest Name</span><strong style={{ color: theme.primary }}>{q.guestName}</strong></div>
                <div className="flex justify-between"><span style={{ color: theme.muted }}>Mobile / WhatsApp</span><strong style={{ color: theme.primary }}>{q.guestPhone}</strong></div>
                <div className="flex justify-between"><span style={{ color: theme.muted }}>Email Address</span><strong style={{ color: theme.primary }}>{q.guestEmail || '—'}</strong></div>
                {q.companyName && <div className="flex justify-between"><span style={{ color: theme.muted }}>Company / GSTIN</span><strong style={{ color: theme.primary }}>{q.companyName} {q.gstin ? `(${q.gstin})` : ''}</strong></div>}
                {q.agencyName && <div className="flex justify-between"><span style={{ color: theme.muted }}>B2B Agency</span><strong style={{ color: theme.primary }}>{q.agencyName}</strong></div>}
                <div className="flex justify-between">
                  <span style={{ color: theme.muted }}>Group Size</span>
                  <strong style={{ color: theme.primary }}>
                    {q.adultCount ? `${q.adultCount} Adults` : `${q.paxCount || 2} Guests`}
                    {q.childCount ? ` + ${q.childCount} Kids` : ''}
                  </strong>
                </div>
                {q.kidsNote && <p className="text-[11px] italic" style={{ color: theme.muted }}>Kids Note: {q.kidsNote}</p>}
              </div>
            </div>

            <div className="rounded-2xl p-5 border space-y-3" style={{ borderColor: theme.border }}>
              <h3 className="text-xs font-black uppercase tracking-wider flex items-center gap-2 pb-2 border-b" style={{ color: theme.primary, borderColor: theme.border }}>
                <Calendar size={14} style={{ color: theme.accent }} /> Journey Schedule &amp; Route
              </h3>
              <div className="space-y-2 text-xs">
                <div className="flex justify-between gap-2"><span style={{ color: theme.muted }}>Package</span><strong className="text-right" style={{ color: theme.primary }}>{q.packageTitle || q.destination}</strong></div>
                <div className="flex justify-between"><span style={{ color: theme.muted }}>Duration</span><strong style={{ color: theme.primary }}>{q.durationDays || itinerary.length || 1} Days</strong></div>
                <div className="flex justify-between"><span style={{ color: theme.muted }}>Pickup Date</span><strong style={{ color: theme.primary }}>{q.pickupDate || 'Flexible'}</strong></div>
                <div className="flex justify-between gap-2"><span style={{ color: theme.muted }}>Pickup Point</span><strong className="text-right" style={{ color: theme.primary }}>{q.pickupAddress || 'Bhubaneswar Airport / Station'}</strong></div>
                <div className="flex justify-between"><span style={{ color: theme.muted }}>Return Date</span><strong style={{ color: theme.primary }}>{q.returnDate || 'As per schedule'}</strong></div>
                <div className="flex justify-between gap-2"><span style={{ color: theme.muted }}>Drop Point</span><strong className="text-right" style={{ color: theme.primary }}>{q.returnAddress || 'Bhubaneswar Airport / Station'}</strong></div>
              </div>
            </div>
          </div>

          {/* Hospitality & Fleet Assignment Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-6">
            <div className="rounded-2xl p-5 border space-y-3" style={{ borderColor: theme.border }}>
              <h3 className="text-xs font-black uppercase tracking-wider flex items-center gap-2 pb-2 border-b" style={{ color: theme.primary, borderColor: theme.border }}>
                <Building2 size={14} style={{ color: theme.accent }} /> Accommodation Plan
              </h3>
              {hotels.length > 0 ? (
                <div className="space-y-2.5">
                  {hotels.map((h, i) => (
                    <div key={i} className="p-2.5 rounded-xl border text-xs" style={{ borderColor: theme.border }}>
                      <div className="flex justify-between font-black" style={{ color: theme.primary }}>
                        <span>{h.hotelName}</span>
                        <span>{h.nights || 1} Nights</span>
                      </div>
                      <p className="text-[11px] mt-0.5" style={{ color: theme.muted }}>
                        {h.roomCategory || h.roomType || 'Deluxe Room'} • {h.mealPlan || 'Breakfast Included'}
                        {h.roomsCount ? ` • ${h.roomsCount} Room(s)` : ''}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs" style={{ color: theme.muted }}>
                  <strong style={{ color: theme.primary }}>Category:</strong> {q.hotelCategory || 'Handpicked 3★ / 4★ Verified Stays with Breakfast'}
                </p>
              )}
            </div>

            <div className="rounded-2xl p-5 border space-y-3" style={{ borderColor: theme.border }}>
              <h3 className="text-xs font-black uppercase tracking-wider flex items-center gap-2 pb-2 border-b" style={{ color: theme.primary, borderColor: theme.border }}>
                <Car size={14} style={{ color: theme.accent }} /> Fleet &amp; Chauffeur Assignment
              </h3>
              <div className="space-y-2 text-xs">
                <div className="flex justify-between"><span style={{ color: theme.muted }}>Vehicle Model</span><strong style={{ color: theme.primary }}>{vehicleModel}</strong></div>
                <div className="flex justify-between"><span style={{ color: theme.muted }}>Plate / Class</span><strong style={{ color: theme.primary }}>{vehicleNumber}</strong></div>
                <div className="flex justify-between"><span style={{ color: theme.muted }}>Chauffeur</span><strong style={{ color: theme.primary }}>{driverName}</strong></div>
                <div className="flex justify-between"><span style={{ color: theme.muted }}>Driver Helpline</span><strong style={{ color: theme.primary }}>{driverPhone}</strong></div>
                {q.driverLicense && <div className="flex justify-between"><span style={{ color: theme.muted }}>License / Exp</span><strong style={{ color: theme.primary }}>{q.driverLicense} {q.driverExperience ? `(${q.driverExperience})` : ''}</strong></div>}
                {(q.kmLimit || q.extraKmRate || q.rentalLocationNote) && (
                  <p className="text-[11px] pt-1 border-t" style={{ color: theme.muted, borderColor: theme.border }}>
                    KM Limit: {q.kmLimit || 'As per plan'} {q.extraKmRate ? `• Extra KM: ₹${q.extraKmRate}/km` : ''} {q.rentalLocationNote ? `• ${q.rentalLocationNote}` : ''}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Why Travel With Our Dream Trip Trust Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-2">
            {[
              { title: 'Govt. Regd. DMC', sub: 'DOT/ODISHA/2016-8941' },
              { title: 'Verified Stays', sub: '3★ / 4★ Handpicked Hotels' },
              { title: 'Sanitized AC Fleet', sub: 'Police-Verified Drivers' },
              { title: '24×7 Concierge', sub: '+91 77900 08877' }
            ].map((item, i) => (
              <div key={i} className="rounded-xl p-3 border text-center" style={{ borderColor: theme.border, backgroundColor: theme.accentSoft }}>
                <strong className="block text-[11px] font-black" style={{ color: theme.primary }}>{item.title}</strong>
                <span className="block text-[9.5px] font-semibold mt-0.5" style={{ color: theme.muted }}>{item.sub}</span>
              </div>
            ))}
          </div>

          <PageFooter pageNum={1} />
        </section>

        {/* ==================== PAGE 2 OF 4: DAY-WISE CURATED ITINERARY ==================== */}
        <section
          className="a4-sheet-page relative rounded-2xl shadow-2xl overflow-hidden flex flex-col p-6 sm:p-8 pl-9 sm:pl-11 border print:shadow-none print:rounded-none print:break-after-page"
          style={{ backgroundColor: theme.sheetBg, borderColor: theme.border }}
        >
          <div className="absolute left-0 top-0 bottom-0 w-2.5" style={{ background: theme.accentBar }} />
          <PageHeaderMini
            title="Curated Day-Wise Tour Itinerary"
            subtitle={`${q.packageTitle || q.destination || 'Odisha Tour'} · ${itinerary.length || q.durationDays || 1} Days Plan`}
          />

          {itinerary.length > 0 ? (
            <div className="space-y-4 flex-1">
              {itinerary.map((day, idx) => (
                <div
                  key={idx}
                  className="rounded-2xl p-4 border relative overflow-hidden"
                  style={{ borderColor: theme.border }}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                    <div className="flex items-center gap-2.5">
                      <span
                        className="px-2.5 py-1 rounded-lg text-[10px] font-black text-white uppercase tracking-wider"
                        style={{ backgroundColor: theme.headerBg }}
                      >
                        Day {String(idx + 1).padStart(2, '0')}
                      </span>
                      <h4 className="text-sm font-black" style={{ color: theme.primary }}>
                        {day.title || `Day ${idx + 1} Exploration`}
                      </h4>
                    </div>
                    <div className="flex flex-wrap gap-1.5 text-[10px] font-bold">
                      {day.date && <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">{day.date}</span>}
                      {(day.pickupTime || day.dropTime) && (
                        <span className="px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 inline-flex items-center gap-1">
                          <Clock size={10} /> {day.pickupTime || '09:00 AM'} – {day.dropTime || '07:00 PM'}
                        </span>
                      )}
                      {day.stay && (
                        <span className="px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 inline-flex items-center gap-1">
                          <BedDouble size={10} /> {day.stay}
                        </span>
                      )}
                      {day.meals && (
                        <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 inline-flex items-center gap-1">
                          <Utensils size={10} /> {day.meals}
                        </span>
                      )}
                    </div>
                  </div>
                  {day.description && (
                    <p className="text-xs leading-relaxed whitespace-pre-line" style={{ color: theme.muted }}>
                      {day.description}
                    </p>
                  )}
                  {Array.isArray(day.locations) && day.locations.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mt-2.5 pt-2 border-t" style={{ borderColor: theme.border }}>
                      {day.locations.map((loc, lIdx) => (
                        <span key={lIdx} className="px-2.5 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[10px] font-bold">
                          📍 {loc.name}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="flex-1 flex items-center justify-center text-sm" style={{ color: theme.muted }}>
              Custom itinerary will be finalized with your assigned tour coordinator.
            </div>
          )}

          <PageFooter pageNum={2} />
        </section>

        {/* ==================== PAGE 3 OF 4: INVESTMENT LEDGER & INCLUSIONS/EXCLUSIONS ==================== */}
        <section
          className="a4-sheet-page relative rounded-2xl shadow-2xl overflow-hidden flex flex-col p-6 sm:p-8 pl-9 sm:pl-11 border print:shadow-none print:rounded-none print:break-after-page"
          style={{ backgroundColor: theme.sheetBg, borderColor: theme.border }}
        >
          <div className="absolute left-0 top-0 bottom-0 w-2.5" style={{ background: theme.accentBar }} />
          <PageHeaderMini
            title="Investment Ledger & Package Scope"
            subtitle="100% Transparent Billing · Zero Hidden Charges"
          />

          {/* Itemized Rates Table */}
          {rates.length > 0 && (
            <div className="mb-6">
              <h4 className="text-xs font-black uppercase tracking-wider mb-2.5 flex items-center gap-2" style={{ color: theme.primary }}>
                <FileText size={14} style={{ color: theme.accent }} /> Itemized Services &amp; Vehicle Tariff
              </h4>
              <div className="overflow-x-auto rounded-2xl border" style={{ borderColor: theme.border }}>
                <table className="w-full text-left text-xs">
                  <thead className="text-white text-[10px] uppercase font-black" style={{ backgroundColor: theme.headerBg }}>
                    <tr>
                      <th className="px-4 py-3">Description / Vehicle</th>
                      <th className="px-4 py-3 text-center">Qty</th>
                      <th className="px-4 py-3 text-right">Unit Rate</th>
                      <th className="px-4 py-3 text-right">Line Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y" style={{ borderColor: theme.border }}>
                    {rates.map((r, i) => (
                      <tr key={i}>
                        <td className="px-4 py-3 font-bold" style={{ color: theme.primary }}>{r.cabName}</td>
                        <td className="px-4 py-3 text-center" style={{ color: theme.muted }}>{r.qty}</td>
                        <td className="px-4 py-3 text-right" style={{ color: theme.muted }}>₹{Number(r.rate).toLocaleString('en-IN')}</td>
                        <td className="px-4 py-3 text-right font-black" style={{ color: theme.primary }}>
                          ₹{((Number(r.qty) || 1) * (Number(r.rate) || 0)).toLocaleString('en-IN')}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Financial Summary Box */}
          <div className="rounded-2xl p-5 border mb-6" style={{ backgroundColor: theme.accentSoft, borderColor: theme.border }}>
            <h4 className="text-xs font-black uppercase tracking-wider mb-3 flex items-center gap-2" style={{ color: theme.primary }}>
              <CreditCard size={14} style={{ color: theme.accent }} /> Financial &amp; Tax Summary
            </h4>
            <div className="space-y-2 text-xs">
              <div className="flex justify-between"><span style={{ color: theme.muted }}>Package / Fleet Subtotal</span><strong style={{ color: theme.primary }}>₹{subtotal.toLocaleString('en-IN')}</strong></div>
              {discount > 0 && (
                <div className="flex justify-between text-emerald-700 font-bold">
                  <span>Special Discount {q.couponCode ? `(${q.couponCode})` : ''}</span>
                  <span>- ₹{discount.toLocaleString('en-IN')}</span>
                </div>
              )}
              <div className="flex justify-between"><span style={{ color: theme.muted }}>GST ({gstRate}%)</span><strong style={{ color: theme.primary }}>₹{gstAmount.toLocaleString('en-IN')}</strong></div>
              <div className="border-t pt-2.5 mt-2 flex justify-between text-lg font-black" style={{ borderColor: theme.border, color: theme.primary }}>
                <span>Grand Total</span>
                <span>₹{grandTotal.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between text-emerald-700 font-bold">
                <span>Advance Paid {q.paymentMode ? `(${q.paymentMode})` : ''}</span>
                <span>₹{advancePaid.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between text-rose-600 font-black text-sm pt-1.5 border-t border-dashed" style={{ borderColor: theme.border }}>
                <span>Balance Due</span>
                <span>₹{balanceDue.toLocaleString('en-IN')}</span>
              </div>
            </div>
          </div>

          {/* Inclusions & Exclusions Split */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 flex-1">
            <div className="rounded-2xl p-5 border border-emerald-200 bg-emerald-50/50">
              <h4 className="text-xs font-black text-emerald-900 uppercase tracking-wider mb-3 flex items-center gap-2">
                <CheckCircle size={14} className="text-emerald-600" /> What&apos;s Included
              </h4>
              <ul className="space-y-2 text-xs text-slate-700">
                {(inclusions.length > 0 ? inclusions : ['Private AC Vehicle for all sightseeing & transfers', 'Toll tax, parking, fuel & driver allowance', 'Handpicked hotel stay with breakfast']).map((inc, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <Check size={14} className="text-emerald-600 shrink-0 mt-0.5" />
                    <span>{inc}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl p-5 border border-rose-200 bg-rose-50/50">
              <h4 className="text-xs font-black text-rose-900 uppercase tracking-wider mb-3 flex items-center gap-2">
                <X size={14} className="text-rose-600" /> What&apos;s Excluded
              </h4>
              <ul className="space-y-2 text-xs text-slate-700">
                {(exclusions.length > 0 ? exclusions : ['Airfare / Train tickets', 'Monument entry, safari & boating fees', 'Personal expenses & meals not listed']).map((exc, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <X size={14} className="text-rose-500 shrink-0 mt-0.5" />
                    <span>{exc}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <PageFooter pageNum={3} />
        </section>

        {/* ==================== PAGE 4 OF 4: PAYMENT DESK, TERMS, SIGNATORY & LEGAL HQ ==================== */}
        <section
          className="a4-sheet-page relative rounded-2xl shadow-2xl overflow-hidden flex flex-col p-6 sm:p-8 pl-9 sm:pl-11 border print:shadow-none print:rounded-none"
          style={{ backgroundColor: theme.sheetBg, borderColor: theme.border }}
        >
          <div className="absolute left-0 top-0 bottom-0 w-2.5" style={{ background: theme.accentBar }} />
          <PageHeaderMini
            title="Payment Desk, Booking Terms & Authorization"
            subtitle="Official Booking Confirmation & DMC Certification"
          />

          {/* UPI & Payment Policy */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-6">
            <div className="rounded-2xl p-5 border space-y-2.5" style={{ borderColor: theme.border, backgroundColor: theme.accentSoft }}>
              <h4 className="text-xs font-black uppercase tracking-wider flex items-center gap-2" style={{ color: theme.primary }}>
                <CreditCard size={14} style={{ color: theme.accent }} /> Instant UPI &amp; Payment Desk
              </h4>
              <p className="text-xs" style={{ color: theme.muted }}>Pay booking advance securely via UPI / GPay / PhonePe:</p>
              <div className="flex items-center justify-between bg-white rounded-xl px-3.5 py-2.5 border border-slate-200">
                <strong className="font-mono text-sm text-slate-900">7790008877@ybl</strong>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText('7790008877@ybl');
                    toast.success('UPI ID (7790008877@ybl) copied!');
                  }}
                  className="no-print px-2.5 py-1 rounded-lg bg-amber-500 text-slate-950 text-[10px] font-black"
                >
                  Copy UPI
                </button>
              </div>
              <p className="text-[11px]" style={{ color: theme.muted }}>
                24×7 Billing Helpline: <strong>+91 77900 08877</strong> • Email: <strong>ourdreamtrip1@gmail.com</strong>
              </p>
              {paymentHistory.length > 0 && (
                <p className="text-[11px] font-bold text-emerald-700">✓ {paymentHistory.length} payment receipt(s) recorded</p>
              )}
            </div>

            <div className="rounded-2xl p-5 border space-y-2" style={{ borderColor: theme.border }}>
              <h4 className="text-xs font-black uppercase tracking-wider pb-2 border-b" style={{ color: theme.primary, borderColor: theme.border }}>
                Booking &amp; Cancellation Policy
              </h4>
              <ul className="space-y-1.5 text-xs" style={{ color: theme.muted }}>
                <li>• 25% advance to confirm booking; balance upon arrival or 7 days prior.</li>
                <li>• 100% full refund for cancellations made 15+ days before travel date.</li>
                <li>• Free rescheduling available up to 7 days prior to journey start.</li>
                <li>• All vehicles are deep-cleaned, sanitized &amp; driven by verified chauffeurs.</li>
              </ul>
            </div>
          </div>

          {/* Prepared By & Digital Signatory */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-6 items-center">
            <div className="rounded-2xl p-5 border flex items-center gap-4" style={{ borderColor: theme.border }}>
              <img src={rep.avatarUrl} alt={rep.name} className="w-16 h-16 rounded-2xl object-contain bg-white border p-1 shrink-0" crossOrigin="anonymous" />
              <div className="text-xs">
                <span className="text-[9px] font-black uppercase tracking-widest block" style={{ color: theme.accent }}>
                  Prepared By (Executive Tour Representative)
                </span>
                <strong className="text-sm block mt-0.5" style={{ color: theme.primary }}>{rep.name}</strong>
                <span className="block font-semibold" style={{ color: theme.muted }}>{rep.title} • {rep.licNo}</span>
                <span className="block mt-1" style={{ color: theme.muted }}>📞 {rep.phone} • ✉️ {rep.email}</span>
              </div>
            </div>

            <div className="rounded-2xl p-5 border text-right" style={{ borderColor: theme.border }}>
              <p className="text-3xl font-bold italic" style={{ fontFamily: "'Playfair Display', serif", color: theme.accent }}>
                Our Dream Trip
              </p>
              <div className="inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-wider text-emerald-700 mt-1">
                <ShieldCheck size={14} /> Digitally Certified &amp; Endorsed
              </div>
              <p className="text-[10px] font-mono mt-0.5" style={{ color: theme.muted }}>Authorized Signatory: {rep.name}</p>
            </div>
          </div>

          {/* Legal Footnote & Head Office */}
          <div className="rounded-2xl p-5 border space-y-2.5 text-center mt-5 mb-2" style={{ borderColor: theme.border, backgroundColor: theme.accentSoft }}>
            <div className="flex flex-wrap justify-between items-center gap-2 text-[10px] font-bold uppercase tracking-wider" style={{ color: theme.muted }}>
              <span>REGD: DOT/ODISHA/TOUR/2016-8941</span>
              <span>WEB: www.ourdreamtrip.com</span>
              <span>HELPLINE: +91 77900 08877</span>
              <span className="font-extrabold" style={{ color: theme.accent }}>Accounts: ourdreamtrip1@gmail.com</span>
            </div>
            <div className="h-px" style={{ backgroundColor: theme.border }} />
            <p className="text-[11px] font-bold" style={{ color: theme.muted }}>
              <strong style={{ color: theme.primary }}>Head Office:</strong> 1850, Jaishpatna, Plot No. 478, Near Paat Sahanipur Toll Plaza, ଜଇଶିପାଟଣା, Patasahanipur, Odisha 752104
            </p>
            <p className="text-[10px] font-extrabold uppercase tracking-wider" style={{ color: theme.accent }}>
              Our Dream Trip - Holidays &amp; Tours — Crafting Memorable Travel Experiences Across Odisha &amp; Incredible India
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
              <img src="/images/logo.png" alt="Our Dream Trip Logo" className="h-7 w-auto object-contain rounded" crossOrigin="anonymous" />
              {['🏛️ Govt. Regd. DMC', '🚗 Sanitized AC Fleet', '🏨 Verified Stays', '📞 24×7 Concierge'].map((b, i) => (
                <span key={i} className="px-3 py-1 rounded-full bg-white border border-slate-200 text-[9px] font-extrabold text-slate-700">
                  {b}
                </span>
              ))}
            </div>
          </div>

          <PageFooter pageNum={4} />
        </section>
      </div>
    </div>
  );
}
