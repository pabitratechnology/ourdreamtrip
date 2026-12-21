import React, { useEffect, useRef, useState } from 'react';
import { useParams, Link, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft, Copy, CheckCircle, Send, Printer, Download, Mail,
  Home, Users, Clock, BedDouble, FileText, Compass, Check, X,
  Building2, Utensils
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
interface RateItem { cabName: string; qty: number; rate: number; }
interface Quotation {
  id: string; guestName: string; guestPhone: string; guestEmail: string;
  gstin?: string; companyName?: string; address?: string;
  paxCount: number; adultCount?: number; childCount?: number; kidsNote?: string; durationDays: number;
  pickupDate: string; pickupAddress: string; returnDate: string; returnAddress: string;
  itinerary: string; hotelDetails: string; inclusions: string; exclusions: string; rates: string;
  status: string; createdAt: string;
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
  paymentHistory?: string;
  representative?: string;
  driverId?: string;
  driverName?: string;
  driverPhone?: string;
  driverLicense?: string;
  driverExperience?: string;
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
}

/* ── Helper Functions ──────────────────────── */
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

const extractFormattedTime = (dateStr?: string, defaultTime: string = '09.30 AM'): { ampm: string; hrs24: string } => {
  if (!dateStr || typeof dateStr !== 'string') {
    return { ampm: defaultTime, hrs24: defaultTime.toLowerCase().includes('pm') ? '19:00 Hrs' : '09:30 Hrs' };
  }

  const time12Match = dateStr.match(/(\d{1,2})[:.](\d{2})(?::\d{2})?\s*(AM|PM)/i);
  if (time12Match) {
    let hh = parseInt(time12Match[1], 10);
    const mm = time12Match[2];
    const period = time12Match[3].toUpperCase();
    const hh24 = period === 'PM' && hh < 12 ? hh + 12 : period === 'AM' && hh === 12 ? 0 : hh;
    const hhStr12 = String(hh).padStart(2, '0');
    const hhStr24 = String(hh24).padStart(2, '0');
    return {
      ampm: `${hhStr12}.${mm} ${period}`,
      hrs24: `${hhStr24}:${mm} Hrs`
    };
  }

  const time24Match = dateStr.match(/(?:^|\s)(\d{1,2})[:.](\d{2})(?::\d{2})?(?:$|\s)/);
  if (time24Match) {
    let hh = parseInt(time24Match[1], 10);
    const mm = time24Match[2];
    if (hh >= 0 && hh <= 23) {
      const period = hh >= 12 ? 'PM' : 'AM';
      const hh12 = hh % 12 === 0 ? 12 : hh % 12;
      const hhStr12 = String(hh12).padStart(2, '0');
      const hhStr24 = String(hh).padStart(2, '0');
      return {
        ampm: `${hhStr12}.${mm} ${period}`,
        hrs24: `${hhStr24}:${mm} Hrs`
      };
    }
  }

  const d = new Date(dateStr);
  if (!isNaN(d.getTime())) {
    let hh = d.getHours();
    const mm = String(d.getMinutes()).padStart(2, '0');
    const period = hh >= 12 ? 'PM' : 'AM';
    const hh12 = hh % 12 === 0 ? 12 : hh % 12;
    const hhStr12 = String(hh12).padStart(2, '0');
    const hhStr24 = String(hh).padStart(2, '0');
    return {
      ampm: `${hhStr12}.${mm} ${period}`,
      hrs24: `${hhStr24}:${mm} Hrs`
    };
  }

  return { ampm: defaultTime, hrs24: defaultTime.toLowerCase().includes('pm') ? '19:00 Hrs' : '09:30 Hrs' };
};

export interface BrandConfig {
  name: string;
  tagline: string;
  subtext: string;
  logo: string;
  email: string;
  phone: string;
  website: string;
  footerText: string;
}

export const getBrandConfig = (q: Quotation): BrandConfig => {
  const brand = q.quotationBrand || 'Our Dream Trip';

  if (brand === 'Odisha Tour Travels') {
    return {
      name: 'ODISHA TOUR TRAVELS',
      tagline: 'EXPLORE ODISHA - NATURE & HERITAGE',
      subtext: 'Specialized Odisha Heritage & Nature Eco Tours',
      logo: '/images/logo.png',
      email: 'ourdreamtrip1@gmail.com',
      phone: '+91 77900 08877',
      website: 'www.ourdreamtrip.com',
      footerText: 'Odisha Tour Travels'
    };
  }

  if (brand === 'Custom Agency' && q.agencyName) {
    return {
      name: 'Our Dream Trip',
      tagline: 'PREMIUM TRAVELS & LOGISTICS',
      subtext: `Approved Tour Operator · Prepared for ${q.agencyName}`,
      logo: '/images/logo.png',
      email: 'ourdreamtrip1@gmail.com',
      phone: '+91 77900 08877',
      website: 'www.ourdreamtrip.com',
      footerText: `Our Dream Trip - Holidays & Tours • Prepared for ${q.agencyName}`
    };
  }

  // Default: Our Dream Trip
  return {
    name: 'Our Dream Trip',
    tagline: 'PREMIUM TRAVELS & LOGISTICS',
    subtext: q.clientCategory === 'Travel Agency' && q.agencyName
      ? `Approved Tour Operator · Prepared for ${q.agencyName}`
      : 'Approved Tour Operator · Govt. Regd.',
    logo: '/images/logo.png',
    email: 'ourdreamtrip1@gmail.com',
    phone: '+91 77900 08877',
    website: 'www.ourdreamtrip.com',
    footerText: 'Our Dream Trip - Holidays & Tours'
  };
};

const splitEmbeddedDaysInItinerary = (inputDays: ItineraryDay[]): ItineraryDay[] => {
  if (!Array.isArray(inputDays) || inputDays.length === 0) return [];

  const finalDays: ItineraryDay[] = [];

  inputDays.forEach((item) => {
    const fullText = [item.title || '', item.description || ''].join('\n').trim();
    const dayMatches = fullText.match(/(?:📅|📆|🗓️)?\s*Day\s*\d+/gmi) || fullText.match(/Day\s*\d+[\s\-_:]/gi) || [];

    if (dayMatches.length <= 1) {
      finalDays.push(item);
      return;
    }

    const lines = fullText.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
    let currentDay: { title: string; descLines: string[] } | null = null;
    let pkgPrefix = '';

    lines.forEach((line) => {
      const cleanLine = line.replace(/^[•\-*]\s*/, '').trim();
      const lineWithoutEmoji = cleanLine.replace(/^[^\w\s]+\s*/, '').trim();
      const isDayHeader = /^day\s*\d+/i.test(lineWithoutEmoji) || /^d\d+[\s\-_:]/i.test(lineWithoutEmoji);

      if (isDayHeader) {
        if (currentDay) {
          finalDays.push({
            date: '',
            title: currentDay.title,
            pickupTime: item.pickupTime || '',
            dropTime: item.dropTime || '',
            description: currentDay.descLines.join('\n').trim()
          });
        }
        currentDay = { title: cleanLine, descLines: [] };
      } else {
        if (currentDay) {
          currentDay.descLines.push(line);
        } else {
          pkgPrefix = pkgPrefix ? `${pkgPrefix} ${line}` : line;
        }
      }
    });

    if (currentDay) {
      finalDays.push({
        date: '',
        title: (currentDay as any).title,
        pickupTime: item.pickupTime || '',
        dropTime: item.dropTime || '',
        description: (currentDay as any).descLines.join('\n').trim()
      });
    }
  });

  return finalDays.length > 0 ? finalDays : inputDays;
};

const parseItineraryData = (raw: any): ItineraryDay[] => {
  if (!raw) return [];

  let initialDays: ItineraryDay[] = [];

  try {
    const parsed = typeof raw === 'string' ? JSON.parse(raw) : raw;
    if (Array.isArray(parsed) && parsed.length > 0) {
      initialDays = parsed;
    }
  } catch {
    // Not JSON
  }

  if (initialDays.length > 0) {
    return splitEmbeddedDaysInItinerary(initialDays);
  }

  const textStr = String(raw).trim();
  if (!textStr) return [];

  const rawLines = textStr.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
  const days: ItineraryDay[] = [];
  let currentDay: { title: string; descLines: string[] } | null = null;
  let pkgTitlePrefix = '';

  rawLines.forEach((line) => {
    const cleanHeaderLine = line.replace(/^[•\-*]\s*/, '').trim();
    const lineWithoutEmoji = cleanHeaderLine.replace(/^[^\w\s]+\s*/, '').trim();
    const isDayHeader = /^day\s*\d+/i.test(lineWithoutEmoji) || /^d\d+[\s\-_:]/i.test(lineWithoutEmoji);

    if (isDayHeader) {
      if (currentDay) {
        days.push({
          date: '',
          title: currentDay.title,
          pickupTime: '',
          dropTime: '',
          description: currentDay.descLines.join('\n').trim()
        });
      }
      currentDay = { title: cleanHeaderLine, descLines: [] };
    } else {
      if (currentDay) {
        currentDay.descLines.push(line);
      } else {
        pkgTitlePrefix = pkgTitlePrefix ? `${pkgTitlePrefix} ${line}` : line;
      }
    }
  });

  if (currentDay) {
    days.push({
      date: '',
      title: (currentDay as any).title,
      pickupTime: '',
      dropTime: '',
      description: (currentDay as any).descLines.join('\n').trim()
    });
  }

  if (pkgTitlePrefix && days.length > 0) {
    days[0].title = `${days[0].title} (${pkgTitlePrefix})`;
  }

  if (days.length === 0 && textStr) {
    days.push({
      date: '',
      title: 'Complete Tour Itinerary Details',
      pickupTime: '',
      dropTime: '',
      description: textStr
    });
  }

  return splitEmbeddedDaysInItinerary(days);
};

const renderFormattedDescription = (textStr: string, textMutedColor: string, compactMode: boolean = false) => {
  if (!textStr) return null;

  // Split lines while preserving actual user intent
  let rawLines = textStr.split(/\r?\n/).map(l => l.trim()).filter(Boolean);

  // Filter out redundant Day header lines so they don't repeat inside activity text
  rawLines = rawLines.filter(l => {
    const clean = l.replace(/^[•\-*]\s*/, '').replace(/^[^\w\s]+\s*/, '').trim();
    return !/^day\s*\d+[:\s\-_]/i.test(clean) && !/^d\d+[\s\-_:]/i.test(clean);
  });

  if (rawLines.length === 0) return null;

  // Check if lines have structured time prefixes like "Morning:", "Afternoon:", "Evening:", etc.
  const timeSlotRegex = /^(morning|afternoon|evening|night|early morning|noon|post lunch|late afternoon|late evening)[:\s\-]/i;
  const hasTimeSlots = rawLines.some(l => timeSlotRegex.test(l.replace(/^[•\-*]\s*/, '').trim()));
  const hasExplicitBullets = rawLines.some(l => /^[•\-*]\s+/.test(l) || /^\d+[\.\)]\s+/.test(l));

  if (hasTimeSlots) {
    return (
      <div className={`space-y-1.5 ${compactMode ? 'mt-1' : 'mt-1.5'}`}>
        {rawLines.map((line, idx) => {
          const cleanLine = line.replace(/^[•\-*]\s*/, '').trim();
          const match = cleanLine.match(timeSlotRegex);
          const slotLabel = match ? match[1] : '';
          const slotContent = match ? cleanLine.slice(match[0].length).trim() : cleanLine;

          let slotIcon = '☀️';
          let slotBadgeStyle = 'bg-amber-500/10 text-amber-700 border-amber-500/30';
          const lowerSlot = slotLabel.toLowerCase();
          if (lowerSlot.includes('morning')) {
            slotIcon = '🌅';
            slotBadgeStyle = 'bg-amber-500/15 text-amber-700 border-amber-500/30';
          } else if (lowerSlot.includes('afternoon') || lowerSlot.includes('lunch') || lowerSlot.includes('noon')) {
            slotIcon = '☀️';
            slotBadgeStyle = 'bg-orange-500/15 text-orange-700 border-orange-500/30';
          } else if (lowerSlot.includes('evening') || lowerSlot.includes('night')) {
            slotIcon = '🌆';
            slotBadgeStyle = 'bg-indigo-500/15 text-indigo-700 border-indigo-500/30';
          }

          return (
            <div key={idx} className={`flex items-start gap-2 ${compactMode ? 'text-[9.5px]' : 'text-[10px]'} leading-relaxed font-medium`}>
              {slotLabel ? (
                <span className={`px-2 py-0.5 rounded-md border text-[8.5px] font-black uppercase tracking-wider shrink-0 mt-0.5 flex items-center gap-1 ${slotBadgeStyle}`}>
                  <span>{slotIcon}</span>
                  <span>{slotLabel}</span>
                </span>
              ) : (
                <span className="text-amber-500 font-bold shrink-0 mt-0.5">•</span>
              )}
              <span className="flex-1 leading-snug" style={{ color: textMutedColor }}>
                {slotContent}
              </span>
            </div>
          );
        })}
      </div>
    );
  }

  if (hasExplicitBullets) {
    return (
      <div className={`space-y-1 ${compactMode ? 'mt-1' : 'mt-1.5'}`}>
        {rawLines.map((line, idx) => {
          const cleanLine = line.replace(/^[•\-*]\s*/, '').replace(/^\d+[\.\)]\s*/, '').trim();
          return (
            <div key={idx} className={`flex items-start gap-2 ${compactMode ? 'text-[9.5px]' : 'text-[10px]'} leading-relaxed font-medium`}>
              <span className="text-amber-500 font-black shrink-0 mt-0.5 text-[11px] leading-none">◆</span>
              <span className="flex-1 leading-snug" style={{ color: textMutedColor }}>
                {cleanLine}
              </span>
            </div>
          );
        })}
      </div>
    );
  }

  // Coherent, natural left-to-right narrative text
  return (
    <div className={`space-y-1.5 ${compactMode ? 'mt-1 text-[9.5px]' : 'mt-1 text-[10px]'} leading-relaxed font-medium`}>
      {rawLines.map((paragraph, pIdx) => (
        <p key={pIdx} className="leading-relaxed border-l-2 border-amber-500/35 pl-2.5 py-0.5" style={{ color: textMutedColor }}>
          {paragraph}
        </p>
      ))}
    </div>
  );
};

const inr = (n: number) => n.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const numberToWords = (num: number): string => {
  const a = ['', 'One ', 'Two ', 'Three ', 'Four ', 'Five ', 'Six ', 'Seven ', 'Eight ', 'Nine ', 'Ten ', 'Eleven ', 'Twelve ', 'Thirteen ', 'Fourteen ', 'Fifteen ', 'Sixteen ', 'Seventeen ', 'Eighteen ', 'Nineteen '];
  const b = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];

  const g = (n: number): string => {
    if (n < 20) return a[n];
    const digit = n % 10;
    return b[Math.floor(n / 10)] + (digit ? '-' + a[digit] : '');
  };

  const h = (n: number): string => {
    if (n === 0) return '';
    const hundred = Math.floor(n / 100);
    const rest = n % 100;
    return (hundred ? a[hundred] + 'Hundred ' : '') + (rest ? g(rest) : '');
  };

  const convert = (n: number): string => {
    if (n === 0) return 'Zero';
    const crore = Math.floor(n / 10000000);
    const lakh = Math.floor((n % 10000000) / 100000);
    const thousand = Math.floor((n % 100000) / 1000);
    const rest = n % 1000;

    let str = '';
    if (crore) str += h(crore) + 'Crore ';
    if (lakh) str += h(lakh) + 'Lakh ';
    if (thousand) str += h(thousand) + 'Thousand ';
    if (rest) str += h(rest);
    return str.trim() + ' Rupees Only';
  };

  return convert(Math.floor(num)).toUpperCase();
};

const calcTotals = (quotationObj: Quotation | null) => {
  if (!quotationObj) return { sub: 0, discount: 0, netSub: 0, cgst: 0, sgst: 0, gstRate: 5, grand: 0, advancePercent: 50, advance: 0 };

  const rates: RateItem[] = safeJSON(quotationObj.rates);
  let autoVehicleSub = rates.filter(r => !(r.cabName && r.cabName.startsWith('Hotel:'))).reduce((a, r) => a + (Number(r.qty) || 1) * (Number(r.rate) || 0), 0);

  const hotels: HotelItem[] = safeJSON(quotationObj.hotelDetails);
  let autoHotelSub = 0;
  if (quotationObj.quotationType !== 'E-Cab') {
    hotels.forEach((h: any) => {
      const nights = Number(h.nights) || 1;

      // Check for granular room allocation
      const singleQty = Number(h.singleRoomsCount) || 0;
      const doubleQty = Number(h.doubleRoomsCount) || 0;
      const tripleQty = Number(h.tripleRoomsCount) || 0;
      const quadQty = Number(h.quadRoomsCount) || 0;
      const extraQty = Number(h.extraBedsCount) || 0;
      const hasGranular = singleQty + doubleQty + tripleQty + quadQty + extraQty > 0;

      if (hasGranular) {
        const getRate = (plan: string, sharingKey: string) => {
          if (h.mealPlanSharingRates?.[plan]?.[sharingKey] !== undefined) return Number(h.mealPlanSharingRates[plan][sharingKey]);
          if (h.planPrices?.[plan] !== undefined) return Number(h.planPrices[plan]);
          return Number(h.pricePerNight) || 0;
        };
        const plan = h.mealPlan || 'CP';
        const nightlyTotal =
          (singleQty * getRate(plan, 'singlePrice')) +
          (doubleQty * getRate(plan, 'doublePrice')) +
          (tripleQty * getRate(plan, 'triplePrice')) +
          (quadQty * getRate(plan, 'quadPrice')) +
          (extraQty * getRate(plan, 'extraBedPrice'));
        autoHotelSub += nights * nightlyTotal;
      } else {
        const rooms = Number(h.roomsCount) || 1;
        const baseRate = Number(h.pricePerNight) || 0;
        const mealExtra = Number(h.mealExtraPrice) || 0;
        const roomExtra = Number(h.roomExtraPrice) || 0;
        const effectiveNightRate = baseRate + mealExtra + roomExtra;
        autoHotelSub += nights * rooms * effectiveNightRate;
      }
    });
  }

  const autoSub = autoVehicleSub + autoHotelSub;

  const sub = quotationObj.manualSubtotalOverride !== undefined &&
    quotationObj.manualSubtotalOverride !== null &&
    quotationObj.manualSubtotalOverride !== ''
    ? Number(quotationObj.manualSubtotalOverride) || 0
    : autoSub;

  let calculatedDiscount = 0;
  const discType = quotationObj.discountType || 'none';
  const discVal = Number(quotationObj.discountValue) || 0;

  if (discType === 'percentage') {
    calculatedDiscount = (sub * discVal) / 100;
  } else if (discType === 'fixed' || discType === 'preset' || discType === 'coupon') {
    calculatedDiscount = discVal;
  }

  if (quotationObj.manualDiscountOverride !== undefined &&
    quotationObj.manualDiscountOverride !== null &&
    quotationObj.manualDiscountOverride !== '') {
    calculatedDiscount = Number(quotationObj.manualDiscountOverride) || 0;
  }

  const discount = Math.min(Math.max(calculatedDiscount, 0), sub);
  const netSub = Math.max(sub - discount, 0);

  const gstRate = Number(quotationObj.gstRate) !== undefined && quotationObj.gstRate !== null
    ? Number(quotationObj.gstRate)
    : 5;

  let cgst = netSub * (gstRate / 200);
  let sgst = netSub * (gstRate / 200);

  if (quotationObj.manualTaxOverride !== undefined &&
    quotationObj.manualTaxOverride !== null &&
    quotationObj.manualTaxOverride !== '') {
    const manualTax = Number(quotationObj.manualTaxOverride) || 0;
    cgst = manualTax / 2;
    sgst = manualTax / 2;
  }

  const grand = netSub + cgst + sgst;
  const advancePercent = quotationObj.advancePercent !== undefined && quotationObj.advancePercent !== null ? Number(quotationObj.advancePercent) : 50;
  let advance = (grand * advancePercent) / 100;
  if (quotationObj.manualAdvanceOverride !== undefined &&
    quotationObj.manualAdvanceOverride !== null &&
    quotationObj.manualAdvanceOverride !== '') {
    advance = Number(quotationObj.manualAdvanceOverride) || 0;
  }
  if (quotationObj.advancePaid !== undefined && quotationObj.advancePaid !== null && Number(quotationObj.advancePaid) > 0) {
    advance = Number(quotationObj.advancePaid);
  }

  const effectiveAdvancePercent = grand > 0 ? Math.round((advance / grand) * 100) : advancePercent;

  return { sub, discount, netSub, cgst, sgst, gstRate, grand, advancePercent: effectiveAdvancePercent, advance };
};



