import React, { useEffect, useRef, useState } from 'react';
import { useParams, Link, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft, Copy, CheckCircle, Send, Printer, Download, Mail,
  Users, Clock, BedDouble, FileText, Compass, Check, X,
  Building2, Utensils, Car, Phone, MapPin, ShieldCheck, Calendar,
  CreditCard, Sparkles, MessageCircle, Award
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
  image?: string;
  images?: string[];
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
  pricePerNight?: number;
  amenities?: string | string[];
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
  manualAdvanceOverride?: number | string;
  advancePercent?: number;
  kmLimit?: string;
  extraKmRate?: string;
  rentalLocationNote?: string;
  paymentMode?: string;
  paymentRef?: string;
  paymentDate?: string;
  advancePaid?: number;
  paymentHistory?: string | any[];
  representative?: string;
  driverId?: string;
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
  quotationType?: string;
  quotationBrand?: string;
  clientCategory?: string;
  agencyName?: string;
  agencyContactPerson?: string;
  agencyPhone?: string;
  agencyEmail?: string;
  agencyGst?: string;
  gstSent?: boolean;
  gstSentAt?: string;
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
      whatsapp: '+91 77900 08877',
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
      whatsapp: '+91 77900 08877',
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
      whatsapp: '+91 77900 08877',
      email: 'ourdreamtrip1@gmail.com',
      avatarUrl: '/images/logo.png',
      licNo: 'ODT/OD-TEAM/01'
    };
  }
  return {
    name: 'Our Dream Trip Desk',
    title: 'Founder & Tour Director',
    phone: '+91 77900 08877',
    whatsapp: '+91 77900 08877',
    email: 'ourdreamtrip1@gmail.com',
    avatarUrl: '/images/logo.png',
    licNo: 'ODT/OD-MEMBER/0001'
  };
};

const DOSSIER_THEMES = {
  ocean_navy: {
    label: '🌊 Ocean Navy & Gold',
    heroBg: 'linear-gradient(135deg, #031538 0%, #06245f 55%, #0d3885 100%)',
    accent: '#f59e0b',
    accentSoft: '#fffbeb',
    accentBorder: '#fde68a',
    primaryText: '#06245f',
    badgeBg: '#eff6ff',
    badgeText: '#1e40af',
    pageBg: '#f1f5f9',
    cardBg: '#ffffff',
    border: '#e2e8f0',
    isDark: false
  },
  emerald_heritage: {
    label: '🌿 Emerald Heritage',
    heroBg: 'linear-gradient(135deg, #022c22 0%, #064e3b 60%, #047857 100%)',
    accent: '#10b981',
    accentSoft: '#ecfdf5',
    accentBorder: '#a7f3d0',
    primaryText: '#064e3b',
    badgeBg: '#ecfdf5',
    badgeText: '#065f46',
    pageBg: '#f0fdf4',
    cardBg: '#ffffff',
    border: '#d1fae5',
    isDark: false
  },
  sunset_amber: {
    label: '🌅 Sunset Amber & Slate',
    heroBg: 'linear-gradient(135deg, #1e1b4b 0%, #4c1d95 50%, #b45309 100%)',
    accent: '#f97316',
    accentSoft: '#fff7ed',
    accentBorder: '#fed7aa',
    primaryText: '#1e1b4b',
    badgeBg: '#fff7ed',
    badgeText: '#9a3412',
    pageBg: '#fafaf9',
    cardBg: '#ffffff',
    border: '#e7e5e4',
    isDark: false
  },
  midnight_exec: {
    label: '🖤 Midnight Executive',
    heroBg: 'linear-gradient(135deg, #09090b 0%, #18181b 60%, #27272a 100%)',
    accent: '#fbbf24',
    accentSoft: '#1f2937',
    accentBorder: '#374151',
    primaryText: '#f8fafc',
    badgeBg: '#1e293b',
    badgeText: '#fbbf24',
    pageBg: '#0f172a',
    cardBg: '#1e293b',
    border: '#334155',
    isDark: true
  }
};

