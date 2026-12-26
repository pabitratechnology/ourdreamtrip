import React, { useEffect, useRef, useState } from 'react';
import { useParams, Link, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft, Copy, CheckCircle, Send, Printer, Download, Mail,
  Users, Clock, BedDouble, FileText, Compass, Check, X,
  Building2, Utensils, Car, Phone, MapPin, ShieldCheck, Calendar,
  CreditCard, Sparkles, MessageCircle, AlertTriangle, QrCode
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
  advancePercent?: number;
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
  totalAmount?: number;
  itineraryDescription?: string;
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

const numberToIndianWords = (num: number): string => {
  const n = Math.round(Math.max(0, Number(num) || 0));
  if (n === 0) return 'ZERO RUPEES ONLY';
  const ones = ['', 'ONE', 'TWO', 'THREE', 'FOUR', 'FIVE', 'SIX', 'SEVEN', 'EIGHT', 'NINE', 'TEN', 'ELEVEN', 'TWELVE', 'THIRTEEN', 'FOURTEEN', 'FIFTEEN', 'SIXTEEN', 'SEVENTEEN', 'EIGHTEEN', 'NINETEEN'];
  const tens = ['', '', 'TWENTY', 'THIRTY', 'FORTY', 'FIFTY', 'SIXTY', 'SEVENTY', 'EIGHTY', 'NINETY'];
  const twoDigits = (x: number) => x < 20 ? ones[x] : `${tens[Math.floor(x / 10)]}${x % 10 ? ' ' + ones[x % 10] : ''}`.trim();
  const threeDigits = (x: number) => {
    const h = Math.floor(x / 100);
    const r = x % 100;
    return `${h ? ones[h] + ' HUNDRED' : ''}${h && r ? ' ' : ''}${r ? twoDigits(r) : ''}`.trim();
  };
  const crore = Math.floor(n / 10000000);
  const lakh = Math.floor((n % 10000000) / 100000);
  const thousand = Math.floor((n % 100000) / 1000);
  const rest = n % 1000;
  const parts: string[] = [];
  if (crore) parts.push(`${twoDigits(crore)} CRORE`);
  if (lakh) parts.push(`${twoDigits(lakh)} LAKH`);
  if (thousand) parts.push(`${twoDigits(thousand)} THOUSAND`);
  if (rest) parts.push(threeDigits(rest));
  return `${parts.join(' ')} RUPEES ONLY`;
};

const getRepresentativeDetails = (name?: string) => {
  const n = (name || '').toLowerCase();
  if (n.includes('bandana') || n.includes('heritage') || n.includes('odisha_specialist')) {
    return {
      name: 'Odisha Heritage Desk',
      title: 'Senior Tour Specialist',
      phone: '+91 77900 08877',
      email: 'ourdreamtrip1@gmail.com',
      avatarUrl: '/images/quotation-logo.jpg',
      licNo: 'ODT/OD-MEMBER/0002'
    };
  }
  if (n.includes('bijaylaxmi') || n.includes('fleet') || n.includes('concierge')) {
    return {
      name: 'Fleet & Concierge Desk',
      title: 'Transport Relationship Officer',
      phone: '+91 77900 08877',
      email: 'ourdreamtrip1@gmail.com',
      avatarUrl: '/images/quotation-logo.jpg',
      licNo: 'ODT/OD-MEMBER/0003'
    };
  }
  if (n.includes('both')) {
    return {
      name: 'Priti Ranjan Behera & Support Team',
      title: 'Founder & Senior Tour Executives',
      phone: '+91 77900 08877 / +91 84558 35331',
      email: 'ourdreamtrip1@gmail.com',
      avatarUrl: '/images/owner-priti-ranjan.jpg',
      licNo: 'ODT/OD-TEAM/01'
    };
  }
  return {
    name: 'Priti Ranjan Behera',
    title: 'Founder & Managing Director',
    phone: '+91 77900 08877 / +91 84558 35331',
    email: 'ourdreamtrip1@gmail.com',
    avatarUrl: '/images/owner-priti-ranjan.jpg',
    licNo: 'ODT/OD-MEMBER/0001'
  };
};

const PAGE_THEMES = {
  ocean_sapphire: {
    label: '🌊 Ocean Sapphire & Gold',
    shellBg: '#e2e8f0',
    sheetBg: '#ffffff',
    bannerBg: 'linear-gradient(135deg, #031538 0%, #06245f 55%, #0d3885 100%)',
    barBg: '#06245f',
    accent: '#f59e0b',
    accentSoft: '#f0f7ff',
    warmSoft: '#fffbeb',
    primary: '#06245f',
    muted: '#334155',
    border: '#dbeafe',
    isDark: false
  },
  temple_gold: {
    label: '🛕 Konark Temple Gold',
    shellBg: '#fef3c7',
    sheetBg: '#fffdf9',
    bannerBg: 'linear-gradient(135deg, #451a03 0%, #78350f 60%, #b45309 100%)',
    barBg: '#78350f',
    accent: '#d97706',
    accentSoft: '#fffbeb',
    warmSoft: '#fef3c7',
    primary: '#451a03',
    muted: '#57534e',
    border: '#fde68a',
    isDark: false
  },
  emerald_lagoon: {
    label: '🌿 Chilika Emerald',
    shellBg: '#d1fae5',
    sheetBg: '#ffffff',
    bannerBg: 'linear-gradient(135deg, #022c22 0%, #064e3b 60%, #047857 100%)',
    barBg: '#064e3b',
    accent: '#10b981',
    accentSoft: '#ecfdf5',
    warmSoft: '#f0fdf4',
    primary: '#064e3b',
    muted: '#334155',
    border: '#a7f3d0',
    isDark: false
  },
  obsidian_exec: {
    label: '🖤 Obsidian Executive',
    shellBg: '#020617',
    sheetBg: '#0f172a',
    bannerBg: 'linear-gradient(135deg, #09090b 0%, #18181b 60%, #27272a 100%)',
    barBg: '#1e293b',
    accent: '#fbbf24',
    accentSoft: '#1e293b',
    warmSoft: '#1e293b',
    primary: '#f8fafc',
    muted: '#cbd5e1',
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
  const [templateKey, setTemplateKey] = useState<'executive_4page' | 'corporate_3page'>('executive_4page');
  const [sendingEmail, setSendingEmail] = useState(false);
  const [downloadingPdf, setDownloadingPdf] = useState(false);
  const [previewScale, setPreviewScale] = useState(1);

  const theme = PAGE_THEMES[themeKey];

  useEffect(() => {
    const updateScale = () => {
      const vw = window.innerWidth;
      setPreviewScale(vw < 944 ? Math.max(0.32, (vw - 16) / 920) : 1);
    };
    updateScale();
    window.addEventListener('resize', updateScale);
    return () => window.removeEventListener('resize', updateScale);
  }, []);

  useEffect(() => {
    const tParam = searchParams.get('theme') as keyof typeof PAGE_THEMES | null;
    if (tParam && PAGE_THEMES[tParam]) setThemeKey(tParam);
    const tplParam = searchParams.get('template');
    if (tplParam === 'corporate_3page' || tplParam === 'executive_4page') setTemplateKey(tplParam);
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
          <p className="font-bold text-slate-700 text-sm">Loading 4-Page Executive Proposal...</p>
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

  const rawItinerary = safeJSON(q.itinerary) as ItineraryDay[];
  const itinerary: ItineraryDay[] = rawItinerary.length > 0
    ? rawItinerary
    : (q.itineraryDescription
        ? [{ date: q.pickupDate || '', title: q.packageTitle || q.destination || 'Tour Itinerary', description: q.itineraryDescription }]
        : []);
  const hotels = safeJSON(q.hotelDetails) as HotelItem[];
  const inclusions = safeJSON(q.inclusions) as string[];
  const exclusions = safeJSON(q.exclusions) as string[];
  const rates = safeJSON(q.rates) as RateItem[];
  const rep = getRepresentativeDetails(q.representative);

  const computedSubtotal = rates.length > 0
    ? rates.reduce((sum, r) => sum + (Number(r.qty) || 1) * (Number(r.rate) || 0), 0)
    : (Number(q.baseAmount) || Number(q.totalAmount) || 0);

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
  const halfGst = gstRate / 2;
  const gstAmount = q.manualTaxOverride !== undefined && q.manualTaxOverride !== ''
    ? Number(q.manualTaxOverride)
    : Math.round((taxable * gstRate) / 100);
  const cgstAmount = Math.round(gstAmount / 2);
  const sgstAmount = gstAmount - cgstAmount;

  const grandTotal = taxable + gstAmount;
  const advanceRequired = Number(q.advancePaid) > 0
    ? Number(q.advancePaid)
    : Math.round((grandTotal * (Number(q.advancePercent) || 35)) / 100);
  const balanceDue = Math.max(0, grandTotal - advanceRequired);

  const isConfirmed = ['confirmed', 'advance_paid', 'advance_received', 'paid', 'booked'].includes((q.status || '').toLowerCase());
  const displayId = q.quoteNo || q.id;
  const publicProposalUrl = `${window.location.origin}/proposal/${encodeURIComponent(displayId)}${templateKey === 'corporate_3page' ? '?template=corporate_3page' : ''}`;
  const vehicleModel = q.customVehicleModel || q.driverCabType || q.vehicleType || (rates[0]?.cabName) || 'Sanitized Private AC Cab';
  const totalPages = templateKey === 'corporate_3page' ? 3 : 4;

  const handleCopyLink = () => {
    navigator.clipboard.writeText(publicProposalUrl);
    toast.success(`Proposal link copied: /proposal/${displayId}`);
  };

  const handleShareWhatsApp = () => {
    const cleanPhone = (q.guestPhone || '').replace(/\D/g, '');
    const waNum = cleanPhone.length === 10 ? `91${cleanPhone}` : cleanPhone;
    const msg = encodeURIComponent(
      `*OUR DREAM TRIP - ${isConfirmed ? 'BOOKING CONFIRMATION' : 'TOUR PROPOSAL'} (${displayId})*\n\n` +
      `Dear *${q.guestName}*,\n` +
      `Package: *${q.packageTitle || q.destination || 'Custom Odisha Tour'}*\n` +
      `Duration: ${q.durationDays || itinerary.length || 1} Days | Guests: ${q.paxCount || 2} Pax\n` +
      `Total Package Value: *₹${grandTotal.toLocaleString('en-IN')}* (incl. GST)\n` +
      `Advance Deposit: ₹${advanceRequired.toLocaleString('en-IN')} | Balance on Pickup: ₹${balanceDue.toLocaleString('en-IN')}\n` +
      `\nView Full 4-Page Proposal:\n${publicProposalUrl}\n\n` +
      `Helpline: +91 77900 08877 | www.ourdreamtrip.com`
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
    toast.loading(`Generating ${totalPages}-Page A4 PDF...`, { id: 'pdf-gen' });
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
        const canvas = await html2canvas(node, {
          scale: 2,
          useCORS: true,
          logging: false,
          windowWidth: 1200,
          onclone: (clonedDoc) => {
            const container = clonedDoc.querySelector('[data-a4-deck]') as HTMLElement | null;
            if (container) {
              (container.style as any).zoom = '1';
              container.style.width = '920px';
            }
            clonedDoc.querySelectorAll('.a4-sheet-page').forEach((el) => {
              const sheet = el as HTMLElement;
              sheet.style.width = '920px';
              sheet.style.minWidth = '920px';
              sheet.style.maxWidth = '920px';
              sheet.style.minHeight = '1295px';
            });
          }
        });
        const imgData = canvas.toDataURL('image/jpeg', 0.95);
        const renderH = Math.min(pdfH, (canvas.height * pdfW) / canvas.width);
        if (i > 0) pdf.addPage();
        pdf.addImage(imgData, 'JPEG', 0, 0, pdfW, renderH);
      }

      const filename = isConfirmed
        ? `Our_Dream_Trip_Booking_Confirmation_${displayId}.pdf`
        : `Our_Dream_Trip_Quotation_${displayId}.pdf`;
      pdf.save(filename);
      toast.success(`${totalPages}-Page A4 PDF downloaded!`, { id: 'pdf-gen' });
    } catch (err) {
      console.error(err);
      toast.error('PDF export failed — use Print → Save as PDF instead.', { id: 'pdf-gen' });
    } finally {
      setDownloadingPdf(false);
    }
  };

  const OfficialRubberStamp = ({ size = 124 }: { size?: number }) => (
    <svg
      width={size}
      height={size}
      viewBox="0 0 180 180"
      className="mx-auto select-none"
      style={{ transform: 'rotate(-6deg)' }}
      aria-label="Our Dream Trip Authorised Signatory Official Stamp"
    >
      <defs>
        <path id="odtStampTopArc" d="M 28,90 A 62,62 0 1,1 152,90" />
        <path id="odtStampBottomArc" d="M 152,94 A 62,62 0 1,1 28,94" />
      </defs>
      {/* Outer & Inner Ink Rings */}
      <circle cx="90" cy="90" r="82" fill="#eff6ff" fillOpacity="0.35" stroke="#1e3a8a" strokeWidth="3.5" />
      <circle cx="90" cy="90" r="76" fill="none" stroke="#1e3a8a" strokeWidth="1.2" />
      <circle cx="90" cy="90" r="48" fill="none" stroke="#1e3a8a" strokeWidth="1.5" />

      {/* Curved Top & Bottom Stamp Text */}
      <text fill="#1e3a8a" fontSize="11.5" fontWeight="900" letterSpacing="1.6">
        <textPath href="#odtStampTopArc" startOffset="50%" textAnchor="middle">
          ★ OUR DREAM TRIP ★
        </textPath>
      </text>
      <text fill="#1e3a8a" fontSize="8.8" fontWeight="800" letterSpacing="1.1">
        <textPath href="#odtStampBottomArc" startOffset="50%" textAnchor="middle">
          HOLIDAYS &amp; TOURS • ODISHA
        </textPath>
      </text>

      {/* Side Stars */}
      <text x="23" y="94" fill="#1e3a8a" fontSize="11" fontWeight="900">★</text>
      <text x="148" y="94" fill="#1e3a8a" fontSize="11" fontWeight="900">★</text>

      {/* Center Seal Text */}
      <line x1="48" y1="74" x2="132" y2="74" stroke="#1e3a8a" strokeWidth="1" strokeOpacity="0.5" />
      <text x="90" y="87" textAnchor="middle" fill="#1e3a8a" fontSize="10.5" fontWeight="900" letterSpacing="1">
        AUTHORISED
      </text>
      <text x="90" y="100" textAnchor="middle" fill="#1e3a8a" fontSize="10.5" fontWeight="900" letterSpacing="1">
        SIGNATORY
      </text>
      <line x1="48" y1="106" x2="132" y2="106" stroke="#1e3a8a" strokeWidth="1" strokeOpacity="0.5" />
      <text x="90" y="119" textAnchor="middle" fill="#1e3a8a" fontSize="7.2" fontWeight="800" letterSpacing="0.8">
        ODISHA · INDIA
      </text>
    </svg>
  );

  const SubPageTop = ({ step, badge }: { step: string; badge: string }) => (
    <div className="flex items-center justify-between pb-3.5 mb-5 border-b" style={{ borderColor: theme.border }}>
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-full p-0.5 bg-gradient-to-br from-amber-400 to-amber-600 shadow-sm shrink-0">
          <img src="/images/quotation-logo.jpg" alt="Our Dream Trip" className="w-full h-full rounded-full object-cover bg-white" crossOrigin="anonymous" />
        </div>
        <div>
          <strong className="block text-xs font-black tracking-wide uppercase" style={{ color: theme.primary }}>OUR DREAM TRIP</strong>
          <span className="text-[10px] font-bold uppercase tracking-wider" style={{ color: theme.muted }}>{step}</span>
        </div>
      </div>
      <span
        className="px-3.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider border"
        style={{ backgroundColor: theme.accentSoft, color: theme.primary, borderColor: theme.border }}
      >
        {badge}
      </span>
    </div>
  );

  const PageBottomBar = ({ pageNum }: { pageNum: number }) => (
    <div
      className="mt-auto pt-4 border-t flex items-center justify-between text-[10px] font-bold uppercase tracking-wider"
      style={{ borderColor: theme.border, color: theme.muted }}
    >
      <span>OUR DREAM TRIP - HOLIDAYS &amp; TOURS {pageNum === 4 ? `| REFERENCE: ${displayId}` : ''}</span>
      <span>PAGE {pageNum} OF {totalPages}</span>
    </div>
  );

  return (
    <div className="min-h-screen py-3 sm:py-5 px-2 sm:px-6 transition-colors" style={{ backgroundColor: theme.shellBg }}>
      {/* ── FLOATING EXECUTIVE CONTROL BAR (NO-PRINT) ── */}
      <div className="no-print max-w-[920px] mx-auto mb-4 sm:mb-5 bg-white/95 backdrop-blur-md border border-slate-200 rounded-2xl p-2.5 sm:p-3 shadow-lg flex flex-col sm:flex-row sm:flex-wrap sm:items-center justify-between gap-2.5 sticky top-2 sm:top-3 z-50">
        <div className="flex items-center gap-2 flex-wrap w-full sm:w-auto">
          <Link to="/admin#quotations" className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold shrink-0">
            <ArrowLeft size={14} /> Back
          </Link>
          <select
            value={templateKey}
            onChange={e => setTemplateKey(e.target.value as 'executive_4page' | 'corporate_3page')}
            className="flex-1 sm:flex-initial min-w-0 px-3 py-2 rounded-xl border border-amber-300 bg-amber-50 text-xs font-black text-slate-900 outline-none cursor-pointer"
          >
            <option value="executive_4page">📄 Classic 4-Page Deck</option>
            <option value="corporate_3page">🧾 Terracotta 3-Page</option>
          </select>
          {templateKey === 'executive_4page' && (
            <select
              value={themeKey}
              onChange={e => setThemeKey(e.target.value as keyof typeof PAGE_THEMES)}
              className="w-full sm:w-auto px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-bold text-slate-800 outline-none cursor-pointer"
            >
              {Object.entries(PAGE_THEMES).map(([k, val]) => (
                <option key={k} value={k}>{val.label}</option>
              ))}
            </select>
          )}
        </div>

        <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2 w-full sm:w-auto">
          <button type="button" onClick={handleCopyLink} className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold">
            <Copy size={13} /> Copy Link
          </button>
          <button type="button" onClick={handleShareWhatsApp} className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold">
            <MessageCircle size={13} /> WhatsApp
          </button>
          <button type="button" onClick={handleSendEmail} disabled={sendingEmail} className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold">
            <Send size={13} /> {sendingEmail ? 'Sending...' : 'Mark Sent'}
          </button>
          <button type="button" onClick={handleDownloadPdf} disabled={downloadingPdf} className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-black">
            <Download size={13} /> {downloadingPdf ? 'Creating PDF...' : `Download ${totalPages}-Page PDF`}
          </button>
          <button type="button" onClick={() => window.print()} className="col-span-2 sm:col-span-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold">
            <Printer size={13} /> Print
          </button>
        </div>
      </div>

      {/* ── A4 PROPOSAL DECK (TEMPLATE SWITCHER) ── */}
      <div className="w-full overflow-x-hidden flex justify-center">
      {templateKey === 'corporate_3page' ? (
        <div
          ref={pagesContainerRef}
          data-a4-deck="true"
          className="w-[920px] shrink-0 space-y-5 print:space-y-0 tabular-nums"
          style={{
            fontFamily: "'Plus Jakarta Sans', 'Poppins', sans-serif",
            ...(previewScale < 1 ? ({ zoom: previewScale } as React.CSSProperties) : {})
          }}
        >
          {/* Corporate Header Helper (inline JSX per page) */}
          {(() => {
            const docDate = new Date(q.createdAt || Date.now()).toLocaleDateString('en-IN', { day: '2-digit', month: '2-digit', year: 'numeric' });
            const CorporateHeader = ({ continued = false }: { continued?: boolean }) => (
              <div className="border-b-4 border-[#ea580c] bg-[#5b2314] text-white px-4 sm:px-7 py-4 sm:py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
                <div className="flex items-center gap-4">
                  <img
                    src="/images/quotation-logo.jpg"
                    alt="Our Dream Trip"
                    className="w-14 h-14 rounded-full object-cover border-2 border-[#f59e0b] bg-white shrink-0 shadow-md"
                    crossOrigin="anonymous"
                  />
                  <div>
                    <h2 className="text-xl font-black tracking-tight text-white">Our Dream Trip — Holidays &amp; Tours</h2>
                    <p className="text-[10.5px] text-amber-100/90 mt-0.5 leading-snug">
                      1850, Jaishpatna, Plot No. 478, Near Paat Sahanipur Toll Plaza, Patasahanipur, Odisha 752104
                    </p>
                    <p className="text-[10.5px] text-amber-100/90 font-semibold">
                      +91 77900 08877 &nbsp;·&nbsp; ourdreamtrip1@gmail.com &nbsp;·&nbsp; www.ourdreamtrip.com
                    </p>
                    <p className="text-[10px] text-amber-200/80 font-mono">
                      REGD: DOT/ODISHA/TOUR/2016-8941 &nbsp;·&nbsp; {isConfirmed ? 'STATUS: CONFIRMED' : 'STATUS: INQUIRY'}
                    </p>
                  </div>
                </div>
                <div className="sm:text-right shrink-0">
                  <span className="text-2xl font-light tracking-widest uppercase block text-white">
                    {isConfirmed ? 'BOOKING VOUCHER' : 'QUOTATION'}
                  </span>
                  <strong className="text-sm font-mono font-bold text-amber-200 block mt-0.5">{displayId}</strong>
                  <span className="text-[11px] text-amber-100/80 block">Date {docDate}</span>
                  {continued && <span className="text-[10px] italic text-amber-200/75 block">continued</span>}
                </div>
              </div>
            );

            const CorporateFooter = ({ pageNum }: { pageNum: number }) => (
              <div className="mt-auto px-4 sm:px-7 py-3.5 sm:py-4 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-1 text-[10.5px] sm:text-[11px] font-medium text-slate-600 text-center sm:text-left">
                <span>Call +91 77900 08877 &nbsp;·&nbsp; ourdreamtrip1@gmail.com &nbsp;·&nbsp; www.ourdreamtrip.com</span>
                <span className="font-bold text-slate-800">Page {pageNum} of 3</span>
              </div>
            );

            return (
              <>
                {/* ── CORPORATE PAGE 1 OF 3 ── */}
                <section className="a4-sheet-page bg-white rounded-2xl shadow-2xl overflow-hidden border border-slate-200 min-h-[1295px] flex flex-col print:min-h-[297mm] print:shadow-none print:rounded-none print:break-after-page">
                  <CorporateHeader />
                  <div className="p-4 sm:p-7 space-y-4 sm:space-y-5 flex-1">
                    {/* 3-Column Summary Cards */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="bg-[#f8f9fa] border border-slate-200/80 p-4 rounded-lg space-y-1">
                        <span className="text-[9.5px] font-black uppercase tracking-widest text-[#c2410c] block">Guest Details</span>
                        <strong className="text-sm font-black text-slate-900 block">{q.guestName || 'Valued Guest'}</strong>
                        <span className="text-xs text-slate-700 block font-semibold">{q.guestPhone}</span>
                        {q.guestEmail && <span className="text-[11px] text-slate-600 block truncate">{q.guestEmail}</span>}
                      </div>

                      <div className="bg-[#f8f9fa] border border-slate-200/80 p-4 rounded-lg space-y-1 text-xs">
                        <span className="text-[9.5px] font-black uppercase tracking-widest text-[#c2410c] block">Trip</span>
                        <strong className="text-sm font-black text-slate-900 block">{q.packageTitle || q.destination || 'Custom Odisha Tour'}</strong>
                        <p className="text-slate-700 font-medium">{q.pickupAddress || 'Bhubaneswar / Puri'} – {q.returnAddress || 'Bhubaneswar / Puri'}</p>
                        <p className="text-slate-600">From <strong className="text-slate-900">{q.pickupDate || 'Flexible'}</strong></p>
                        <p className="text-slate-600">To <strong className="text-slate-900">{q.returnDate || 'As per schedule'}</strong></p>
                        <p className="text-slate-600">Passengers <strong className="text-slate-900">{q.paxCount || 2} Pax</strong> · Duration <strong className="text-slate-900">{q.durationDays || itinerary.length || 1} days</strong></p>
                      </div>

                      <div className="bg-[#f8f9fa] border border-slate-200/80 p-4 rounded-lg space-y-1 text-xs">
                        <span className="text-[9.5px] font-black uppercase tracking-widest text-[#c2410c] block">Quotation</span>
                        <p className="text-slate-600">No. <strong className="text-slate-900 font-mono">{displayId}</strong></p>
                        <p className="text-slate-600">Date <strong className="text-slate-900">{docDate}</strong></p>
                        <p className="text-slate-600">Prepared by <strong className="text-slate-900">{rep.name}</strong></p>
                        <div className="pt-1">
                          <span className={`inline-block px-2.5 py-0.5 rounded-full text-[9.5px] font-black uppercase tracking-wider ${
                            isConfirmed ? 'bg-emerald-600 text-white' : 'bg-amber-100 text-amber-900 border border-amber-300'
                          }`}>
                            {isConfirmed ? '✓ CONFIRMED' : '● INQUIRY'}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Formal Greeting */}
                    <div className="text-xs sm:text-[13px] text-slate-700 leading-relaxed space-y-1.5">
                      <p className="font-bold text-slate-900 text-sm">Dear {q.guestName || 'Valued Guest'},</p>
                      <p>Warm greetings from <strong>Our Dream Trip — Holidays &amp; Tours</strong>!</p>
                      <p>
                        Thank you for your enquiry with us. Please find enclosed our quotation for your requested cab / coach / hotel / tour package.
                        Kindly note that sharing a quotation does not imply reservation or confirmation of the services. All bookings are subject to availability at the time of confirmation.
                        To confirm the booking, please use the UPI / bank details below. On receipt of payment we issue the confirmation immediately.
                      </p>
                    </div>

                    {/* Trip Title + Arrival/Departure Strip */}
                    <div>
                      <h3 className="text-base font-black text-slate-900 mb-2.5">
                        {q.packageTitle || q.destination || 'Customized Odisha Tour'} — {q.pickupAddress || 'Bhubaneswar'} – {q.returnAddress || 'Puri'}
                      </h3>
                      <div className="bg-[#fdf3ee] border border-[#f5d5c6] rounded-lg px-5 py-3 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                        <div>
                          <span className="text-[9.5px] font-black uppercase tracking-wider text-[#c2410c] block">Arrival · Pick-up</span>
                          <strong className="text-sm font-black text-slate-900 block">{q.pickupDate || 'Flexible'}</strong>
                          <span className="text-slate-600">{q.pickupAddress || 'Bhubaneswar / Puri'}</span>
                        </div>
                        <div>
                          <span className="text-[9.5px] font-black uppercase tracking-wider text-[#c2410c] block">Departure · Return</span>
                          <strong className="text-sm font-black text-slate-900 block">{q.returnDate || 'As per schedule'}</strong>
                          <span className="text-slate-600">{q.returnAddress || 'Drop transfer'}</span>
                        </div>
                      </div>
                    </div>

                    {/* Line-Item Rate Table */}
                    <div className="border border-slate-200 rounded-lg overflow-x-auto">
                      <table className="w-full min-w-[560px] text-xs">
                        <thead className="bg-[#5b2314] text-white text-[10px] uppercase tracking-wider">
                          <tr>
                            <th className="py-2.5 px-3 text-left w-10">#</th>
                            <th className="py-2.5 px-3 text-left">Description</th>
                            <th className="py-2.5 px-3 text-center w-16">Qty</th>
                            <th className="py-2.5 px-3 text-right w-28">Rate</th>
                            <th className="py-2.5 px-3 text-center w-16">GST</th>
                            <th className="py-2.5 px-3 text-right w-28">Amount</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200 text-slate-800">
                          {rates.length > 0 ? rates.map((r, i) => {
                            const qty = Number(r.qty) || 1;
                            const rowAmt = Number((r as any).total || (Number(r.rate || 0) * qty));
                            return (
                              <tr key={i}>
                                <td className="py-3 px-3 font-bold align-top">{i + 1}</td>
                                <td className="py-3 px-3">
                                  <strong className="block text-slate-900">{r.cabName || vehicleModel}</strong>
                                  <span className="text-[11px] text-slate-600 block">
                                    {(r as any).rateType || (r as any).unit || 'Package / Disposal'} · Toll &amp; parking as per itinerary
                                  </span>
                                </td>
                                <td className="py-3 px-3 text-center font-bold">{qty}</td>
                                <td className="py-3 px-3 text-right font-semibold">₹{Number(r.rate || 0).toLocaleString('en-IN')}.00</td>
                                <td className="py-3 px-3 text-center">{gstRate}%</td>
                                <td className="py-3 px-3 text-right font-black text-slate-900">₹{rowAmt.toLocaleString('en-IN')}.00</td>
                              </tr>
                            );
                          }) : (
                            <tr>
                              <td className="py-3 px-3 font-bold">1</td>
                              <td className="py-3 px-3">
                                <strong className="block text-slate-900">{q.packageTitle || vehicleModel}</strong>
                                <span className="text-[11px] text-slate-600 block">
                                  Sanitized Private AC Cab · {q.durationDays || itinerary.length || 1} Day(s) · {q.paxCount || 2} Pax
                                </span>
                              </td>
                              <td className="py-3 px-3 text-center font-bold">1</td>
                              <td className="py-3 px-3 text-right font-semibold">₹{taxable.toLocaleString('en-IN')}.00</td>
                              <td className="py-3 px-3 text-center">{gstRate}%</td>
                              <td className="py-3 px-3 text-right font-black text-slate-900">₹{taxable.toLocaleString('en-IN')}.00</td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>

                    {/* Amount in Words + Totals + Scan & Pay */}
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start pt-1">
                      <div className="md:col-span-7 space-y-3 text-xs">
                        <div>
                          <span className="text-[10px] font-bold text-slate-500 block">Amount in words</span>
                          <em className="font-bold text-slate-800 not-italic">{numberToIndianWords(grandTotal)}</em>
                        </div>
                        <div>
                          <span className="text-[10px] font-bold text-slate-500 block">Advance to be paid in words</span>
                          <em className="font-bold text-slate-800 not-italic">{numberToIndianWords(advanceRequired)}</em>
                        </div>
                        <div className="border border-slate-200 rounded-lg p-3 flex items-center gap-3.5 bg-white">
                          <img src="/images/payment-qr.jpg" alt="Scan & Pay QR" className="w-20 h-20 object-contain rounded border border-slate-200 bg-black p-0.5 shrink-0" crossOrigin="anonymous" />
                          <div className="min-w-0 space-y-0.5">
                            <strong className="text-xs font-black text-slate-900 block">View · accept · pay online</strong>
                            <span className="text-[11px] text-slate-600 block">Scan QR (prb777@ybl · 8455835331) or open link:</span>
                            <span className="text-[11px] font-mono text-[#c2410c] underline break-all block">{publicProposalUrl}</span>
                          </div>
                        </div>
                      </div>

                      <div className="md:col-span-5 border border-slate-200 rounded-lg overflow-hidden text-xs">
                        <div className="flex justify-between px-4 py-2 border-b border-slate-100">
                          <span className="text-slate-600">Subtotal</span>
                          <strong className="text-slate-900">₹{taxable.toLocaleString('en-IN')}.00</strong>
                        </div>
                        <div className="flex justify-between px-4 py-2 border-b border-slate-100">
                          <span className="text-slate-600">GST ({gstRate}%)</span>
                          <strong className="text-slate-900">₹{gstAmount.toLocaleString('en-IN')}.00</strong>
                        </div>
                        <div className="flex justify-between px-4 py-3 bg-[#5b2314] text-white font-black text-sm">
                          <span>TOTAL INCL. GST</span>
                          <span>₹{grandTotal.toLocaleString('en-IN')}.00</span>
                        </div>
                        <div className="flex justify-between px-4 py-2.5 bg-[#fdf3ee] text-[#c2410c] font-black">
                          <span>Advance to confirm</span>
                          <span>₹{advanceRequired.toLocaleString('en-IN')}.00</span>
                        </div>
                      </div>
                    </div>
                  </div>
                  <CorporateFooter pageNum={1} />
                </section>

                {/* ── CORPORATE PAGE 2 OF 3 ── */}
                <section className="a4-sheet-page bg-white rounded-2xl shadow-2xl overflow-hidden border border-slate-200 min-h-[1295px] flex flex-col print:min-h-[297mm] print:shadow-none print:rounded-none print:break-after-page">
                  <CorporateHeader continued />
                  <div className="p-4 sm:p-7 space-y-5 sm:space-y-6 flex-1">
                    {/* Day-Wise Itinerary */}
                    <div>
                      <div className="flex items-center gap-2 mb-3">
                        <span className="w-1.5 h-4 bg-[#ea580c] rounded-full inline-block" />
                        <h3 className="text-xs font-black uppercase tracking-widest text-[#5b2314]">Day-Wise Itinerary</h3>
                      </div>
                      <div className="space-y-2.5">
                        {itinerary.length > 0 ? itinerary.map((day, idx) => (
                          <div key={idx} className="grid grid-cols-1 sm:grid-cols-12 border border-slate-200/80 rounded-lg overflow-hidden">
                            <div className="sm:col-span-3 bg-[#fdf3ee] px-4 py-3 border-b sm:border-b-0 sm:border-r border-[#f5d5c6]">
                              <span className="text-[10px] font-black uppercase text-[#ea580c] block">DAY {idx + 1}</span>
                              <span className="text-xs font-bold text-slate-700">{day.date || `Day ${idx + 1} Schedule`}</span>
                            </div>
                            <div className="sm:col-span-9 px-4 py-3 text-xs space-y-1">
                              <strong className="text-slate-900 block">{day.title || `Day ${idx + 1} Sightseeing`}</strong>
                              {day.description && <p className="text-slate-600 leading-relaxed whitespace-pre-line">{day.description}</p>}
                            </div>
                          </div>
                        )) : (
                          <div className="bg-[#fdf3ee] border border-[#f5d5c6] rounded-lg p-4 text-xs text-slate-700">
                            Customized Odisha itinerary will be shared and coordinated upon booking confirmation.
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Your Travel Expert */}
                    <div className="bg-[#fdf3ee] border border-[#f5d5c6] rounded-lg p-4 grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
                      <div className="sm:col-span-7 flex items-center gap-3.5">
                        <img src={rep.avatarUrl} alt={rep.name} className="w-14 h-14 rounded-full object-cover object-top border-2 border-[#5b2314] shrink-0" crossOrigin="anonymous" />
                        <div>
                          <span className="text-[9.5px] font-black uppercase tracking-widest text-[#c2410c] block">Your Travel Expert</span>
                          <strong className="text-base font-black text-slate-900 block">{rep.name}</strong>
                          <span className="text-xs text-slate-600 font-semibold block">{rep.title}</span>
                        </div>
                      </div>
                      <div className="sm:col-span-5 text-xs space-y-1">
                        <div className="flex justify-between"><span className="text-slate-500">Call / WhatsApp</span><strong className="text-slate-900">+91 77900 08877</strong></div>
                        <div className="flex justify-between"><span className="text-slate-500">Direct / UPI</span><strong className="text-slate-900">8455835331</strong></div>
                        <div className="flex justify-between"><span className="text-slate-500">E-mail</span><strong className="text-[#c2410c]">ourdreamtrip1@gmail.com</strong></div>
                      </div>
                    </div>

                    {/* Company Details + Bank Details for Payment */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="border border-slate-200 rounded-lg overflow-hidden">
                        <div className="bg-[#5b2314] text-white px-4 py-2 text-[10px] font-black uppercase tracking-widest">
                          Company Details
                        </div>
                        <div className="p-4 text-xs space-y-2">
                          <strong className="text-sm font-black text-slate-900 block">Our Dream Trip — Holidays &amp; Tours</strong>
                          <div className="flex justify-between border-b border-slate-100 pb-1"><span className="text-slate-500">REGD ID</span><strong className="text-slate-900">DOT/ODISHA/TOUR/2016-8941</strong></div>
                          <div className="flex justify-between border-b border-slate-100 pb-1"><span className="text-slate-500">ACCOUNTS</span><strong className="text-slate-900">ourdreamtrip1@gmail.com</strong></div>
                          <p className="text-slate-600 pt-1 leading-relaxed">
                            1850, Jaishpatna, Plot No. 478, Near Paat Sahanipur Toll Plaza, ଜଇଶିପାଟଣା, Patasahanipur, Odisha 752104
                          </p>
                        </div>
                      </div>

                      <div className="border border-slate-200 rounded-lg overflow-hidden">
                        <div className="bg-[#5b2314] text-white px-4 py-2 text-[10px] font-black uppercase tracking-widest">
                          Bank Details for Payment
                        </div>
                        <div className="p-4 flex items-center justify-between gap-3 text-xs">
                          <div className="space-y-1.5 flex-1">
                            <div className="flex justify-between"><span className="text-slate-500">Bank</span><strong className="text-slate-900">State Bank of India (SBI)</strong></div>
                            <div className="flex justify-between"><span className="text-slate-500">Account Name</span><strong className="text-slate-900">Priti Ranjan Behera</strong></div>
                            <div className="flex justify-between"><span className="text-slate-500">Account No.</span><strong className="text-[#c2410c] font-mono text-sm">37654448875</strong></div>
                            <div className="flex justify-between"><span className="text-slate-500">IFSC</span><strong className="text-slate-900 font-mono">SBIN0009629</strong></div>
                            <div className="flex justify-between"><span className="text-slate-500">Branch</span><strong className="text-slate-900">BHARATIPUR</strong></div>
                            <div className="flex justify-between"><span className="text-slate-500">UPI ID</span><strong className="text-emerald-700 font-mono">prb777@ybl</strong></div>
                          </div>
                          <div className="text-center shrink-0">
                            <img src="/images/payment-qr.jpg" alt="SBI UPI QR" className="w-20 h-20 object-contain rounded border border-slate-200 bg-black p-0.5 mx-auto" crossOrigin="anonymous" />
                            <span className="text-[9px] text-slate-500 block mt-1">Scan &amp; pay</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Recognised & Approved By */}
                    <div>
                      <div className="flex items-center gap-2 mb-3">
                        <span className="w-1.5 h-4 bg-[#ea580c] rounded-full inline-block" />
                        <h3 className="text-xs font-black uppercase tracking-widest text-[#5b2314]">Recognised &amp; Approved By</h3>
                      </div>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
                        {[
                          'Govt. Regd. DMC (Odisha)',
                          'Sanitized AC Fleet',
                          'Verified 3★ / 4★ Stays',
                          '24×7 Live Concierge'
                        ].map((badge, i) => (
                          <div key={i} className="bg-[#f8f9fa] border border-slate-200 rounded-lg p-3">
                            <span className="text-[9px] font-black uppercase tracking-widest text-[#ea580c] block">Approved</span>
                            <strong className="text-xs font-bold text-slate-900 block mt-0.5">{badge}</strong>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                  <CorporateFooter pageNum={2} />
                </section>

                {/* ── CORPORATE PAGE 3 OF 3 ── */}
                <section className="a4-sheet-page bg-white rounded-2xl shadow-2xl overflow-hidden border border-slate-200 min-h-[1295px] flex flex-col print:min-h-[297mm] print:shadow-none print:rounded-none">
                  <CorporateHeader continued />
                  <div className="p-4 sm:p-7 space-y-5 sm:space-y-6 flex-1">
                    {/* Your Trip In Your Pocket */}
                    <div className="bg-[#5b2314] text-white rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="space-y-1.5 max-w-xl">
                        <span className="text-[9.5px] font-black uppercase tracking-widest text-amber-300 block">Your Trip In Your Pocket</span>
                        <h4 className="text-base font-black text-white">Our Dream Trip — Track &amp; Pay Anytime</h4>
                        <p className="text-xs text-amber-100/90 leading-relaxed">
                          View your full quotation, pay online via UPI/Bank, download confirmed vouchers, and connect with our 24×7 concierge desk anytime.
                        </p>
                        <p className="text-xs font-mono text-amber-200 underline break-all">{publicProposalUrl}</p>
                      </div>
                      <div className="text-center shrink-0">
                        <img src="/images/payment-qr.jpg" alt="Scan to Pay" className="w-24 h-24 object-contain rounded-lg bg-white p-1 mx-auto" crossOrigin="anonymous" />
                        <span className="text-[9.5px] text-amber-200 block mt-1">Scan to pay (prb777@ybl)</span>
                      </div>
                    </div>

                    {/* Thank You + Authorised Signatory Seal */}
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start pt-2">
                      <div className="md:col-span-8 space-y-3 text-xs text-slate-700 leading-relaxed">
                        <h4 className="text-sm font-black text-slate-900">Thank you for choosing Our Dream Trip — Holidays &amp; Tours.</h4>
                        <p>
                          For any change or question, reply to this quotation or call / WhatsApp <strong>+91 77900 08877</strong> / <strong>8455835331</strong> (ask for <strong>{rep.name}</strong>) · <strong>ourdreamtrip1@gmail.com</strong>.
                        </p>
                        <div className="bg-[#f8f9fa] border border-slate-200 rounded-lg p-4 space-y-1.5 text-[11px]">
                          <strong className="text-slate-900 block uppercase text-[10px] tracking-wider">Key Booking &amp; Cancellation Policy</strong>
                          <p>• 15+ Days Prior: 100% Full Refund &nbsp;|&nbsp; 7–14 Days: 20% Retention &nbsp;|&nbsp; 3–6 Days: 50% Retention &nbsp;|&nbsp; Under 48 Hrs: Non-Refundable.</p>
                          <p>• Official payments valid only via SBI A/C <strong>37654448875</strong> (IFSC: <strong>SBIN0009629</strong>) or UPI <strong>prb777@ybl</strong>. No cash to drivers.</p>
                        </div>
                        <p className="text-[11px] text-slate-500">This is a computer-generated quotation. Prices are subject to availability at the time of booking.</p>
                      </div>

                      <div className="md:col-span-4 text-center space-y-2">
                        <span className="text-xs font-bold text-[#5b2314] block">For Our Dream Trip</span>
                        <OfficialRubberStamp size={128} />
                        <div className="border-t border-slate-300 pt-1.5">
                          <strong className="text-xs font-black text-slate-900 block">{rep.name}</strong>
                          <span className="text-[10px] text-slate-600 block">Authorised Signatory · {rep.title}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                  <CorporateFooter pageNum={3} />
                </section>
              </>
            );
          })()}
        </div>
      ) : (
      <div
        ref={pagesContainerRef}
        data-a4-deck="true"
        className="w-[920px] shrink-0 space-y-5 print:space-y-0 tabular-nums"
        style={{
          fontFamily: "'Plus Jakarta Sans', 'Poppins', sans-serif",
          ...(previewScale < 1 ? ({ zoom: previewScale } as React.CSSProperties) : {})
        }}
      >

        {/* ==================== PAGE 1 OF 4 ==================== */}
        <section
          className="a4-sheet-page relative rounded-3xl shadow-2xl overflow-hidden p-7 sm:p-9 border min-h-[1295px] flex flex-col justify-between print:min-h-[297mm] print:shadow-none print:rounded-none print:break-after-page"
          style={{ backgroundColor: theme.sheetBg, borderColor: theme.border }}
        >
          {/* Top Signature Accent Bar */}
          <div className="absolute top-0 left-0 right-0 h-1.5" style={{ background: 'linear-gradient(90deg, #06245f 0%, #0d9488 50%, #f59e0b 100%)' }} />

          <div className="flex-1 flex flex-col justify-between gap-5 pb-5">

          {/* Luxury Editorial Crest & Boarding-Pass Header */}
          <div className="mb-5 rounded-2xl border overflow-hidden shadow-sm" style={{ borderColor: theme.border }}>
            {/* Micro Authority Top Bar */}
            <div
              className="px-4 sm:px-6 py-2 flex flex-wrap items-center justify-between gap-2 text-[9px] font-black uppercase tracking-widest border-b"
              style={{ backgroundColor: theme.accentSoft, borderColor: theme.border, color: theme.muted }}
            >
              <span>Regd: DOT/ODISHA/TOUR/2016-8941</span>
              <span style={{ color: theme.accent }}>✦ {isConfirmed ? 'Confirmed Booking Voucher' : 'Official Tour Proposal'} ✦</span>
              <span>24×7 Concierge: +91 77900 08877</span>
            </div>

            {/* Editorial Brand Crest + Reference Stamp */}
            <div
              className="px-5 sm:px-7 py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              style={{ backgroundColor: theme.isDark ? '#1e293b' : '#ffffff' }}
            >
              <div className="flex items-center gap-4">
                <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full p-1 bg-gradient-to-br from-amber-400 via-yellow-500 to-amber-700 shadow-lg shrink-0">
                  <img
                    src="/images/quotation-logo.jpg"
                    alt="Our Dream Trip - Holidays & Tours"
                    className="w-full h-full rounded-full bg-white object-cover"
                    crossOrigin="anonymous"
                  />
                </div>
                <div>
                  <h1 className="text-3xl sm:text-4xl font-bold tracking-wide leading-none" style={{ fontFamily: "'Cormorant Garamond', 'Playfair Display', Georgia, serif", color: theme.primary }}>
                    OUR DREAM TRIP
                  </h1>
                  <div className="h-0.5 w-20 my-2 rounded-full" style={{ backgroundColor: theme.accent }} />
                  <p className="text-xs font-extrabold uppercase tracking-wider" style={{ color: theme.muted }}>
                    Holidays &amp; Tours · Premier DMC for Odisha &amp; India
                  </p>
                  <p className="text-[11px] font-semibold mt-0.5" style={{ color: theme.muted }}>
                    🌐 www.ourdreamtrip.com &nbsp;•&nbsp; ✉️ ourdreamtrip1@gmail.com
                  </p>
                </div>
              </div>

              <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 pt-3 sm:pt-0 border-t sm:border-t-0" style={{ borderColor: theme.border }}>
                <div className="sm:text-right">
                  <span className="text-[9px] font-black uppercase tracking-widest block" style={{ color: theme.muted }}>Quotation Reference</span>
                  <strong className="text-sm sm:text-base font-mono font-black" style={{ color: theme.primary }}>{displayId}</strong>
                  <span className="block text-[10px] font-bold" style={{ color: theme.muted }}>
                    Issued: {new Date(q.createdAt || Date.now()).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                  </span>
                </div>
                <span className={`px-3.5 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border shadow-xs ${
                  isConfirmed ? 'border-emerald-600 text-white bg-emerald-600' : 'border-amber-500 text-amber-800 bg-amber-50'
                }`}>
                  {isConfirmed ? '✓ Confirmed' : '● Inquiry'}
                </span>
              </div>
            </div>

            {/* Boarding-Pass Dossier Strip */}
            <div
              className="px-4 sm:px-7 py-4 text-white grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 items-center"
              style={{
                background: isConfirmed
                  ? 'linear-gradient(135deg, #022c22 0%, #065f46 55%, #059669 100%)'
                  : theme.bannerBg
              }}
            >
              <div className="border-b sm:border-b-0 sm:border-r border-white/20 pb-2.5 sm:pb-0 sm:pr-3">
                <span className="text-[9.5px] font-black uppercase tracking-widest text-teal-200 block">Prepared For</span>
                <strong className="text-sm font-black text-white block truncate mt-0.5">{q.guestName || 'Valued Guest'}</strong>
                <span className="text-[11px] font-semibold text-white/95 block">{q.paxCount || 2} Pax · {q.durationDays || itinerary.length || 1} Days</span>
              </div>
              <div className="border-b sm:border-b-0 lg:border-r border-white/20 pb-2.5 sm:pb-0 sm:pr-3">
                <span className="text-[9.5px] font-black uppercase tracking-widest text-teal-200 block">Arrival Schedule</span>
                <strong className="text-sm font-black text-white block truncate mt-0.5">{q.pickupDate || 'Flexible'}</strong>
                <span className="text-[11px] font-semibold text-white/95 block truncate">{q.pickupAddress || 'As per itinerary'}</span>
              </div>
              <div className="border-b sm:border-b-0 sm:border-r border-white/20 pb-2.5 sm:pb-0 sm:pr-3">
                <span className="text-[9.5px] font-black uppercase tracking-widest text-teal-200 block">Departure Schedule</span>
                <strong className="text-sm font-black text-white block truncate mt-0.5">{q.returnDate || 'As per schedule'}</strong>
                <span className="text-[11px] font-semibold text-white/95 block truncate">{q.returnAddress || 'Drop transfer'}</span>
              </div>
              <div className="lg:text-right flex flex-col lg:items-end justify-center gap-1">
                <span className="text-[9.5px] font-black uppercase tracking-widest text-amber-300 block">
                  Total Investment ({gstRate > 0 ? `Incl. ${gstRate}% GST` : 'Net'})
                </span>
                <div className="flex lg:justify-end items-center gap-2 flex-wrap">
                  <strong className="text-xl sm:text-2xl font-black text-amber-300 leading-none">
                    {grandTotal > 0 ? `₹${grandTotal.toLocaleString('en-IN')}` : 'Custom Quote'}
                  </strong>
                  <span className={`px-3 py-0.5 rounded-full text-[9.5px] font-black uppercase tracking-wider border ${
                    isConfirmed
                      ? 'bg-emerald-500 border-emerald-200 text-white shadow-sm'
                      : 'bg-amber-400/20 border-amber-300 text-amber-200'
                  }`}>
                    {isConfirmed ? '✓ Confirmed' : '● Inquiry'}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Personalized Executive Greeting */}
          <div className="mb-5 rounded-2xl p-5 sm:p-6 border-l-4 text-[13px] sm:text-sm font-medium space-y-2 leading-relaxed" style={{ borderColor: theme.border, borderLeftColor: theme.accent, backgroundColor: theme.warmSoft, color: theme.muted }}>
            <p className="text-lg sm:text-xl font-bold" style={{ fontFamily: "'Cormorant Garamond', 'Playfair Display', Georgia, serif", color: theme.primary }}>
              Dear {q.guestName || 'Valued Guest'},
            </p>
            <p className="font-extrabold uppercase tracking-wider text-[11px]" style={{ color: theme.accent }}>
              Warm Greetings from Our Dream Trip — Your Trusted DMC for Odisha &amp; Incredible India
            </p>
            <p>
              Thank you for choosing <strong>Our Dream Trip</strong>. Please find enclosed your tailor-made travel proposal for{' '}
              <strong style={{ color: theme.primary }}>{q.packageTitle || q.destination || 'your upcoming Odisha & India holiday'}</strong>.
              Every hotel, sanitized AC vehicle, and sightseeing milestone is curated for safety, comfort, and 100% transparent billing.
              This quotation is valid for 7 days (subject to room &amp; fleet availability); your booking is guaranteed immediately upon receipt of the advance deposit via our official UPI or bank desk.
            </p>
          </div>

          {/* Guest Details & Contact Sheet */}
          <div className="rounded-2xl p-5 border mb-5" style={{ borderColor: theme.border }}>
            <div className="flex items-center justify-between pb-3 mb-3 border-b" style={{ borderColor: theme.border }}>
              <h3 className="text-[13px] font-black uppercase tracking-wider flex items-center gap-2" style={{ color: theme.accent }}>
                <Users size={15} /> Guest Details &amp; Contact Sheet
              </h3>
              <span className="text-[10px] font-bold uppercase tracking-widest" style={{ color: theme.muted }}>Official Guest Profile</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-2.5 text-[13px]">
              <div className="flex justify-between py-1 border-b" style={{ borderColor: theme.border }}>
                <span style={{ color: theme.muted }}>Guest Name:</span>
                <strong style={{ color: theme.primary }}>{q.guestName}</strong>
              </div>
              <div className="flex justify-between py-1 border-b" style={{ borderColor: theme.border }}>
                <span style={{ color: theme.muted }}>Contact No.:</span>
                <strong style={{ color: theme.primary }}>{q.guestPhone}</strong>
              </div>
              <div className="flex justify-between py-1 border-b" style={{ borderColor: theme.border }}>
                <span style={{ color: theme.muted }}>Guest Email ID:</span>
                <strong style={{ color: theme.primary }}>{q.guestEmail || '—'}</strong>
              </div>
              <div className="flex justify-between py-1 border-b" style={{ borderColor: theme.border }}>
                <span style={{ color: theme.muted }}>No of Passengers:</span>
                <strong style={{ color: theme.primary }}>
                  {q.paxCount || 2} Pax {q.adultCount ? `(${q.adultCount} Adults${q.childCount ? `, ${q.childCount} Child/Kid` : ''})` : ''}
                </strong>
              </div>
              <div className="flex justify-between py-1 border-b" style={{ borderColor: theme.border }}>
                <span style={{ color: theme.muted }}>Total Duration:</span>
                <strong style={{ color: theme.primary }}>{q.durationDays || itinerary.length || 1} Days</strong>
              </div>
              <div className="flex justify-between py-1 border-b" style={{ borderColor: theme.border }}>
                <span style={{ color: theme.muted }}>GSTIN Reg No:</span>
                <strong style={{ color: theme.primary }}>{q.gstin || 'N/A'}</strong>
              </div>
              <div className="flex justify-between py-1">
                <span style={{ color: theme.muted }}>GST Accounts:</span>
                <strong style={{ color: theme.accent }}>ourdreamtrip1@gmail.com</strong>
              </div>
              {q.agencyName && (
                <div className="flex justify-between py-1">
                  <span style={{ color: theme.muted }}>B2B Agency:</span>
                  <strong style={{ color: theme.primary }}>{q.agencyName}</strong>
                </div>
              )}
            </div>
          </div>

          {/* Pickup & Departure Coordinates */}
          <div className="rounded-2xl p-5 border" style={{ borderColor: theme.border, backgroundColor: theme.accentSoft }}>
            <h3 className="text-[13px] font-black uppercase tracking-wider flex items-center gap-2 pb-3 mb-3 border-b" style={{ color: theme.accent, borderColor: theme.border }}>
              <Compass size={15} /> Pickup &amp; Departure Coordinates
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-[13px]">
              <div>
                <span className="text-[9px] font-black uppercase tracking-widest block mb-1" style={{ color: theme.accent }}>Arrival Pickup Details</span>
                <strong className="text-sm block" style={{ color: theme.primary }}>{q.pickupAddress || 'Bhubaneswar / Puri'}</strong>
                <span className="text-[11px]" style={{ color: theme.muted }}>Date: {q.pickupDate || 'Flexible'}</span>
              </div>
              <div>
                <span className="text-[9px] font-black uppercase tracking-widest block mb-1" style={{ color: theme.accent }}>Return Drop Details</span>
                <strong className="text-sm block" style={{ color: theme.primary }}>{q.returnAddress || 'Bhubaneswar / Puri'}</strong>
                <span className="text-[11px]" style={{ color: theme.muted }}>Date: {q.returnDate || 'As per itinerary'}</span>
              </div>
            </div>
          </div>

            {/* Our Dream Trip 4-Pillar Assurance Strip */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                { icon: '🏛️', title: 'Govt. Regd. DMC', sub: 'Verified Odisha Operator' },
                { icon: '🚘', title: 'Sanitized AC Fleet', sub: 'Uniformed Chauffeurs' },
                { icon: '🏨', title: 'Handpicked Stays', sub: '3★ & 4★ Verified Hotels' },
                { icon: '📞', title: '24×7 Live Support', sub: 'Dedicated Trip Manager' },
              ].map((item, idx) => (
                <div key={idx} className="rounded-xl p-3 border text-center" style={{ borderColor: theme.border, backgroundColor: theme.warmSoft }}>
                  <span className="text-lg block mb-0.5">{item.icon}</span>
                  <strong className="text-[11px] font-black block" style={{ color: theme.primary }}>{item.title}</strong>
                  <span className="text-[9.5px] font-semibold block" style={{ color: theme.muted }}>{item.sub}</span>
                </div>
              ))}
            </div>
          </div>

          <PageBottomBar pageNum={1} />
        </section>

        {/* ==================== PAGE 2 OF 4 ==================== */}
        <section
          className="a4-sheet-page rounded-2xl shadow-2xl overflow-hidden p-7 sm:p-9 border-t-4 border min-h-[1295px] flex flex-col print:min-h-[297mm] print:shadow-none print:rounded-none print:break-after-page"
          style={{ backgroundColor: theme.sheetBg, borderColor: theme.border, borderTopColor: theme.accent }}
        >
          <SubPageTop step="02 / TRAVEL ITINERARY ROADMAP" badge="DETAILED ITINERARY" />

          <h3 className="text-xs font-black uppercase tracking-widest text-rose-600 mb-4 pb-1.5 border-b border-rose-200">
            TOUR ITINERARY — {q.packageTitle || q.destination || 'CUSTOMIZED ODISHA CIRCUIT'}
          </h3>

          <div className="flex-1 space-y-4 pb-5 relative before:absolute before:left-5 before:top-4 before:bottom-8 before:w-0.5 before:bg-gradient-to-b before:from-blue-900 before:to-amber-500">
            {itinerary.length > 0 ? itinerary.map((day, idx) => (
              <div key={idx} className="relative pl-14">
                <div
                  className="absolute left-0 top-2 w-10 h-10 rounded-full flex items-center justify-center text-xs font-black text-white shadow-lg ring-4 ring-white"
                  style={{ background: theme.bannerBg }}
                >
                  {String(idx + 1).padStart(2, '0')}
                </div>
                <div className="rounded-2xl border overflow-hidden shadow-xs" style={{ borderColor: theme.border }}>
                  <div className="px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 border-b" style={{ backgroundColor: theme.accentSoft, borderColor: theme.border }}>
                    <div>
                      {day.date && <span className="text-[9px] font-black uppercase tracking-widest block" style={{ color: theme.accent }}>DAY {idx + 1} · {day.date}</span>}
                      <h4 className="text-xs sm:text-sm font-black uppercase tracking-wide" style={{ color: theme.primary }}>
                        {day.title || `Day ${idx + 1} Sightseeing`}
                      </h4>
                    </div>
                    <span className="px-2.5 py-1 rounded-full bg-white border border-slate-200 text-[10px] font-bold inline-flex items-center gap-1" style={{ color: theme.primary }}>
                      <Clock size={11} style={{ color: theme.accent }} /> {day.pickupTime || '09:00 AM'} – {day.dropTime || '07:00 PM'}
                    </span>
                  </div>
                  <div className="p-4 text-xs space-y-2" style={{ backgroundColor: theme.sheetBg }}>
                    <div className="flex flex-wrap gap-2 items-center">
                      <span className="px-2.5 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-amber-900 text-[10px] font-black uppercase">
                        🌅 Sightseeing &amp; Transfers
                      </span>
                      {day.stay && (
                        <span className="px-2.5 py-0.5 rounded-full bg-blue-50 border border-blue-200 text-blue-900 text-[10px] font-bold inline-flex items-center gap-1">
                          <BedDouble size={11} /> {day.stay}
                        </span>
                      )}
                      {day.meals && (
                        <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-900 text-[10px] font-bold inline-flex items-center gap-1">
                          <Utensils size={11} /> {day.meals}
                        </span>
                      )}
                    </div>
                    {day.description && (
                      <p className="leading-relaxed whitespace-pre-line" style={{ color: theme.muted }}>{day.description}</p>
                    )}
                    {Array.isArray(day.locations) && day.locations.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-2 border-t" style={{ borderColor: theme.border }}>
                        {day.locations.map((loc, lIdx) => (
                          <span key={lIdx} className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 text-[10px] font-bold">
                            📍 {loc.name}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )) : (
              <p className="text-xs py-6 text-center pl-0" style={{ color: theme.muted }}>Custom itinerary will be coordinated upon confirmation.</p>
            )}
          </div>

          <PageBottomBar pageNum={2} />
        </section>

        {/* ==================== PAGE 3 OF 4 ==================== */}
        <section
          className="a4-sheet-page rounded-2xl shadow-2xl overflow-hidden p-7 sm:p-9 border-t-4 border min-h-[1295px] flex flex-col justify-between print:min-h-[297mm] print:shadow-none print:rounded-none print:break-after-page"
          style={{ backgroundColor: theme.sheetBg, borderColor: theme.border, borderTopColor: theme.accent }}
        >
          <div className="flex-1 flex flex-col justify-between gap-4 pb-5">
            <SubPageTop step="03 / HOTEL & PACKAGE RATES" badge="RATES & ACCOMMODATIONS" />

          {/* Proposed Accommodation Hotel Details */}
          <div className="mb-5">
            <h4 className="text-xs font-black uppercase tracking-wider mb-2.5 flex items-center gap-2" style={{ color: theme.accent }}>
              <Building2 size={14} /> Proposed Accommodation Hotel Details ({hotels.length || 1} Options / Stays)
            </h4>
            {hotels.length > 0 ? (
              <div className="space-y-2.5">
                {hotels.map((h, i) => (
                  <div key={i} className="rounded-xl p-4 border text-xs" style={{ borderColor: theme.border, backgroundColor: theme.accentSoft }}>
                    <div className="flex flex-wrap justify-between items-center gap-2 pb-2 mb-2 border-b" style={{ borderColor: theme.border }}>
                      <strong className="text-sm" style={{ color: theme.primary }}>Option {i + 1}: {h.hotelName}</strong>
                      <span className="px-2.5 py-0.5 rounded-md bg-amber-100 text-amber-900 font-black text-[10px] uppercase">
                        {h.roomsCount ? `${h.roomsCount} ` : ''}{h.roomType || h.roomCategory || 'Deluxe Room'}
                      </span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-[11px]" style={{ color: theme.muted }}>
                      <div>Check In: <strong style={{ color: theme.primary }}>{h.checkIn || q.pickupDate || '—'}</strong><br />Check Out: <strong style={{ color: theme.primary }}>{h.checkOut || q.returnDate || '—'}</strong></div>
                      <div>Nights: <strong style={{ color: theme.primary }}>{h.nights || 1} Nights</strong><br />Room Type: <strong style={{ color: theme.primary }}>{h.roomCategory || h.roomType || 'Deluxe'}</strong></div>
                      <div>Meal Plan: <strong className="text-emerald-700">{h.mealPlan || 'CP PLAN (Breakfast)'}</strong><br />Category: <strong style={{ color: theme.primary }}>{h.category || q.hotelCategory || '3★ / 4★ Verified'}</strong></div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="rounded-xl p-4 border text-xs" style={{ borderColor: theme.border, backgroundColor: theme.accentSoft }}>
                <strong style={{ color: theme.primary }}>{q.hotelCategory || 'Handpicked 3★ / 4★ Verified Hotel Stays with Daily Breakfast'}</strong>
              </div>
            )}
          </div>

          {/* Taxi / Package Tariff Table + CGST/SGST */}
          <div className="rounded-2xl border overflow-hidden mb-4" style={{ borderColor: theme.border }}>
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-100 text-slate-600 uppercase text-[10px] font-black">
                <tr>
                  <th className="px-4 py-3">Taxi / Package Inclusions</th>
                  <th className="px-4 py-3 text-center">Qty / Fleet</th>
                  <th className="px-4 py-3 text-right">Inclusion &amp; Rate Status</th>
                </tr>
              </thead>
              <tbody className="divide-y" style={{ borderColor: theme.border }}>
                {rates.length > 0 ? rates.map((r, i) => (
                  <tr key={i}>
                    <td className="px-4 py-3 font-bold" style={{ color: theme.primary }}>• {r.cabName}</td>
                    <td className="px-4 py-3 text-center font-bold" style={{ color: theme.muted }}>{r.qty} Vehicle(s)</td>
                    <td className="px-4 py-3 text-right font-black text-emerald-700">
                      {Number(r.rate) > 0 ? `₹${((Number(r.qty) || 1) * Number(r.rate)).toLocaleString('en-IN')}` : '✓ PACKAGE INCLUDED'}
                    </td>
                  </tr>
                )) : (
                  <tr>
                    <td className="px-4 py-3 font-bold" style={{ color: theme.primary }}>• {vehicleModel}</td>
                    <td className="px-4 py-3 text-center font-bold" style={{ color: theme.muted }}>1 Vehicle(s)</td>
                    <td className="px-4 py-3 text-right font-black text-emerald-700">✓ PACKAGE INCLUDED</td>
                  </tr>
                )}
              </tbody>
            </table>

            <div className="divide-y border-t text-xs" style={{ borderColor: theme.border }}>
              <div className="px-4 py-2.5 flex justify-between"><span className="font-bold" style={{ color: theme.muted }}>ALL-INCLUSIVE PACKAGE BASE:</span><strong style={{ color: theme.primary }}>₹{subtotal.toLocaleString('en-IN')}.00</strong></div>
              {discount > 0 && <div className="px-4 py-2.5 flex justify-between text-emerald-700 font-bold"><span>DISCOUNT {q.couponCode ? `(${q.couponCode})` : ''}:</span><span>- ₹{discount.toLocaleString('en-IN')}.00</span></div>}
              <div className="px-4 py-2.5 flex justify-between"><span className="font-bold" style={{ color: theme.muted }}>CGST ({halfGst}%):</span><strong style={{ color: theme.primary }}>₹{cgstAmount.toLocaleString('en-IN')}.00</strong></div>
              <div className="px-4 py-2.5 flex justify-between"><span className="font-bold" style={{ color: theme.muted }}>SGST ({halfGst}%):</span><strong style={{ color: theme.primary }}>₹{sgstAmount.toLocaleString('en-IN')}.00</strong></div>
              <div className="px-4 py-3 flex justify-between text-sm font-black" style={{ backgroundColor: theme.accentSoft, color: theme.primary }}>
                <span>TOTAL PACKAGE VALUE (ROUND):</span>
                <span style={{ color: theme.accent }}>₹{grandTotal.toLocaleString('en-IN')}.00</span>
              </div>
              <div className="px-4 py-2.5 flex justify-between font-bold text-amber-700">
                <span>MINIMUM ADVANCE REQUIRED TO BOOK:</span>
                <span>₹{advanceRequired.toLocaleString('en-IN')}.00</span>
              </div>
              <div className="px-4 py-2.5 flex justify-between font-black" style={{ color: theme.primary }}>
                <span>ESTIMATED BALANCE PAYABLE UPON PICKUP:</span>
                <span>₹{balanceDue.toLocaleString('en-IN')}.00</span>
              </div>
            </div>
          </div>

          {/* Amount in Words */}
          <div className="text-[10px] font-bold uppercase tracking-wide space-y-0.5 mb-5" style={{ color: theme.muted }}>
            <p>TOTAL IN WORDS: <span style={{ color: theme.accent }}>{numberToIndianWords(grandTotal)}</span></p>
            <p>REQUIRED ADVANCE DEPOSIT IN WORDS: <span className="text-emerald-700">{numberToIndianWords(advanceRequired)}</span></p>
            <p>ESTIMATED BALANCE DUE IN WORDS: <span style={{ color: theme.primary }}>{numberToIndianWords(balanceDue)}</span></p>
          </div>

          {/* 3-Column: Package Includes | Package Excludes | Payment Policy */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 mb-5">
            <div className="rounded-xl p-4 border border-emerald-200 bg-emerald-50/40 text-[11px]">
              <h5 className="font-black uppercase text-emerald-900 mb-2">Package Includes</h5>
              <ul className="space-y-1.5 text-slate-700">
                {(inclusions.length > 0 ? inclusions : ['All Transfer & sightseeing by Personalized AC Vehicle', 'Fuel, Driver Allowance & Night Halt', 'Toll Tax and Parking charges']).map((inc, i) => (
                  <li key={i} className="flex items-start gap-1.5"><Check size={12} className="text-emerald-600 shrink-0 mt-0.5" /><span>{inc}</span></li>
                ))}
              </ul>
            </div>

            <div className="rounded-xl p-4 border border-rose-200 bg-rose-50/40 text-[11px]">
              <h5 className="font-black uppercase text-rose-900 mb-2">Package Excludes</h5>
              <ul className="space-y-1.5 text-slate-700">
                {(exclusions.length > 0 ? exclusions : ['Interstate Tax Charges (If Any)', 'Airfare / Train Fare / Boating charges', 'Monument Entrance Fees & Guide']).map((exc, i) => (
                  <li key={i} className="flex items-start gap-1.5"><X size={12} className="text-rose-500 shrink-0 mt-0.5" /><span>{exc}</span></li>
                ))}
              </ul>
            </div>

            <div className="rounded-xl p-4 border text-[11px]" style={{ borderColor: theme.border, backgroundColor: theme.accentSoft }}>
              <h5 className="font-black uppercase mb-2" style={{ color: theme.primary }}>Booking &amp; Payment Terms</h5>
              <ul className="space-y-1.5" style={{ color: theme.muted }}>
                <li>• <strong>₹{advanceRequired.toLocaleString('en-IN')}.00</strong> advance deposit confirms hotels &amp; dedicated cab.</li>
                <li>• Balance <strong>₹{balanceDue.toLocaleString('en-IN')}.00</strong> payable 7 days prior or upon arrival pickup.</li>
                <li>• Free rescheduling available up to 7 days before journey start.</li>
              </ul>
            </div>
          </div>

          {/* 3 Milestone Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 mb-4">
            <div className="rounded-xl p-3.5 border border-emerald-200 bg-emerald-50/60">
              <span className="text-[9px] font-black uppercase text-emerald-700 block">Milestone 1 (Deposit)</span>
              <strong className="text-lg font-black text-slate-900 block">₹{advanceRequired.toLocaleString('en-IN')}.00</strong>
              <span className="text-[10px] font-bold text-emerald-700">Due to Confirm Booking</span>
            </div>
            <div className="rounded-xl p-3.5 border border-blue-200 bg-blue-50/60">
              <span className="text-[9px] font-black uppercase text-blue-700 block">Milestone 2 (Arrival)</span>
              <strong className="text-lg font-black text-slate-900 block">₹{balanceDue.toLocaleString('en-IN')}.00</strong>
              <span className="text-[10px] font-bold text-blue-700">Remaining Balance (Due on Arrival)</span>
            </div>
            <div className="rounded-xl p-3.5 border border-amber-200 bg-amber-50/70">
              <span className="text-[9px] font-black uppercase text-amber-800 block">Total Package</span>
              <strong className="text-lg font-black text-slate-900 block">₹{grandTotal.toLocaleString('en-IN')}.00</strong>
              <span className="text-[10px] font-bold text-amber-800">All-Inclusive Net Payable</span>
            </div>
          </div>

          {/* Official Payment Warning */}
          <div className="rounded-xl p-3.5 border border-amber-300 bg-amber-50 text-center text-[11px] font-bold text-amber-950">
            <AlertTriangle size={13} className="inline mr-1.5 text-amber-600" />
            <strong>OFFICIAL PAYMENT POLICY — OUR DREAM TRIP:</strong> All payments must be made only in favour of <strong>OUR DREAM TRIP</strong> through authorised company payment modes. Direct cash payments to drivers or vehicle staff are strictly non-permitted.
          </div>
          </div>

          <PageBottomBar pageNum={3} />
        </section>

        {/* ==================== PAGE 4 OF 4 ==================== */}
        <section
          className="a4-sheet-page rounded-2xl shadow-2xl overflow-hidden p-7 sm:p-9 border-t-4 border min-h-[1295px] flex flex-col justify-between print:min-h-[297mm] print:shadow-none print:rounded-none"
          style={{ backgroundColor: theme.sheetBg, borderColor: theme.border, borderTopColor: theme.accent }}
        >
          <div className="flex-1 flex flex-col justify-between gap-4 pb-5">
            <SubPageTop step="04 / SETTLEMENTS & ACCREDITATIONS" badge="TERMS & SIGN-OFF" />

          {/* Official Bank Transfer + UPI Scan & Pay Desk */}
          <div className="rounded-2xl p-4 sm:p-5 border mb-4 grid grid-cols-1 md:grid-cols-12 gap-4 items-stretch" style={{ borderColor: theme.border, backgroundColor: theme.accentSoft }}>
            {/* Official SBI Bank Account Card */}
            <div className="md:col-span-7 rounded-xl p-4 bg-white border border-slate-200 flex flex-col justify-between space-y-2.5">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                <div>
                  <span className="text-[9px] font-black uppercase tracking-widest block" style={{ color: theme.accent }}>Official Bank Account (NEFT / IMPS / RTGS)</span>
                  <h4 className="text-xs sm:text-sm font-black" style={{ color: theme.primary }}>State Bank of India (SBI)</h4>
                </div>
                <span className="px-2.5 py-0.5 rounded-full bg-blue-50 border border-blue-200 text-[9px] font-black uppercase text-blue-800">Verified A/C</span>
              </div>

              <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-[11px]">
                <div>
                  <span className="text-[9px] font-bold uppercase text-slate-500 block">Account Holder Name</span>
                  <strong className="text-slate-900 font-black">Priti Ranjan Behera</strong>
                </div>
                <div>
                  <span className="text-[9px] font-bold uppercase text-slate-500 block">SBI Account Number</span>
                  <strong className="text-slate-900 font-mono font-black tracking-wide">37654448875</strong>
                </div>
                <div>
                  <span className="text-[9px] font-bold uppercase text-slate-500 block">IFSC Code</span>
                  <strong className="text-slate-900 font-mono font-black">SBIN0009629</strong>
                </div>
                <div>
                  <span className="text-[9px] font-bold uppercase text-slate-500 block">Branch</span>
                  <strong className="text-slate-900 font-black">BHARATIPUR</strong>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-[11px]">
                <div>
                  <span className="text-[9px] font-bold uppercase text-slate-500 block">UPI ID &amp; PhonePe / GPay / Paytm</span>
                  <strong className="font-mono font-black text-amber-800">prb777@ybl</strong>
                  <span className="text-slate-400 mx-1.5">•</span>
                  <strong className="font-mono font-black text-slate-900">8455835331</strong>
                </div>
                <div className="no-print flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard.writeText('prb777@ybl');
                      toast.success('UPI ID (prb777@ybl) copied!');
                    }}
                    className="px-2.5 py-1 rounded-lg bg-amber-500 hover:bg-amber-600 text-slate-950 text-[10px] font-black"
                  >
                    Copy UPI
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard.writeText('8455835331');
                      toast.success('Payment number (8455835331) copied!');
                    }}
                    className="px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-[10px] font-black"
                  >
                    Copy No.
                  </button>
                </div>
              </div>
            </div>

            {/* Scannable Official QR Code Card */}
            <div className="md:col-span-5 rounded-xl p-3.5 bg-white border border-amber-200 flex items-center gap-3.5 justify-between">
              <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-xl overflow-hidden border border-slate-200 bg-black p-1 shrink-0 shadow-sm">
                <img
                  src="/images/payment-qr.jpg"
                  alt="Scan & Pay UPI QR - prb777@ybl"
                  className="w-full h-full object-contain"
                  crossOrigin="anonymous"
                />
              </div>
              <div className="flex-1 min-w-0 space-y-1">
                <span className="inline-block px-2 py-0.5 rounded-full bg-purple-50 border border-purple-200 text-[8.5px] font-black uppercase text-purple-800">
                  PhonePe • GPay • Paytm
                </span>
                <strong className="text-base font-black text-slate-900 block leading-tight">
                  ₹{advanceRequired.toLocaleString('en-IN')}.00
                </strong>
                <span className="text-[10px] font-bold text-slate-500 block">Advance Deposit Due</span>
                <span className="text-[11px] font-mono font-black text-amber-800 block truncate">UPI: prb777@ybl</span>
                <span className="text-[10px] font-mono font-bold text-slate-700 block">Mob: 8455835331</span>
              </div>
            </div>
          </div>

          {/* 3-Column: Payment Safeguards | Service Guidelines | Cancellation & Refund Policy */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-5 text-xs leading-relaxed">
            <div className="rounded-2xl p-4 border space-y-2" style={{ borderColor: theme.border }}>
              <h5 className="font-black uppercase text-xs" style={{ color: theme.primary }}>💳 Payment Safeguards</h5>
              <ul className="space-y-1.5" style={{ color: theme.muted }}>
                <li><strong style={{ color: theme.primary }}>• Official Channels Only:</strong> Valid only when paid to UPI (<span className="font-mono">prb777@ybl</span> / <span className="font-mono">8455835331</span>) or SBI A/C <span className="font-mono">37654448875</span>.</li>
                <li><strong className="text-rose-600">• No Cash to Drivers:</strong> Direct cash settlements with drivers or field staff are strictly prohibited.</li>
                <li><strong style={{ color: theme.primary }}>• Instant Receipt:</strong> Quote Ref <strong>{displayId}</strong> must be mentioned for immediate voucher issuance.</li>
                <li><strong style={{ color: theme.primary }}>• Zero Hidden Fees:</strong> All quoted tolls, state permits &amp; driver allowances are transparently itemized.</li>
              </ul>
            </div>

            <div className="rounded-2xl p-4 border space-y-2" style={{ borderColor: theme.border }}>
              <h5 className="font-black uppercase text-xs" style={{ color: theme.primary }}>📌 Service &amp; Travel Guidelines</h5>
              <ul className="space-y-1.5" style={{ color: theme.muted }}>
                <li><strong style={{ color: theme.primary }}>• Hotel Timings:</strong> Standard Check-in 12:00 PM &amp; Check-out 10:00 AM (coastal resorts may follow 11 AM / 8 AM).</li>
                <li><strong style={{ color: theme.primary }}>• Sanitized Fleet:</strong> Dedicated AC vehicle with police-verified chauffeur (12 hrs/day duty; standing A/C off while parked).</li>
                <li><strong style={{ color: theme.primary }}>• Sightseeing Closures:</strong> Nandankanan Zoo &amp; State Museums remain closed on Mondays.</li>
                <li><strong style={{ color: theme.primary }}>• Temple Darshan:</strong> Traditional modest attire recommended for Puri Jagannath &amp; Lingaraj Temples.</li>
              </ul>
            </div>

            <div className="rounded-2xl p-4 border space-y-2" style={{ borderColor: theme.border }}>
              <h5 className="font-black uppercase text-xs" style={{ color: theme.primary }}>🗓️ Cancellation &amp; Refund Policy</h5>
              <div className="space-y-1.5">
                {[
                  ['15+ Days Prior to Arrival', '100% Full Refund'],
                  ['7 – 14 Days Prior', '20% Retention'],
                  ['3 – 6 Days Prior', '50% Retention'],
                  ['Under 48 Hrs / No-Show', 'Non-Refundable']
                ].map(([d, r], i) => (
                  <div key={i} className="flex justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-amber-50/70 border border-amber-100 text-[10px]">
                    <span className="font-semibold text-slate-700">{d}</span>
                    <strong className={i === 0 ? 'text-emerald-700 text-right' : 'text-amber-900 text-right'}>{r}</strong>
                  </div>
                ))}
              </div>
              <p className="text-[9px] italic pt-1" style={{ color: theme.muted }}>
                Free date rescheduling up to 7 days prior (subject to tariff difference). Written cancellation requests processed within 5–7 working days; Odisha jurisdiction applies.
              </p>
            </div>
          </div>

          {/* Feedback & Escalation */}
          <div className="rounded-xl p-3 border text-center mb-5" style={{ borderColor: theme.border, backgroundColor: theme.accentSoft }}>
            <span className="text-[10px] font-black uppercase tracking-widest block" style={{ color: theme.muted }}>Feedback &amp; Escalation</span>
            <p className="text-xs font-black mt-0.5" style={{ color: theme.primary }}>
              Direct Helpline: <span style={{ color: theme.accent }}>+91 77900 08877</span> &nbsp;|&nbsp; <span className="font-semibold">We value your feedback!</span>
            </p>
          </div>

          {/* Representative & Digital Signatory */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-5 items-center">
            <div className="rounded-2xl p-4 border flex items-center gap-4" style={{ borderColor: theme.border }}>
              <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl p-0.5 bg-gradient-to-br from-amber-400 to-amber-600 shadow-md shrink-0">
                <img
                  src={rep.avatarUrl}
                  alt={rep.name}
                  className="w-full h-full rounded-[14px] object-cover object-top bg-white"
                  crossOrigin="anonymous"
                />
              </div>
              <div className="text-xs">
                <span className="text-[9px] font-black uppercase tracking-widest block" style={{ color: theme.accent }}>Founder &amp; Authorized Signatory</span>
                <strong className="text-sm sm:text-base block" style={{ color: theme.primary }}>{rep.name}</strong>
                <span className="text-[11px] font-semibold block" style={{ color: theme.muted }}>{rep.title} · Our Dream Trip</span>
                <span className="text-[11px] block mt-0.5" style={{ color: theme.muted }}>📞 {rep.phone} • ✉️ {rep.email}</span>
                <span className="text-[9px] font-mono font-bold block mt-0.5" style={{ color: theme.accent }}>Official Executive ID: {rep.licNo}</span>
              </div>
            </div>

            <div className="rounded-2xl p-4 border flex items-center justify-between gap-4" style={{ borderColor: theme.border }}>
              <OfficialRubberStamp size={92} />
              <div className="text-right">
                <p className="text-2xl sm:text-3xl font-bold italic" style={{ fontFamily: "'Playfair Display', serif", color: theme.accent }}>
                  Our Dream Trip
                </p>
                <div className="inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-wider text-emerald-700 mt-1">
                  <ShieldCheck size={14} /> Digitally Certified &amp; Endorsed
                </div>
                <p className="text-[10px] font-mono mt-0.5" style={{ color: theme.muted }}>Signatory: {rep.name}</p>
              </div>
            </div>
          </div>

          {/* Legal & Head Office Footer */}
          <div className="rounded-2xl p-4 border space-y-2 text-center" style={{ borderColor: theme.border, backgroundColor: theme.accentSoft }}>
            <div className="flex flex-wrap justify-between items-center gap-2 text-[9.5px] font-bold uppercase tracking-wider" style={{ color: theme.muted }}>
              <span>REGD: DOT/ODISHA/TOUR/2016-8941</span>
              <span>WEB: www.ourdreamtrip.com</span>
              <span>HELPLINE: +91 77900 08877</span>
              <span className="font-extrabold" style={{ color: theme.accent }}>ACCOUNTS: ourdreamtrip1@gmail.com</span>
            </div>
            <div className="h-px" style={{ backgroundColor: theme.border }} />
            <p className="text-[10.5px] font-bold" style={{ color: theme.muted }}>
              <strong style={{ color: theme.primary }}>Head Office:</strong> 1850, Jaishpatna, Plot No. 478, Near Paat Sahanipur Toll Plaza, ଜଇଶିପାଟଣା, Patasahanipur, Odisha 752104
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
              <img src="/images/quotation-logo.jpg" alt="Our Dream Trip Logo" className="h-7 w-7 object-cover rounded-full border border-amber-400" crossOrigin="anonymous" />
              {['🏛️ Govt. Regd. DMC', '🚗 Sanitized AC Fleet', '🏨 Verified Stays', '📞 24×7 Concierge'].map((b, i) => (
                <span key={i} className="px-2.5 py-0.5 rounded-full bg-white border border-slate-200 text-[9px] font-extrabold text-slate-700">
                  {b}
                </span>
              ))}
            </div>
          </div>
          </div>

          <PageBottomBar pageNum={4} />
        </section>
      </div>
      )}
      </div>
    </div>
  );
}