const getRepresentativeDetails = (name?: string) => {
  const n = (name || '').toLowerCase();
  if (n.includes('sidyanta') || n.includes('panda') || n.includes('sid')) {
    return {
      name: 'Our Dream Trip Desk',
      title: 'Sales Executive',
      phone: '+91 77900 08877',
      whatsapp: '+91 77900 08877',
      email: 'ourdreamtrip1@gmail.com',
      avatarUrl: '/images/logo.png',
      licNo: 'ODT/OD-MEMBER/0001'
    };
  }
  if (n.includes('bandana') || n.includes('sahoo')) {
    return {
      name: 'Odisha Heritage Desk',
      title: 'Senior Tour Specialist & Executive',
      phone: '+91 77900 08877',
      whatsapp: '+91 77900 08877',
      email: 'ourdreamtrip1@gmail.com',
      avatarUrl: '/images/logo.png',
      licNo: 'ODT/OD-MEMBER/0002'
    };
  }
  if (n.includes('bijaylaxmi')) {
    return {
      name: 'Fleet & Concierge Desk',
      title: 'Senior Tour Specialist & Executive',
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
      title: 'Joint Senior Tour Executives',
      phone: '+91 77900 08877 / +91 77900 08877',
      whatsapp: '+91 77900 08877',
      email: 'ourdreamtrip1@gmail.com',
      avatarUrl: '/images/logo.png',
      licNo: 'ODT/OD-TEAM/01'
    };
  }
  return {
    name: 'Our Dream Trip Desk',
    title: 'Senior Travel Consultant & Sales Manager',
    phone: '+91 77900 08877',
    whatsapp: '+91 77900 08877',
    email: 'ourdreamtrip1@gmail.com',
    avatarUrl: '/images/logo.png',
    licNo: 'ODT/OD-MEMBER/0001'
  };
};

const THEMES = {
  royal_champagne: {
    bodyBg: '#fdfbf7',
    textMain: '#111c30',
    textMuted: '#47586e',
    cardBg: '#ffffff',
    cardBorder: '1px solid rgba(194, 154, 67, 0.3)',
    accentGold: '#c29a43',
    primaryColor: '#111c30',
    headerBg: 'linear-gradient(135deg, #111c30 0%, #1e2c45 100%)',
    badgeBg: '#c29a43',
    badgeText: '#ffffff',
    iconColor: '#c29a43',
    dividerColor: 'rgba(194, 154, 67, 0.35)',
    shadowStyle: 'rgba(194, 154, 67, 0.06) 0px 6px 24px',
    isDark: false
  },
  emerald_sage: {
    bodyBg: '#f0f7f2',
    textMain: '#0d2818',
    textMuted: '#2d6a4f',
    cardBg: '#ffffff',
    cardBorder: '1px solid rgba(45, 106, 79, 0.22)',
    accentGold: '#b5703a',
    primaryColor: '#0d2818',
    headerBg: 'linear-gradient(135deg, #0d2818 0%, #1a4731 50%, #0d3321 100%)',
    badgeBg: '#b5703a',
    badgeText: '#ffffff',
    iconColor: '#2d6a4f',
    dividerColor: 'rgba(45, 106, 79, 0.25)',
    shadowStyle: 'rgba(13, 40, 24, 0.08) 0px 8px 32px',
    isDark: false
  },
  sapphire_rose: {
    bodyBg: '#f0f4fc',
    textMain: '#0a1628',
    textMuted: '#334e7a',
    cardBg: '#ffffff',
    cardBorder: '1px solid rgba(51, 78, 122, 0.2)',
    accentGold: '#c0845a',
    primaryColor: '#0a1628',
    headerBg: 'linear-gradient(135deg, #0a1628 0%, #132340 50%, #0d2050 100%)',
    badgeBg: '#c0845a',
    badgeText: '#ffffff',
    iconColor: '#334e7a',
    dividerColor: 'rgba(51, 78, 122, 0.22)',
    shadowStyle: 'rgba(10, 22, 40, 0.07) 0px 8px 32px',
    isDark: false
  },
  royal_dark: {
    bodyBg: '#080c14',
    textMain: '#f1f5f9',
    textMuted: '#94a3b8',
    cardBg: '#0f1929',
    cardBorder: '1px solid rgba(234, 179, 8, 0.15)',
    accentGold: '#eab308',
    primaryColor: '#080c14',
    headerBg: 'linear-gradient(135deg, #080c14 0%, #0f1929 100%)',
    badgeBg: '#eab308',
    badgeText: '#080c14',
    iconColor: '#eab308',
    dividerColor: 'rgba(234, 179, 8, 0.18)',
    shadowStyle: 'rgba(0, 0, 0, 0.6) 0px 8px 32px',
    isDark: true
  },
  sunset_orchid: {
    bodyBg: '#fdf6ff',
    textMain: '#1e0a3c',
    textMuted: '#6d28d9',
    cardBg: '#ffffff',
    cardBorder: '1px solid rgba(109, 40, 217, 0.18)',
    accentGold: '#d97706',
    primaryColor: '#1e0a3c',
    headerBg: 'linear-gradient(135deg, #1e0a3c 0%, #3b0764 50%, #4c1d95 100%)',
    badgeBg: '#d97706',
    badgeText: '#ffffff',
    iconColor: '#7c3aed',
    dividerColor: 'rgba(109, 40, 217, 0.2)',
    shadowStyle: 'rgba(109, 40, 217, 0.06) 0px 8px 30px',
    isDark: false
  },
  minimal: {
    bodyBg: '#fafafa',
    textMain: '#09090b',
    textMuted: '#71717a',
    cardBg: '#ffffff',
    cardBorder: '1px solid #e4e4e7',
    accentGold: '#18181b',
    primaryColor: '#18181b',
    headerBg: 'linear-gradient(135deg, #09090b 0%, #27272a 100%)',
    badgeBg: '#18181b',
    badgeText: '#ffffff',
    iconColor: '#71717a',
    dividerColor: '#e4e4e7',
    shadowStyle: 'rgba(0, 0, 0, 0.03) 0px 2px 10px',
    isDark: false
  }
};