export default function QuotationPreview() {
  const { id } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const { token } = useAuth();
  const sheetRef = useRef<HTMLDivElement>(null);

  const [q, setQ] = useState<Quotation | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [themeKey, setThemeKey] = useState<keyof typeof DOSSIER_THEMES>('ocean_navy');
  const [compactMode, setCompactMode] = useState(false);
  const [sendingEmail, setSendingEmail] = useState(false);
  const [downloadingPdf, setDownloadingPdf] = useState(false);

  const theme = DOSSIER_THEMES[themeKey];

  useEffect(() => {
    const tParam = searchParams.get('theme') as keyof typeof DOSSIER_THEMES | null;
    if (tParam && DOSSIER_THEMES[tParam]) setThemeKey(tParam);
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
          <p className="font-bold text-slate-700 text-sm">Loading Executive Proposal Dossier...</p>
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
      `\nView Full Interactive Proposal:\n${window.location.href}\n\n` +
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
    if (!sheetRef.current) return;
    setDownloadingPdf(true);
    toast.loading('Generating high-resolution PDF dossier...', { id: 'pdf-gen' });
    try {
      const [{ default: html2canvas }, { default: jsPDF }] = await Promise.all([
        import('html2canvas-pro'),
        import('jspdf')
      ]);
      const canvas = await html2canvas(sheetRef.current, { scale: 2, useCORS: true, logging: false });
      const imgData = canvas.toDataURL('image/jpeg', 0.95);
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
      const pageHeight = pdf.internal.pageSize.getHeight();
      let heightLeft = pdfHeight;
      let position = 0;

      pdf.addImage(imgData, 'JPEG', 0, position, pdfWidth, pdfHeight);
      heightLeft -= pageHeight;

      while (heightLeft > 0) {
        position = heightLeft - pdfHeight;
        pdf.addPage();
        pdf.addImage(imgData, 'JPEG', 0, position, pdfWidth, pdfHeight);
        heightLeft -= pageHeight;
      }

      const filename = isConfirmed
        ? `Our_Dream_Trip_Booking_Confirmation_${displayId}.pdf`
        : `Our_Dream_Trip_Quotation_${displayId}.pdf`;
      pdf.save(filename);
      toast.success('PDF downloaded successfully!', { id: 'pdf-gen' });
    } catch (err) {
      console.error(err);
      toast.error('PDF export failed — you can use Print → Save as PDF instead.', { id: 'pdf-gen' });
    } finally {
      setDownloadingPdf(false);
    }
  };

  return (
    <div className="min-h-screen py-6 px-3 sm:px-6 lg:px-10 transition-colors" style={{ backgroundColor: theme.pageBg }}>
      {/* ── FLOATING EXECUTIVE CONTROL BAR (NO-PRINT) ── */}
      <div className="no-print max-w-6xl mx-auto mb-6 bg-white/95 backdrop-blur-md border border-slate-200 rounded-2xl p-3.5 shadow-lg flex flex-wrap items-center justify-between gap-3 sticky top-3 z-50">
        <div className="flex items-center gap-2.5 flex-wrap">
          <Link
            to="/admin#quotations"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold transition-colors"
          >
            <ArrowLeft size={14} /> Back to Admin
          </Link>

          <select
            value={themeKey}
            onChange={e => setThemeKey(e.target.value as keyof typeof DOSSIER_THEMES)}
            className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-bold text-slate-800 outline-none cursor-pointer"
          >
            {Object.entries(DOSSIER_THEMES).map(([k, val]) => (
              <option key={k} value={k}>{val.label}</option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => setCompactMode(!compactMode)}
            className={`px-3 py-2 rounded-xl text-xs font-bold border transition-colors ${
              compactMode ? 'bg-amber-50 border-amber-300 text-amber-800' : 'bg-slate-50 border-slate-200 text-slate-700'
            }`}
          >
            {compactMode ? 'Expand Full Dossier' : 'Compact Summary'}
          </button>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button type="button" onClick={handleCopyLink} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold">
            <Copy size={13} /> Copy Link
          </button>
          <button type="button" onClick={handleShareWhatsApp} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-sm">
            <MessageCircle size={13} /> WhatsApp
          </button>
          <button type="button" onClick={handleSendEmail} disabled={sendingEmail} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-sm">
            <Send size={13} /> {sendingEmail ? 'Sending...' : 'Mark Sent'}
          </button>
          <button type="button" onClick={handleDownloadPdf} disabled={downloadingPdf} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-black shadow-sm">
            <Download size={13} /> PDF
          </button>
          <button type="button" onClick={() => window.print()} className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold shadow-sm">
            <Printer size={13} /> Print
          </button>
        </div>
      </div>

      {/* ── EXECUTIVE PROPOSAL DOSSIER CONTAINER ── */}
      <div
        ref={sheetRef}
        className="max-w-6xl mx-auto rounded-3xl overflow-hidden shadow-2xl border"
        style={{ backgroundColor: theme.cardBg, borderColor: theme.border }}
      >
        {/* 1. HERO HEADER BANNER */}
        <div className="p-6 sm:p-9 text-white relative overflow-hidden" style={{ background: theme.heroBg }}>
          <div className="absolute -right-16 -top-16 w-64 h-64 rounded-full bg-white/5 pointer-events-none" />
          <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="flex items-start sm:items-center gap-4">
              <img
                src="/images/logo.png"
                alt="Our Dream Trip Logo"
                className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl object-contain bg-white p-1.5 shadow-lg shrink-0"
                crossOrigin="anonymous"
              />
              <div>
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  <span
                    className="px-3 py-0.5 rounded-full text-[10px] font-black uppercase tracking-widest"
                    style={{ backgroundColor: theme.accent, color: '#031538' }}
                  >
                    {isConfirmed ? 'CONFIRMED BOOKING VOUCHER' : (q.quotationType || 'EXECUTIVE TOUR PROPOSAL')}
                  </span>
                  <span className="text-xs font-mono text-white/80">#{displayId}</span>
                </div>
                <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white">OUR DREAM TRIP</h1>
                <p className="text-xs sm:text-sm text-blue-100/90 font-medium">
                  Holidays &amp; Tours · Premier Govt. Regd. DMC for Odisha &amp; Incredible India
                </p>
                <p className="text-[11px] text-white/75 mt-1">
                  📞 +91 77900 08877 &nbsp;•&nbsp; ✉️ ourdreamtrip1@gmail.com &nbsp;•&nbsp; 🌐 www.ourdreamtrip.com
                </p>
              </div>
            </div>

            {/* Grand Total Pill */}
            <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl px-6 py-4 min-w-[230px] text-left lg:text-right">
              <p className="text-[10px] font-extrabold uppercase tracking-widest text-amber-300">
                {isConfirmed ? 'Confirmed Package Value' : 'Total Estimated Investment'}
              </p>
              <p className="text-3xl font-black text-white mt-0.5">
                ₹{grandTotal.toLocaleString('en-IN')}
              </p>
              <p className="text-[11px] text-white/80 mt-1">
                {gstRate > 0 ? `Includes ${gstRate}% GST` : 'Net Payable'} • Issued {new Date(q.createdAt || Date.now()).toLocaleDateString('en-IN')}
              </p>
            </div>
          </div>
        </div>

        {/* 2. EXECUTIVE BENTO GRID: GUEST/TRIP DOSSIER + FINANCIAL SUMMARY */}
        <div className="p-5 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left: Guest & Trip Metadata */}
          <div
            className="lg:col-span-7 rounded-2xl p-5 border space-y-4"
            style={{ borderColor: theme.border, backgroundColor: theme.isDark ? '#0f172a' : '#f8fafc' }}
          >
            <div className="flex items-center justify-between border-b pb-3" style={{ borderColor: theme.border }}>
              <div>
                <span className="text-[10px] font-black uppercase tracking-widest text-amber-600">Prepared Exclusively For</span>
                <h2 className="text-xl font-black mt-0.5" style={{ color: theme.primaryText }}>
                  {q.guestName || 'Valued Guest'}
                </h2>
                {q.companyName && <p className="text-xs font-semibold text-slate-500">{q.companyName} {q.gstin ? `• GSTIN: ${q.gstin}` : ''}</p>}
              </div>
              <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${
                isConfirmed ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-800'
              }`}>
                {q.status || 'Draft'}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="flex items-center gap-2.5">
                <Phone size={14} className="text-amber-500 shrink-0" />
                <div>
                  <span className="block text-[10px] text-slate-400 font-bold uppercase">Mobile / WhatsApp</span>
                  <strong style={{ color: theme.primaryText }}>{q.guestPhone || '—'}</strong>
                </div>
              </div>
              <div className="flex items-center gap-2.5">
                <Mail size={14} className="text-amber-500 shrink-0" />
                <div className="min-w-0">
                  <span className="block text-[10px] text-slate-400 font-bold uppercase">Email</span>
                  <strong className="truncate block" style={{ color: theme.primaryText }}>{q.guestEmail || '—'}</strong>
                </div>
              </div>
              <div className="flex items-center gap-2.5">
                <Compass size={14} className="text-amber-500 shrink-0" />
                <div>
                  <span className="block text-[10px] text-slate-400 font-bold uppercase">Tour Circuit</span>
                  <strong style={{ color: theme.primaryText }}>{q.packageTitle || q.destination || 'Custom Odisha Itinerary'}</strong>
                </div>
              </div>
              <div className="flex items-center gap-2.5">
                <Users size={14} className="text-amber-500 shrink-0" />
                <div>
                  <span className="block text-[10px] text-slate-400 font-bold uppercase">Travellers &amp; Duration</span>
                  <strong style={{ color: theme.primaryText }}>
                    {q.adultCount ? `${q.adultCount} Adults` : `${q.paxCount || 2} Guests`}
                    {q.childCount ? ` + ${q.childCount} Kids` : ''} · {q.durationDays || itinerary.length || 1} Days
                  </strong>
                  {q.kidsNote && <span className="block text-[10px] text-slate-500">{q.kidsNote}</span>}
                </div>
              </div>
              <div className="flex items-center gap-2.5">
                <Calendar size={14} className="text-amber-500 shrink-0" />
                <div>
                  <span className="block text-[10px] text-slate-400 font-bold uppercase">Pickup Schedule</span>
                  <strong style={{ color: theme.primaryText }}>{q.pickupDate || 'Flexible'} {q.pickupAddress ? `• ${q.pickupAddress}` : ''}</strong>
                </div>
              </div>
              <div className="flex items-center gap-2.5">
                <MapPin size={14} className="text-amber-500 shrink-0" />
                <div>
                  <span className="block text-[10px] text-slate-400 font-bold uppercase">Return / Drop</span>
                  <strong style={{ color: theme.primaryText }}>{q.returnDate || 'As per plan'} {q.returnAddress ? `• ${q.returnAddress}` : ''}</strong>
                </div>
              </div>
            </div>

            {q.agencyName && (
              <div className="pt-2 border-t text-xs text-slate-500" style={{ borderColor: theme.border }}>
                <strong>B2B Agency:</strong> {q.agencyName} ({q.agencyContactPerson || ''} {q.agencyPhone ? `• ${q.agencyPhone}` : ''})
              </div>
            )}
          </div>

          {/* Right: Financial Ledger */}
          <div
            className="lg:col-span-5 rounded-2xl p-5 border flex flex-col justify-between"
            style={{ borderColor: theme.accentBorder, backgroundColor: theme.accentSoft }}
          >
            <div>
              <div className="flex items-center gap-2 mb-3">
                <CreditCard size={16} style={{ color: theme.accent }} />
                <h3 className="text-sm font-black uppercase tracking-wider" style={{ color: theme.primaryText }}>
                  Tariff &amp; Payment Breakdown
                </h3>
              </div>

              <div className="space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-600 font-medium">Base Package / Fleet Cost</span>
                  <strong style={{ color: theme.primaryText }}>₹{subtotal.toLocaleString('en-IN')}</strong>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-emerald-700">
                    <span>Special Discount {q.couponCode ? `(${q.couponCode})` : ''}</span>
                    <strong>- ₹{discount.toLocaleString('en-IN')}</strong>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-slate-600 font-medium">GST ({gstRate}%)</span>
                  <strong style={{ color: theme.primaryText }}>₹{gstAmount.toLocaleString('en-IN')}</strong>
                </div>
                <div className="border-t pt-2 mt-2 flex justify-between text-base font-black" style={{ borderColor: theme.accentBorder, color: theme.primaryText }}>
                  <span>Grand Total</span>
                  <span>₹{grandTotal.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between text-emerald-700 font-bold">
                  <span>Advance Received {q.paymentMode ? `(${q.paymentMode})` : ''}</span>
                  <span>₹{advancePaid.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between text-rose-600 font-black text-sm pt-1 border-t border-dashed" style={{ borderColor: theme.accentBorder }}>
                  <span>Balance Payable</span>
                  <span>₹{balanceDue.toLocaleString('en-IN')}</span>
                </div>
              </div>
            </div>

            {/* UPI Quick Pay */}
            <div className="mt-4 pt-3 border-t flex items-center justify-between gap-2 text-[11px]" style={{ borderColor: theme.accentBorder }}>
              <div>
                <span className="block text-[9px] font-bold uppercase text-slate-500">Official UPI / GPay ID</span>
                <strong className="font-mono" style={{ color: theme.primaryText }}>7790008877@ybl</strong>
              </div>
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard.writeText('7790008877@ybl');
                  toast.success('UPI ID (7790008877@ybl) copied!');
                }}
                className="no-print px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-[10px] font-bold text-slate-700 hover:bg-slate-50"
              >
                Copy UPI
              </button>
            </div>
          </div>
        </div>

        {/* 3. ITEMIZED RATES TABLE (IF PRESENT) */}
        {rates.length > 0 && (
          <div className="px-5 sm:px-8 pb-6">
            <h3 className="text-sm font-black uppercase tracking-wider mb-3 flex items-center gap-2" style={{ color: theme.primaryText }}>
              <FileText size={15} style={{ color: theme.accent }} /> Itemized Services &amp; Vehicle Tariff
            </h3>
            <div className="overflow-x-auto rounded-2xl border" style={{ borderColor: theme.border }}>
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-100/80 text-slate-600 uppercase text-[10px] font-black">
                  <tr>
                    <th className="px-4 py-3">Service / Vehicle</th>
                    <th className="px-4 py-3 text-center">Qty</th>
                    <th className="px-4 py-3 text-right">Unit Rate</th>
                    <th className="px-4 py-3 text-right">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y" style={{ borderColor: theme.border }}>
                  {rates.map((r, i) => (
                    <tr key={i}>
                      <td className="px-4 py-3 font-bold" style={{ color: theme.primaryText }}>{r.cabName}</td>
                      <td className="px-4 py-3 text-center text-slate-600">{r.qty}</td>
                      <td className="px-4 py-3 text-right text-slate-600">₹{Number(r.rate).toLocaleString('en-IN')}</td>
                      <td className="px-4 py-3 text-right font-black" style={{ color: theme.primaryText }}>
                        ₹{((Number(r.qty) || 1) * (Number(r.rate) || 0)).toLocaleString('en-IN')}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* 4. VISUAL TIMELINE DAY-WISE ITINERARY */}
        {!compactMode && itinerary.length > 0 && (
          <div className="px-5 sm:px-8 pb-6">
            <h3 className="text-sm font-black uppercase tracking-wider mb-4 flex items-center gap-2" style={{ color: theme.primaryText }}>
              <Sparkles size={15} style={{ color: theme.accent }} /> Day-Wise Tour Itinerary ({itinerary.length} Days)
            </h3>
            <div className="space-y-4 relative before:absolute before:left-5 before:top-2 before:bottom-2 before:w-0.5 before:bg-amber-200">
              {itinerary.map((day, idx) => (
                <div key={idx} className="relative pl-14">
                  <div
                    className="absolute left-0 top-1 w-10 h-10 rounded-xl flex items-center justify-center text-xs font-black text-white shadow-md"
                    style={{ background: theme.heroBg }}
                  >
                    D{String(idx + 1).padStart(2, '0')}
                  </div>
                  <div
                    className="rounded-2xl p-4 border"
                    style={{ borderColor: theme.border, backgroundColor: theme.isDark ? '#0f172a' : '#ffffff' }}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                      <h4 className="font-black text-sm" style={{ color: theme.primaryText }}>
                        {day.title || `Day ${idx + 1} Sightseeing`}
                      </h4>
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
                      <p className="text-xs leading-relaxed text-slate-600 whitespace-pre-line">{day.description}</p>
                    )}
                    {Array.isArray(day.locations) && day.locations.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 mt-2.5 pt-2 border-t" style={{ borderColor: theme.border }}>
                        {day.locations.map((loc, lIdx) => (
                          <span key={lIdx} className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 text-[10px] font-bold">
                            📍 {loc.name}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 5. HOSPITALITY & FLEET CARDS */}
        <div className="px-5 sm:px-8 pb-6 grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Hotels */}
          <div className="rounded-2xl p-5 border" style={{ borderColor: theme.border }}>
            <h3 className="text-sm font-black uppercase tracking-wider mb-3 flex items-center gap-2" style={{ color: theme.primaryText }}>
              <Building2 size={15} style={{ color: theme.accent }} /> Accommodation Plan
            </h3>
            {hotels.length > 0 ? (
              <div className="space-y-3">
                {hotels.map((h, i) => (
                  <div key={i} className="p-3 rounded-xl bg-slate-50 border border-slate-100 text-xs">
                    <div className="flex justify-between font-black" style={{ color: theme.primaryText }}>
                      <span>{h.hotelName}</span>
                      <span>{h.nights || 1} Nights</span>
                    </div>
                    <p className="text-slate-600 mt-1">
                      {h.roomCategory || h.roomType || 'Deluxe Room'} • {h.mealPlan || 'Breakfast Included'}
                      {h.roomsCount ? ` • ${h.roomsCount} Room(s)` : ''}
                    </p>
                    {(h.checkIn || h.checkOut) && (
                      <p className="text-[11px] text-slate-500 mt-0.5">Check-in: {h.checkIn} | Check-out: {h.checkOut}</p>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-600">
                <strong>Category:</strong> {q.hotelCategory || 'Handpicked 3★ / 4★ Verified Stays with Daily Breakfast'}
              </p>
            )}
          </div>

          {/* Fleet & Chauffeur */}
          <div className="rounded-2xl p-5 border" style={{ borderColor: theme.border }}>
            <h3 className="text-sm font-black uppercase tracking-wider mb-3 flex items-center gap-2" style={{ color: theme.primaryText }}>
              <Car size={15} style={{ color: theme.accent }} /> Fleet &amp; Chauffeur Assignment
            </h3>
            <div className="space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-500">Assigned Vehicle</span>
                <strong style={{ color: theme.primaryText }}>{vehicleModel}</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Registration / Class</span>
                <strong style={{ color: theme.primaryText }}>{vehicleNumber}</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Chauffeur Name</span>
                <strong style={{ color: theme.primaryText }}>{driverName}</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Driver Contact</span>
                <strong style={{ color: theme.primaryText }}>{driverPhone}</strong>
              </div>
              {(q.kmLimit || q.extraKmRate) && (
                <div className="pt-2 border-t text-[11px] text-slate-500" style={{ borderColor: theme.border }}>
                  KM Limit: {q.kmLimit || 'As per itinerary'} {q.extraKmRate ? `• Extra KM: ₹${q.extraKmRate}/km` : ''}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* 6. INCLUSIONS & EXCLUSIONS */}
        {!compactMode && (inclusions.length > 0 || exclusions.length > 0) && (
          <div className="px-5 sm:px-8 pb-6 grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="rounded-2xl p-5 border border-emerald-200 bg-emerald-50/40">
              <h3 className="text-sm font-black text-emerald-900 uppercase tracking-wider mb-3 flex items-center gap-2">
                <CheckCircle size={15} className="text-emerald-600" /> Package Inclusions
              </h3>
              <ul className="space-y-2 text-xs text-slate-700">
                {inclusions.map((inc, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <Check size={14} className="text-emerald-600 shrink-0 mt-0.5" />
                    <span>{inc}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl p-5 border border-rose-200 bg-rose-50/40">
              <h3 className="text-sm font-black text-rose-900 uppercase tracking-wider mb-3 flex items-center gap-2">
                <X size={15} className="text-rose-600" /> Package Exclusions
              </h3>
              <ul className="space-y-2 text-xs text-slate-700">
                {exclusions.map((exc, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <X size={14} className="text-rose-500 shrink-0 mt-0.5" />
                    <span>{exc}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {/* 7. REPRESENTATIVE & AUTHORIZED SIGNATORY + PAYMENT HISTORY */}
        <div className="px-5 sm:px-8 pb-6 grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
          <div className="rounded-2xl p-4 border flex items-center gap-4" style={{ borderColor: theme.border }}>
            <img
              src={rep.avatarUrl}
              alt={rep.name}
              className="w-14 h-14 rounded-2xl object-contain bg-slate-50 border p-1 shrink-0"
              crossOrigin="anonymous"
            />
            <div className="text-xs">
              <span className="text-[9px] font-black uppercase tracking-widest text-amber-600">Prepared By (Tour Executive)</span>
              <h4 className="font-black text-sm" style={{ color: theme.primaryText }}>{rep.name}</h4>
              <p className="text-slate-500 font-semibold">{rep.title} • {rep.licNo}</p>
              <p className="text-slate-600 mt-0.5">📞 {rep.phone} • ✉️ {rep.email}</p>
            </div>
          </div>

          <div className="rounded-2xl p-4 border text-right" style={{ borderColor: theme.border }}>
            <p className="text-2xl font-bold italic text-amber-600" style={{ fontFamily: "'Playfair Display', serif" }}>
              Our Dream Trip
            </p>
            <div className="inline-flex items-center gap-1 text-[10px] font-black uppercase tracking-wider text-emerald-700 mt-1">
              <ShieldCheck size={13} /> Digitally Certified &amp; Authorized
            </div>
            <p className="text-[10px] text-slate-400 font-mono mt-0.5">
              Signatory: {rep.name} {paymentHistory.length > 0 ? `• ${paymentHistory.length} Payment(s) Logged` : ''}
            </p>
          </div>
        </div>

        {/* 8. LEGAL & HEAD OFFICE FOOTER */}
        <div className="px-5 sm:px-8 py-5 border-t space-y-2.5 text-center" style={{ borderColor: theme.border, backgroundColor: theme.isDark ? '#0f172a' : '#f8fafc' }}>
          <div className="flex flex-wrap justify-between items-center gap-2 text-[10px] font-bold uppercase tracking-wider text-slate-500">
            <span>REGD: DOT/ODISHA/TOUR/2016-8941</span>
            <span>WEB: www.ourdreamtrip.com</span>
            <span>HELPLINE: +91 77900 08877</span>
            <span className="text-amber-600 font-extrabold">Accounts: ourdreamtrip1@gmail.com</span>
          </div>
          <p className="text-[11px] font-bold text-slate-600">
            <strong style={{ color: theme.primaryText }}>Head Office:</strong> 1850, Jaishpatna, Plot No. 478, Near Paat Sahanipur Toll Plaza, ଜଇଶିପାଟଣା, Patasahanipur, Odisha 752104
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
            {['🏛️ Govt. Regd. DMC', '🚗 Sanitized AC Fleet', '🏨 Verified Stays', '📞 24×7 Concierge'].map((b, i) => (
              <span key={i} className="px-3 py-1 rounded-full bg-white border border-slate-200 text-[10px] font-extrabold text-slate-700">
                {b}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