/* ── Component ──────────────────────────────── */
const QuotationPreview: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { token, isAdmin } = useAuth();
  const [q, setQ] = useState<Quotation | null>(null);
  const [template, setTemplate] = useState<'royal_champagne' | 'emerald_sage' | 'sapphire_rose' | 'royal_dark' | 'sunset_orchid' | 'minimal'>('royal_champagne');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [sendingGst, setSendingGst] = useState(false);
  const [gstSent, setGstSent] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [zoomScale, setZoomScale] = useState(1);
  const printRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 840) {
        const padding = 16;
        const scale = (window.innerWidth - padding) / 800;
        setZoomScale(Math.max(0.35, Math.min(1, scale)));
      } else {
        setZoomScale(1);
      }
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    if (!id) { setLoading(false); return; }
    (async () => {
      try {
        let res = await fetch(`/api/admin/quotations/view/${id}`);
        if (!res.ok) {
          res = await fetch(`/api/admin/quotations/${id}`, {
            headers: token ? { Authorization: `Bearer ${token}` } : {}
          });
        }
        if (res.ok) {
          const data = await res.json();
          setQ(data);
          if (data.gstSent) {
            setGstSent(true);
          }
        }
      } catch (e) {
        console.error('Quotation fetch error:', e);
      } finally {
        setLoading(false);
      }
    })();
  }, [id, token]);
  const GST_ACCOUNT_EMAIL = 'ourdreamtrip1@gmail.com';
  const getAuthToken = () => token || (typeof window !== 'undefined' ? (localStorage.getItem('auth_token') || localStorage.getItem('token')) : null);
  const [searchParams] = useSearchParams();
  const autoSendTriggered = useRef(false);
  const autoSendGstTriggered = useRef(false);

  useEffect(() => {
    if (q && searchParams.get('autoSend') === 'true' && !autoSendTriggered.current) {
      autoSendTriggered.current = true;
      const contact = getBestRecipientContact(q);
      const timer = setTimeout(() => {
        if (contact.email && contact.phone) {
          executeDirectSend(contact.name, contact.email, contact.phone);
        } else {
          openSendModal();
        }
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [q, searchParams]);

  useEffect(() => {
    if (q && searchParams.get('autoSendGst') === 'true' && !autoSendGstTriggered.current) {
      autoSendGstTriggered.current = true;
      const timer = setTimeout(() => {
        executeDirectSendGst();
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [q, searchParams]);

  const generatePDFBase64 = async (): Promise<string> => {
    const { default: jsPDF } = await import('jspdf');
    const { default: html2canvas } = await import('html2canvas-pro');
    const element = printRef.current!;
    const currentTheme = THEMES[template];

    // Create an unscaled offscreen container attached directly to document.body
    // This avoids mobile CSS transform scale(...) distortion during PDF compilation
    const tempContainer = document.createElement('div');
    tempContainer.className = element.className || '';
    tempContainer.setAttribute('style', (element.getAttribute('style') || '') + '; position: fixed; left: -9999px; top: 0; width: 800px; min-width: 800px; max-width: 800px; transform: none !important; zoom: 1 !important; z-index: -9999; overflow: visible; background: ' + currentTheme.bodyBg + ';');
    document.body.appendChild(tempContainer);

    const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4', compress: true });
    // Support all page containers dynamically (Cover, Itinerary parts, Accommodations, Pricing)
    const pageElements = Array.from(element.querySelectorAll<HTMLElement>('.pdf-page-box'));

    try {
      for (let i = 0; i < pageElements.length; i++) {
        const pageEl = pageElements[i];
        if (!pageEl) continue;

        // Clone page into offscreen container to render at native 800px desktop resolution
        const clone = pageEl.cloneNode(true) as HTMLElement;
        clone.style.width = '800px';
        clone.style.minWidth = '800px';
        clone.style.maxWidth = '800px';
        clone.style.transform = 'none';
        clone.style.margin = '0';
        clone.style.boxSizing = 'border-box';

        tempContainer.appendChild(clone);
        await new Promise(r => setTimeout(r, 60));

        const canvas = await html2canvas(clone, {
          scale: 2.0,
          useCORS: true,
          allowTaint: false,
          backgroundColor: currentTheme.bodyBg,
          logging: false,
          width: 800,
          windowWidth: 800,
          scrollX: 0,
          scrollY: 0
        });

        tempContainer.removeChild(clone);

        const imgData = canvas.toDataURL('image/jpeg', 0.95);
        if (i > 0) pdf.addPage();
        pdf.addImage(imgData, 'JPEG', 0, 0, 210, 297, undefined, 'FAST');
      }
    } finally {
      if (document.body.contains(tempContainer)) {
        document.body.removeChild(tempContainer);
      }
    }

    const dataUri = pdf.output('datauristring');
    const marker = 'base64,';
    const idx = dataUri.indexOf(marker);
    return (idx !== -1 ? dataUri.substring(idx + marker.length) : dataUri.replace(/^data:[^,]+,/, '')).trim();
  };

  /* Helper: Validate & Format Phone Number for WhatsApp */
  const formatPhoneForWhatsApp = (rawPhone?: string): string => {
    if (!rawPhone) return '';
    const digits = rawPhone.replace(/\D/g, '');
    if (digits.length === 10) return `91${digits}`;
    if (digits.length > 10 && digits.startsWith('91')) return digits;
    if (digits.length > 10) return digits;
    return '';
  };

  /* Action triggers */
  const triggerBrowserPDFDownload = (b64: string, filename: string) => {
    const link = document.createElement('a');
    link.href = `data:application/pdf;base64,${b64}`;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const isConfirmedQuotation = Boolean(
    q && (
      q.status === 'confirmed' ||
      q.status === 'paid' ||
      q.status === 'advance_paid' ||
      q.status === 'advance_received' ||
      (q.advancePaid !== undefined && q.advancePaid !== null && Number(q.advancePaid) > 0) ||
      (q.status === 'sent' && (q.driverName || (q.advancePaid && Number(q.advancePaid) > 0)))
    )
  );
  const currentDisplayId = (q?.id || id || '').replace(/^EN-/i, isConfirmedQuotation ? 'CM-' : 'EN-');
  const currentPdfFileName = isConfirmedQuotation
    ? `Our_Dream_Trip_Booking_Confirmation_${currentDisplayId}.pdf`
    : `Our_Dream_Trip_Quotation_${currentDisplayId}.pdf`;

  const handleDownloadPDF = async () => {
    if (!printRef.current) return;
    setDownloading(true);
    try {
      const b64 = await generatePDFBase64();
      triggerBrowserPDFDownload(b64, currentPdfFileName);
      toast.success('PDF downloaded successfully!');
    } catch (e) {
      console.error('PDF Generation Error:', e);
      toast.error('PDF Generation failed.');
    } finally {
      setDownloading(false);
    }
  };

  const [sendDispatchModal, setSendDispatchModal] = useState({
    isOpen: false,
    guestName: '',
    guestEmail: '',
    guestPhone: '',
    sendEmail: true,
    sendWhatsApp: true,
    updateDatabase: true
  });

  const fixEmailTypo = (email: string) => {
    if (!email) return '';
    return email
      .replace(/@gmil\.com$/i, '@gmail.com')
      .replace(/@gmai\.com$/i, '@gmail.com')
      .replace(/@gmal\.com$/i, '@gmail.com')
      .replace(/@yaho\.com$/i, '@yahoo.com')
      .replace(/@hotmial\.com$/i, '@hotmail.com')
      .replace(/@outlok\.com$/i, '@outlook.com');
  };

  const getBestRecipientContact = (qData: any) => {
    const isAgency = qData?.clientCategory === 'Travel Agency' || Boolean(qData?.agencyName);

    const isValid10DigitPhone = (phoneStr?: string) => {
      if (!phoneStr) return false;
      const digits = phoneStr.replace(/\D/g, '');
      const last10 = digits.length >= 10 ? digits.slice(-10) : digits;
      return last10.length === 10 && /^[6-9]\d{9}$/.test(last10);
    };

    const isDummyEmail = (emailStr?: string) => {
      if (!emailStr) return true;
      return /tyjtyjty|dummy|test@|example\.com/i.test(emailStr);
    };

    const isDummyName = (nameStr?: string) => {
      if (!nameStr) return true;
      return /^[a-z]{5,}$/i.test(nameStr) || /jtyjty/i.test(nameStr);
    };

    // Resolve Phone (Prioritize agency phone for B2B travel agency quotations)
    let resolvedPhone = '';
    if (isAgency && isValid10DigitPhone(qData?.agencyPhone)) {
      resolvedPhone = qData.agencyPhone;
    } else if (isValid10DigitPhone(qData?.guestPhone)) {
      resolvedPhone = qData.guestPhone;
    } else if (isValid10DigitPhone(qData?.agencyPhone)) {
      resolvedPhone = qData.agencyPhone;
    } else {
      resolvedPhone = qData?.agencyPhone || qData?.guestPhone || '';
    }

    // Resolve Email (Prioritize agency email for B2B travel agency quotations)
    let resolvedEmail = '';
    if (isAgency && qData?.agencyEmail && !isDummyEmail(qData.agencyEmail)) {
      resolvedEmail = qData.agencyEmail;
    } else if (qData?.guestEmail && !isDummyEmail(qData.guestEmail)) {
      resolvedEmail = qData.guestEmail;
    } else if (qData?.agencyEmail && !isDummyEmail(qData.agencyEmail)) {
      resolvedEmail = qData.agencyEmail;
    } else {
      resolvedEmail = qData?.agencyEmail || qData?.guestEmail || '';
    }

    resolvedEmail = fixEmailTypo(resolvedEmail);

    // Resolve Name
    let resolvedName = '';
    if (isAgency && qData?.agencyName) {
      resolvedName = qData.agencyName;
    } else if (qData?.guestName && !isDummyName(qData.guestName)) {
      resolvedName = qData.guestName;
    } else {
      resolvedName = qData?.agencyName || qData?.companyName || qData?.agencyContactPerson || qData?.guestName || 'Valued Guest';
    }

    return { name: resolvedName, email: resolvedEmail, phone: resolvedPhone };
  };

  const openSendModal = () => {
    const contact = getBestRecipientContact(q);
    setSendDispatchModal({
      isOpen: true,
      guestName: contact.name,
      guestEmail: contact.email,
      guestPhone: contact.phone,
      sendEmail: true,
      sendWhatsApp: true,
      updateDatabase: true
    });
  };

  const executeDirectSend = async (targetName: string, targetEmail: string, targetPhoneRaw: string) => {
    if (!printRef.current) { toast.error('Preview not ready'); return; }
    setSending(true);
    const targetPhone = formatPhoneForWhatsApp(targetPhoneRaw);
    const isPhoneValid = targetPhone.length >= 12;

    try {
      let pdfBase64 = '';
      toast.loading('Compiling PDF for email delivery…', { id: 'pdf-gen' });
      pdfBase64 = await generatePDFBase64();
      toast.dismiss('pdf-gen');
      triggerBrowserPDFDownload(pdfBase64, currentPdfFileName);

      if (targetEmail && targetEmail.includes('@')) {
        toast.loading(`Sending official PDF to ${targetEmail}…`, { id: 'sending' });
        const authToken = getAuthToken();
        const res = await fetch(`/api/admin/quotations/${id}/send`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            ...(authToken ? { Authorization: `Bearer ${authToken}` } : {})
          },
          body: JSON.stringify({
            pdfBase64,
            customEmail: targetEmail,
            customPhone: targetPhoneRaw,
            customName: targetName,
            updateRecord: true
          })
        });
        toast.dismiss('sending');
        if (res.ok) {
          toast.success(`PDF successfully emailed to ${targetEmail}!`);
          if (q) {
            setQ({ ...q, guestEmail: targetEmail, guestPhone: targetPhoneRaw, guestName: targetName });
          }
        } else {
          toast.info(`PDF downloaded! Email queued for ${targetEmail}.`);
        }
      }

      if (isPhoneValid) {
        const waText = isConfirmedQuotation
          ? `*Our Dream Trip TRAVELS* 👑\n` +
          `*✅ OFFICIAL BOOKING CONFIRMATION*\n\n` +
          `Dear *${targetName}*,\n` +
          `Thanks for booking with us! Your cab confirmation details are mentioned below:\n\n` +
          `📋 *Booking ID*: ${currentDisplayId}\n` +
          `📅 *Arrival Date*: ${q?.pickupDate || 'Flexible'}\n` +
          `⏳ *Duration*: ${q?.durationDays || 1} Days\n` +
          `👥 *Passengers*: ${q?.paxCount || 2} Pax\n` +
          `💰 *Total Amount*: ₹${grand.toLocaleString('en-IN')}\n` +
          `💵 *Advance Paid*: ₹${(q?.advancePaid || advance).toLocaleString('en-IN')} via *${q?.paymentMode || 'Official Gateway'}*${q?.paymentRef ? ` (Txn Ref: ${q.paymentRef})` : ''}\n\n` +
          `🚗 *Driver & Cab Details*:\n` +
          (q?.driverName
            ? `• Driver: *${q.driverName}*\n• Phone: *${q.driverPhone || 'N/A'}*\n• Cab/License: *${q.driverLicense || 'Assigned'}*`
            : `Driver details and cab registration numbers will be provided 04 hours prior to arrival time.`) + `\n\n` +
          `📞 *Transport Relationship Officers*:\n• +91 77900 08877\n• +91 77900 08877\n\n` +
          `📧 *Confirmation Sent to Email*: ${targetEmail}\n` +
          `🌐 *View / Download Confirmation PDF*: ${window.location.href}\n\n` +
          `📎 *Note*: Official PDF confirmation (${currentPdfFileName}) has been compiled and downloaded to your device. Please attach it in this chat for your record.`
          : `*Our Dream Trip TRAVELS* 👑\n` +
          `*Official Tour Proposal & Quotation*\n\n` +
          `Dear *${targetName}*,\n` +
          `Greeting from Our Dream Trip! Please find your detailed travel quotation below:\n\n` +
          `📋 *Quotation ID*: ${currentDisplayId}\n` +
          `📅 *Arrival Date*: ${q?.pickupDate || 'Flexible'}\n` +
          `⏳ *Duration*: ${q?.durationDays || 1} Days\n` +
          `💰 *Total Amount*: ₹${grand.toLocaleString('en-IN')}\n\n` +
          `📧 *PDF Document Sent to*: ${targetEmail}\n` +
          `🌐 *Online View*: ${window.location.href}\n\n` +
          `📎 *Note*: The official PDF document (${currentPdfFileName}) has been compiled and downloaded to your device. Please attach it in this chat to review the full itemized breakdown!`;

        const isMobile = typeof navigator !== 'undefined' && /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
        const waUrl = isMobile
          ? `https://api.whatsapp.com/send?phone=${targetPhone}&text=${encodeURIComponent(waText)}`
          : `https://web.whatsapp.com/send?phone=${targetPhone}&text=${encodeURIComponent(waText)}`;

        window.open(waUrl, '_blank');
      }
    } catch (err) {
      console.error(err);
      toast.error('Network error during dispatch.');
    } finally {
      setSending(false);
    }
  };

  const executeDirectSendGst = async () => {
    if (!printRef.current) { toast.error('Preview not ready'); return; }
    setSendingGst(true);
    try {
      toast.loading('Compiling official PDF for GST Accounts…', { id: 'gst-pdf-gen' });
      const pdfBase64 = await generatePDFBase64();
      toast.dismiss('gst-pdf-gen');
      triggerBrowserPDFDownload(pdfBase64, currentPdfFileName);

      toast.loading(`Sending quotation PDF strictly to ${GST_ACCOUNT_EMAIL}…`, { id: 'gst-sending' });
      const authToken = getAuthToken();
      const res = await fetch(`/api/admin/quotations/${id}/send`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(authToken ? { Authorization: `Bearer ${authToken}` } : {})
        },
        body: JSON.stringify({
          pdfBase64,
          customEmail: GST_ACCOUNT_EMAIL,
          customPhone: '',
          customName: `${q?.guestName || 'Valued Guest'} [GST Accounts Filing]`,
          isGstSend: true,
          updateRecord: false
        })
      });
      toast.dismiss('gst-sending');
      if (res.ok) {
        setGstSent(true);
        if (q) setQ({ ...q, gstSent: true, gstSentAt: new Date().toISOString() });
        toast.success(`Official quotation sent exclusively to ${GST_ACCOUNT_EMAIL}! Marked as Success GST (Already Sent).`);
      } else {
        toast.info(`PDF downloaded! Dispatch queued for ${GST_ACCOUNT_EMAIL}.`);
      }
    } catch (err) {
      console.error('GST Dispatch Error:', err);
      toast.error('Network error during GST dispatch.');
    } finally {
      setSendingGst(false);
    }
  };

  const handleSend = async () => {
    const contact = getBestRecipientContact(q);
    const formattedWhatsAppPhone = formatPhoneForWhatsApp(contact.phone);
    const isPhoneValid = formattedWhatsAppPhone.length >= 12;
    const isEmailValid = Boolean(contact.email && contact.email.includes('@') && contact.email.includes('.'));

    // Direct Send if contact details are valid! Only show modal if details are missing/invalid
    if (isEmailValid && isPhoneValid) {
      await executeDirectSend(contact.name, contact.email, contact.phone);
    } else {
      openSendModal();
    }
  };

  const handleConfirmSendDispatch = async () => {
    if (!printRef.current) { toast.error('Preview not ready'); return; }
    setSending(true);
    const targetEmail = sendDispatchModal.guestEmail.trim();
    const targetPhoneRaw = sendDispatchModal.guestPhone.trim();
    const targetPhone = formatPhoneForWhatsApp(targetPhoneRaw);
    const targetName = sendDispatchModal.guestName.trim() || 'Valued Guest';
    const isPhoneValid = targetPhone.length >= 12;

    try {
      let pdfBase64 = '';
      if (sendDispatchModal.sendEmail) {
        toast.loading('Compiling PDF for email delivery…', { id: 'pdf-gen' });
        pdfBase64 = await generatePDFBase64();
        toast.dismiss('pdf-gen');
        triggerBrowserPDFDownload(pdfBase64, currentPdfFileName);

        const isGstDestination = targetEmail.toLowerCase() === GST_ACCOUNT_EMAIL.toLowerCase();
        toast.loading(`Sending official PDF to ${targetEmail}…`, { id: 'sending' });
        const authToken = getAuthToken();
        const res = await fetch(`/api/admin/quotations/${id}/send`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            ...(authToken ? { Authorization: `Bearer ${authToken}` } : {})
          },
          body: JSON.stringify({
            pdfBase64,
            customEmail: targetEmail,
            customPhone: targetPhoneRaw,
            customName: targetName,
            isGstSend: isGstDestination,
            updateRecord: isGstDestination ? false : sendDispatchModal.updateDatabase
          })
        });
        toast.dismiss('sending');
        if (res.ok) {
          toast.success(isGstDestination ? `Official quotation emailed exclusively to ${targetEmail}! Marked as Success GST.` : `PDF successfully emailed to ${targetEmail}!`);
          if (isGstDestination) {
            setGstSent(true);
            if (q) setQ({ ...q, gstSent: true, gstSentAt: new Date().toISOString() });
          }
          if (sendDispatchModal.updateDatabase && !isGstDestination && q) {
            setQ({ ...q, guestEmail: targetEmail, guestPhone: targetPhoneRaw, guestName: targetName });
          }
        } else {
          toast.info(`PDF downloaded! Email queued for ${targetEmail}.`);
        }
      }

      if (sendDispatchModal.sendWhatsApp) {
        if (isPhoneValid) {
          const waText = isConfirmedQuotation
            ? `*Our Dream Trip TRAVELS* 👑\n` +
            `*✅ OFFICIAL BOOKING CONFIRMATION*\n\n` +
            `Dear *${targetName}*,\n` +
            `Thanks for booking with us! Your cab confirmation details are mentioned below:\n\n` +
            `📋 *Booking ID*: ${currentDisplayId}\n` +
            `📅 *Arrival Date*: ${q?.pickupDate || 'Flexible'}\n` +
            `⏳ *Duration*: ${q?.durationDays || 1} Days\n` +
            `👥 *Passengers*: ${q?.paxCount || 2} Pax\n` +
            `💰 *Total Amount*: ₹${grand.toLocaleString('en-IN')}\n` +
            `💵 *Advance Paid*: ₹${(q?.advancePaid || advance).toLocaleString('en-IN')} via *${q?.paymentMode || 'Official Gateway'}*${q?.paymentRef ? ` (Txn Ref: ${q.paymentRef})` : ''}\n\n` +
            `🚗 *Driver & Cab Details*:\n` +
            (q?.driverName
              ? `• Driver: *${q.driverName}*\n• Phone: *${q.driverPhone || 'N/A'}*\n• Cab/License: *${q.driverLicense || 'Assigned'}*`
              : `Driver details and cab registration numbers will be provided 04 hours prior to arrival time.`) + `\n\n` +
            `📞 *Transport Relationship Officers*:\n• +91 77900 08877\n• +91 77900 08877\n\n` +
            `📧 *Confirmation Sent to Email*: ${targetEmail}\n` +
            `🌐 *View / Download Confirmation PDF*: ${window.location.href}\n\n` +
            `📎 *Note*: Official PDF confirmation (${currentPdfFileName}) has been compiled and downloaded to your device. Please attach it in this chat for your record.`
            : `*Our Dream Trip TRAVELS* 👑\n` +
            `*Official Tour Proposal & Quotation*\n\n` +
            `Dear *${targetName}*,\n` +
            `Greeting from Our Dream Trip! Please find your detailed travel quotation below:\n\n` +
            `📋 *Quotation ID*: ${currentDisplayId}\n` +
            `📅 *Arrival Date*: ${q?.pickupDate || 'Flexible'}\n` +
            `⏳ *Duration*: ${q?.durationDays || 1} Days\n` +
            `💰 *Total Amount*: ₹${grand.toLocaleString('en-IN')}\n\n` +
            `📧 *PDF Document Sent to*: ${targetEmail}\n` +
            `🌐 *Online View*: ${window.location.href}\n\n` +
            `📎 *Note*: The official PDF document (${currentPdfFileName}) has been compiled and downloaded to your device. Please attach it in this chat to review the full itemized breakdown!`;

          const isMobile = typeof navigator !== 'undefined' && /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
          const waUrl = isMobile
            ? `https://api.whatsapp.com/send?phone=${targetPhone}&text=${encodeURIComponent(waText)}`
            : `https://web.whatsapp.com/send?phone=${targetPhone}&text=${encodeURIComponent(waText)}`;

          window.open(waUrl, '_blank');
        } else {
          toast.error('Invalid WhatsApp phone number format. Please enter a valid 10-digit mobile number.');
          return;
        }
      }

      setSendDispatchModal(prev => ({ ...prev, isOpen: false }));
    } catch (err) {
      console.error(err);
      toast.error('Network error during dispatch.');
    } finally {
      setSending(false);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(window.location.href).then(() => {
      setCopied(true);
      toast.success('Direct Quotation Link copied!');
      setTimeout(() => setCopied(false), 2500);
    });
  };

  const handleClientWhatsApp = async () => {
    const isConfirmed = q?.status === 'confirmed' || q?.status === 'paid';
    try {
      toast.loading('Preparing PDF for WhatsApp…', { id: 'client-wa' });
      const b64 = await generatePDFBase64();
      triggerBrowserPDFDownload(b64, currentPdfFileName);
      toast.dismiss('client-wa');
      toast.success('Quotation PDF downloaded! Attach it in the WhatsApp chat.');

      const repPhone = formatPhoneForWhatsApp(rep.phone) || '917790008877';
      const text = isConfirmed
        ? `Hello *Our Dream Trip*! 👋\n` +
        `I am writing regarding my Confirmed Booking *#${currentDisplayId}* (${q?.guestName || 'Guest'}).\n` +
        `Thanks for booking with us. Transport Relationship Officer Desk: +91 77900 08877, +91 77900 08877.\n` +
        `📎 I have attached the compiled PDF booking confirmation (${currentPdfFileName}).\n` +
        `Link: ${window.location.href}`
        : `Hello *Our Dream Trip*! 👋\n` +
        `I would like to confirm/enquire about Quotation *#${currentDisplayId}* (${q?.guestName || 'Guest'}).\n` +
        `📎 I have attached the compiled PDF quotation (${currentPdfFileName}).\n` +
        `Link: ${window.location.href}`;
      const isMobile = typeof navigator !== 'undefined' && /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
      const targetWaUrl = isMobile
        ? `https://api.whatsapp.com/send?phone=${repPhone}&text=${encodeURIComponent(text)}`
        : `https://web.whatsapp.com/send?phone=${repPhone}&text=${encodeURIComponent(text)}`;
      window.open(targetWaUrl, '_blank');
    } catch (e) {
      toast.dismiss('client-wa');
      const text = `Hello! I would like to query/confirm booking for Quotation: ${currentDisplayId}. Link: ${window.location.href}`;
      const isMobile = typeof navigator !== 'undefined' && /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
      const fallbackWaUrl = isMobile
        ? `https://api.whatsapp.com/send?phone=917790008877&text=${encodeURIComponent(text)}`
        : `https://web.whatsapp.com/send?phone=917790008877&text=${encodeURIComponent(text)}`;
      window.open(fallbackWaUrl, '_blank');
    }
  };

  const handleClientEmail = async () => {
    try {
      toast.loading('Preparing PDF attachment…', { id: 'client-mail' });
      const b64 = await generatePDFBase64();
      triggerBrowserPDFDownload(b64, currentPdfFileName);
      toast.dismiss('client-mail');
      toast.success('Quotation PDF downloaded! Please attach it to your email.');

      const subject = encodeURIComponent(isConfirmedQuotation ? `Booking Confirmation #${currentDisplayId} - ${q?.guestName || ''}` : `Quotation #${currentDisplayId} - ${q?.guestName || ''}`);
      const body = encodeURIComponent(`Hello Our Dream Trip Team,\n\nI am writing regarding ${isConfirmedQuotation ? 'Booking Confirmation' : 'Quotation'} #${currentDisplayId} for ${q?.guestName || 'Guest'}.\n\nPlease find the downloaded PDF attached (${currentPdfFileName}).\n\nLink: ${window.location.href}`);
      window.location.href = `mailto:${rep.email || 'ourdreamtrip1@gmail.com'}?subject=${subject}&body=${body}`;
    } catch (e) {
      toast.dismiss('client-mail');
      window.location.href = `mailto:ourdreamtrip1@gmail.com?subject=Travel%20Booking%20Enquiry%20-%20${currentDisplayId}&body=Hello%2C%20please%20find%2520my%2520enquiry%20for%20ID%3A%20${currentDisplayId}%20at%20${window.location.href}`;
    }
  };

  /* Loading State */
  if (loading) return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#0b0f19] gap-4 text-slate-350">
      <div className="w-12 h-12 border-4 border-[#c49b45] border-t-transparent rounded-full animate-spin" />
      <p className="font-semibold text-sm">Loading quotation details…</p>
    </div>
  );

  /* Not Found */
  if (!q) return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 text-center p-8">
      <h2 className="text-2xl font-black text-gray-700 mb-2">Quotation Not Found</h2>
      <p className="text-gray-400 text-sm mb-6">ID: {id}</p>
      <Link to="/admin" className="text-blue-600 font-bold hover:underline text-sm flex items-center gap-1">
        <ArrowLeft size={15} /> Back to Dashboard
      </Link>
    </div>
  );

  const itinerary: ItineraryDay[] = parseItineraryData(q.itinerary);
  const hotels: HotelItem[] = safeJSON(q.hotelDetails);
  const inclusions: string[] = safeJSON(q.inclusions);
  const exclusions: string[] = safeJSON(q.exclusions);
  const { sub, discount, cgst, sgst, gstRate, grand, advancePercent, advance } = calcTotals(q);
  const effectiveDurationDays = (q.durationDays !== undefined && q.durationDays !== null && Number(q.durationDays) > 0)
    ? Number(q.durationDays)
    : (itinerary && itinerary.length > 0 ? itinerary.length : 1);

  // Group itinerary days into pages (3 days per page for spacious detail, 4 if exactly 4 days)
  const itineraryDaysPerPage = itinerary.length === 4 ? 4 : 3;
  const itineraryPages: ItineraryDay[][] = [];
  if (itinerary && itinerary.length > 0) {
    for (let i = 0; i < itinerary.length; i += itineraryDaysPerPage) {
      itineraryPages.push(itinerary.slice(i, i + itineraryDaysPerPage));
    }
  } else {
    itineraryPages.push([]);
  }
  const totalPages = 3 + itineraryPages.length; // Page 1 (Cover), N Itinerary Pages, Accommodations, Pricing

  const addDaysToDate = (startDateStr: string, daysToAdd: number): string => {
    if (!startDateStr) return '';
    try {
      const cleaned = startDateStr.replace(/-/g, ' ');
      const parsed = Date.parse(cleaned);
      if (isNaN(parsed)) return '';
      const d = new Date(parsed);
      d.setDate(d.getDate() + daysToAdd);
      const pad = (n: number) => String(n).padStart(2, '0');
      return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
    } catch {
      return '';
    }
  };

  const formatFlexibleDate = (dateStr: string | null | undefined) => {
    if (!dateStr) return 'Not Specified';
    try {
      const cleaned = dateStr.replace(/-/g, ' ');
      const parsed = Date.parse(cleaned);
      if (isNaN(parsed)) return dateStr;

      const d = new Date(parsed);
      const dayNum = d.getDate();
      const monthName = d.toLocaleDateString('en-IN', { month: 'short' });
      const year = d.getFullYear();

      let suffix = 'th';
      if (dayNum === 1 || dayNum === 21 || dayNum === 31) suffix = 'st';
      else if (dayNum === 2 || dayNum === 22) suffix = 'nd';
      else if (dayNum === 3 || dayNum === 23) suffix = 'rd';

      return `${dayNum}${suffix} ${monthName} ${year}`;
    } catch {
      return dateStr;
    }
  };

  const rep = getRepresentativeDetails(q.representative);
  const currentTheme = THEMES[template];
  const brandConfig = getBrandConfig(q);
  const isConfirmed = isConfirmedQuotation;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans flex flex-col">
      {/* ── Ultra-Premium Top Navigation & Action Header ── */}
      <header className="sticky top-0 z-50 w-full bg-slate-900/95 backdrop-blur-md border-b border-slate-800 shadow-2xl print:hidden px-3 sm:px-6 py-3">
        <div className="w-full max-w-7xl mx-auto flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">

          {/* Top/Left Section: Brand Identity & Links */}
          <div className="flex flex-wrap items-center justify-between md:justify-start gap-2.5">
            <div className="flex items-center gap-2">
              {isAdmin ? (
                <Link
                  to="/admin"
                  className="flex items-center gap-1.5 text-xs font-extrabold text-slate-200 hover:text-amber-400 bg-slate-800 hover:bg-slate-750 px-3 py-1.5 rounded-xl border border-slate-700/80 transition-all shadow-xs"
                >
                  <ArrowLeft size={14} /> <span className="hidden xs:inline">Admin</span> Dashboard
                </Link>
              ) : (
                <Link
                  to="/"
                  className="flex items-center gap-1.5 text-xs font-extrabold text-slate-200 hover:text-amber-400 bg-slate-800 hover:bg-slate-750 px-3 py-1.5 rounded-xl border border-slate-700/80 transition-all shadow-xs"
                >
                  <Home size={14} /> Home
                </Link>
              )}

              <span className="text-xs font-black text-amber-400 bg-amber-950/70 px-2.5 py-1 rounded-lg border border-amber-800/50">
                #{currentDisplayId}
              </span>

              {isAdmin && (
                <span className={`px-2.5 py-1 rounded-lg text-[10px] font-black uppercase border transition-all flex items-center gap-1 ${isConfirmed
                  ? 'bg-emerald-950 text-emerald-300 border-emerald-700/80 shadow-xs'
                  : 'bg-slate-800 text-slate-300 border-slate-700'
                  }`}>
                  {isConfirmed && <Check size={11} className="text-emerald-400" />} {q.status}
                </span>
              )}
            </div>

            {/* Format Style Dropdown */}
            <div className="flex items-center gap-1.5 bg-slate-800/90 px-2.5 py-1 rounded-xl border border-slate-700/80">
              <span className="text-[9px] font-black uppercase text-slate-400 tracking-wider hidden sm:inline">Theme:</span>
              <select
                value={template}
                onChange={(e) => setTemplate(e.target.value as any)}
                className="px-2 py-1 border border-slate-700 rounded-lg text-xs font-black text-amber-300 bg-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-400/40 cursor-pointer max-w-[180px] sm:max-w-none truncate"
              >
                <option value="royal_champagne">👑 Royal Gold &amp; Champagne</option>
                <option value="emerald_sage">🌿 Emerald &amp; Luxury Sage</option>
                <option value="sapphire_rose">💎 Sapphire &amp; Rose Gold</option>
                <option value="royal_dark">🖤 Royal Luxury Dark</option>
                <option value="sunset_orchid">🌅 Sunset Orchid &amp; Gold</option>
                <option value="minimal">⚫ Zinc Minimalist</option>
              </select>
            </div>

            {/* Executive Officer Pill */}
            <a
              href={`https://wa.me/${rep.whatsapp.replace(/[^0-9]/g, '')}`}
              target="_blank"
              rel="noreferrer"
              title={`Assigned Officer: ${rep.name} (${rep.licNo}) - Click to chat on WhatsApp`}
              className="flex items-center gap-2 bg-slate-800/90 hover:bg-slate-750 px-2.5 py-1 rounded-xl border border-slate-700/80 shadow-xs transition-all group cursor-pointer"
            >
              <div className="relative shrink-0">
                <img 
                  src={rep.avatarUrl} 
                  alt={rep.name} 
                  crossOrigin="anonymous"
                  className="w-7 h-7 rounded-full object-cover ring-2 ring-amber-400 group-hover:ring-emerald-400 transition-all shadow-xs"
                />
                <span className="absolute bottom-0 right-0 w-2 h-2 bg-emerald-400 rounded-full ring-1 ring-slate-900 animate-pulse" />
              </div>
              <div className="text-left hidden sm:block">
                <div className="flex items-center gap-1">
                  <p className="text-[10px] font-black text-slate-100 leading-tight group-hover:text-amber-300 transition-colors">
                    {rep.name}
                  </p>
                  <span className="text-[7.5px] px-1 py-0.2 rounded bg-amber-500/20 text-amber-300 font-bold uppercase tracking-wider">
                    Specialist
                  </span>
                </div>
                <p className="text-[8.5px] text-amber-400/90 font-mono font-bold leading-tight flex items-center gap-1">
                  <span>💬</span> {rep.phone}
                </p>
              </div>
            </a>
          </div>

          {/* Bottom/Right Section: Action Buttons */}
          <div className="flex flex-wrap items-center justify-end gap-2">
            {isAdmin && (
              <Link
                to={`/admin?editQuote=${id}#quotations`}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-amber-600 hover:bg-amber-500 text-slate-950 rounded-xl text-xs font-black transition-all shadow-md shadow-amber-600/20"
              >
                <FileText size={13} /> Edit
              </Link>
            )}

            <button
              onClick={handleCopy}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-bold transition-all border border-slate-700"
            >
              {copied ? <CheckCircle size={13} className="text-emerald-400" /> : <Copy size={13} />}
              <span>{copied ? 'Copied' : 'Copy'}</span>
            </button>

            <button
              onClick={handleDownloadPDF}
              disabled={downloading}
              className="flex items-center gap-1.5 px-3.5 py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 rounded-xl text-xs font-black transition-all disabled:opacity-60 shadow-md shadow-amber-500/20"
            >
              {downloading ? <span className="w-3.5 h-3.5 border-2 border-slate-950 border-t-transparent rounded-full animate-spin inline-block" /> : <Download size={13} />}
              <span>{downloading ? 'Compiling…' : 'PDF'}</span>
            </button>

            {isAdmin ? (
              <>
                <button
                  onClick={executeDirectSendGst}
                  disabled={sendingGst}
                  className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-black transition-all disabled:opacity-60 shadow-md active:scale-95 cursor-pointer font-sans ${
                    gstSent
                      ? 'bg-emerald-700 hover:bg-emerald-600 text-white shadow-emerald-700/20 border border-emerald-500'
                      : 'bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-500 hover:to-amber-600 text-white shadow-amber-600/20'
                  }`}
                  title={gstSent ? `Official GST email already dispatched to ${GST_ACCOUNT_EMAIL}! Click if you need to resend.` : `Send Quotation directly to GST Accounts (${GST_ACCOUNT_EMAIL}) for GST addition & invoice preparation`}
                >
                  {sendingGst ? (
                    <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin inline-block" />
                  ) : gstSent ? (
                    <CheckCircle size={13} className="text-emerald-200" />
                  ) : (
                    <Send size={13} className="text-amber-200" />
                  )}
                  <span>{sendingGst ? 'GST Sending…' : gstSent ? '✅ Success GST (Already Sent)' : 'GST Send'}</span>
                </button>
                <button
                  onClick={handleSend}
                  disabled={sending}
                  className="flex items-center gap-1.5 px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-black transition-all disabled:opacity-60 shadow-md shadow-emerald-600/20 font-sans cursor-pointer"
                  title="Send official quotation PDF to Customer and BCC to Info Admin Email"
                >
                  {sending ? <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin inline-block" /> : <Send size={13} />}
                  <span>{sending ? 'Sending…' : 'Send to Customer & Info'}</span>
                </button>
              </>
            ) : (
              <>
                <button
                  onClick={handleClientWhatsApp}
                  className="flex items-center gap-1.5 px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-black transition-all shadow-md shadow-emerald-600/20"
                >
                  <Send size={13} /> WhatsApp
                </button>
                <button
                  onClick={handleClientEmail}
                  className="flex items-center gap-1.5 px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-black transition-all shadow-md shadow-indigo-600/20"
                >
                  <Mail size={13} /> Email
                </button>
              </>
            )}

            <button
              onClick={() => window.print()}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-bold transition-all border border-slate-700"
            >
              <Printer size={13} /> Print
            </button>
          </div>
        </div>
      </header>

      {/* ── Document Workspace Container with Mobile Scaling ── */}
      <main className="flex-1 py-6 px-2 sm:px-4 flex flex-col items-center overflow-x-hidden">
        {zoomScale < 1 && (
          <div className="mb-2 px-3 py-1 bg-slate-900 border border-slate-800 text-amber-400 rounded-full text-[10px] font-black uppercase tracking-wider print:hidden">
            📱 Auto-Scaled to Fit Mobile ({Math.round(zoomScale * 100)}%)
          </div>
        )}

        <div
          className="w-full flex justify-center transition-transform duration-300"
          style={zoomScale < 1 ? {
            transform: `scale(${zoomScale})`,
            transformOrigin: 'top center',
            width: '800px',
            height: `${(1130 * totalPages + 96) * zoomScale}px`
          } : undefined}
        >
          <div
            ref={printRef}
            id="print-document"
            style={{
              '--color-blue-50': currentTheme.bodyBg,
              '--blue-50': currentTheme.bodyBg,
              '--color-blue-900': currentTheme.primaryColor,
              '--blue-900': currentTheme.primaryColor,
              fontFamily: "'Outfit', sans-serif"
            } as React.CSSProperties}
            className="w-[800px] print:shadow-none print:rounded-none bg-transparent border-0 space-y-8 print:space-y-0 text-[12.5px] shrink-0"
          >

            {/* ════════════════════════════════════════════════════════════════════════════
           👑 PAGE 1: Brand Cover & Client Overview (1130px)
           ════════════════════════════════════════════════════════════════════════════ */}
            <div
              style={{ background: currentTheme.bodyBg, color: currentTheme.textMain, border: currentTheme.cardBorder }}
              className="pdf-page-box pdf-page-0 w-[800px] min-h-[1130px] h-auto mx-auto p-11 flex flex-col justify-between relative overflow-hidden shadow-2xl print:shadow-none print:border-none space-y-3.5"
            >
              {/* Accent Gold top strip */}
              <div className="absolute top-0 left-0 right-0 h-[7px]" style={{ backgroundColor: currentTheme.accentGold }} />

              {/* Pure Code Ultra-Premium Luxury Corporate Header Card */}
              <div
                style={{
                  background: 'linear-gradient(135deg, #161616 0%, #0D1B2A 50%, #161616 100%)',
                  borderColor: '#D4AF37',
                  borderWidth: '1.5px',
                  borderStyle: 'solid',
                  boxShadow: 'inset 0 0 16px rgba(212, 175, 55, 0.15), 0 10px 30px rgba(0, 0, 0, 0.4)'
                }}
                className="relative overflow-hidden rounded-3xl p-5 flex justify-between items-stretch mt-4 mb-4"
              >
                {/* Ambient Lighting & Glow Effects */}
                <div className="absolute top-[-50px] left-[20%] w-72 h-72 rounded-full blur-3xl pointer-events-none" style={{ background: 'radial-gradient(circle, rgba(212, 175, 55, 0.12) 0%, transparent 70%)' }} />
                <div className="absolute bottom-[-100px] right-[15%] w-96 h-96 rounded-full blur-3xl pointer-events-none" style={{ background: 'radial-gradient(circle, rgba(13, 27, 42, 0.6) 0%, transparent 70%)' }} />
                <div className="absolute -top-12 -left-12 w-48 h-48 rounded-full blur-3xl pointer-events-none" style={{ background: 'radial-gradient(circle, rgba(244, 211, 122, 0.08) 0%, transparent 70%)' }} />

                {/* Fine Diagonal Stripes Background Pattern Overlay */}
                <div
                  className="absolute inset-0 opacity-[0.025] pointer-events-none"
                  style={{
                    backgroundImage: 'repeating-linear-gradient(45deg, #D4AF37 0px, #D4AF37 1px, transparent 1px, transparent 10px)'
                  }}
                />

                {/* Premium Abstract Waves, Compass, Highway, and Map Silhouette Vector Layer */}
                <div className="absolute inset-0 opacity-[0.045] pointer-events-none mix-blend-screen">
                  <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 145" fill="none">
                    {/* World Map faint grid pattern */}
                    <pattern id="world-dots" x="0" y="0" width="16" height="16" patternUnits="userSpaceOnUse">
                      <circle cx="2" cy="2" r="1" fill="#F4D37A" />
                      <circle cx="10" cy="10" r="0.8" fill="#F4D37A" />
                    </pattern>
                    <rect width="100%" height="100%" fill="url(#world-dots)" />

                    {/* Global Travel Route Curves */}
                    <path d="M-50,110 Q180,10 420,80 T850,20" stroke="#F4D37A" strokeWidth="1.2" strokeDasharray="3,4" />
                    <path d="M-10,30 Q280,120 520,40 T830,100" stroke="#D4AF37" strokeWidth="1" />

                    {/* Mountain highway path contour */}
                    <path d="M120,145 L210,115 L280,128 L400,95 L520,122 L620,102 L760,145 Z" fill="#D4AF37" opacity="0.25" />

                    {/* Silhouette vehicle contours: Tourist Coach and SUV */}
                    {/* Coach Silhouette */}
                    <path d="M160,112 L205,112 C208,112 210,114 210,117 L210,126 L155,126 L155,115 C155,113 157,112 160,112 Z" fill="#F8F9FA" opacity="0.3" />
                    <circle cx="167" cy="126" r="3" fill="#161616" stroke="#F8F9FA" strokeWidth="0.8" />
                    <circle cx="198" cy="126" r="3" fill="#161616" stroke="#F8F9FA" strokeWidth="0.8" />

                    {/* SUV Silhouette */}
                    <path d="M225,120 L235,116 L242,116 L250,120 L256,121 L256,126 L222,126 Z" fill="#F8F9FA" opacity="0.3" />
                    <circle cx="229" cy="126" r="2.5" fill="#161616" stroke="#F8F9FA" strokeWidth="0.6" />
                    <circle cx="249" cy="126" r="2.5" fill="#161616" stroke="#F8F9FA" strokeWidth="0.6" />

                    {/* Classical Compass Rose */}
                    <g transform="translate(685, 48) scale(0.55)">
                      <circle cx="0" cy="0" r="42" stroke="#F4D37A" strokeWidth="0.8" strokeDasharray="3,3" />
                      <path d="M0,-45 L8,-12 L45,0 L8,12 L0,45 L-8,12 L-45,0 L-8,-12 Z" fill="#D4AF37" />
                      <path d="M0,-45 L0,0 L45,0 Z" fill="#F4D37A" opacity="0.6" />
                      <path d="M0,45 L0,0 L-45,0 Z" fill="#F4D37A" opacity="0.6" />
                      <circle cx="0" cy="0" r="7" fill="#161616" stroke="#D4AF37" strokeWidth="1.5" />
                    </g>
                  </svg>
                </div>

                {/* Left side: Company logo placed manually */}
                <div className="relative z-10 flex items-center pl-2">
                  <div
                    style={{ borderColor: '#D4AF37', background: 'radial-gradient(circle, #0D1B2A 0%, #161616 100%)' }}
                    className="w-16 h-16 rounded-full border-2 flex items-center justify-center p-2 shadow-lg flex-shrink-0"
                  >
                    <img src={brandConfig.logo} alt={`${brandConfig.name} Logo`} className="w-full h-full object-contain filter drop-shadow-md" />
                  </div>
                  <div className="ml-4 space-y-0.5">
                    <h1 className="text-xl font-black tracking-widest text-[#F8F9FA] drop-shadow-md font-serif leading-none uppercase">{brandConfig.name}</h1>
                    <p className="text-[8.5px] font-black tracking-[0.25em] text-[#F4D37A] leading-none uppercase">{brandConfig.tagline}</p>
                    <p className="text-[7.5px] font-medium tracking-wide text-[#F8F9FA]/80 leading-none mt-1">{brandConfig.subtext}</p>
                  </div>
                </div>

                {/* Center Area: Space for Quotation Title */}
                <div className="relative z-10 flex flex-col justify-center items-center text-center px-4">
                  <p className={`text-[9px] font-black tracking-[0.3em] uppercase leading-none mb-1 drop-shadow-sm ${isConfirmed ? 'text-emerald-400 font-extrabold' : 'text-[#F4D37A]'
                    }`}>
                    {isConfirmed ? 'OUR DREAM TRIP BOOKING CONFIRMATION' : 'OFFICIAL TOUR PROPOSAL'}
                  </p>
                  <h2 className="text-[#F8F9FA] text-lg font-black tracking-wider uppercase leading-none drop-shadow-md">
                    {q.quotationType === 'E-Cab' ? 'VEHICLE RENTAL' : 'TOUR PACKAGE'}
                  </h2>
                  <span className={`text-[7.5px] font-bold tracking-widest uppercase mt-1 ${isConfirmed
                    ? 'text-emerald-300 px-2.5 py-0.5 rounded bg-emerald-950/80 border border-emerald-500/40 shadow-xs'
                    : 'text-[#F8F9FA]/65'
                    }`}>
                    {isConfirmed ? 'STATUS: OUR DREAM TRIP BOOKING CONFIRMED & GUARANTEED' : 'QUOTATION DOCUMENT'}
                  </span>
                </div>

                {/* Right side: Glass card details overlay */}
                <div className="relative z-10 flex flex-col justify-between items-end pr-1 text-[#F8F9FA]">
                  {/* Card 1: Quotation Number */}
                  <div className="bg-[#161616]/65 border border-[#D4AF37]/35 backdrop-blur-md rounded-xl px-3.5 py-1.5 text-right min-w-[145px] shadow-md flex flex-col justify-center">
                    <p className="text-[7px] font-black uppercase tracking-widest text-[#F4D37A] opacity-90 leading-none">
                      {isConfirmed ? 'Booking Ref' : 'Quotation Ref'}
                    </p>
                    <p className="text-[10px] font-black font-mono leading-none mt-1">{currentDisplayId}</p>
                  </div>

                  {/* Card 2: Date */}
                  <div className="bg-[#161616]/65 border border-[#D4AF37]/35 backdrop-blur-md rounded-xl px-3.5 py-1.5 text-right min-w-[145px] shadow-md flex flex-col justify-center mt-1">
                    <p className="text-[7px] font-black uppercase tracking-widest text-[#F4D37A] opacity-90 leading-none">Document Date</p>
                    <p className="text-[10px] font-extrabold leading-none mt-1">
                      {new Date(q.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                    </p>
                  </div>

                  {/* Card 3: Client Name */}
                  <div className="bg-[#161616]/65 border border-[#D4AF37]/35 backdrop-blur-md rounded-xl px-3.5 py-1.5 text-right min-w-[145px] shadow-md flex flex-col justify-center mt-1">
                    <p className="text-[7px] font-black uppercase tracking-widest text-[#F4D37A] opacity-90 leading-none">Prepared For</p>
                    <p className="text-[9.5px] font-black truncate max-w-[125px] leading-none mt-1">
                      {q.clientCategory === 'Travel Agency' && q.agencyName ? q.agencyName : q.guestName}
                    </p>
                  </div>
                </div>
              </div>

              {/* Info Card Grid with Rotated Enquiry / Confirmed Stamp */}
              <div
                style={{ backgroundColor: currentTheme.cardBg, border: currentTheme.cardBorder, boxShadow: currentTheme.shadowStyle }}
                className="rounded-2xl p-6 relative overflow-hidden grid grid-cols-12 gap-4 items-center my-3"
              >
                <div className="col-span-3 border-r pr-4 space-y-1" style={{ borderColor: currentTheme.dividerColor }}>
                  <p className="text-[9.5px] font-black uppercase tracking-wider" style={{ color: currentTheme.textMuted }}>
                    {isConfirmed ? 'Booking Ref ID' : 'Enquiry ID'}
                  </p>
                  <p className="text-base font-black font-mono" style={{ color: isConfirmed ? '#10b981' : currentTheme.accentGold }}>{currentDisplayId}</p>
                </div>
                <div className="col-span-3 border-r pr-4 space-y-1" style={{ borderColor: currentTheme.dividerColor }}>
                  <p className="text-[9.5px] font-black uppercase tracking-wider" style={{ color: currentTheme.textMuted }}>Arrival Date</p>
                  <p className="text-[12.5px] font-bold" style={{ color: currentTheme.textMain }}>{formatFlexibleDate(q.pickupDate)}</p>
                  <p className="text-[10px] font-medium" style={{ color: currentTheme.textMuted }}>
                    {extractFormattedTime(q.pickupDate, '09.30 AM').ampm} ({extractFormattedTime(q.pickupDate, '09.30 AM').hrs24})
                  </p>
                </div>
                <div className="col-span-3 border-r pr-4 space-y-1" style={{ borderColor: currentTheme.dividerColor }}>
                  <p className="text-[9.5px] font-black uppercase tracking-wider" style={{ color: currentTheme.textMuted }}>Departure Date</p>
                  <p className="text-[12.5px] font-bold" style={{ color: currentTheme.textMain }}>{formatFlexibleDate(q.returnDate)}</p>
                  <p className="text-[10px] font-medium" style={{ color: currentTheme.textMuted }}>
                    {extractFormattedTime(q.returnDate, '07.00 PM').ampm} ({extractFormattedTime(q.returnDate, '07.00 PM').hrs24})
                  </p>
                </div>
                <div className="col-span-3 flex justify-center items-center pointer-events-none select-none transform rotate-[-8deg] pl-2">
                  <div
                    style={{
                      borderColor: isConfirmed ? '#10b981' : (currentTheme.isDark ? '#38bdf8' : '#0284c7'),
                      color: isConfirmed ? '#10b981' : (currentTheme.isDark ? '#38bdf8' : '#0284c7'),
                      backgroundColor: isConfirmed ? 'rgba(16, 185, 129, 0.08)' : 'transparent'
                    }}
                    className="border-[3px] border-double rounded-md px-4 py-1.5 text-center font-black tracking-widest leading-none shadow-xs"
                  >
                    <p className="text-[8px] uppercase tracking-wider font-extrabold">OFFICIAL</p>
                    <p className="text-xs uppercase font-black tracking-widest mt-0.5">
                      {isConfirmed ? 'CONFIRMED' : 'INQUIRY'}
                    </p>
                  </div>
                </div>
              </div>

              {/* Greetings vs Official Booking Confirmation Notice (Royal Emerald & Gold Edition) */}
              {isConfirmed ? (
            <div 
              style={{ backgroundColor: '#f0fdf4', color: '#0f172a' }}
              className="rounded-2xl p-5 space-y-4 my-3 shadow-sm font-sans relative overflow-hidden"
            >
              {/* Header Title with Royal Gold Checkmark Badge */}
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3.5">
                  <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-amber-400 via-amber-500 to-yellow-600 text-slate-950 flex items-center justify-center text-xl font-black shrink-0 shadow-md">
                    ✓
                  </div>
                  <div className="space-y-0.5">
                    <h3 style={{ color: '#064e3b' }} className="text-base font-extrabold uppercase tracking-wider font-sans">
                      CONFIRMED TRAVEL SERVICE VOUCHER
                    </h3>
                    <p style={{ color: '#1e293b' }} className="text-xs font-bold">
                      Dear <span style={{ color: '#b45309' }} className="font-black underline">{q.guestName || 'Valued Guest'}</span>, your travel reservation with <span style={{ color: '#0f172a' }} className="font-extrabold">Our Dream Trip</span> is officially confirmed.
                    </p>
                  </div>
                </div>

                <span className="px-3.5 py-1.5 bg-gradient-to-r from-amber-500 via-yellow-500 to-amber-600 text-slate-950 text-[9px] font-black uppercase tracking-widest rounded-full shadow-sm shrink-0 hidden sm:inline-flex items-center gap-1 border border-amber-400/40">
                  <span>✓</span> GUARANTEED RESERVATION
                </span>
              </div>

              {/* Main Notice Box - Explicit Solid White Card with Amber Gold Accent */}
              <div 
                style={{ backgroundColor: '#ffffff', color: '#0f172a', borderLeft: '4px solid #f59e0b' }}
                className="p-4 rounded-xl shadow-xs space-y-1.5"
              >
                <div style={{ color: '#b45309' }} className="flex items-center gap-1.5 text-[9.5px] font-black uppercase tracking-wider">
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-500 animate-pulse"></span>
                  <span>Official Booking Notice</span>
                </div>
                <p style={{ color: '#0f172a' }} className="text-[13px] font-black leading-relaxed">
                  Thanks for booking with us! Your cab confirmation details are mentioned below. Driver details and cab registration numbers will be provided 04 hours prior to your arrival time. For any assistance, please contact your Transport Relationship Officer.
                </p>
              </div>

              {/* Official Advance Payment Receipt Voucher Summary */}
              <div 
                style={{ backgroundColor: '#ffffff', color: '#0f172a', borderTop: '4px solid #10b981' }}
                className="p-4 rounded-xl shadow-xs space-y-2 text-[11px] font-semibold"
              >
                <div className="flex items-center justify-between border-b pb-2" style={{ borderColor: '#cbd5e1' }}>
                  <div className="flex items-center gap-2">
                    <span className="w-5 h-5 rounded-full bg-emerald-600 text-white flex items-center justify-center text-xs font-black">✓</span>
                    <span style={{ color: '#064e3b' }} className="text-[10.5px] font-black uppercase tracking-wider">
                      Official Payment Received &amp; Verified
                    </span>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-black uppercase tracking-wider">
                    {q.paymentMode || 'Google Pay (GPay)'}
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
                  <div>
                    <p style={{ color: '#64748b' }} className="text-[9px] uppercase font-extrabold tracking-wider">Advance Amount Paid:</p>
                    <p style={{ color: '#047857' }} className="text-sm font-black font-mono">
                      ₹{inr(q.advancePaid || advance)}
                    </p>
                  </div>
                  <div>
                    <p style={{ color: '#64748b' }} className="text-[9px] uppercase font-extrabold tracking-wider">Payment Method:</p>
                    <p style={{ color: '#0f172a' }} className="font-extrabold text-[11.5px]">
                      {q.paymentMode || 'Google Pay (GPay)'}
                    </p>
                  </div>
                  <div>
                    <p style={{ color: '#64748b' }} className="text-[9px] uppercase font-extrabold tracking-wider">Txn / UTR Reference:</p>
                    <p style={{ color: '#0f172a' }} className="font-mono font-bold text-[11px]">
                      {q.paymentRef || 'Verified & Settled'}
                    </p>
                  </div>
                  <div>
                    <p style={{ color: '#64748b' }} className="text-[9px] uppercase font-extrabold tracking-wider">Receipt Date:</p>
                    <p style={{ color: '#0f172a' }} className="font-bold text-[11px]">
                      {q.paymentDate ? q.paymentDate : new Date(q.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                    </p>
                  </div>
                </div>

                {/* Multi-Installment Receipts Ledger (When Customer paid in 2 or more installments) */}
                {(() => {
                  let history: any[] = [];
                  try {
                    if (q.paymentHistory) {
                      history = typeof q.paymentHistory === 'string' ? JSON.parse(q.paymentHistory) : q.paymentHistory;
                    }
                  } catch (e) {
                    history = [];
                  }
                  if (!Array.isArray(history) || history.length <= 1) return null;

                  return (
                    <div className="mt-2.5 pt-2 border-t border-slate-200">
                      <p className="text-[9.5px] font-black uppercase tracking-wider text-emerald-800 mb-1.5 flex items-center justify-between">
                        <span className="flex items-center gap-1"><span>📑</span> Advance Installments Ledger ({history.length} Payments Received):</span>
                        <span className="font-mono text-[10px] text-emerald-700 font-extrabold">Total: ₹{inr(q.advancePaid || advance)}</span>
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                        {history.map((inst: any, idx: number) => (
                          <div key={idx} className="flex items-center justify-between text-[10px] bg-slate-50 px-2.5 py-1.5 rounded-lg border border-slate-200">
                            <span className="font-extrabold text-slate-800 flex items-center gap-1.5">
                              <span className="w-4 h-4 rounded-full bg-emerald-600 text-white flex items-center justify-center text-[8px] font-black">#{idx + 1}</span>
                              <span>₹{inr(Number(inst.amount) || 0)}</span>
                            </span>
                            <span className="text-[9px] text-slate-600 font-semibold truncate max-w-[170px]">
                              {inst.date} • {inst.mode || 'Online'}{inst.ref ? ` (${inst.ref})` : ''}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })()}
              </div>

              {/* Driver / Chauffeur & Cab Allocation Details (Full Width Clean Card) */}
              <div 
                style={{ backgroundColor: '#ffffff', color: '#0f172a', borderTop: '3px solid #f59e0b' }}
                className="p-3.5 rounded-xl shadow-xs text-[11.5px] font-semibold space-y-1.5"
              >
                <div className="flex items-center justify-between border-b pb-1.5 mb-1" style={{ borderColor: '#f1f5f9' }}>
                  <p style={{ color: '#047857' }} className="text-[10px] font-black uppercase tracking-wider flex items-center gap-1.5">
                    <span className="text-sm">🚕</span> Driver &amp; Cab Reg No. Details
                  </p>
                  <span className="text-[9px] font-black uppercase text-amber-700 bg-amber-100/80 px-2 py-0.5 rounded-md">
                    {q.driverName ? 'Assigned' : 'Dispatch on Schedule'}
                  </span>
                </div>
                {q.driverName ? (
                  <div className="grid grid-cols-3 gap-3 text-xs">
                    <p className="font-black text-slate-900">Chauffeur: <span style={{ color: '#047857' }} className="font-extrabold">{q.driverName}</span></p>
                    <p className="font-bold text-slate-800">Phone: <span className="font-mono text-emerald-700 font-extrabold">{q.driverPhone || 'Will call prior to arrival'}</span></p>
                    <p style={{ color: '#64748b' }} className="text-[10.5px]">Cab Reg: <span className="font-mono font-bold text-slate-800">{q.driverLicense || (q as any).customVehicleNumber || 'Registered Fleet'}</span></p>
                  </div>
                ) : (
                  <div className="p-2.5 rounded-lg bg-amber-50 border border-amber-200/80 text-[11px] font-bold text-amber-950 flex items-center justify-between">
                    <p className="text-slate-900 font-extrabold leading-snug">
                      Driver Details and Cab Reg No. will be dispatched &amp; messaged before 04 Hours of Arrival Time.
                    </p>
                    <span className="text-[9px] font-mono text-amber-700 font-bold shrink-0 ml-2">24x7 Support</span>
                  </div>
                )}
              </div>
            </div>
              ) : (
                <div className="space-y-3">
                  <div className="space-y-2 text-[12.5px] font-semibold leading-relaxed" style={{ color: currentTheme.textMuted }}>
                    <p className="text-[14px] font-black" style={{ color: currentTheme.textMain }}>
                      {q.clientCategory === 'Travel Agency' && q.agencyName
                        ? `Dear ${q.agencyName} Team${q.agencyContactPerson ? ` (Attn: ${q.agencyContactPerson})` : ''},`
                        : `Dear ${q.guestName || 'Valued Guest'},`
                      }
                    </p>
                    <p className="text-[13px] font-extrabold" style={{ color: currentTheme.accentGold }}>Greetings from {brandConfig.name} !!!</p>
                    <p className="text-[12.5px]">
                      Thank you for your enquiry with us. Please find enclosed our quotation for your requested Cab / Coach / Hotel / Tour Package. Kindly note that sharing of a quotation does not imply reservation or confirmation of the services. All bookings are subject to availability at the time of confirmation. To confirm the booking, please proceed by making the payment through our official bank account. Upon receipt of payment, we shall issue the confirmation immediately.
                    </p>
                  </div>
                </div>
              )}

              {/* Guest Details Panel (Large clear fonts) */}
              <div
                style={{ backgroundColor: currentTheme.cardBg, border: currentTheme.cardBorder, boxShadow: currentTheme.shadowStyle }}
                className="rounded-2xl overflow-hidden"
              >
                <div className="border-b px-5 py-4 flex items-center justify-between" style={{ backgroundColor: currentTheme.isDark ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.02)', borderColor: currentTheme.dividerColor }}>
                  <span className="text-sm font-black uppercase tracking-wider flex items-center gap-2" style={{ color: currentTheme.accentGold }}>
                    <Users size={16} /> {q.clientCategory === 'Travel Agency' ? 'Travel Agency & Passenger Profile' : 'Guest Details & Contact Sheet'}
                  </span>
                  <span className="text-[10px] font-bold uppercase tracking-widest" style={{ color: currentTheme.textMuted }}>
                    {q.clientCategory === 'Travel Agency' ? 'B2B Partner Credentials' : 'Official Guest Profile'}
                  </span>
                </div>
                <div className="p-6 grid grid-cols-2 gap-x-8 gap-y-4 text-[13px] font-semibold" style={{ color: currentTheme.textMuted }}>
                  {q.clientCategory === 'Travel Agency' && q.agencyName ? (
                    <>
                      <div className="flex justify-between py-1 border-b" style={{ borderColor: currentTheme.dividerColor }}><span className="opacity-75">Travel Agency:</span><span className="font-bold" style={{ color: currentTheme.textMain }}>{q.agencyName}</span></div>
                      <div className="flex justify-between py-1 border-b" style={{ borderColor: currentTheme.dividerColor }}><span className="opacity-75">Contact Person:</span><span className="font-bold" style={{ color: currentTheme.textMain }}>{q.agencyContactPerson || q.guestName}</span></div>
                      <div className="flex justify-between py-1 border-b" style={{ borderColor: currentTheme.dividerColor }}><span className="opacity-75">Agency Phone:</span><span className="font-bold" style={{ color: currentTheme.textMain }}>{q.agencyPhone || q.guestPhone}</span></div>
                      <div className="flex justify-between py-1 border-b" style={{ borderColor: currentTheme.dividerColor }}><span className="opacity-75">Agency Email:</span><span className="font-bold truncate max-w-[200px]" style={{ color: currentTheme.textMain }}>{q.agencyEmail || q.guestEmail}</span></div>
                      <div className="flex justify-between py-1 border-b" style={{ borderColor: currentTheme.dividerColor }}>
                        <span className="opacity-75">Guest / Pax Group:</span>
                        <span className="font-bold" style={{ color: currentTheme.textMain }}>
                          {q.guestName} ({q.paxCount || 2} Pax{q.childCount ? `, ${q.childCount} Kids` : ''})
                        </span>
                      </div>
                      <div className="flex justify-between py-1 border-b" style={{ borderColor: currentTheme.dividerColor }}><span className="opacity-75">Total Duration:</span><span className="font-bold" style={{ color: currentTheme.textMain }}>{effectiveDurationDays} Days</span></div>
                      <div className="flex justify-between py-1 border-b" style={{ borderColor: currentTheme.dividerColor }}><span className="opacity-75">Agency GSTIN:</span><span className="font-bold uppercase text-[11px]" style={{ color: currentTheme.textMain }}>{q.agencyGst || q.gstin || 'N/A'}</span></div>
                      <div className="flex justify-between py-1 border-b" style={{ borderColor: currentTheme.dividerColor }}><span className="opacity-75">GST Accounts:</span><span className="font-bold text-[11px] font-mono text-amber-500">ourdreamtrip1@gmail.com</span></div>
                      {q.kidsNote && (
                        <div className="flex justify-between py-1 border-b col-span-2" style={{ borderColor: currentTheme.dividerColor }}>
                          <span className="opacity-75">👦👧 Kids Age / Bed Note:</span>
                          <span className="font-bold text-amber-500">{q.kidsNote}</span>
                        </div>
                      )}
                    </>
                  ) : (
                    <>
                      <div className="flex justify-between py-1 border-b" style={{ borderColor: currentTheme.dividerColor }}><span className="opacity-75">Guest Name:</span><span className="font-bold" style={{ color: currentTheme.textMain }}>{q.guestName || 'Pabitra Technology'}</span></div>
                      <div className="flex justify-between py-1 border-b" style={{ borderColor: currentTheme.dividerColor }}><span className="opacity-75">Contact No.:</span><span className="font-bold" style={{ color: currentTheme.textMain }}>{q.guestPhone || '6370584682'}</span></div>
                      <div className="flex justify-between py-1 border-b" style={{ borderColor: currentTheme.dividerColor }}><span className="opacity-75">Guest Email ID:</span><span className="font-bold truncate max-w-[200px]" style={{ color: currentTheme.textMain }}>{q.guestEmail || 'analyticspabitratech@gmail.com'}</span></div>
                      <div className="flex justify-between py-1 border-b" style={{ borderColor: currentTheme.dividerColor }}>
                        <span className="opacity-75">No of Passengers:</span>
                        <span className="font-bold" style={{ color: currentTheme.textMain }}>
                          {q.paxCount || 2} Pax
                          {(q.childCount && q.childCount > 0) || (q.adultCount && q.adultCount > 0) ? (
                            <span className="ml-1.5 text-[11.5px] font-bold text-amber-500">
                              ({q.adultCount || (q.paxCount - (q.childCount || 0))} Adults{q.childCount ? `, ${q.childCount} Child/Kid` : ''})
                            </span>
                          ) : null}
                        </span>
                      </div>
                      <div className="flex justify-between py-1 border-b" style={{ borderColor: currentTheme.dividerColor }}><span className="opacity-75">Total Duration:</span><span className="font-bold" style={{ color: currentTheme.textMain }}>{effectiveDurationDays} Days</span></div>
                      <div className="flex justify-between py-1 border-b" style={{ borderColor: currentTheme.dividerColor }}><span className="opacity-75">GSTIN Reg No:</span><span className="font-bold uppercase text-[11px]" style={{ color: currentTheme.textMain }}>{q.gstin || 'N/A'}</span></div>
                      <div className="flex justify-between py-1 border-b" style={{ borderColor: currentTheme.dividerColor }}><span className="opacity-75">GST Accounts:</span><span className="font-bold text-[11px] font-mono text-amber-500">ourdreamtrip1@gmail.com</span></div>
                      {q.kidsNote && (
                        <div className="flex justify-between py-1 border-b col-span-2" style={{ borderColor: currentTheme.dividerColor }}>
                          <span className="opacity-75">👦👧 Kids Age / Bed Note:</span>
                          <span className="font-bold text-amber-500">{q.kidsNote}</span>
                        </div>
                      )}
                    </>
                  )}
                </div>
              </div>

              {/* Journey pickup/drop card */}
              <div
                style={{ backgroundColor: currentTheme.cardBg, border: currentTheme.cardBorder, boxShadow: currentTheme.shadowStyle }}
                className="rounded-2xl overflow-hidden"
              >
                <div className="border-b px-5 py-3 flex items-center justify-between" style={{ backgroundColor: currentTheme.isDark ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.02)', borderColor: currentTheme.dividerColor }}>
                  <span className="text-sm font-black uppercase tracking-wider flex items-center gap-2" style={{ color: currentTheme.accentGold }}>
                    <Compass size={16} /> Pickup &amp; Departure Coordinates
                  </span>
                </div>
                <div className="p-6 grid grid-cols-2 gap-6 text-[13px] font-semibold" style={{ color: currentTheme.textMuted }}>
                  <div className="space-y-2 border-r pr-6" style={{ borderColor: currentTheme.dividerColor }}>
                    <p className="text-[10px] font-black uppercase tracking-wider" style={{ color: currentTheme.accentGold }}>Arrival Pickup details</p>
                    <p className="font-extrabold text-[13px]" style={{ color: currentTheme.textMain }}>{q.pickupAddress || 'Bhubaneswar Airport, Bhubaneswar, Odisha'}</p>
                    <p className="text-[11.5px]">Time: {extractFormattedTime(q.pickupDate, '09.30 AM').ampm} ({extractFormattedTime(q.pickupDate, '09.30 AM').hrs24})</p>
                  </div>
                  <div className="space-y-2">
                    <p className="text-[10px] font-black uppercase tracking-wider" style={{ color: currentTheme.accentGold }}>Return Drop Details</p>
                    <p className="font-extrabold text-[13px]" style={{ color: currentTheme.textMain }}>{q.returnAddress || 'Bhubaneswar Airport, Bhubaneswar, Odisha'}</p>
                    <p className="text-[11.5px]">Time: {extractFormattedTime(q.returnDate, '07.00 PM').ampm} ({extractFormattedTime(q.returnDate, '07.00 PM').hrs24})</p>
                  </div>
                </div>
              </div>

              {/* Page footer */}
              <div className="flex items-center justify-between border-t pt-3 text-[10px] font-semibold uppercase tracking-wider" style={{ borderColor: currentTheme.dividerColor, color: currentTheme.textMuted }}>
                <span>{brandConfig.footerText}</span>
                <span>Page 1 of {totalPages}</span>
              </div>
            </div>

            {/* ════════════════════════════════════════════════════════════════════════════
           👑 PAGE 2: Expedition Tour Itinerary (Dynamic Multi-Page Roadmaps)
           ════════════════════════════════════════════════════════════════════════════ */}
            {itineraryPages.map((pageDays, pageIdx) => {
              const isLastItineraryPage = pageIdx === itineraryPages.length - 1;
              const globalStartIndex = pageIdx * itineraryDaysPerPage;
              const pageNum = 2 + pageIdx;

              return (
                <div
                  key={`itin-page-${pageIdx}`}
                  style={{ background: currentTheme.bodyBg, color: currentTheme.textMain, border: currentTheme.cardBorder }}
                  className="pdf-page-box pdf-page-1 w-[800px] min-h-[1130px] h-auto mx-auto p-11 flex flex-col justify-between relative overflow-hidden shadow-2xl print:shadow-none print:border-none"
                >
                  {/* Accent top strip */}
                  <div className="absolute top-0 left-0 right-0 h-[7px]" style={{ backgroundColor: currentTheme.accentGold }} />

                  {/* Page header */}
                  <div className="flex items-center justify-between border-b pb-3 mt-4" style={{ borderColor: currentTheme.dividerColor }}>
                    <div className="flex items-center gap-2">
                      <img src={brandConfig.logo} alt={brandConfig.name} className="w-10 h-10 object-contain" />
                      <div>
                        <p className="font-black text-[11px] uppercase tracking-wider leading-none" style={{ color: currentTheme.accentGold }}>{brandConfig.name}</p>
                        <p className="text-[8px] font-extrabold uppercase mt-0.5 leading-none" style={{ color: currentTheme.textMuted }}>
                          0{pageNum} / Travel Itinerary Roadmap {itineraryPages.length > 1 ? `(Part ${pageIdx + 1})` : ''}
                        </p>
                      </div>
                    </div>
                    <div className="text-right flex flex-col">
                      <span className="text-[9.5px] font-black uppercase tracking-wider px-3.5 py-1.5 rounded-md border" style={{ color: currentTheme.accentGold, borderColor: currentTheme.dividerColor, backgroundColor: currentTheme.isDark ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.03)' }}>
                        Detailed Itinerary {itineraryPages.length > 1 ? `· Part ${pageIdx + 1}` : ''}
                      </span>
                    </div>
                  </div>

                  {/* Timeline Days & Rich Experience Showcase */}
                  <div className="flex-1 flex flex-col justify-between py-2 my-1">
                    <div className="space-y-3">
                      <div className="pb-1 border-b border-red-600/30 flex items-center justify-between">
                        <h3 className="text-xs font-black uppercase tracking-wider text-red-600 underline underline-offset-4 decoration-2">
                          {q.quotationType === 'E-Cab' ? 'Taxi Itinerary' : 'Tour Itinerary'}
                          {itineraryPages.length > 1 ? ` (Days ${globalStartIndex + 1} to ${globalStartIndex + pageDays.length})` : ''}
                        </h3>
                      </div>

                      {/* Full-width executive cards for itinerary days */}
                      <div className="w-full space-y-3">
                        {pageDays && pageDays.length > 0 ? (
                          pageDays.map((day, dIdx) => {
                            const actualDayIdx = globalStartIndex + dIdx;
                            const rawTitle = (day.title || `Travel Day ${actualDayIdx + 1}`).trim();
                            const cleanTitle = rawTitle.replace(/^day\s*\d+[\s\-_:]+/i, '').trim();
                            const displayTitle = `DAY ${actualDayIdx + 1}: ${cleanTitle || rawTitle}`.toUpperCase();

                            return (
                              <div
                                key={actualDayIdx}
                                className="w-full rounded-xl overflow-hidden border shadow-xs"
                                style={{ border: currentTheme.cardBorder, backgroundColor: currentTheme.cardBg, boxShadow: currentTheme.shadowStyle }}
                              >
                                {/* Day Header Banner (Full Width Executive Layout) */}
                                <div className="px-4 py-2 flex items-center justify-between" style={{ background: currentTheme.headerBg }}>
                                  <div className="flex items-center gap-3">
                                    <div
                                      className="w-[30px] h-[30px] rounded-lg flex items-center justify-center font-black text-[12px] shrink-0 tracking-tight"
                                      style={{ backgroundColor: `${currentTheme.accentGold}25`, color: currentTheme.accentGold, border: `1.5px solid ${currentTheme.accentGold}60` }}
                                    >
                                      {String(actualDayIdx + 1).padStart(2, '0')}
                                    </div>
                                    <div>
                                      <p className="text-[8px] font-black uppercase tracking-widest leading-none opacity-90" style={{ color: currentTheme.accentGold }}>
                                        DAY {actualDayIdx + 1}{(day.date || (q.pickupDate ? addDaysToDate(q.pickupDate, actualDayIdx) : '')) ? ` · ${formatFlexibleDate(day.date || addDaysToDate(q.pickupDate, actualDayIdx))}` : ''}
                                      </p>
                                      <h4 className="text-[12px] font-black uppercase tracking-tight leading-tight mt-0.5" style={{ color: currentTheme.badgeText }}>
                                        {displayTitle}
                                      </h4>
                                    </div>
                                  </div>

                                  {/* Standard 10 Hours Service Badge */}
                                  <span
                                    className="text-[9px] font-black px-3 py-1 rounded-full flex items-center gap-1.5 shrink-0 uppercase tracking-wider"
                                    style={{
                                      backgroundColor: `${currentTheme.accentGold}20`,
                                      color: currentTheme.accentGold,
                                      border: `1.5px solid ${currentTheme.accentGold}60`
                                    }}
                                  >
                                    <Clock size={10} className="text-amber-500 shrink-0" />
                                    <span>10 Hours</span>
                                  </span>
                                </div>

                                {/* Executive Micro-Bar (Night Stay & Meal Plan Only - No Pickup/Drop) */}
                                {(day.stay || day.meals) && (
                                  <div
                                    className="px-4 py-1.5 border-b flex flex-wrap items-center gap-x-5 gap-y-1 text-[9px] font-bold"
                                    style={{
                                      borderColor: currentTheme.dividerColor,
                                      backgroundColor: currentTheme.isDark ? 'rgba(255,255,255,0.02)' : 'rgba(0,0,0,0.015)'
                                    }}
                                  >
                                    {day.stay && (
                                      <span className="flex items-center gap-1.5" style={{ color: currentTheme.isDark ? '#a5b4fc' : '#4338ca' }}>
                                        <Building2 size={11} className="text-indigo-500 shrink-0" />
                                        <span className="opacity-70 uppercase tracking-wider text-[8px]">Night Stay:</span>
                                        <span className="font-extrabold">{day.stay}</span>
                                      </span>
                                    )}
                                    {day.meals && (
                                      <span className="flex items-center gap-1.5" style={{ color: currentTheme.isDark ? '#6ee7b7' : '#047857' }}>
                                        <Utensils size={11} className="text-emerald-500 shrink-0" />
                                        <span className="opacity-70 uppercase tracking-wider text-[8px]">Meal Plan:</span>
                                        <span className="font-extrabold">{day.meals}</span>
                                      </span>
                                    )}
                                  </div>
                                )}

                                {/* Day Description Body (Clean Left-to-Right Flow) */}
                                <div className="px-4 py-2.5">
                                  {day.description && renderFormattedDescription(day.description, currentTheme.textMuted, pageDays.length >= 4)}

                                  {/* Sightseeing Spots Showcase */}
                                  {Array.isArray(day.locations) && day.locations.length > 0 && (
                                    <div className="mt-2.5 pt-2 border-t border-slate-200/40 space-y-1">
                                      <p className="text-[9px] font-black uppercase tracking-wider flex items-center gap-1" style={{ color: currentTheme.accentGold }}>
                                        📍 Sightseeing Spots ({day.locations.length}):
                                      </p>
                                      <div className="grid grid-cols-2 gap-2">
                                        {day.locations.map((loc, lIdx) => {
                                          const locImg = loc.image || (Array.isArray(loc.images) && loc.images[0]);
                                          return (
                                            <div key={lIdx} className="p-1.5 rounded-md border bg-white/40 flex items-center justify-between gap-2 text-[9px]" style={{ borderColor: currentTheme.dividerColor }}>
                                              <div className="flex-1 min-w-0">
                                                <span className="font-extrabold block truncate" style={{ color: currentTheme.textMain }}>📍 {loc.name || `Spot ${lIdx + 1}`}</span>
                                              </div>
                                              {locImg && (
                                                <img src={locImg} alt={loc.name || 'Spot'} className="w-9 h-6.5 rounded object-cover border shrink-0" style={{ borderColor: currentTheme.dividerColor }} />
                                              )}
                                            </div>
                                          );
                                        })}
                                      </div>
                                    </div>
                                  )}
                                </div>
                              </div>
                            );
                          })
                        ) : (
                          <div className="text-center py-6 text-[10px] italic" style={{ color: currentTheme.textMuted }}>
                            No itinerary days specified.
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Advanced Distance Limit & Rental Location Policy Card (Rendered on final itinerary page) */}
                    {isLastItineraryPage && (q.kmLimit || q.extraKmRate || q.rentalLocationNote) && (
                      <div
                        style={{ backgroundColor: currentTheme.cardBg, border: currentTheme.cardBorder, boxShadow: currentTheme.shadowStyle }}
                        className="mt-3 p-3 rounded-2xl border space-y-2.5 relative overflow-hidden animate-fade-in"
                      >
                        {/* Policy Banner Header */}
                        <div className="flex items-center justify-between border-b pb-2" style={{ borderColor: currentTheme.dividerColor }}>
                          <div className="flex items-center gap-2">
                            <div className="w-6 h-6 rounded-lg bg-gradient-to-br from-amber-400 to-orange-500 text-slate-950 flex items-center justify-center text-xs font-black shadow-xs">
                              🛣️
                            </div>
                            <div>
                              <h4 className="text-[11px] font-black uppercase tracking-wider font-sans" style={{ color: currentTheme.accentGold }}>
                                Distance Limit &amp; Rental Location Policy
                              </h4>
                              <p className="text-[8.5px] font-bold" style={{ color: currentTheme.textMuted }}>
                                Vehicle Km/Hr Allowance &amp; Rental Calculation Terms
                              </p>
                            </div>
                          </div>
                          <span className="px-2.5 py-0.5 rounded-full text-[8px] font-black uppercase tracking-wider bg-amber-500/15 text-amber-500 border border-amber-500/30">
                            ⚡ Vehicle Terms
                          </span>
                        </div>

                        {/* 3 Grid Spec Cards */}
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                          {q.kmLimit && (
                            <div
                              className="p-2.5 rounded-xl border flex flex-col justify-between transition-all hover:border-amber-400/50"
                              style={{
                                borderColor: currentTheme.dividerColor,
                                backgroundColor: currentTheme.isDark ? 'rgba(255,255,255,0.03)' : 'rgba(249,250,251,0.85)'
                              }}
                            >
                              <div className="space-y-0.5">
                                <span className="text-[8px] font-black uppercase tracking-widest block" style={{ color: currentTheme.accentGold }}>
                                  ⚡ Trip Distance / Time Limit
                                </span>
                                <p className="text-[11px] font-black font-mono leading-snug" style={{ color: currentTheme.textMain }}>
                                  Limit: {q.kmLimit}
                                </p>
                              </div>
                              <span className="text-[7.5px] font-extrabold uppercase mt-1 opacity-75" style={{ color: currentTheme.textMuted }}>
                                Format: Limit {q.kmLimit}
                              </span>
                            </div>
                          )}

                          {q.extraKmRate && (
                            <div
                              className="p-2.5 rounded-xl border flex flex-col justify-between transition-all hover:border-amber-400/50"
                              style={{
                                borderColor: currentTheme.dividerColor,
                                backgroundColor: currentTheme.isDark ? 'rgba(255,255,255,0.03)' : 'rgba(249,250,251,0.85)'
                              }}
                            >
                              <div className="space-y-0.5">
                                <span className="text-[8px] font-black uppercase tracking-widest block" style={{ color: currentTheme.accentGold }}>
                                  ⚡ Extra Charge (Per Km / Hr)
                                </span>
                                <p className="text-[11px] font-black font-mono leading-snug" style={{ color: currentTheme.textMain }}>
                                  Extra Per: {q.extraKmRate}
                                </p>
                              </div>
                              <span className="text-[7.5px] font-extrabold uppercase mt-1 opacity-75" style={{ color: currentTheme.textMuted }}>
                                Format: Extra Per ___ km /h-
                              </span>
                            </div>
                          )}

                          {q.rentalLocationNote && (
                            <div
                              className="p-2.5 rounded-xl border flex flex-col justify-between transition-all hover:border-amber-400/50"
                              style={{
                                borderColor: currentTheme.dividerColor,
                                backgroundColor: currentTheme.isDark ? 'rgba(255,255,255,0.03)' : 'rgba(249,250,251,0.85)'
                              }}
                            >
                              <div className="space-y-0.5">
                                <span className="text-[8px] font-black uppercase tracking-widest block" style={{ color: currentTheme.accentGold }}>
                                  ⚡ Rental Location Calculation Note
                                </span>
                                <p className="text-[9.5px] font-bold leading-snug" style={{ color: currentTheme.textMain }}>
                                  {q.rentalLocationNote}
                                </p>
                              </div>
                              <span className="text-[7.5px] font-extrabold uppercase mt-1 opacity-75" style={{ color: currentTheme.textMuted }}>
                                Calculation location notice
                              </span>
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Footer strip */}
                  <div className="flex items-center justify-between border-t pt-3 mt-4 text-[10px] font-semibold uppercase tracking-wider" style={{ borderColor: currentTheme.dividerColor, color: currentTheme.textMuted }}>
                    <span>{brandConfig.footerText}</span>
                    <span>Page {pageNum} of {totalPages}</span>
                  </div>
                </div>
              );
            })}

            {/* ════════════════════════════════════════════════════════════════════════════
           👑 PAGE 3: Hotel Details, Pricing Sheet & Policies (1130px)
           ════════════════════════════════════════════════════════════════════════════ */}
            <div
              style={{ background: currentTheme.bodyBg, color: currentTheme.textMain, border: currentTheme.cardBorder }}
              className="pdf-page-box pdf-page-2 w-[800px] min-h-[1130px] h-auto mx-auto p-11 flex flex-col justify-between relative overflow-hidden shadow-2xl print:shadow-none print:border-none"
            >
              {/* Accent top strip */}
              <div className="absolute top-0 left-0 right-0 h-[7px]" style={{ backgroundColor: currentTheme.accentGold }} />

              {/* Page header */}
              <div className="flex items-center justify-between border-b pb-3 mt-4" style={{ borderColor: currentTheme.dividerColor }}>
                <div className="flex items-center gap-2">
                  <img src={brandConfig.logo} alt={brandConfig.name} className="w-10 h-10 object-contain" />
                  <div>
                    <p className="font-black text-[11px] uppercase tracking-wider leading-none" style={{ color: currentTheme.accentGold }}>{brandConfig.name}</p>
                    <p className="text-[8px] font-extrabold uppercase mt-0.5 leading-none" style={{ color: currentTheme.textMuted }}>
                      0{2 + itineraryPages.length} / Hotel &amp; Package Rates
                    </p>
                  </div>
                </div>
                <div className="text-right flex flex-col">
                  <span className="text-[9.5px] font-black uppercase tracking-wider px-3.5 py-1.5 rounded-md border" style={{ color: currentTheme.accentGold, borderColor: currentTheme.dividerColor, backgroundColor: currentTheme.isDark ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.03)' }}>
                    Rates &amp; Accommodations
                  </span>
                </div>
              </div>

              <div className="flex-1 flex flex-col justify-start py-3 space-y-5">

                {/* Proposed Accommodation Hotel Details Showcase */}
                {q.quotationType !== 'E-Cab' && (
                  hotels && hotels.length > 0 ? (
                    <div className="space-y-2">
                      <h4 className="text-[12px] font-black uppercase tracking-wider flex items-center gap-2" style={{ color: currentTheme.accentGold }}>
                        <BedDouble size={15} /> Proposed Accommodation Hotel Details ({hotels.length} Options / Stays)
                      </h4>
                      <div className="grid grid-cols-1 gap-2.5">
                        {hotels.map((item, idx) => {
                          const mealPlanLabel = item.mealPlan === 'EP' ? 'EP Plan (Room Only)' :
                            item.mealPlan === 'CP' ? 'CP Plan (With Breakfast Included)' :
                              item.mealPlan === 'MAP' ? 'MAP Plan (With Breakfast & Dinner Included)' :
                                item.mealPlan === 'AP' ? 'AP Plan (All Meals Included)' :
                                  item.mealPlan || 'Meal Plan Included';

                          const sQty = Number((item as any).singleRoomsCount) || 0;
                          const dQty = Number((item as any).doubleRoomsCount) || 0;
                          const tQty = Number((item as any).tripleRoomsCount) || 0;
                          const qQty = Number((item as any).quadRoomsCount) || 0;
                          const eQty = Number((item as any).extraBedsCount) || 0;
                          const hasGranular = sQty + dQty + tQty + qQty + eQty > 0;

                          const roomParts: string[] = [];
                          if (sQty > 0) roomParts.push(`${sQty} Single`);
                          if (dQty > 0) roomParts.push(`${dQty} Double`);
                          if (tQty > 0) roomParts.push(`${tQty} Triple`);
                          if (qQty > 0) roomParts.push(`${qQty} Quad`);
                          if (eQty > 0) roomParts.push(`${eQty} Extra Bed`);
                          const roomLabel = hasGranular ? roomParts.join(' + ') : `${item.roomsCount || 1} ${item.roomType || 'Double'} Room${(item.roomsCount || 1) > 1 ? 's' : ''}`;

                          return (
                            <div
                              key={idx}
                              style={{ backgroundColor: currentTheme.cardBg, border: currentTheme.cardBorder, boxShadow: currentTheme.shadowStyle }}
                              className="rounded-xl p-3.5 grid grid-cols-12 gap-2 text-[10.5px] font-semibold"
                            >
                              <div className="col-span-12 border-b pb-1.5 flex justify-between items-center" style={{ borderColor: currentTheme.dividerColor }}>
                                <span className="font-black text-[12px]" style={{ color: currentTheme.textMain }}>
                                  🏨 Option {idx + 1}: {item.hotelName || 'Hotel Proposed'}
                                </span>
                                <span className="px-2.5 py-0.5 rounded text-[9px] font-black uppercase" style={{ backgroundColor: currentTheme.isDark ? 'rgba(245,158,11,0.15)' : 'rgba(245,158,11,0.08)', color: currentTheme.accentGold }}>
                                  {roomLabel}
                                </span>
                              </div>
                              <div className="col-span-4 space-y-0.5 text-[10px]" style={{ color: currentTheme.textMuted }}>
                                <p>Check In: <span className="font-bold" style={{ color: currentTheme.textMain }}>{item.checkIn ? formatFlexibleDate(item.checkIn) : 'Not Specified'}</span></p>
                                <p>Check Out: <span className="font-bold" style={{ color: currentTheme.textMain }}>{item.checkOut ? formatFlexibleDate(item.checkOut) : 'Not Specified'}</span></p>
                              </div>
                              <div className="col-span-3 space-y-0.5 text-[10px]" style={{ color: currentTheme.textMuted }}>
                                <p>Nights: <span className="font-bold" style={{ color: currentTheme.textMain }}>{item.nights || 1} {item.nights === 1 ? 'Night' : 'Nights'}</span></p>
                                <p>Room Type: <span className="font-bold" style={{ color: currentTheme.textMain }}>{hasGranular ? roomLabel : `${item.roomType || 'Double'} Room`}</span></p>
                              </div>
                              <div className="col-span-5 space-y-0.5 text-[10px]" style={{ color: currentTheme.textMuted }}>
                                <p>Meal Plan: <span className="font-black uppercase" style={{ color: currentTheme.isDark ? '#34d399' : '#047857' }}>{mealPlanLabel}</span></p>
                                <p>Category: <span className="font-bold" style={{ color: currentTheme.textMain }}>{item.roomCategory || item.category || 'Deluxe Room'}</span></p>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ) : (
                    <div
                      style={{ backgroundColor: currentTheme.cardBg, border: currentTheme.cardBorder, boxShadow: currentTheme.shadowStyle }}
                      className="rounded-xl p-3.5 space-y-2"
                    >
                      <h4 className="text-[12px] font-black uppercase tracking-wider flex items-center gap-2" style={{ color: currentTheme.accentGold }}>
                        <BedDouble size={14} /> Proposed Accommodation Details
                      </h4>
                      <div className="grid grid-cols-2 gap-3 text-[10.5px] font-semibold" style={{ color: currentTheme.textMuted }}>
                        <div className="space-y-1">
                          <p>Hotel Proposed: <span className="font-black text-slate-900">Hotel Prabhupada Puri / Equivalent</span></p>
                          <p>Check In / Check Out: <span className="font-bold text-slate-900">As per tour schedule</span></p>
                        </div>
                        <div className="space-y-1">
                          <p>Room Category: <span className="font-bold text-slate-900">Double Deluxe Room</span></p>
                          <p>Meal Plan: <span className="font-black uppercase text-emerald-700">CP Plan (With Breakfast)</span></p>
                        </div>
                      </div>
                    </div>
                  )
                )}

                {/* Rate Details Table (Enlarged fonts) */}
                <div
                  style={{ backgroundColor: currentTheme.cardBg, border: currentTheme.cardBorder, boxShadow: currentTheme.shadowStyle }}
                  className="rounded-xl overflow-hidden"
                >
                  <table className="w-full text-[12px] text-left border-collapse" style={{ tableLayout: 'fixed' }}>
                    <thead>
                      <tr className="bg-[#1b2a4a]/5 border-b text-[10px] font-black uppercase tracking-widest" style={{ borderColor: currentTheme.dividerColor, color: currentTheme.textMuted }}>
                        <th className="px-5 py-3 w-[55%]">Taxi / Package Inclusions</th>
                        <th className="px-5 py-3 text-center w-[15%]">Qty / Fleet</th>
                        <th className="px-5 py-3 text-right w-[30%]">Inclusion & Rate Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y font-semibold" style={{ borderColor: currentTheme.dividerColor, color: currentTheme.textMain }}>
                      {Array.isArray(safeJSON(q.rates)) && safeJSON(q.rates).length > 0 ? (
                        safeJSON(q.rates).map((r: RateItem, idx: number) => (
                          <tr key={idx} style={{ borderBottomColor: currentTheme.dividerColor }}>
                            <td className="px-5 py-3.5 font-bold leading-normal" style={{ color: currentTheme.textMain }}>
                              <div className="flex items-center gap-2">
                                <span className="w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0" />
                                <span>{r.cabName || 'Service Item'}</span>
                              </div>
                            </td>
                            <td className="px-5 py-3.5 text-center font-bold" style={{ color: currentTheme.textMain }}>
                              {r.qty || 1} Vehicle(s)
                            </td>
                            <td className="px-5 py-3.5 text-right font-black">
                              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/25 text-emerald-600 dark:text-emerald-400 text-[10.5px] font-black uppercase tracking-wide">
                                <CheckCircle className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 inline -mt-0.5" /> Package Included
                              </span>
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr style={{ borderBottomColor: currentTheme.dividerColor }}>
                          <td className="px-5 py-3.5 font-bold leading-normal" style={{ color: currentTheme.textMain }}>
                            All-Inclusive Premium Tour Package <br />
                            <span className="text-[9.5px] font-semibold uppercase tracking-wider block mt-1" style={{ color: currentTheme.textMuted }}>
                              (Includes Chauffeur-Driven Vehicle, Fuel, Tolls, State Taxes, Parking Fees, and proposed accommodations)
                            </span>
                          </td>
                          <td className="px-5 py-3.5 text-center font-bold" style={{ color: currentTheme.textMain }}>1 Tour</td>
                          <td className="px-5 py-3.5 text-right font-black">
                            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/25 text-emerald-600 dark:text-emerald-400 text-[10.5px] font-black uppercase tracking-wide">
                              <CheckCircle className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 inline -mt-0.5" /> Package Included
                            </span>
                          </td>
                        </tr>
                      )}
                      {/* Totals */}
                      <tr style={{ backgroundColor: currentTheme.isDark ? 'rgba(255,255,255,0.02)' : 'rgba(0,0,0,0.015)' }}>
                        <td colSpan={2} className="px-5 py-2.5 text-right font-bold text-[11px]" style={{ color: currentTheme.textMuted }}>ALL-INCLUSIVE PACKAGE BASE:</td>
                        <td className="px-5 py-2.5 text-right font-black" style={{ color: currentTheme.textMain }}>₹{inr(sub)}</td>
                      </tr>

                      {discount > 0 && (
                        <tr style={{ borderBottomColor: currentTheme.dividerColor }}>
                          <td colSpan={2} className="px-5 py-1.5 text-right font-bold text-[11px]" style={{ color: currentTheme.isDark ? '#34d399' : '#047857' }}>
                            SPECIAL DISCOUNT / OFFER {q.discountReason ? `(${q.discountReason})` : ''}:
                          </td>
                          <td className="px-5 py-1.5 text-right font-bold" style={{ color: currentTheme.isDark ? '#34d399' : '#047857' }}>-₹{inr(discount)}</td>
                        </tr>
                      )}

                      <tr style={{ borderBottomColor: currentTheme.dividerColor }}>
                        <td colSpan={2} className="px-5 py-1.5 text-right font-bold text-[11px]" style={{ color: currentTheme.textMuted }}>CGST ({(gstRate / 2)}%):</td>
                        <td className="px-5 py-1.5 text-right font-bold" style={{ color: currentTheme.textMain }}>₹{inr(cgst)}</td>
                      </tr>
                      <tr style={{ borderBottomColor: currentTheme.dividerColor }}>
                        <td colSpan={2} className="px-5 py-1.5 text-right font-bold text-[11px]" style={{ color: currentTheme.textMuted }}>SGST ({(gstRate / 2)}%):</td>
                        <td className="px-5 py-1.5 text-right font-bold" style={{ color: currentTheme.textMain }}>₹{inr(sgst)}</td>
                      </tr>
                      <tr style={{ backgroundColor: currentTheme.isDark ? 'rgba(196,155,69,0.1)' : 'rgba(27,42,74,0.03)', borderBottomColor: currentTheme.dividerColor }}>
                        <td colSpan={2} className="px-5 py-2.5 text-right font-black text-[12.5px]" style={{ color: currentTheme.isDark ? '#ffffff' : currentTheme.primaryColor }}>TOTAL PACKAGE VALUE (ROUND):</td>
                        <td className="px-5 py-2.5 text-right font-black text-[13px]" style={{ color: currentTheme.accentGold }}>₹{inr(grand)}</td>
                      </tr>
                      {(() => {
                        const isVerified = q.status === 'confirmed' || q.status === 'paid' || q.status === 'advance_paid' || q.status === 'advance_received' || q.status === 'sent' || Boolean(q.advancePaid && q.advancePaid > 0);
                        const effectiveAdv = (q.advancePaid !== undefined && q.advancePaid !== null && Number(q.advancePaid) > 0) ? Number(q.advancePaid) : advance;
                        const netBalance = Math.max(0, grand - effectiveAdv);
                        return (
                          <>
                            <tr style={{ backgroundColor: isVerified ? (currentTheme.isDark ? 'rgba(16,185,129,0.08)' : 'rgba(16,185,129,0.04)') : (currentTheme.isDark ? 'rgba(245,158,11,0.08)' : 'rgba(245,158,11,0.04)'), borderBottomColor: currentTheme.dividerColor }}>
                              <td colSpan={2} className="px-5 py-2.5 text-right font-black text-[12.5px] uppercase" style={{ color: isVerified ? (currentTheme.isDark ? '#34d399' : '#047857') : (currentTheme.isDark ? '#fbbf24' : '#b45309') }}>
                                {isVerified
                                  ? `ADVANCE PAYMENT RECEIVED (${q.paymentMode ? `VERIFIED VIA ${q.paymentMode.toUpperCase()}` : 'VERIFIED ONLINE'})`
                                  : `MINIMUM ADVANCE REQUIRED TO BOOK (${q.manualAdvanceOverride ? 'CUSTOM DEPOSIT TERMS' : `${advancePercent}% DEPOSIT TERMS`})`}:
                              </td>
                              <td className="px-5 py-2.5 text-right font-black text-[13.5px]" style={{ color: isVerified ? (currentTheme.isDark ? '#10b981' : '#065f46') : (currentTheme.isDark ? '#f59e0b' : '#d97706') }}>
                                ₹{inr(effectiveAdv)}
                              </td>
                            </tr>
                            <tr style={{ backgroundColor: currentTheme.isDark ? 'rgba(59,130,246,0.12)' : 'rgba(37,99,235,0.06)' }}>
                              <td colSpan={2} className="px-5 py-3 text-right font-black text-[12.5px] uppercase" style={{ color: currentTheme.isDark ? '#60a5fa' : '#1d4ed8' }}>
                                {isVerified ? 'NET REMAINING BALANCE DUE AT PICKUP:' : 'ESTIMATED BALANCE PAYABLE UPON PICKUP:'}
                              </td>
                              <td className="px-5 py-3 text-right font-black text-[14px]" style={{ color: currentTheme.isDark ? '#93c5fd' : '#1e40af' }}>
                                ₹{inr(netBalance)}
                              </td>
                            </tr>
                          </>
                        );
                      })()}
                    </tbody>
                  </table>

                  {/* Price in Words Block */}
                  {(() => {
                    const isVerified = q.status === 'confirmed' || q.status === 'paid' || q.status === 'advance_paid' || q.status === 'advance_received' || q.status === 'sent' || Boolean(q.advancePaid && q.advancePaid > 0);
                    const effectiveAdv = (q.advancePaid !== undefined && q.advancePaid !== null && Number(q.advancePaid) > 0) ? Number(q.advancePaid) : advance;
                    const netBalance = Math.max(0, grand - effectiveAdv);
                    return (
                      <div className="border-t p-4 text-[11px] font-semibold space-y-1.5 animate-fade-in-up" style={{ backgroundColor: currentTheme.isDark ? 'rgba(255,255,255,0.02)' : 'rgba(0,0,0,0.01)', borderColor: currentTheme.dividerColor, color: currentTheme.textMuted }}>
                        <p>TOTAL IN WORDS: <span className="font-extrabold" style={{ color: currentTheme.accentGold }}>{numberToWords(grand)}</span></p>
                        <p>{isVerified ? 'ADVANCE PAYMENT RECEIVED IN WORDS:' : 'REQUIRED ADVANCE DEPOSIT IN WORDS:'} <span className="font-extrabold text-emerald-700">{numberToWords(effectiveAdv)}</span></p>
                        <p>{isVerified ? 'NET REMAINING BALANCE DUE IN WORDS:' : 'ESTIMATED BALANCE DUE IN WORDS:'} <span className="font-extrabold text-blue-700">{numberToWords(netBalance)}</span></p>
                      </div>
                    );
                  })()}
                </div>

                {/* Inclusions, Exclusions & Payment Policy columns */}
                <div className="grid grid-cols-3 gap-4">
                  <div style={{ backgroundColor: currentTheme.cardBg, border: currentTheme.cardBorder }} className="p-4 rounded-xl space-y-2">
                    <p className="text-[10px] font-black uppercase tracking-wider border-b pb-1.5 mb-1" style={{ borderColor: currentTheme.dividerColor, color: currentTheme.accentGold }}>Package Includes</p>
                    <ul className="space-y-1 text-[9.5px] font-bold" style={{ color: currentTheme.textMuted }}>
                      {(inclusions.length > 0 ? inclusions : ['All Transfer & sightseeing as per itinerary by Sedan', 'Fuel Charges', 'Driver Charges', 'Night Halt Charges', 'Toll Tax and Parking charges']).map((item, idx) => (
                        <li key={idx} className="flex gap-1.5 items-start"><Check size={9} className="text-emerald-600 mt-0.5 shrink-0" /> <span>{item}</span></li>
                      ))}
                    </ul>
                  </div>
                  <div style={{ backgroundColor: currentTheme.cardBg, border: currentTheme.cardBorder }} className="p-4 rounded-xl space-y-2">
                    <p className="text-[10px] font-black uppercase tracking-wider border-b pb-1.5 mb-1" style={{ borderColor: currentTheme.dividerColor, color: currentTheme.accentGold }}>Package Excludes</p>
                    <ul className="space-y-1 text-[9.5px] font-bold" style={{ color: currentTheme.textMuted }}>
                      {(exclusions.length > 0 ? exclusions : ['Interstate Tax Charges (IF Any)', 'Any Airfare / Train Fare', 'Boating Charges', 'Travel Insurance', 'Monument Entrance Fees, Guide charges']).map((item, idx) => (
                        <li key={idx} className="flex gap-1.5 items-start"><X size={9} className="text-rose-600 mt-0.5 shrink-0" /> <span>{item}</span></li>
                      ))}
                    </ul>
                  </div>
                  <div style={{ backgroundColor: currentTheme.cardBg, border: currentTheme.cardBorder }} className="p-4 rounded-xl space-y-2">
                    <p className="text-[10px] font-black uppercase tracking-wider border-b pb-1.5 mb-1" style={{ borderColor: currentTheme.dividerColor, color: currentTheme.accentGold }}>Payment Policy</p>
                    <ul className="space-y-1 text-[9.5px] font-bold list-disc pl-3" style={{ color: currentTheme.textMuted }}>
                      {q.status === 'confirmed' || q.status === 'paid' || q.status === 'advance_paid' ? (
                        <>
                          <li className="text-emerald-700 font-extrabold">✅ Advance Payment of ₹{inr(q.advancePaid || advance)} Received &amp; Verified</li>
                          <li>Net Balance of ₹{inr(Math.max(0, grand - (q.advancePaid || advance)))} payable upon guest pickup on arrival date</li>
                        </>
                      ) : (
                        <>
                          <li>Minimum {q?.manualAdvanceOverride ? `₹${inr(advance)}` : `${advancePercent}%`} Advance Deposit required to confirm booking</li>
                          <li>Estimated Net Balance of ₹{inr(Math.max(0, grand - advance))} payable upon guest pickup on arrival date</li>
                        </>
                      )}
                      <li>Picnic/Marriage Duty: Total cleared before 1 day of Arrival date</li>
                    </ul>
                  </div>
                </div>

                {/* Optional Distance Limit & Rental Location Calculation Terms */}
                {(q.kmLimit || q.extraKmRate || q.rentalLocationNote) && (
                  <div
                    style={{ backgroundColor: currentTheme.cardBg, border: currentTheme.cardBorder }}
                    className="p-3.5 rounded-xl space-y-2 border shadow-2xs"
                  >
                    <p className="text-[10px] font-black uppercase tracking-wider border-b pb-1.5 flex items-center justify-between" style={{ borderColor: currentTheme.dividerColor, color: currentTheme.accentGold }}>
                      <span className="flex items-center gap-1.5 font-bold">🛣️ Distance Limit &amp; Rental Location Calculation Terms</span>
                      <span className="text-[8px] font-extrabold uppercase px-2 py-0.5 rounded bg-amber-500/10 text-amber-500">Vehicle Terms</span>
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-[9.5px] font-semibold">
                      {q.kmLimit && (
                        <div className="p-2 rounded-lg border" style={{ borderColor: currentTheme.dividerColor, backgroundColor: currentTheme.isDark ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.02)' }}>
                          <span className="text-[8px] font-extrabold uppercase tracking-wider block" style={{ color: currentTheme.accentGold }}>Trip Distance Limit</span>
                          <span className="font-black text-[10.5px]" style={{ color: currentTheme.textMain }}>Limit: {q.kmLimit}</span>
                        </div>
                      )}
                      {q.extraKmRate && (
                        <div className="p-2 rounded-lg border" style={{ borderColor: currentTheme.dividerColor, backgroundColor: currentTheme.isDark ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.02)' }}>
                          <span className="text-[8px] font-extrabold uppercase tracking-wider block" style={{ color: currentTheme.accentGold }}>Extra Charge (Per Km / Hr)</span>
                          <span className="font-black text-[10.5px]" style={{ color: currentTheme.textMain }}>Extra: {q.extraKmRate}</span>
                        </div>
                      )}
                      {q.rentalLocationNote && (
                        <div className="p-2 rounded-lg border" style={{ borderColor: currentTheme.dividerColor, backgroundColor: currentTheme.isDark ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.02)' }}>
                          <span className="text-[8px] font-extrabold uppercase tracking-wider block" style={{ color: currentTheme.accentGold }}>Rental Location Calculation</span>
                          <span className="font-black text-[10px]" style={{ color: currentTheme.textMain }}>{q.rentalLocationNote}</span>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Advanced Payout Milestone Breakdown Panel */}
                <div className="grid grid-cols-3 gap-3">
                  <div className="border rounded-xl p-3 flex flex-col justify-between" style={{ backgroundColor: currentTheme.isDark ? 'rgba(16,185,129,0.06)' : 'rgba(16,185,129,0.03)', borderColor: currentTheme.isDark ? 'rgba(16,185,129,0.15)' : 'rgba(16,185,129,0.1)' }}>
                    <div>
                      <div className="flex items-center gap-1.5 mb-1">
                        <span className="w-4 h-4 rounded-full bg-emerald-500/20 text-emerald-600 flex items-center justify-center text-[10px]">💳</span>
                        <span className="text-[8.5px] font-black uppercase tracking-wider" style={{ color: currentTheme.isDark ? '#34d399' : '#047857' }}>Milestone 1 (Deposit)</span>
                      </div>
                      <p className="text-[13px] font-black mt-1" style={{ color: currentTheme.textMain }}>₹{inr(q.advancePaid || advance)}</p>
                    </div>
                    <span className="text-[9px] font-extrabold px-2 py-0.5 rounded mt-2.5 text-center block" style={{ backgroundColor: isConfirmed ? (currentTheme.isDark ? 'rgba(16,185,129,0.25)' : '#d1fae5') : (currentTheme.isDark ? 'rgba(16,185,129,0.15)' : 'rgba(16,185,129,0.08)'), color: isConfirmed ? '#047857' : (currentTheme.isDark ? '#34d399' : '#047857') }}>
                      {isConfirmed ? `✓ RECEIVED via ${q.paymentMode || 'Official Gateway'}` : q?.manualAdvanceOverride ? 'Custom Deposit (Due to Confirm)' : `${advancePercent}% Advance (Due to Confirm)`}
                    </span>
                  </div>
                  <div className="border rounded-xl p-3 flex flex-col justify-between" style={{ backgroundColor: currentTheme.isDark ? 'rgba(59,130,246,0.06)' : 'rgba(59,130,246,0.03)', borderColor: currentTheme.isDark ? 'rgba(59,130,246,0.15)' : 'rgba(59,130,246,0.1)' }}>
                    <div>
                      <div className="flex items-center gap-1.5 mb-1">
                        <span className="w-4 h-4 rounded-full bg-blue-500/20 text-blue-600 flex items-center justify-center text-[10px]">🚗</span>
                        <span className="text-[8.5px] font-black uppercase tracking-wider" style={{ color: currentTheme.isDark ? '#60a5fa' : '#1d4ed8' }}>Milestone 2 (Arrival)</span>
                      </div>
                      <p className="text-[13px] font-black mt-1" style={{ color: currentTheme.textMain }}>₹{inr(Math.max(grand - (q?.advancePaid || advance), 0))}</p>
                    </div>
                    <span className="text-[9px] font-extrabold px-2 py-0.5 rounded mt-2.5 text-center block" style={{ backgroundColor: currentTheme.isDark ? 'rgba(59,130,246,0.15)' : 'rgba(59,130,246,0.08)', color: currentTheme.isDark ? '#60a5fa' : '#1d4ed8' }}>
                      {q?.manualAdvanceOverride ? 'Remaining Balance (Due on Arrival)' : `${Math.max(100 - advancePercent, 0)}% Balance (Due on Arrival)`}
                    </span>
                  </div>
                  <div className="border rounded-xl p-3 flex flex-col justify-between" style={{ backgroundColor: currentTheme.isDark ? 'rgba(213,178,126,0.06)' : 'rgba(194,154,67,0.03)', borderColor: currentTheme.isDark ? 'rgba(213,178,126,0.15)' : 'rgba(194,154,67,0.1)' }}>
                    <div>
                      <div className="flex items-center gap-1.5 mb-1">
                        <span className="w-4 h-4 rounded-full bg-amber-500/20 text-amber-600 flex items-center justify-center text-[10px]">👑</span>
                        <span className="text-[8.5px] font-black uppercase tracking-wider" style={{ color: currentTheme.textMuted }}>Total Package</span>
                      </div>
                      <p className="text-[13px] font-black mt-1" style={{ color: currentTheme.textMain }}>₹{inr(grand || 18900)}</p>
                    </div>
                    <span className="text-[9px] font-extrabold px-2 py-0.5 rounded mt-2.5 text-center block" style={{ backgroundColor: currentTheme.isDark ? 'rgba(213,178,126,0.15)' : 'rgba(194,154,67,0.08)', color: currentTheme.accentGold }}>
                      All-Inclusive Net Payable
                    </span>
                  </div>
                </div>

                {/* Payment instruction note */}
                <div 
                  style={{ 
                    backgroundColor: '#fffbeb', 
                    borderColor: '#f59e0b',
                    color: '#78350f'
                  }}
                  className="border-2 rounded-xl p-4 text-center space-y-1.5 shadow-xs"
                >
                  <p style={{ color: '#92400e' }} className="text-[11px] font-black uppercase tracking-wider flex items-center justify-center gap-1.5">
                    <span>⚠️</span> Official Payment Policy — Our Dream Trip - Holidays &amp; Tours
                  </p>
                  <p style={{ color: '#78350f' }} className="text-[12px] font-extrabold leading-relaxed">
                    All payments must be made only in favour of <span style={{ color: '#451a03' }} className="underline font-black">Our Dream Trip TOUR &amp; TRAVELS</span> through authorised company payment modes. Direct cash payments to drivers or vehicle staff are strictly non-permitted.
                  </p>
                </div>

              </div>

              {/* Footer strip */}
              <div className="flex items-center justify-between border-t pt-3 text-[10px] font-semibold uppercase tracking-wider" style={{ borderColor: currentTheme.dividerColor, color: currentTheme.textMuted }}>
                <span>{brandConfig.footerText}</span>
                <span>Page {2 + itineraryPages.length} of {totalPages}</span>
              </div>
            </div>

            {/* ════════════════════════════════════════════════════════════════════════════
           👑 PAGE 4: Bank Settlement, Policies & Footnote Credentials (1130px)
           ════════════════════════════════════════════════════════════════════════════ */}
            <div
              style={{ background: currentTheme.bodyBg, color: currentTheme.textMain, border: currentTheme.cardBorder }}
              className="pdf-page-box pdf-page-3 w-[800px] h-[1130px] mx-auto p-11 flex flex-col justify-between relative overflow-hidden shadow-2xl print:shadow-none print:border-none"
            >
              {/* Accent top strip */}
              <div className="absolute top-0 left-0 right-0 h-[7px]" style={{ backgroundColor: currentTheme.accentGold }} />

              {/* Page header */}
              <div className="flex items-center justify-between border-b pb-3 mt-4" style={{ borderColor: currentTheme.dividerColor }}>
                <div className="flex items-center gap-2">
                  <img src={brandConfig.logo} alt={brandConfig.name} className="w-10 h-10 object-contain" />
                  <div>
                    <p className="font-black text-[11px] uppercase tracking-wider leading-none" style={{ color: currentTheme.accentGold }}>{brandConfig.name}</p>
                    <p className="text-[8px] font-extrabold uppercase mt-0.5 leading-none" style={{ color: currentTheme.textMuted }}>
                      0{totalPages} / Settlements &amp; Accreditations
                    </p>
                  </div>
                </div>
                <div className="text-right flex flex-col">
                  <span className="text-[9.5px] font-black uppercase tracking-wider px-3.5 py-1.5 rounded-md border" style={{ color: currentTheme.accentGold, borderColor: currentTheme.dividerColor, backgroundColor: currentTheme.isDark ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.03)' }}>
                    Terms &amp; Sign-off
                  </span>
                </div>
              </div>

              <div className="flex-1 flex flex-col justify-between py-2 space-y-3">

                {/* Bank Transfer Details & QR Code Side-by-Side */}
                <div className="grid grid-cols-12 gap-4">
                  <div className="col-span-7 space-y-2">
                    <p className="text-[10px] font-black uppercase tracking-widest" style={{ color: currentTheme.accentGold }}>Corporate Banking Credentials</p>

                    {/* 2 Bank grid */}
                    <div className="grid grid-cols-2 gap-2.5">
                      {/* UCO Bank */}
                      <div className="p-3 rounded-xl text-[9.5px] font-semibold space-y-1 relative border shadow-xs" style={{ backgroundColor: currentTheme.cardBg, borderColor: currentTheme.accentGold }}>
                        <div className="flex items-center justify-between border-b pb-1 mb-1.5" style={{ borderColor: currentTheme.dividerColor }}>
                          <p className="font-extrabold uppercase flex items-center gap-1 text-[10px]" style={{ color: currentTheme.accentGold }}>
                            🏦 UCO Bank
                          </p>
                        </div>
                        <p style={{ color: currentTheme.textMuted }}>Name: <span style={{ color: currentTheme.textMain }} className="font-bold">Our Dream Trip</span></p>
                        <p style={{ color: currentTheme.textMuted }}>A/C: <span style={{ color: currentTheme.textMain }} className="font-mono font-bold text-[10.5px]">20740210001875</span></p>
                        <p style={{ color: currentTheme.textMuted }}>IFSC: <span style={{ color: currentTheme.textMain }} className="font-mono font-bold text-[10.5px]">UCBA0002074</span></p>
                        <p style={{ color: currentTheme.textMuted }}>Branch: <span style={{ color: currentTheme.textMain }} className="font-bold">Unit-V, BBSR, Odisha</span></p>
                      </div>

                      {/* State Bank of India */}
                      <div className="p-3 rounded-xl text-[9.5px] font-semibold space-y-1 border shadow-xs" style={{ backgroundColor: currentTheme.cardBg, border: currentTheme.cardBorder }}>
                        <div className="flex items-center justify-between border-b pb-1 mb-1.5" style={{ borderColor: currentTheme.dividerColor }}>
                          <p className="font-extrabold uppercase flex items-center gap-1 text-[10px]" style={{ color: currentTheme.accentGold }}>🏦 State Bank of India</p>
                        </div>
                        <p style={{ color: currentTheme.textMuted }}>Name: <span style={{ color: currentTheme.textMain }} className="font-bold">Our Dream Trip</span></p>
                        <p style={{ color: currentTheme.textMuted }}>A/C: <span style={{ color: currentTheme.textMain }} className="font-mono font-bold text-[10.5px]">38346097190</span></p>
                        <p style={{ color: currentTheme.textMuted }}>IFSC: <span style={{ color: currentTheme.textMain }} className="font-mono font-bold text-[10.5px]">SBIN0007188</span></p>
                        <p style={{ color: currentTheme.textMuted }}>Branch: <span style={{ color: currentTheme.textMain }} className="font-bold">Rajpath Marg, BBSR, Odisha</span></p>
                      </div>
                    </div>
                  </div>

                  <div className="col-span-5 space-y-2">
                    <p className="text-[10px] font-black uppercase tracking-widest text-right" style={{ color: currentTheme.accentGold }}>Official UPI Scan &amp; Pay</p>
                    <div
                      style={{ backgroundColor: currentTheme.cardBg, border: '2px solid #D4AF37', boxShadow: currentTheme.shadowStyle }}
                      className="rounded-2xl p-3 flex items-center gap-3.5 shadow-md bg-gradient-to-r from-amber-500/5 to-emerald-500/5"
                    >
                      <div className="p-1 rounded-xl bg-white border-2 border-amber-500 shadow-md shrink-0">
                        <img src="/QR CODE.jpeg" alt="Our Dream Trip QR Scan Code" className="w-20 h-20 object-contain rounded-lg" crossOrigin="anonymous" />
                      </div>
                      <div className="leading-snug text-[10px] font-semibold space-y-0.5" style={{ color: currentTheme.textMuted }}>
                        <p className="text-[10px] font-black uppercase tracking-wider" style={{ color: currentTheme.accentGold }}>GPay / PhonePe / Paytm</p>
                        <p className="text-[12px] font-black text-emerald-600 font-mono my-0.5">₹{inr(advance)}</p>
                        <button
                          type="button"
                          onClick={() => {
                            navigator.clipboard.writeText('7790008877@ybl');
                            toast.success('UPI ID (7790008877@ybl) copied to clipboard!');
                          }}
                          title="Click to copy UPI ID"
                          className="font-mono font-black text-amber-950 dark:text-amber-950 text-[11px] bg-amber-300 hover:bg-amber-400 border border-amber-500 px-2.5 py-1 rounded-lg shadow-xs inline-flex items-center gap-1.5 cursor-pointer transition-all active:scale-95 group print:border-none"
                        >
                          <span>7790008877@ybl</span>
                          <Copy size={11} className="text-amber-900 group-hover:scale-110 transition-transform print:hidden" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Payment Terms & Guidelines Suite - 3 Equal Columns */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 items-stretch">
                  {/* Card 1: Important Payment Terms */}
                  <div
                    style={{ backgroundColor: currentTheme.cardBg, border: currentTheme.cardBorder, boxShadow: currentTheme.shadowStyle }}
                    className="rounded-xl p-3.5 text-[9.5px] font-semibold flex flex-col justify-between"
                  >
                    <div className="space-y-2">
                      <p className="font-extrabold uppercase text-[10px] border-b pb-1 flex items-center gap-1.5" style={{ borderColor: currentTheme.dividerColor, color: currentTheme.accentGold }}>
                        💳 Important Payment Terms
                      </p>
                      <ul className="space-y-1.5 list-disc pl-3" style={{ color: currentTheme.textMuted }}>
                        <li><strong className="text-red-600 font-bold">No Cash:</strong> No cash transactions are permitted under any circumstances.</li>
                        <li><strong className="text-amber-600 font-bold">Staff Pay Prohibited:</strong> Direct payments to drivers, helpers, or vehicle staff are strictly prohibited.</li>
                        <li><strong className="text-emerald-600 font-bold">Official Account:</strong> Payments are valid only when credited to the Company's official bank account or UPI.</li>
                        <li><strong className="text-slate-600 font-bold">Customer Risk:</strong> Cash/direct driver payments are at customer's own risk; Company holds no liability.</li>
                        <li><strong className="text-indigo-600 font-bold">Invoice Ref:</strong> Kindly mention the Invoice Number / Booking Reference when making payment.</li>
                      </ul>
                    </div>
                  </div>

                  {/* Card 2: General Guidelines & Terms */}
                  <div
                    style={{ backgroundColor: currentTheme.cardBg, border: currentTheme.cardBorder, boxShadow: currentTheme.shadowStyle }}
                    className="rounded-xl p-3.5 text-[9.5px] font-semibold space-y-1.5 flex flex-col justify-between"
                  >
                    <div className="space-y-1.5">
                      <p className="font-extrabold uppercase text-[10px] border-b pb-1 flex items-center gap-1.5" style={{ borderColor: currentTheme.dividerColor, color: currentTheme.accentGold }}>
                        📌 General Guidelines &amp; Terms
                      </p>
                      <ul className="space-y-1 list-disc pl-3" style={{ color: currentTheme.textMuted }}>
                        <li><strong>Hotel Schedule:</strong> Check-in 11:00 AM &amp; Check-out 08:00 AM at Puri (Early check-in/out subject to availability or prior 1-day reservation).</li>
                        <li><strong>Vehicle Duty:</strong> 12 Hours per day disposal basis. Standing A/C is strictly prohibited while parked; standing A/C is extra chargeable.</li>
                        <li><strong>Private Fleet:</strong> Entire vehicle is dedicated exclusively for your family (not a shared vehicle).</li>
                        <li><strong>Closed Days:</strong> Nandankanan Zoo, Tribal Museum &amp; State Govt. Museums remain CLOSED on Mondays.</li>
                        <li><strong>Temple Expenses:</strong> Buying Lucky Stones, VIP Darshan, Annadana &amp; Priest offerings are solely guest's responsibility.</li>
                        <li><strong>Unused Services:</strong> Non-refundable after booking confirmation. Fuel surcharge increases subject to rate adjustment.</li>
                      </ul>
                    </div>
                  </div>

                  {/* Card 3: Cancellation & Refund Schedule */}
                  <div
                    style={{ backgroundColor: currentTheme.cardBg, border: currentTheme.cardBorder, boxShadow: currentTheme.shadowStyle }}
                    className="rounded-xl p-3.5 text-[9.5px] font-semibold flex flex-col justify-between space-y-2"
                  >
                    <div>
                      <p className="font-extrabold uppercase text-[10px] border-b pb-1 flex items-center gap-1.5" style={{ borderColor: currentTheme.dividerColor, color: currentTheme.accentGold }}>
                        📅 Cancellation &amp; Refund Schedule
                      </p>
                      <div className="space-y-1 text-[9px] mt-2">
                        <div className="flex justify-between p-1 rounded bg-amber-500/5 border border-amber-500/10">
                          <span>🗓️ 45 Days prior to arrival:</span>
                          <span className="font-black text-amber-600">30% Deduction</span>
                        </div>
                        <div className="flex justify-between p-1 rounded bg-amber-500/5 border border-amber-500/10">
                          <span>🗓️ 30 Days prior to arrival:</span>
                          <span className="font-black text-amber-600">45% Deduction</span>
                        </div>
                        <div className="flex justify-between p-1 rounded bg-amber-500/5 border border-amber-500/10">
                          <span>🗓️ 15 Days prior to arrival:</span>
                          <span className="font-black text-amber-600">60% Deduction</span>
                        </div>
                        <div className="flex justify-between p-1 rounded bg-amber-500/5 border border-amber-500/10">
                          <span>🗓️ 07 Days prior to arrival:</span>
                          <span className="font-black text-amber-600">75% Deduction</span>
                        </div>
                        <div className="flex justify-between p-1 rounded bg-red-500/10 border border-red-500/20 text-red-600 font-bold">
                          <span>⛔ 03 Days prior to arrival:</span>
                          <span className="font-black">100% Deduction (No Refund)</span>
                        </div>
                      </div>
                    </div>
                    <p className="text-[8.5px] italic text-slate-400 border-t pt-1" style={{ borderColor: currentTheme.dividerColor }}>
                      Cancellation notices must be submitted in writing. Disputes subject to Bhubaneswar jurisdiction.
                    </p>
                  </div>
                </div>

                {/* Feedback & Escalation Banner */}
                <div className="flex flex-col justify-center items-center text-center p-3 rounded-xl border border-dashed" style={{ borderColor: `${currentTheme.accentGold}60`, backgroundColor: currentTheme.isDark ? 'rgba(255,255,255,0.02)' : `${currentTheme.accentGold}08` }}>
                  <p className="text-[10px] font-black uppercase tracking-wider" style={{ color: currentTheme.textMain }}>Feedback &amp; Escalation</p>
                  <p className="text-[9px] font-bold mt-0.5" style={{ color: currentTheme.textMuted }}>Direct GM Helpline: <span className="font-black text-[11px] text-amber-600 ml-1">+91 77900 08877</span></p>
                  <p className="text-[8.5px] mt-0.5" style={{ color: currentTheme.textMuted }}>We value your feedback!</p>
                </div>

                {/* Signature Area & Official Endorsement Block */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 border-t pt-3.5 items-center" style={{ borderColor: currentTheme.dividerColor }}>
                  <div className="flex items-center gap-3">
                    <div className="relative shrink-0">
                      <img 
                        src={rep.avatarUrl} 
                        alt={rep.name}
                        crossOrigin="anonymous" 
                        className="w-14 h-14 rounded-2xl object-cover shadow-md"
                        style={{ border: `2px solid ${currentTheme.accentGold}` }}
                      />
                      <span className="absolute -bottom-1 -right-1 w-4 h-4 bg-emerald-500 rounded-full ring-2 ring-white flex items-center justify-center text-[9px] text-white font-bold">
                        ✓
                      </span>
                    </div>

                    <div className="space-y-0.5 text-[10px] font-semibold" style={{ color: currentTheme.textMuted }}>
                      <p className="font-black text-[9.5px] uppercase tracking-wider text-slate-400">Thanks &amp; Regards,</p>
                      <p className="font-black text-[13px] leading-tight" style={{ color: currentTheme.accentGold }}>{rep.name}</p>
                      <p className="font-extrabold text-[10px]" style={{ color: currentTheme.textMain }}>{rep.title} • Our Dream Trip</p>
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 pt-0.5 text-[9.5px]">
                        <a href={`tel:${rep.phone.replace(/[^0-9+]/g, '')}`} className="font-bold hover:underline" style={{ color: currentTheme.textMain }}>📞 {rep.phone}</a>
                        <span>•</span>
                        <a href={`https://wa.me/${rep.whatsapp.replace(/[^0-9]/g, '')}`} target="_blank" rel="noreferrer" className="font-bold text-emerald-600 hover:underline">💬 WhatsApp</a>
                        <span>•</span>
                        <span className="font-bold text-slate-500">{rep.email}</span>
                      </div>
                      <p className="text-[8.5px] font-mono font-bold text-amber-600/90 pt-0.5">Official Executive ID: {rep.licNo}</p>
                    </div>
                  </div>

                  <div className="text-right flex flex-col items-end space-y-1">
                    <div className="flex items-center gap-2.5 px-3.5 py-2 rounded-2xl border border-dashed" style={{ borderColor: `${currentTheme.accentGold}60`, backgroundColor: currentTheme.isDark ? 'rgba(255,255,255,0.02)' : `${currentTheme.accentGold}08` }}>
                      <img 
                        src="/images/logo.png" 
                        alt="Our Dream Trip Official Seal" 
                        className="w-10 h-10 object-contain rounded-full ring-1 ring-amber-400/50 p-0.5 bg-white/40 shrink-0"
                        crossOrigin="anonymous"
                      />
                      <div className="text-right">
                        <p style={{ fontFamily: "'Great Vibes', cursive", color: currentTheme.accentGold }} className="text-2xl font-signature leading-none">Our Dream Trip</p>
                        <div className="mt-0.5 flex items-center justify-end gap-1 text-[8px] font-black uppercase tracking-wider text-emerald-700">
                          <span>🛡️</span> Digitally Certified &amp; Endorsed
                        </div>
                        <p className="text-[7.5px] font-mono text-slate-400">Signatory: {rep.name}</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Legal Footnote Address block & Verified Trust Badges */}
                <div className="rounded-xl p-3.5 space-y-2 border" style={{ backgroundColor: currentTheme.isDark ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.02)', borderColor: currentTheme.dividerColor }}>
                  <div className="flex justify-between items-center text-[9px] font-bold uppercase tracking-wider flex-wrap gap-2" style={{ color: currentTheme.textMuted }}>
                    <span>REGD: DOT/ODISHA/TOUR/2016-8941</span>
                    <span>WEB: www.ourdreamtrip.com</span>
                    <span>HELPLINE: +91 77900 08877</span>
                    <span className="text-amber-500 font-extrabold">Accounts: ourdreamtrip1@gmail.com</span>
                  </div>
                  <div className="h-px my-1" style={{ backgroundColor: currentTheme.dividerColor }} />
                  <div className="text-[9px] leading-tight space-y-1 text-center font-bold" style={{ color: currentTheme.textMuted }}>
                    <p><span className="font-black" style={{ color: currentTheme.textMain }}>Head Office:</span> 1850, Jaishpatna, Plot No. 478, Near Paat Sahanipur Toll Plaza, ଜଇଶିପାଟଣା, Patasahanipur, Odisha 752104</p>
                    <p className="text-[9.5px] font-extrabold tracking-wide uppercase mt-1" style={{ color: currentTheme.accentGold }}>
                      Our Dream Trip - Holidays &amp; Tours — Crafting Memorable Travel Experiences Across Odisha &amp; Incredible India
                    </p>
                    <p className="text-[8.5px] font-medium text-slate-500">
                      24/7 Premium Fleet Services • Customized Tour Itineraries • Verified Odisha DMC Travel Partner
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center justify-center gap-3 pt-1.5">
                    <img src="/images/logo.png" alt="Our Dream Trip Logo" className="h-7 w-auto object-contain rounded" crossOrigin="anonymous" />
                    {[
                      '🏛️ Govt. Regd. DMC',
                      '🚗 Sanitized AC Fleet',
                      '🏨 Verified Stays',
                      '📞 24×7 Concierge'
                    ].map((badge, idx) => (
                      <span
                        key={idx}
                        className="px-2.5 py-1 rounded-full text-[8px] font-extrabold uppercase tracking-wider border"
                        style={{
                          borderColor: currentTheme.dividerColor,
                          color: currentTheme.textMain,
                          backgroundColor: currentTheme.isDark ? 'rgba(255,255,255,0.06)' : '#ffffff'
                        }}
                      >
                        {badge}
                      </span>
                    ))}
                  </div>
                </div>

              </div>

              {/* Footer strip */}
              <div className="flex items-center justify-between border-t pt-3 text-[10px] font-semibold uppercase tracking-wider" style={{ borderColor: currentTheme.dividerColor, color: currentTheme.textMuted }}>
                <span>Our Dream Trip - Holidays &amp; Tours | Reference: {q.id}</span>
                <span>Page {totalPages} of {totalPages}</span>
              </div>
            </div>

            <style>{`
          @import url('https://fonts.googleapis.com/css2?family=Great+Vibes&family=Playfair+Display:ital,wght@0,400..900;1,400..900&family=Outfit:wght@300;400;500;600;700;800;900&display=swap');
          
          .font-signature {
            font-family: 'Great Vibes', cursive !important;
          }

          .font-serif-luxury {
            font-family: 'Playfair Display', Georgia, serif !important;
          }

          @keyframes fadeInUp {
            from {
              opacity: 0;
              transform: translateY(12px);
            }
            to {
              opacity: 1;
              transform: translateY(0);
            }
          }
          .animate-fade-in-up {
            animation: fadeInUp 0.5s cubic-bezier(0.16, 1, 0.3, 1) forwards;
          }

          @media print {
            .print\\:hidden { display: none !important; }
            body { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
          }
        `}</style>
          </div>
        </div>
      </main>

      {/* ── Interactive Contact Verification & PDF Dispatch Modal ── */}
      {sendDispatchModal.isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fade-in print:hidden">
          <div className="bg-slate-900 border border-slate-800 text-slate-100 rounded-3xl max-w-lg w-full p-6 shadow-2xl space-y-5 relative">
            <button
              type="button"
              onClick={() => setSendDispatchModal(prev => ({ ...prev, isOpen: false }))}
              className="absolute top-5 right-5 text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 p-1.5 rounded-full transition-all"
            >
              <X size={16} />
            </button>

            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="p-2 bg-emerald-500/20 text-emerald-400 rounded-xl">
                  <Send size={18} />
                </span>
                <div>
                  <h3 className="text-base font-black text-white">Dispatch Quotation PDF</h3>
                  <p className="text-xs text-slate-400">Verify recipient contact details before sending</p>
                </div>
              </div>
            </div>

            <div className="space-y-4 bg-slate-950/60 p-4 rounded-2xl border border-slate-800/80 text-xs">
              {/* Recipient Name */}
              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase tracking-wider text-slate-400 block">Recipient Guest / Company Name *</label>
                <input
                  type="text"
                  value={sendDispatchModal.guestName}
                  onChange={e => setSendDispatchModal(prev => ({ ...prev, guestName: e.target.value }))}
                  placeholder="e.g. Pabitra Technology"
                  className="w-full px-3.5 py-2.5 bg-slate-900 border border-slate-700 rounded-xl font-bold text-slate-100 focus:outline-none focus:border-amber-400"
                />
              </div>

              {/* Recipient Email Address */}
              <div className="space-y-1">
                <div className="flex justify-between items-center flex-wrap gap-1">
                  <label className="text-[10px] font-black uppercase tracking-wider text-slate-400 block">Recipient Email Address *</label>
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <button
                      type="button"
                      onClick={() => setSendDispatchModal(prev => ({
                        ...prev,
                        guestEmail: GST_ACCOUNT_EMAIL,
                        guestName: `${q?.guestName || 'Valued Guest'} [GST Accounts Filing]`,
                        updateDatabase: false
                      }))}
                      className="text-[9px] font-black text-amber-300 hover:text-amber-200 bg-amber-950/80 px-2 py-0.5 rounded-lg border border-amber-500/50 flex items-center gap-1 transition-all cursor-pointer shadow-xs"
                      title="Quick-fill official GST accounts email"
                    >
                      🏛️ Use GST Email ({GST_ACCOUNT_EMAIL})
                    </button>
                    {sendDispatchModal.guestEmail !== fixEmailTypo(sendDispatchModal.guestEmail) && (
                      <button
                        type="button"
                        onClick={() => setSendDispatchModal(prev => ({ ...prev, guestEmail: fixEmailTypo(prev.guestEmail) }))}
                        className="text-[9.5px] font-extrabold text-amber-400 hover:underline bg-amber-950/60 px-2 py-0.5 rounded border border-amber-500/40"
                      >
                        💡 Fix domain: Use {fixEmailTypo(sendDispatchModal.guestEmail)}
                      </button>
                    )}
                  </div>
                </div>
                <input
                  type="email"
                  value={sendDispatchModal.guestEmail}
                  onChange={e => setSendDispatchModal(prev => ({ ...prev, guestEmail: e.target.value }))}
                  placeholder="e.g. pabitra@example.com"
                  className="w-full px-3.5 py-2.5 bg-slate-900 border border-slate-700 rounded-xl font-bold text-slate-100 focus:outline-none focus:border-amber-400 font-mono"
                />
                {sendDispatchModal.guestEmail.toLowerCase() === GST_ACCOUNT_EMAIL.toLowerCase() && (
                  <p className="text-[10px] text-amber-300 font-bold bg-amber-950/60 p-2 rounded-xl border border-amber-500/40 flex items-center gap-1.5">
                    🏛️ <strong>GST Invoicing Mode:</strong> Quotation will be emailed directly to {GST_ACCOUNT_EMAIL} for official GST addition and invoice preparation. Customer profile won't be modified.
                  </p>
                )}
                {sendDispatchModal.guestEmail.includes('gmil') && (
                  <p className="text-[9.5px] text-amber-400 font-bold">⚠️ Warning: Email domain appears misspelled (gmil.com). Click the fix button above.</p>
                )}
              </div>

              {/* Recipient WhatsApp Phone Number */}
              <div className="space-y-1">
                <div className="flex justify-between items-center">
                  <label className="text-[10px] font-black uppercase tracking-wider text-slate-400 block">WhatsApp Phone Number *</label>
                  <span className={`text-[9px] font-extrabold px-2 py-0.5 rounded uppercase ${
                    formatPhoneForWhatsApp(sendDispatchModal.guestPhone).length >= 12
                      ? 'bg-emerald-950 text-emerald-300 border border-emerald-500/40'
                      : 'bg-rose-950 text-rose-300 border border-rose-500/40'
                  }`}>
                    {formatPhoneForWhatsApp(sendDispatchModal.guestPhone).length >= 12 ? '✓ Valid WhatsApp' : '⚠️ 10 Digits Required'}
                  </span>
                </div>
                <input
                  type="text"
                  value={sendDispatchModal.guestPhone}
                  onChange={e => setSendDispatchModal(prev => ({ ...prev, guestPhone: e.target.value }))}
                  placeholder="e.g. 9876543210"
                  className="w-full px-3.5 py-2.5 bg-slate-900 border border-slate-700 rounded-xl font-bold text-slate-100 focus:outline-none focus:border-amber-400 font-mono"
                />
              </div>

              {/* Toggles */}
              <div className="space-y-2 pt-2 border-t border-slate-800">
                <label className="flex items-center gap-2 text-slate-300 font-bold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={sendDispatchModal.sendEmail}
                    onChange={e => setSendDispatchModal(prev => ({ ...prev, sendEmail: e.target.checked }))}
                    className="w-4 h-4 text-emerald-500 rounded bg-slate-900 border-slate-700 focus:ring-emerald-500"
                  />
                  <span>Send PDF attachment via Official Email</span>
                </label>
                <label className="flex items-center gap-2 text-slate-300 font-bold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={sendDispatchModal.sendWhatsApp}
                    onChange={e => setSendDispatchModal(prev => ({ ...prev, sendWhatsApp: e.target.checked }))}
                    className="w-4 h-4 text-emerald-500 rounded bg-slate-900 border-slate-700 focus:ring-emerald-500"
                  />
                  <span>Open &amp; share via WhatsApp</span>
                </label>
                <label className="flex items-center gap-2 text-amber-300 font-bold cursor-pointer pt-1">
                  <input
                    type="checkbox"
                    checked={sendDispatchModal.updateDatabase}
                    onChange={e => setSendDispatchModal(prev => ({ ...prev, updateDatabase: e.target.checked }))}
                    className="w-4 h-4 text-amber-500 rounded bg-slate-900 border-slate-700 focus:ring-amber-500"
                  />
                  <span>Save updated email &amp; phone to quotation record</span>
                </label>
              </div>
            </div>

            {/* Modal Actions */}
            <div className="flex items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => setSendDispatchModal(prev => ({ ...prev, isOpen: false }))}
                className="flex-1 py-3 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl font-bold transition-all text-xs"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmSendDispatch}
                disabled={sending}
                className="flex-1 py-3 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white rounded-xl font-black transition-all text-xs shadow-lg shadow-emerald-600/20 active:scale-95 flex items-center justify-center gap-1.5"
              >
                {sending ? <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin inline-block" /> : <Send size={14} />}
                <span>{sending ? 'Sending…' : 'Confirm & Dispatch'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default QuotationPreview;
