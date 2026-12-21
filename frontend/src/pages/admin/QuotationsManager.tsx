import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  Search, FileSpreadsheet, Plus, Edit2, Eye, Send, Trash2, X,
  ArrowLeft, User, Phone, Mail, Calendar, MapPin, Building2,
  Shield, Check, CheckCircle, PlusCircle, CircleDollarSign, Info, ChevronDown, Car,
  Maximize2, Pencil, Navigation, RotateCw, UserCheck, Sparkles, Wand2,
  ChevronUp, Copy, Clock
} from 'lucide-react';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import { QuotationItem, Hotel } from './types';
import { destinationsData } from '../../data/destinations';
import { GrammarlyAssistant } from '../../components/GrammarlyAssistant';
import { AiItineraryModal, AiItineraryResult } from '../../components/AiItineraryModal';

export const DEFAULT_INCLUSIONS = [
  '🚗 All Transfers & Sightseeing by Exclusive Personalized AC Vehicle (Entire vehicle dedicated for your family - No shared vehicle)',
  '🎁 On Arrival Welcome Kit: Welcome Flower Bouquet, Lord Jagannath Photo Frame, Soft Drinks, Tissue Paper & Mineral Water Bottles',
  '☕ Daily Complimentary Hotel Breakfast: Available for every paid hotel night stay',
  '⛽ All Driver Allowances, Night Halt Charges, Fuel & Maintenance Charges Included',
  '🛣️ Toll Tax, Parking Charges & State Government Road Permits Included',
  '✈️ Railway Station / Airport Pick-up and Drop Transfers Included',
  '🏢 Hotel Taxes and Applicable Service Charges Included',
  '📍 Kilometer & Hour calculation starts from our rental office location'
];

export const DEFAULT_EXCLUSIONS = [
  '🎟️ Personal Expenses: Monument Entrance Tickets, Boating Charges, & Tour Guide Charges',
  '🧳 Porterage / Luggage Assistance at hotels, airports, and railway stations',
  '🎉 Personal Celebrations: Birthday/Anniversary setups, Tips, Travel Insurance, & Laundry charges',
  '🍷 Liquors, Hard Drinks, Wine, Minibar & Personal Telephone Charges',
  '🎄 Gala Supplements: Mandatory Christmas (24th Dec) & New Year Eve (31st Dec) Meal Supplement Charges',
  '✈️ Airfare / Train Fare and any service not explicitly mentioned in tour inclusions',
  '📜 Interstate Tax Charges (if applicable for out-of-state travel)'
];


interface SearchableDropdownProps {
  value: string;
  onChange: (val: string) => void;
  options: string[];
  placeholder: string;
  icon?: React.ReactNode;
}

const SearchableDropdown: React.FC<SearchableDropdownProps> = ({
  value,
  onChange,
  options,
  placeholder,
  icon
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState(value || '');
  const containerRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    setSearchTerm(value || '');
  }, [value]);

  React.useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const filteredOptions = options.filter(opt =>
    (opt || '').toLowerCase().includes((searchTerm || '').toLowerCase())
  );

  return (
    <div className="relative w-full text-left" ref={containerRef}>
      <div className="relative">
        {icon && <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 z-10">{icon}</div>}
        <input
          type="text"
          placeholder={placeholder}
          value={searchTerm}
          onChange={(e) => {
            setSearchTerm(e.target.value);
            onChange(e.target.value);
            setIsOpen(true);
          }}
          onFocus={() => setIsOpen(true)}
          className={`w-full ${icon ? 'pl-9' : 'px-3'} pr-8 py-2 rounded-xl border border-gray-200 text-xs focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/30 transition-all bg-white text-slate-800 placeholder-gray-400 shadow-sm`}
        />
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 focus:outline-none p-1 rounded-lg"
        >
          <ChevronDown size={14} className={`transform transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
        </button>
      </div>

      {isOpen && (
        <motion.div
          initial={{ opacity: 0, y: 5 }}
          animate={{ opacity: 1, y: 0 }}
          className="absolute z-[100] w-full mt-1 bg-white border border-gray-200 rounded-xl shadow-xl max-h-60 overflow-y-auto"
        >
          {filteredOptions.length > 0 ? (
            filteredOptions.map((opt, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  onChange(opt);
                  setSearchTerm(opt);
                  setIsOpen(false);
                }}
                className="w-full text-left px-4 py-2 hover:bg-orange-50 text-xs text-slate-700 transition-colors font-medium border-b border-gray-50 last:border-b-0 flex items-center justify-between"
              >
                <span>{opt}</span>
                {value === opt && <Check size={12} className="text-orange-500" />}
              </button>
            ))
          ) : (
            <div className="px-4 py-3 text-xs text-gray-400 italic bg-gray-50/50 rounded-xl">
              Keep typing to use custom value.
            </div>
          )}
        </motion.div>
      )}
    </div>
  );
};

const destinationNames = Object.values(destinationsData).map(d => d.title.split(':')[0].trim());
const locationOptions = Array.from(new Set([
  ...destinationNames,
  'Bhubaneswar',
  'Puri',
  'Konark',
  'Chilika',
  'Cuttack',
  'Rourkela',
  'Gopalpur',
  'Sambalpur',
  'Jajpur',
  'Brahmapur',
  'Angul',
  'Balasore',
  'Baripada',
  'Daringbadi',
  'Similipal',
  'Bhitarkanika',
  'Bhubaneswar Airport (BBI)',
  'Bhubaneswar Railway Station',
  'Puri Railway Station',
  'Cuttack Railway Station',
  'Puri Beach',
  'Konark Sun Temple',
  'Satapada Chilika',
  'Barkul Chilika'
]));

/*
const hotelOptions = Array.from(new Set([
  ...hotelsData.map(h => `${h.name}, ${h.location}`),
  ...hotelsData.map(h => h.name)
]));
*/

const fallbackVehicles = [
  'AC Swift Dzire',
  'AC Hyundai Xcent',
  'AC Honda Amaze',
  'AC Toyota Etios',
  'AC Chevrolet Tavera',
  'AC Toyota Innova',
  'AC Toyota Innova Crysta',
  'AC 13 Seater Winger',
  'AC 13 Seater Traveller',
  'AC 17 Seater Traveller',
  'AC 25 Seater Traveller',
  'Urbania 9 Seater',
  'Urbania 12 Seater',
  'Urbania 13 Seater',
  'AC 36 Seater Luxury Bharat Benz',
  'AC 44 Seater Coach',
  'Volvo 45 Seater AC Coach'
];

export const VISUAL_VEHICLES = [
  {
    name: 'AC Swift Dzire',
    capacity: 4,
    description: 'Comfortable sedan for small groups',
    icon: '🚗'
  },
  {
    name: 'AC Maruti Ertiga',
    capacity: 6,
    description: 'Budget SUV for medium families',
    icon: '🚙'
  },
  {
    name: 'AC Toyota Innova Crysta',
    capacity: 7,
    description: 'Premium luxury and supreme ride comfort',
    icon: '✨'
  },
  {
    name: 'Urbania 9 Seater',
    capacity: 9,
    description: 'Ultra-luxurious spacious seating',
    icon: '🚐'
  },
  {
    name: 'AC 13 Seater Traveller',
    capacity: 13,
    description: 'Tempo traveller for group tours',
    icon: '🚍'
  },
  {
    name: 'AC 17 Seater Traveller',
    capacity: 17,
    description: 'Spacious tourer for larger groups',
    icon: '🚌'
  },
  {
    name: 'AC 44 Seater Coach',
    capacity: 44,
    description: 'Heavy duty luxury bus for large events',
    icon: '🚎'
  }
];

export const formatQuotationDateRange = (pickupDateStr?: string, returnDateStr?: string, durationDays: number = 1): string => {
  if (!pickupDateStr) return `${durationDays} Days Tour`;
  try {
    const cleanPickup = pickupDateStr.split(' ')[0];
    const pickupDateObj = new Date(cleanPickup);
    if (isNaN(pickupDateObj.getTime())) return pickupDateStr;

    const options: Intl.DateTimeFormatOptions = { day: '2-digit', month: 'short', year: 'numeric' };
    const startFormatted = pickupDateObj.toLocaleDateString('en-IN', options);

    let endFormatted = '';
    if (returnDateStr) {
      const cleanReturn = returnDateStr.split(' ')[0];
      const returnDateObj = new Date(cleanReturn);
      if (!isNaN(returnDateObj.getTime())) {
        endFormatted = returnDateObj.toLocaleDateString('en-IN', options);
      }
    }

    if (!endFormatted && durationDays > 0) {
      const endDateObj = new Date(pickupDateObj);
      endDateObj.setDate(endDateObj.getDate() + Math.max(0, durationDays - 1));
      endFormatted = endDateObj.toLocaleDateString('en-IN', options);
    }

    if (endFormatted && startFormatted !== endFormatted) {
      return `${startFormatted} ➔ ${endFormatted}`;
    }

    return startFormatted;
  } catch (e) {
    return pickupDateStr;
  }
};

export const getQuotationVehicleNames = (ratesStr?: any): string => {
  if (!ratesStr) return 'Personalized AC Vehicle';
  try {
    const rates = typeof ratesStr === 'string' ? JSON.parse(ratesStr) : ratesStr;
    if (Array.isArray(rates) && rates.length > 0) {
      const names = rates.map((r: any) => r.cabName || r.vehicleName || r.name).filter(Boolean);
      if (names.length > 0) {
        return Array.from(new Set(names)).join(', ');
      }
    }
  } catch (e) {}
  return 'Personalized AC Vehicle';
};

interface QuotationsManagerProps {
  quotations: QuotationItem[];
  token: string | null;
  setQuotations: React.Dispatch<React.SetStateAction<QuotationItem[]>>;
  showQuotationWizard: boolean;
  setShowQuotationWizard: (show: boolean) => void;
  wizardStep: number;
  setWizardStep: (step: number) => void;
  editingQuotation: QuotationItem | null;
  setEditingQuotation: (q: QuotationItem | null) => void;
  quotationForm: any;
  setQuotationForm: React.Dispatch<React.SetStateAction<any>>;
  hotels: Hotel[];
}

export const QuotationsManager: React.FC<QuotationsManagerProps> = ({
  quotations,
  token,
  setQuotations,
  showQuotationWizard,
  setShowQuotationWizard,
  wizardStep: _wizardStep,
  setWizardStep: _setWizardStep,
  editingQuotation,
  setEditingQuotation,
  quotationForm,
  setQuotationForm,
  hotels
}) => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const isBandana = user?.email === 'bandana@gmail.com';
  const isBalaram = user?.email === 'balaram@gmail.com';
  const isBijaylaxmi = user?.email === 'bijaylaxmiroyaljourneytravels@gmail.com';
  const isSubAdmin = user?.role === 'subadmin';

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [clientFilter, setClientFilter] = useState('all');
  const [repFilter, setRepFilter] = useState('all');
  const [sortBy, setSortBy] = useState('newest');
  const [sendingQuotationId, setSendingQuotationId] = useState<string | null>(null);
  const [sendingGstQuotationId, setSendingGstQuotationId] = useState<string | null>(null);

  const [showTrashModal, setShowTrashModal] = useState(false);
  const [trashQuotations, setTrashQuotations] = useState<any[]>([]);
  const [loadingTrash, setLoadingTrash] = useState(false);

  const fetchTrashQuotations = async () => {
    setLoadingTrash(true);
    try {
      const res = await fetch('/api/admin/quotations/trash', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setTrashQuotations(Array.isArray(data) ? data : []);
      }
    } catch (err) {
      console.error('Failed to fetch trash quotations:', err);
    } finally {
      setLoadingTrash(false);
    }
  };

  useEffect(() => {
    fetchTrashQuotations();
  }, []);

  useEffect(() => {
    if (showTrashModal) {
      fetchTrashQuotations();
    }
  }, [showTrashModal]);

  const handleRestoreQuotation = async (id: string) => {
    try {
      const res = await fetch(`/api/admin/quotations/${id}/restore`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!res.ok) throw new Error('Failed to restore quotation');
      toast.success(`♻️ Quotation ${id} restored successfully!`);
      fetchTrashQuotations();
      const qRes = await fetch('/api/admin/quotations', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (qRes.ok) {
        const data = await qRes.json();
        setQuotations(Array.isArray(data) ? data : []);
      }
    } catch (err: any) {
      toast.error(err.message || 'Failed to restore quotation');
    }
  };

  const handlePermanentDeleteQuotation = async (id: string) => {
    if (!window.confirm(`Are you sure you want to PERMANENTLY delete quotation ${id}? This cannot be undone!`)) return;
    try {
      const res = await fetch(`/api/admin/quotations/${id}/permanent`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!res.ok) throw new Error('Failed to permanently delete quotation');
      toast.success(`🗑️ Quotation ${id} permanently deleted.`);
      fetchTrashQuotations();
    } catch (err: any) {
      toast.error(err.message || 'Failed to permanently delete quotation');
    }
  };

  const deleteQuotation = async (id: string) => {
    if (!window.confirm(`Move quotation ${id} to Recycle Bin? It can be restored within 7 days.`)) return;
    try {
      const res = await fetch(`/api/admin/quotations/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        toast.success(`🗑️ Quotation ${id} moved to Recycle Bin (7-day auto purge).`);
        setQuotations(quotations.filter(q => q.id !== id));
        fetchTrashQuotations();
      } else {
        throw new Error();
      }
    } catch (err) {
      toast.error('Failed to move quotation to Recycle Bin');
    }
  };

  interface PaymentInstallment {
    id: string;
    amount: number;
    mode: string;
    ref: string;
    date: string;
    note?: string;
  }

  const [confirmPaymentModal, setConfirmPaymentModal] = useState<{
    isOpen: boolean;
    quotation: any | null;
    totalVal: number;
    status: string;
    installments: PaymentInstallment[];
    newAmount: number | '';
    newMode: string;
    newRef: string;
    newDate: string;
    newNote: string;
  }>({
    isOpen: false,
    quotation: null,
    totalVal: 0,
    status: 'advance_paid',
    installments: [],
    newAmount: '',
    newMode: 'Google Pay (GPay)',
    newRef: '',
    newDate: new Date().toISOString().split('T')[0],
    newNote: ''
  });

  const openPaymentModal = (q: any, totalVal: number, targetStatus?: string) => {
    let existingInstallments: PaymentInstallment[] = [];
    try {
      if (q.paymentHistory) {
        const parsed = typeof q.paymentHistory === 'string' ? JSON.parse(q.paymentHistory) : q.paymentHistory;
        if (Array.isArray(parsed)) existingInstallments = parsed;
      }
    } catch (e) {
      existingInstallments = [];
    }

    // Fallback if no paymentHistory yet but advancePaid exists
    if (existingInstallments.length === 0 && q.advancePaid && Number(q.advancePaid) > 0) {
      existingInstallments = [{
        id: `inst_${Date.now()}`,
        amount: Number(q.advancePaid),
        mode: q.paymentMode || 'Google Pay (GPay)',
        ref: q.paymentRef || 'Initial Advance',
        date: q.paymentDate || (q.createdAt ? q.createdAt.split('T')[0] : new Date().toISOString().split('T')[0]),
        note: 'Initial Advance Payment'
      }];
    }

    const defaultStatus = targetStatus || (q.status === 'draft' ? 'advance_paid' : q.status);
    const alreadyPaid = existingInstallments.reduce((acc, i) => acc + (Number(i.amount) || 0), 0);
    const calcRequiredAdv = q.manualAdvanceOverride !== undefined && q.manualAdvanceOverride !== null && q.manualAdvanceOverride !== '' 
      ? Number(q.manualAdvanceOverride) 
      : Math.round(totalVal * ((q.advancePercent !== undefined ? q.advancePercent : 50) / 100));

    const suggestedAmt = Math.max(0, totalVal - alreadyPaid);

    setConfirmPaymentModal({
      isOpen: true,
      quotation: q,
      totalVal: totalVal,
      status: defaultStatus,
      installments: existingInstallments,
      newAmount: suggestedAmt > 0 ? (alreadyPaid === 0 ? calcRequiredAdv : suggestedAmt) : '',
      newMode: 'Google Pay (GPay)',
      newRef: '',
      newDate: new Date().toISOString().split('T')[0],
      newNote: existingInstallments.length === 0 ? 'First Advance Deposit' : `Advance Installment #${existingInstallments.length + 1}`
    });
  };

  const handleSavePaymentAndConfirm = async () => {
    if (!confirmPaymentModal.quotation) return;
    const qId = confirmPaymentModal.quotation.id;
    const activeToken = token || localStorage.getItem('auth_token');

    let finalInstallments = [...confirmPaymentModal.installments];
    if (confirmPaymentModal.newAmount && Number(confirmPaymentModal.newAmount) > 0) {
      finalInstallments.push({
        id: `inst_${Date.now()}`,
        amount: Number(confirmPaymentModal.newAmount),
        mode: confirmPaymentModal.newMode,
        ref: confirmPaymentModal.newRef || 'Direct Verification',
        date: confirmPaymentModal.newDate || new Date().toISOString().split('T')[0],
        note: confirmPaymentModal.newNote || (finalInstallments.length === 0 ? 'First Advance' : `Advance Installment #${finalInstallments.length + 1}`)
      });
    }

    const totalAdvance = finalInstallments.reduce((acc, i) => acc + (Number(i.amount) || 0), 0);
    const latestInstallment = finalInstallments[finalInstallments.length - 1];
    const latestMode = latestInstallment ? latestInstallment.mode : (confirmPaymentModal.quotation.paymentMode || 'Google Pay (GPay)');
    const latestRef = latestInstallment ? latestInstallment.ref : '';
    const latestDate = latestInstallment ? latestInstallment.date : new Date().toISOString().split('T')[0];

    try {
      const res = await fetch(`/api/admin/quotations/${qId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${activeToken}`
        },
        body: JSON.stringify({
          status: confirmPaymentModal.status,
          paymentMode: latestMode,
          advancePaid: totalAdvance,
          paymentRef: latestRef,
          paymentDate: latestDate,
          paymentHistory: JSON.stringify(finalInstallments)
        })
      });
      if (res.ok) {
        toast.success(`Quotation #${qId} updated! Total advance: ₹${totalAdvance.toLocaleString('en-IN')} across ${finalInstallments.length} installment(s).`);
        setQuotations(prev => prev.map(item => item.id === qId ? {
          ...item,
          status: confirmPaymentModal.status,
          paymentMode: latestMode,
          advancePaid: totalAdvance,
          paymentRef: latestRef,
          paymentDate: latestDate,
          paymentHistory: JSON.stringify(finalInstallments)
        } : item));
        setConfirmPaymentModal({
          isOpen: false,
          quotation: null,
          totalVal: 0,
          status: 'advance_paid',
          installments: [],
          newAmount: '',
          newMode: 'Google Pay (GPay)',
          newRef: '',
          newDate: '',
          newNote: ''
        });
      } else {
        toast.error('Failed to update payment & booking confirmation');
      }
    } catch (err) {
      console.error(err);
      toast.error('Network error during booking confirmation');
    }
  };
  const [vehiclesList, setVehiclesList] = useState<string[]>([]);
  const [pricingChart, setPricingChart] = useState<any[]>([]);
  const [locationsList, setLocationsList] = useState<string[]>([]);
  const [driversList, setDriversList] = useState<any[]>([]);
  const [packagesList, setPackagesList] = useState<any[]>([]);
  const [selectedPkg, setSelectedPkg] = useState<any>(null);
  const [selectedPricingTierIdx, setSelectedPricingTierIdx] = useState<number>(0);
  const [pkgSearch, setPkgSearch] = useState('');
  const [showManagedHotelsBar, setShowManagedHotelsBar] = useState(false);
  const [editingPresetIdx, setEditingPresetIdx] = useState<number | null>(null);
  const [editPresetForm, setEditPresetForm] = useState<any>(null);
  const [showCreatePresetModal, setShowCreatePresetModal] = useState(false);
  const [hotelPresetSearch, setHotelPresetSearch] = useState('');
  const [hotelCategoryFilter, setHotelCategoryFilter] = useState('all');
  const [newPresetForm, setNewPresetForm] = useState<any>({
    hotelName: '',
    category: '3 Star Standard Hotel',
    amenities: ['🏊 Swimming Pool', '📶 Free WiFi', '☕ Complimentary Breakfast'],
    details: '',
    activeMealPlanTab: 'CP',
    mealPlanSharingRates: {
      EP: { singlePrice: 2000, doublePrice: 2500, triplePrice: 3200, quadPrice: 4000, extraBedPrice: 800 },
      CP: { singlePrice: 2400, doublePrice: 3000, triplePrice: 3800, quadPrice: 4800, extraBedPrice: 1000 },
      MAP: { singlePrice: 3000, doublePrice: 3800, triplePrice: 4800, quadPrice: 6000, extraBedPrice: 1400 },
      AP: { singlePrice: 3600, doublePrice: 4500, triplePrice: 5600, quadPrice: 7000, extraBedPrice: 1800 }
    },
    mealPlan: 'CP',
    pricePerNight: 3000,
    roomType: 'Double Sharing'
  });

  // Managed Fleet Database State
  const [savedVehiclePresets, setSavedVehiclePresets] = useState<any[]>(() => {
    try {
      const saved = localStorage.getItem('trj_admin_saved_vehicle_presets');
      if (saved) return JSON.parse(saved);
      return [
        { name: 'AC Sedan Car (Dzire / Etios)', capacity: 4, ratePerDay: 2500, description: 'Comfortable 4-seater sedan for couples & small families' },
        { name: 'AC SUV (Ertiga / Triber)', capacity: 6, ratePerDay: 3500, description: 'Spacious 6-seater SUV for family trips' },
        { name: 'AC Toyota Innova Crysta', capacity: 7, ratePerDay: 4500, description: 'Premium luxury 7-seater MPV with supreme ride comfort' },
        { name: 'Urbania 9 Seater', capacity: 9, ratePerDay: 6500, description: 'Ultra-luxurious spacious seating for small groups' },
        { name: 'AC 13 Seater Traveller', capacity: 13, ratePerDay: 5500, description: 'Tempo traveller for medium group tours' },
        { name: 'AC 17 Seater Traveller', capacity: 17, ratePerDay: 6500, description: 'Spacious tourer for larger groups' },
        { name: 'AC 44 Seater Coach', capacity: 44, ratePerDay: 14000, description: 'Heavy duty luxury bus for large events' }
      ];
    } catch (e) {
      return [];
    }
  });
  const [showManagedFleetBar, setShowManagedFleetBar] = useState(false);
  const [editingVehiclePresetIdx, setEditingVehiclePresetIdx] = useState<number | null>(null);
  const [editVehiclePresetForm, setEditVehiclePresetForm] = useState<any>(null);
  const [showCreateVehiclePresetModal, setShowCreateVehiclePresetModal] = useState(false);
  const [newVehiclePresetForm, setNewVehiclePresetForm] = useState<any>({
    name: '',
    capacity: 4,
    ratePerDay: 2500,
    description: ''
  });

  // Custom vehicle selection and inline creation state
  const [visualVehicles, setVisualVehicles] = useState<any[]>([]);
  const [showAddVehicleForm, setShowAddVehicleForm] = useState(false);
  const [newVehicleData, setNewVehicleData] = useState({
    name: '',
    capacity: 4,
    ratePerDay: '',
    description: ''
  });
  const [addingVehicle, setAddingVehicle] = useState(false);
  const [rawVehiclesList, setRawVehiclesList] = useState<any[]>([]);
  const [showFleetManager, setShowFleetManager] = useState(false);
  const [editingVehicleName, setEditingVehicleName] = useState<string | null>(null);
  const [editVehicleData, setEditVehicleData] = useState({
    name: '',
    capacity: 4,
    ratePerDay: '',
    description: ''
  });

  // Custom / External Chauffeur Allocation State
  const [driverAllocationMode, setDriverAllocationMode] = useState<'fleet' | 'custom'>('fleet');
  const [customDriverData, setCustomDriverData] = useState({
    name: '',
    phone: '',
    vehicleModel: '',
    vehicleNumber: '',
    saveToFleet: false
  });
  interface NewPackageDay {
    day: number;
    title: string;
    location: string;
    pickupTime: string;
    dropTime: string;
    details: string;
    stay: string;
    meals: string;
  }

  const [showAddPackageForm, setShowAddPackageForm] = useState(false);
  const [newPackageData, setNewPackageData] = useState({
    title: '',
    description: '',
    duration: '3 Days',
    image: ''
  });
  const [newPackageDays, setNewPackageDays] = useState<NewPackageDay[]>([
    {
      day: 1,
      title: 'Day 1: Arrival & Local Sightseeing',
      location: '',
      pickupTime: '09:00 AM',
      dropTime: '07:00 PM',
      details: 'Arrival, hotel check-in and explore key landmarks.',
      stay: 'Standard Stay / Hotel',
      meals: 'Breakfast'
    },
    {
      day: 2,
      title: 'Day 2: Full Day Sightseeing & Exploration',
      location: '',
      pickupTime: '09:00 AM',
      dropTime: '07:00 PM',
      details: 'Full day sightseeing tour and activity exploration.',
      stay: 'Standard Stay / Hotel',
      meals: 'Breakfast & Dinner'
    },
    {
      day: 3,
      title: 'Day 3: Sightseeing & Departure',
      location: '',
      pickupTime: '09:00 AM',
      dropTime: '06:00 PM',
      details: 'Morning sightseeing, souvenir shopping, and departure transfer.',
      stay: 'N/A (Departure)',
      meals: 'Breakfast'
    }
  ]);
  const [activePackageDayModal, setActivePackageDayModal] = useState<number | null>(null);
  const [addingPackage, setAddingPackage] = useState(false);
  const [showPackageManager, setShowPackageManager] = useState(false);
  const [showManualItineraryPanel, setShowManualItineraryPanel] = useState(false);
  const [manualItineraryTitle, setManualItineraryTitle] = useState('');
  const [manualItineraryDays, setManualItineraryDays] = useState(1);
  const [manualItineraryText, setManualItineraryText] = useState('');
  const [manualItineraryMode, setManualItineraryMode] = useState<'cards' | 'text'>('cards');
  const [manualItineraryDaysList, setManualItineraryDaysList] = useState<any[]>([]);
  const [manualSaveAsPreset, setManualSaveAsPreset] = useState(false);
  const [editingPackageId, setEditingPackageId] = useState<string | null>(null);
  const [editPackageData, setEditPackageData] = useState({
    title: '',
    description: '',
    duration: '',
    price: '',
    image: '',
    location: ''
  });
  const [uploadingPackageImage, setUploadingPackageImage] = useState(false);

  // Dedicated Managed Quotation Package Presets State (Fetched from server database with localStorage fallback)
  const [savedQuotationPackagePresets, setSavedQuotationPackagePresets] = useState<any[]>(() => {
    try {
      const saved = localStorage.getItem('trj_admin_saved_package_presets');
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      return [];
    }
  });

  const fetchQuotationPresets = React.useCallback(async () => {
    const activeToken = token || localStorage.getItem('auth_token');
    try {
      const res = await fetch('/api/admin/quotation-presets', {
        headers: { 'Authorization': `Bearer ${activeToken}` }
      });
      if (res.ok) {
        const presets = await res.json();
        if (Array.isArray(presets) && presets.length > 0) {
          setSavedQuotationPackagePresets(presets);
          try {
            localStorage.setItem('trj_admin_saved_package_presets', JSON.stringify(presets));
          } catch (e) {}
        }
      }
    } catch (e) {}
  }, [token]);

  const deduplicateHotels = (hotels: any[]) => {
    const seen = new Set<string>();
    const result: any[] = [];
    for (const h of hotels) {
      if (!h || (!h.hotelName && !h.name)) continue;
      const nameKey = (h.hotelName || h.name || '').trim().toLowerCase();
      if (!seen.has(nameKey)) {
        seen.add(nameKey);
        result.push(h);
      }
    }
    return result;
  };

  const notifySync = () => {
    try {
      localStorage.setItem('admin_sync_timestamp', Date.now().toString());
      const bc = new BroadcastChannel('admin_data_sync');
      bc.postMessage({ type: 'REFRESH_ADMIN_DATA' });
      bc.close();
    } catch (e) {}
  };

  const fetchServerHotels = React.useCallback(async () => {
    const activeToken = token || localStorage.getItem('auth_token');
    try {
      const res = await fetch('/api/admin/quotation-hotel-presets', {
        headers: { 'Authorization': `Bearer ${activeToken}` }
      });
      if (res.ok) {
        const fetchedHotels = await res.json();
        if (Array.isArray(fetchedHotels)) {
          const cleaned = deduplicateHotels(fetchedHotels);
          setSavedHotelPresets(cleaned);
          try {
            localStorage.setItem('trj_admin_saved_hotel_presets', JSON.stringify(cleaned));
          } catch (e) {}
        }
      }
    } catch (e) {}
  }, [token]);

  useEffect(() => {
    fetchQuotationPresets();
    fetchServerHotels();

    const handleSync = () => {
      fetchQuotationPresets();
      fetchServerHotels();
    };

    window.addEventListener('storage', handleSync);
    window.addEventListener('focus', handleSync);

    let bc: BroadcastChannel | null = null;
    try {
      bc = new BroadcastChannel('admin_data_sync');
      bc.onmessage = handleSync;
    } catch (e) {}

    return () => {
      window.removeEventListener('storage', handleSync);
      window.removeEventListener('focus', handleSync);
      if (bc) bc.close();
    };
  }, [fetchQuotationPresets, fetchServerHotels]);

  const saveQuotationPackagePreset = async (pkgObj: any) => {
    if (!pkgObj || (!pkgObj.title && !pkgObj.packageTitle)) {
      toast.error('Please enter a Package Title before saving as preset');
      return;
    }
    const activeToken = token || localStorage.getItem('auth_token');
    const title = (pkgObj.title || pkgObj.packageTitle).trim();
    const duration = parseDurationDays(pkgObj.durationDays || pkgObj.duration);
    const description = (pkgObj.itineraryDescription || pkgObj.description || '').trim();

    const existingPreset = savedQuotationPackagePresets.find(
      p => p.title?.trim().toLowerCase() === title.toLowerCase()
    );
    const id = pkgObj.id || (existingPreset ? existingPreset.id : `qpkg-${Date.now()}`);

    const presetObj = {
      id,
      title,
      duration: pkgObj.duration || `${duration} Days`,
      durationDays: duration,
      description: description || `${duration} Days Package Tour`,
      price: String(pkgObj.price || '0'),
      image: pkgObj.image || '',
      itinerary: pkgObj.itinerary || [{ day: '1', title, description }],
      inclusions: pkgObj.inclusions || [],
      exclusions: pkgObj.exclusions || [],
      pricing: pkgObj.pricing || [],
      createdAt: new Date().toISOString()
    };

    try {
      const res = await fetch('/api/admin/quotation-presets', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${activeToken}`
        },
        body: JSON.stringify(presetObj)
      });
      if (res.ok) {
        const savedServerObj = await res.json();
        setSavedQuotationPackagePresets(prev => {
          const next = [savedServerObj, ...prev.filter(p => p.id !== savedServerObj.id && p.title?.toLowerCase() !== title.toLowerCase())];
          try { localStorage.setItem('trj_admin_saved_package_presets', JSON.stringify(next)); } catch (e) {}
          return next;
        });
        setSelectedPkg(savedServerObj);
        notifySync();
        toast.success(`"${title}" saved into Quotation Database Presets!`);
        return;
      }
    } catch (e) {}

    // Fallback to local state
    setSavedQuotationPackagePresets(prev => {
      const filtered = prev.filter(p => p.id !== presetObj.id && p.title?.toLowerCase() !== title.toLowerCase());
      const next = [presetObj, ...filtered];
      try { localStorage.setItem('trj_admin_saved_package_presets', JSON.stringify(next)); } catch (e) {}
      return next;
    });

    setSelectedPkg(presetObj);
    notifySync();
    toast.success(`"${title}" saved into Quotation Package Presets!`);
  };

  const deleteQuotationPackagePreset = async (targetPkg: any) => {
    if (!window.confirm(`Delete preset "${targetPkg.title}" from your Quotation Presets?`)) return;
    const activeToken = token || localStorage.getItem('auth_token');
    try {
      if (targetPkg.id) {
        await fetch(`/api/admin/quotation-presets/${targetPkg.id}`, {
          method: 'DELETE',
          headers: { 'Authorization': `Bearer ${activeToken}` }
        });
      }
    } catch (e) {}

    setSavedQuotationPackagePresets(prev => {
      const next = prev.filter(p => p.id !== targetPkg.id && p.title.toLowerCase() !== targetPkg.title.toLowerCase());
      try { localStorage.setItem('trj_admin_saved_package_presets', JSON.stringify(next)); } catch (e) {}
      return next;
    });
    toast.success('Package preset removed from Quotation Presets');
    if (selectedPkg && (selectedPkg.id === targetPkg.id || selectedPkg.title === targetPkg.title)) {
      setSelectedPkg(null);
    }
  };

  const handleClearAllQuotationPackagePresets = () => {
    if (window.confirm('Clear all saved quotation package presets from your Managed Database?')) {
      setSavedQuotationPackagePresets([]);
      localStorage.removeItem('trj_admin_saved_package_presets');
      setSelectedPkg(null);
      toast.success('Managed Package Presets Database cleared!');
    }
  };

  // Only packages explicitly created/saved in Quotations Manager are shown
  const availableQuotationPackages = savedQuotationPackagePresets;

  const handlePackageDurationChange = (val: string) => {
    setNewPackageData(prev => ({ ...prev, duration: val }));
    const count = parseDurationDays(val);

    setNewPackageDays(prev => {
      const nextDays: NewPackageDay[] = [];
      for (let i = 0; i < count; i++) {
        if (prev[i]) {
          nextDays.push({ ...prev[i], day: i + 1 });
        } else {
          nextDays.push({
            day: i + 1,
            title: `Day ${i + 1}: Sightseeing & Tour`,
            location: '',
            pickupTime: '09:00 AM',
            dropTime: '07:00 PM',
            details: `Sightseeing and itinerary details for Day ${i + 1}`,
            stay: 'Standard Stay / Hotel',
            meals: 'Breakfast'
          });
        }
      }
      return nextDays;
    });
  };
  const [fullscreenTextEdit, setFullscreenTextEdit] = useState<{
    isOpen: boolean;
    title: string;
    value: string;
    onSave: (val: string) => void;
  }>({
    isOpen: false,
    title: '',
    value: '',
    onSave: () => { }
  });
  const [assignDriverModal, setAssignDriverModal] = useState<{
    isOpen: boolean;
    quotation: QuotationItem | null;
  }>({
    isOpen: false,
    quotation: null
  });
  const [assignDriverSelectedId, setAssignDriverSelectedId] = useState<string>('');
  const [adminPhoneForShare, setAdminPhoneForShare] = useState<string>('919876543210');
  const [expandedItineraryDays, setExpandedItineraryDays] = useState<Set<number>>(new Set([0]));
  const [uploadingLocationImageId, setUploadingLocationImageId] = useState<string | null>(null);
  const [showBulkItineraryModal, setShowBulkItineraryModal] = useState(false);
  const [bulkItineraryText, setBulkItineraryText] = useState('');
  const [itineraryTab, setItineraryTab] = useState<'create' | 'preset'>('create');
  const [isItineraryMergedView, setIsItineraryMergedView] = useState<boolean>(false);
  const [showAiItineraryModal, setShowAiItineraryModal] = useState(false);
  const [aiModalMode, setAiModalMode] = useState<'full_package' | 'day_wise'>('full_package');
  const [aiModalTargetDayIndex, setAiModalTargetDayIndex] = useState<number>(1);
  const [itineraryViewMode, setItineraryViewMode] = useState<'day_cards' | 'bulk_text'>('bulk_text');
  const [inlineAiPrompt, setInlineAiPrompt] = useState<string>('');
  const [inlineAiGenerating, setInlineAiGenerating] = useState<boolean>(false);
  const [inlineAiSaveAsPreset, setInlineAiSaveAsPreset] = useState<boolean>(false);

  // Custom Saved Hotels List (starts clean, auto-populates as user types/saves hotels)
  const [savedHotelPresets, setSavedHotelPresets] = useState<any[]>(() => {
    try {
      const saved = localStorage.getItem('trj_admin_saved_hotel_presets');
      if (saved) return JSON.parse(saved);
      const oldNames = localStorage.getItem('trj_admin_saved_custom_hotels');
      if (oldNames) {
        const names: string[] = JSON.parse(oldNames);
        return names.map(n => ({ hotelName: n, pricePerNight: 3000, category: '3 Star Standard', details: '', mealPlan: 'EP' }));
      }
      return [];
    } catch (e) {
      return [];
    }
  });

  const savedCustomHotels = savedHotelPresets.map(p => p.hotelName);

  const saveCustomHotelName = (hotelName: string) => {
    saveFullHotelPreset({ hotelName });
  };

  const getRateForPlanAndSharing = (h: any, planCode: string, roomSharingType: string) => {
    const plan = planCode || 'CP';
    const sharing = roomSharingType || 'Double Sharing';
    const keyMap: any = {
      'Single Sharing': 'singlePrice',
      'Double Sharing': 'doublePrice',
      'Triple Sharing': 'triplePrice',
      'Quadruple Sharing': 'quadPrice',
      'Family Room': 'quadPrice',
      'Extra Bed': 'extraBedPrice',
      'Executive Suite': 'doublePrice'
    };
    const key = keyMap[sharing] || 'doublePrice';

    if (h?.mealPlanSharingRates?.[plan]?.[key] !== undefined) {
      return Number(h.mealPlanSharingRates[plan][key]);
    }
    if (h?.planPrices?.[plan] !== undefined) {
      return Number(h.planPrices[plan]);
    }
    return Number(h?.pricePerNight) || 3000;
  };

  const calcHotelItemNightlyPrice = (h: any) => {
    if (!h) return 0;
    const plan = h.mealPlan || 'CP';
    const singleQty = Number(h.singleRoomsCount) || 0;
    const doubleQty = Number(h.doubleRoomsCount) || 0;
    const tripleQty = Number(h.tripleRoomsCount) || 0;
    const quadQty   = Number(h.quadRoomsCount) || 0;
    const extraQty  = Number(h.extraBedsCount) || 0;

    const hasGranular = singleQty > 0 || doubleQty > 0 || tripleQty > 0 || quadQty > 0 || extraQty > 0;

    if (hasGranular) {
      const singleRate = getRateForPlanAndSharing(h, plan, 'Single Sharing');
      const doubleRate = getRateForPlanAndSharing(h, plan, 'Double Sharing');
      const tripleRate = getRateForPlanAndSharing(h, plan, 'Triple Sharing');
      const quadRate   = getRateForPlanAndSharing(h, plan, 'Quadruple Sharing');
      const extraBedRate = getRateForPlanAndSharing(h, plan, 'Extra Bed');

      return (singleQty * singleRate) + (doubleQty * doubleRate) + (tripleQty * tripleRate) + (quadQty * quadRate) + (extraQty * extraBedRate);
    }

    const rooms = Number(h.roomsCount) || 1;
    const baseRate = Number(h.pricePerNight) || 0;
    const roomExtra = Number(h.roomExtraPrice) || 0;
    return rooms * (baseRate + roomExtra);
  };

  const calcHotelEstimate = (h: any) => {
    if (!h) return 0;
    const nights = Number(h.nights) || 1;
    return nights * calcHotelItemNightlyPrice(h);
  };

  const getRoomBreakdownSummary = (h: any) => {
    if (!h) return '1 Double Room';
    const singleQty = Number(h.singleRoomsCount) || 0;
    const doubleQty = Number(h.doubleRoomsCount) || 0;
    const tripleQty = Number(h.tripleRoomsCount) || 0;
    const quadQty   = Number(h.quadRoomsCount) || 0;
    const extraQty  = Number(h.extraBedsCount) || 0;

    const parts: string[] = [];
    if (singleQty > 0) parts.push(`${singleQty} Single Room${singleQty > 1 ? 's' : ''}`);
    if (doubleQty > 0) parts.push(`${doubleQty} Double Room${doubleQty > 1 ? 's' : ''}`);
    if (tripleQty > 0) parts.push(`${tripleQty} Triple Room${tripleQty > 1 ? 's' : ''}`);
    if (quadQty > 0) parts.push(`${quadQty} Quad Room${quadQty > 1 ? 's' : ''}`);
    if (extraQty > 0) parts.push(`${extraQty} Extra Bed${extraQty > 1 ? 's' : ''}`);

    if (parts.length > 0) {
      return parts.join(' + ');
    }
    return `${h.roomsCount || 1} ${h.roomType || 'Double Sharing'} Room${(h.roomsCount || 1) > 1 ? 's' : ''}`;
  };

  const saveFullHotelPreset = async (hotelObj: any) => {
    if (!hotelObj || !hotelObj.hotelName || !hotelObj.hotelName.trim()) {
      toast.error('Please enter a hotel name before saving');
      return;
    }
    const name = hotelObj.hotelName.trim();
    const amenitiesArr = Array.isArray(hotelObj.amenities)
      ? hotelObj.amenities
      : (typeof hotelObj.amenities === 'string' && hotelObj.amenities ? hotelObj.amenities.split(', ') : []);

    const defaultMatrix = {
      EP: { singlePrice: 2000, doublePrice: 2500, triplePrice: 3200, quadPrice: 4000, extraBedPrice: 800 },
      CP: { singlePrice: 2400, doublePrice: 3000, triplePrice: 3800, quadPrice: 4800, extraBedPrice: 1000 },
      MAP: { singlePrice: 3000, doublePrice: 3800, triplePrice: 4800, quadPrice: 6000, extraBedPrice: 1400 },
      AP: { singlePrice: 3600, doublePrice: 4500, triplePrice: 5600, quadPrice: 7000, extraBedPrice: 1800 }
    };

    const sharingRates = hotelObj.mealPlanSharingRates || defaultMatrix;
    const initialPlan = hotelObj.mealPlan || 'CP';
    const initialSharing = hotelObj.roomType || 'Double Sharing';
    const computedPrice = getRateForPlanAndSharing({ mealPlanSharingRates: sharingRates }, initialPlan, initialSharing);

    const newPreset = {
      hotelName: name,
      category: hotelObj.category || '3 Star Standard Hotel',
      location: hotelObj.location || 'Bhubaneswar',
      amenities: amenitiesArr,
      details: hotelObj.details || '',
      address: hotelObj.address || '',
      mealPlanSharingRates: sharingRates,
      planPrices: hotelObj.planPrices || {
        EP: sharingRates.EP?.doublePrice || 2500,
        CP: sharingRates.CP?.doublePrice || 3000,
        MAP: sharingRates.MAP?.doublePrice || 3800,
        AP: sharingRates.AP?.doublePrice || 4500
      },
      pricePerNight: computedPrice,
      mealPlan: initialPlan,
      roomType: initialSharing
    };

    const activeToken = token || localStorage.getItem('auth_token');
    try {
      const res = await fetch('/api/admin/quotation-hotel-presets', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${activeToken}`
        },
        body: JSON.stringify({
          hotelName: name,
          location: hotelObj.location || 'Bhubaneswar',
          category: hotelObj.category || '3 Star Standard Hotel',
          pricePerNight: computedPrice,
          address: hotelObj.address || '',
          details: hotelObj.details || '',
          amenities: amenitiesArr,
          mealPlanSharingRates: sharingRates
        })
      });
      if (res.ok) {
        const savedServerObj = await res.json();
        setSavedHotelPresets(prev => {
          const next = deduplicateHotels([savedServerObj, ...prev.filter(p => p.hotelName?.toLowerCase() !== name.toLowerCase())]);
          try { localStorage.setItem('trj_admin_saved_hotel_presets', JSON.stringify(next)); } catch (e) {}
          return next;
        });
        notifySync();
        toast.success(`"${name}" saved into Quotation Hotel Presets!`);
        return;
      }
    } catch (e) {
      console.error("Server sync error for quotation hotel preset:", e);
    }

    setSavedHotelPresets(prev => {
      const next = deduplicateHotels([newPreset, ...prev.filter(p => p.hotelName?.toLowerCase() !== name.toLowerCase())]);
      try { localStorage.setItem('trj_admin_saved_hotel_presets', JSON.stringify(next)); } catch (e) {}
      return next;
    });
    notifySync();
    toast.success(`"${name}" saved into Quotation Hotel Presets!`);
  };

  const updateSavedHotelPreset = async (index: number, updatedPreset: any) => {
    const rawName = updatedPreset?.hotelName || updatedPreset?.name || '';
    if (!updatedPreset || typeof rawName !== 'string' || !rawName.trim()) {
      toast.error('Hotel name cannot be empty');
      return;
    }
    const name = rawName.trim();
    const activeToken = token || localStorage.getItem('auth_token');
    const amenitiesArr = Array.isArray(updatedPreset.amenities)
      ? updatedPreset.amenities
      : (typeof updatedPreset.amenities === 'string' && updatedPreset.amenities ? updatedPreset.amenities.split(', ') : []);

    const sharingRates = updatedPreset.mealPlanSharingRates || {};
    const computedPrice = getRateForPlanAndSharing(
      { mealPlanSharingRates: sharingRates },
      updatedPreset.mealPlan || 'CP',
      updatedPreset.roomType || 'Double Sharing'
    );

    const payload = {
      id: updatedPreset.id,
      hotelName: name,
      category: updatedPreset.category || '3 Star Standard Hotel',
      location: updatedPreset.location || 'Bhubaneswar',
      pricePerNight: computedPrice,
      address: updatedPreset.address || '',
      details: updatedPreset.details || '',
      amenities: amenitiesArr,
      mealPlanSharingRates: sharingRates
    };

    try {
      await fetch('/api/admin/quotation-hotel-presets', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${activeToken}`
        },
        body: JSON.stringify(payload)
      });
    } catch (e) {}

    setSavedHotelPresets(prev => {
      const updated = [...prev];
      updated[index] = {
        ...updatedPreset,
        hotelName: name,
        amenities: amenitiesArr,
        mealPlanSharingRates: sharingRates,
        pricePerNight: computedPrice
      };
      try {
        localStorage.setItem('trj_admin_saved_hotel_presets', JSON.stringify(updated));
        localStorage.setItem('trj_admin_saved_custom_hotels', JSON.stringify(updated.map(u => u.hotelName)));
      } catch (e) {}
      return updated;
    });

    notifySync();
    toast.success(`✅ Updated "${name}" in Managed Database!`);
    setEditingPresetIdx(null);
    setEditPresetForm(null);
  };

  const deleteSavedHotelPreset = async (index: number) => {
    const target = savedHotelPresets[index];
    if (!target) return;
    if (window.confirm(`Delete "${target.hotelName || target.name || 'this hotel'}" from your Managed Database?`)) {
      const activeToken = token || localStorage.getItem('auth_token');
      if (target.id) {
        try {
          await fetch(`/api/admin/quotation-hotel-presets/${target.id}`, {
            method: 'DELETE',
            headers: { 'Authorization': `Bearer ${activeToken}` }
          });
        } catch (e) {}
      }

      setSavedHotelPresets(prev => {
        const updated = prev.filter((_, i) => i !== index);
        try {
          localStorage.setItem('trj_admin_saved_hotel_presets', JSON.stringify(updated));
          localStorage.setItem('trj_admin_saved_custom_hotels', JSON.stringify(updated.map(u => u.hotelName)));
        } catch (e) {}
        return updated;
      });

      notifySync();
      toast.success('Hotel removed from Managed Database');
      if (editingPresetIdx === index) {
        setEditingPresetIdx(null);
        setEditPresetForm(null);
      }
    }
  };

  const applySavedHotelPreset = (indexInForm: number, preset: any) => {
    const amenitiesArr = Array.isArray(preset.amenities)
      ? preset.amenities
      : (typeof preset.amenities === 'string' && preset.amenities ? preset.amenities.split(', ') : []);

    setQuotationForm((prev: any) => ({
      ...prev,
      hotelDetails: (prev.hotelDetails || []).map((h: any, j: number) => {
        if (j !== indexInForm) return h;
        return {
          ...h,
          hotelName: preset.hotelName,
          pricePerNight: preset.pricePerNight !== undefined ? Number(preset.pricePerNight) : h.pricePerNight,
          category: preset.category || h.category,
          amenities: amenitiesArr.length > 0 ? amenitiesArr : h.amenities,
          details: preset.details || h.details,
          mealPlan: preset.mealPlan || h.mealPlan,
          mealExtraPrice: preset.mealExtraPrice !== undefined ? Number(preset.mealExtraPrice) : h.mealExtraPrice,
          roomType: preset.roomType || h.roomType,
          roomCategory: preset.roomCategory || h.roomCategory,
          roomExtraPrice: preset.roomExtraPrice !== undefined ? Number(preset.roomExtraPrice) : h.roomExtraPrice,
          roomsCount: h.roomsCount || 1
        };
      })
    }));
    toast.success(`⚡ Loaded details & rates for "${preset.hotelName}"`);
  };

  const addSavedPresetToQuotation = (preset: any) => {
    const amenitiesArr = Array.isArray(preset.amenities)
      ? preset.amenities
      : (typeof preset.amenities === 'string' && preset.amenities ? preset.amenities.split(', ') : ['🏊 Swimming Pool', '📶 Free WiFi']);

    const defaultMatrix = {
      EP: { singlePrice: 2000, doublePrice: 2500, triplePrice: 3200, quadPrice: 4000, extraBedPrice: 800 },
      CP: { singlePrice: 2400, doublePrice: 3000, triplePrice: 3800, quadPrice: 4800, extraBedPrice: 1000 },
      MAP: { singlePrice: 3000, doublePrice: 3800, triplePrice: 4800, quadPrice: 6000, extraBedPrice: 1400 },
      AP: { singlePrice: 3600, doublePrice: 4500, triplePrice: 5600, quadPrice: 7000, extraBedPrice: 1800 }
    };

    const sharingRates = preset.mealPlanSharingRates || defaultMatrix;
    const initialPlan = preset.mealPlan || 'CP';
    const initialSharing = preset.roomType || 'Double Sharing';
    const initialNightPrice = getRateForPlanAndSharing({ mealPlanSharingRates: sharingRates, planPrices: preset.planPrices, pricePerNight: preset.pricePerNight }, initialPlan, initialSharing);

    setQuotationForm((prev: any) => {
      const totalDays = Number(prev.durationDays) || 1;
      const totalNights = Math.max(1, totalDays - 1);

      // Calculate offset: how many nights are already used by existing hotel entries
      const usedNights = (prev.hotelDetails || []).reduce(
        (sum: number, h: any) => sum + (Number(h.nights) || 1), 0
      );
      const remainingNights = Math.max(1, totalNights - usedNights);

      const checkInDate = prev.pickupDate
        ? (usedNights === 0 ? prev.pickupDate.split('T')[0] : addDaysToDate(prev.pickupDate.split('T')[0], usedNights))
        : '';
      const checkOutDate = checkInDate ? addDaysToDate(checkInDate, remainingNights) : '';

      return {
        ...prev,
        hotelDetails: [
          ...(prev.hotelDetails || []),
          {
            hotelName: preset.hotelName,
            category: preset.category || '3 Star Standard Hotel',
            amenities: amenitiesArr,
            details: preset.details || '',
            checkIn: checkInDate,
            checkOut: checkOutDate,
            nights: remainingNights,
            mealPlan: initialPlan,
            roomType: initialSharing,
            mealPlanSharingRates: sharingRates,
            planPrices: preset.planPrices || {
              EP: sharingRates.EP?.doublePrice || 2500,
              CP: sharingRates.CP?.doublePrice || 3000,
              MAP: sharingRates.MAP?.doublePrice || 3800,
              AP: sharingRates.AP?.doublePrice || 4500
            },
            pricePerNight: initialNightPrice,
            roomsCount: 1
          }
        ]
      };
    });
    toast.success(`Added "${preset.hotelName}" into Quotation Hotels list!`);
  };

  const handleClearCustomHotelsList = () => {
    if (window.confirm('Clear all saved hotel presets from your Managed Database?')) {
      setSavedHotelPresets([]);
      localStorage.removeItem('trj_admin_saved_hotel_presets');
      localStorage.removeItem('trj_admin_saved_custom_hotels');
      toast.success('Managed Hotels database cleared!');
    }
  };

  const saveAndAllocateHotel = (indexInForm: number) => {
    const hotelObj = quotationForm.hotelDetails?.[indexInForm];
    if (!hotelObj || !hotelObj.hotelName || !hotelObj.hotelName.trim()) {
      toast.error('Please enter a hotel name before saving & allocating');
      return;
    }

    // 1. Save to Managed Database
    saveFullHotelPreset(hotelObj);

    // 2. Compute allocated stay range
    const currentNights = Number(hotelObj.nights) || 1;

    let currentStartDayOffset = 0;
    for (let j = 0; j < indexInForm; j++) {
      currentStartDayOffset += Number(quotationForm.hotelDetails[j]?.nights) || 1;
    }

    const computedCheckIn = pickupDatePart ? addDaysToDate(pickupDatePart, currentStartDayOffset) : '';
    const computedCheckOut = pickupDatePart ? addDaysToDate(pickupDatePart, currentStartDayOffset + currentNights) : '';

    setQuotationForm((prev: any) => ({
      ...prev,
      hotelDetails: (prev.hotelDetails || []).map((h: any, j: number) => {
        if (j !== indexInForm) return h;
        return {
          ...h,
          checkIn: computedCheckIn || h.checkIn,
          checkOut: computedCheckOut || h.checkOut,
          nights: currentNights
        };
      })
    }));

    toast.success(`✅ "${hotelObj.hotelName}" saved to Database & Allocated for Night ${currentStartDayOffset + 1} to ${currentStartDayOffset + currentNights}!`);
  };

  const allocateRemainingStayToNewHotel = () => {
    const totalPkgDays = Number(quotationForm.durationDays) || 1;
    const totalPkgNights = Math.max(1, totalPkgDays - 1);

    let allocatedNights = 0;
    (quotationForm.hotelDetails || []).forEach((h: any) => {
      allocatedNights += Number(h.nights) || 1;
    });

    const remainingNights = Math.max(1, totalPkgNights - allocatedNights);
    const startDayOffset = allocatedNights;

    const startCheckIn = pickupDatePart ? addDaysToDate(pickupDatePart, startDayOffset) : '';
    const endCheckOut = pickupDatePart ? addDaysToDate(pickupDatePart, startDayOffset + remainingNights) : '';

    setQuotationForm((prev: any) => ({
      ...prev,
      hotelDetails: [
        ...(prev.hotelDetails || []),
        {
          hotelName: '',
          pricePerNight: 3000,
          category: '3 Star Standard Hotel',
          amenities: ['🏊 Swimming Pool', '📶 Free WiFi', '☕ Complimentary Breakfast'],
          details: '',
          checkIn: startCheckIn,
          checkOut: endCheckOut,
          nights: remainingNights,
          mealPlan: 'CP',
          mealExtraPrice: 500,
          roomType: 'Double Sharing',
          roomCategory: 'Deluxe Room',
          roomExtraPrice: 0,
          roomsCount: 1,
          sharingRates: {
            singlePrice: 2500,
            doublePrice: 3500,
            triplePrice: 4500,
            quadPrice: 5500,
            extraBedPrice: 1000
          }
        }
      ]
    }));
    toast.success(`Added Hotel Option for remaining ${remainingNights} Nights (Night ${startDayOffset + 1} to ${startDayOffset + remainingNights})!`);
  };

  // Managed Fleet Database CRUD functions
  const saveVehiclePreset = (vObj: any) => {
    if (!vObj || !vObj.name || !vObj.name.trim()) {
      toast.error('Please enter a vehicle name before saving');
      return;
    }
    const name = vObj.name.trim();
    setSavedVehiclePresets(prev => {
      const filtered = prev.filter(p => p.name.toLowerCase() !== name.toLowerCase());
      const newPreset = {
        name: name,
        capacity: Number(vObj.capacity) || 4,
        ratePerDay: Number(vObj.ratePerDay) || 0,
        description: vObj.description || ''
      };
      const updated = [newPreset, ...filtered];
      localStorage.setItem('trj_admin_saved_vehicle_presets', JSON.stringify(updated));
      toast.success(`"${name}" saved to Managed Fleet Database!`);
      return updated;
    });
  };

  const updateVehiclePreset = (index: number, updatedPreset: any) => {
    if (!updatedPreset || !updatedPreset.name || !updatedPreset.name.trim()) {
      toast.error('Vehicle name cannot be empty');
      return;
    }
    setSavedVehiclePresets(prev => {
      const updated = [...prev];
      updated[index] = {
        ...updatedPreset,
        name: updatedPreset.name.trim(),
        capacity: Number(updatedPreset.capacity) || 4,
        ratePerDay: Number(updatedPreset.ratePerDay) || 0
      };
      localStorage.setItem('trj_admin_saved_vehicle_presets', JSON.stringify(updated));
      toast.success(`Updated "${updatedPreset.name}" in Managed Fleet Database!`);
      return updated;
    });
    setEditingVehiclePresetIdx(null);
    setEditVehiclePresetForm(null);
  };

  const deleteVehiclePreset = (index: number) => {
    const target = savedVehiclePresets[index];
    if (window.confirm(`Delete "${target?.name || 'this vehicle'}" from your Managed Fleet Database?`)) {
      setSavedVehiclePresets(prev => {
        const updated = prev.filter((_, i) => i !== index);
        localStorage.setItem('trj_admin_saved_vehicle_presets', JSON.stringify(updated));
        toast.success('Vehicle removed from Managed Fleet Database');
        return updated;
      });
      if (editingVehiclePresetIdx === index) {
        setEditingVehiclePresetIdx(null);
        setEditVehiclePresetForm(null);
      }
    }
  };

  const applyVehiclePresetToRow = (rowIndex: number, preset: any) => {
    const duration = Number(quotationForm.durationDays) || 1;
    const ratePerDay = Number(preset.ratePerDay) || 0;
    const totalRate = ratePerDay > 0 ? ratePerDay * duration : 0;

    setQuotationForm((prev: any) => ({
      ...prev,
      rates: (prev.rates || []).map((r: any, j: number) => {
        if (j !== rowIndex) return r;
        return {
          ...r,
          cabName: preset.name,
          rate: totalRate > 0 ? totalRate : r.rate
        };
      })
    }));
    toast.success(`⚡ Loaded "${preset.name}" into vehicle rate row!`);
  };

  const addVehiclePresetToQuotation = (preset: any) => {
    const duration = Number(quotationForm.durationDays) || 1;
    const ratePerDay = Number(preset.ratePerDay) || 0;
    const totalRate = ratePerDay > 0 ? ratePerDay * duration : 0;

    setQuotationForm((prev: any) => ({
      ...prev,
      rates: [
        ...(prev.rates || []),
        {
          cabName: preset.name,
          qty: 1,
          rate: totalRate
        }
      ]
    }));
    toast.success(`Added "${preset.name}" into Quotation Vehicle rates!`);
  };

  const handleClearVehiclePresetsList = () => {
    if (window.confirm('Clear all saved vehicle presets from your Managed Fleet Database?')) {
      setSavedVehiclePresets([]);
      localStorage.removeItem('trj_admin_saved_vehicle_presets');
      toast.success('Managed Fleet Database cleared!');
    }
  };

  const handleParseBulkItinerary = () => {
    if (!bulkItineraryText || !bulkItineraryText.trim()) {
      toast.error('Please paste your itinerary text in the box first');
      return;
    }

    const rawLines = bulkItineraryText.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
    const parsedDays: any[] = [];
    let currentDay: any = null;

    rawLines.forEach((line) => {
      const isDayHeader = /^day\s*\d+/i.test(line);
      if (isDayHeader) {
        if (currentDay) {
          parsedDays.push({
            date: currentDay.date,
            title: currentDay.title,
            description: currentDay.descLines.join('\n\n').trim()
          });
        }
        const dayNum = parsedDays.length + 1;
        const dayDate = pickupDatePart ? addDaysToDate(pickupDatePart, dayNum - 1) : '';
        currentDay = {
          date: dayDate,
          title: line,
          descLines: []
        };
      } else {
        if (currentDay) {
          currentDay.descLines.push(line);
        } else {
          const dayNum = 1;
          const dayDate = pickupDatePart ? addDaysToDate(pickupDatePart, dayNum - 1) : '';
          currentDay = {
            date: dayDate,
            title: `Day 1 - Tour Details`,
            descLines: [line]
          };
        }
      }
    });

    if (currentDay) {
      parsedDays.push({
        date: currentDay.date,
        title: currentDay.title,
        description: currentDay.descLines.join('\n\n').trim()
      });
    }

    if (parsedDays.length > 0) {
      setQuotationForm((prev: any) => ({
        ...prev,
        durationDays: parsedDays.length,
        itinerary: parsedDays
      }));
      setExpandedItineraryDays(new Set(parsedDays.map((_, idx) => idx)));
      setShowBulkItineraryModal(false);
      setBulkItineraryText('');
      toast.success(`Successfully parsed & loaded ${parsedDays.length} itinerary days!`);
    } else {
      toast.error('Could not detect itinerary days. Make sure day headers start with "Day 1", "Day 2", etc.');
    }
  };

  const handleApplyAiItinerary = async (result: AiItineraryResult, saveAsPreset: boolean) => {
    const { date: currentPickupDate } = parseDateTime(quotationForm.pickupDate);

    if (result.mode === 'full_package') {
      const durationCount = Math.max(1, result.durationDays || result.itinerary.length);
      const mappedItinerary = result.itinerary.map((dayItem: any, idx: number) => {
        const dayDate = currentPickupDate ? addDaysToDate(currentPickupDate, idx) : '';
        return {
          date: dayDate,
          title: dayItem.title || `Day ${idx + 1}`,
          pickupTime: dayItem.pickupTime || '09:00 AM',
          dropTime: dayItem.dropTime || '07:00 PM',
          description: dayItem.description || '',
          stay: dayItem.stay || '',
          meals: dayItem.meals || 'Complimentary Breakfast'
        };
      });

      let computedReturnDate = returnDatePart;
      if (currentPickupDate) {
        computedReturnDate = addDaysToDate(currentPickupDate, durationCount - 1);
      }

      const fullDesc = mappedItinerary.map((d: any, i: number) => {
        const rawTitle = (d.title || '').trim();
        const lineWithoutEmoji = rawTitle.replace(/^[^\w\s]+\s*/, '').trim();
        const hasDayHeader = /^day\s*\d+/i.test(lineWithoutEmoji) || /^d\d+[\s\-_:]/i.test(lineWithoutEmoji);
        const header = hasDayHeader ? rawTitle : `Day ${i + 1}: ${rawTitle}`;
        const descClean = d.description ? `\n${d.description}` : '';
        const hasStay = /(?:^|\n)\s*(?:stay|hotel|overnight stay)\s*:/i.test(d.description || '');
        const hasMeals = /(?:^|\n)\s*(?:meals?|meal plan)\s*:/i.test(d.description || '');
        const stayClean = (d.stay && !hasStay) ? `\nStay: ${d.stay}` : '';
        const mealsClean = (d.meals && !hasMeals) ? `\nMeals: ${d.meals}` : '';
        return `${header}${descClean}${stayClean}${mealsClean}`;
      }).join('\n\n');

      const mappedHotels = parseHotelsFromItinerary(mappedItinerary, currentPickupDate);

      setQuotationForm((prev: any) => ({
        ...prev,
        packageTitle: result.title || prev.packageTitle,
        durationDays: durationCount,
        returnDate: currentPickupDate ? `${computedReturnDate} ${returnTimePart || '18:00'}` : prev.returnDate,
        itineraryDescription: fullDesc,
        itinerary: mappedItinerary,
        hotelDetails: mappedHotels.length > 0 ? mappedHotels : prev.hotelDetails
      }));

      setExpandedItineraryDays(new Set(mappedItinerary.map((_, i) => i)));
      setIsItineraryMergedView(true);

      // If user selected "Save as Reusable Preset in Library/Dashboard"
      if (saveAsPreset) {
        const activeToken = token || localStorage.getItem('auth_token');
        const presetObj = {
          id: `qpkg-${Date.now()}`,
          title: result.title,
          duration: `${durationCount} Days / ${Math.max(1, durationCount - 1)} Nights`,
          durationDays: durationCount,
          description: fullDesc,
          itinerary: mappedItinerary,
          inclusions: result.inclusions || DEFAULT_INCLUSIONS,
          exclusions: result.exclusions || DEFAULT_EXCLUSIONS,
          pricing: [],
          createdAt: new Date().toISOString()
        };

        try {
          const res = await fetch('/api/admin/quotation-presets', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${activeToken}`
            },
            body: JSON.stringify(presetObj)
          });
          if (res.ok) {
            const savedServerObj = await res.json();
            setSavedQuotationPackagePresets(prev => [savedServerObj, ...prev.filter(p => p.id !== savedServerObj.id)]);
            toast.success(`✨ AI Package "${result.title}" applied to Quotation & saved to Reusable Presets library!`);
          } else {
            toast.success(`✨ AI Itinerary applied to Quotation!`);
          }
        } catch (e) {
          toast.success(`✨ AI Itinerary applied to Quotation!`);
        }
      } else {
        toast.success(`✨ AI Itinerary applied exclusively to this quotation (not saved to presets dashboard)!`);
      }
    } else {
      // Day-Wise Mode: update or append single day
      const singleDay = result.itinerary[0];
      if (!singleDay) return;

      const targetIdx = Math.max(0, (aiModalTargetDayIndex || 1) - 1);
      const existingItinerary = Array.isArray(quotationForm.itinerary) ? [...quotationForm.itinerary] : [];
      const dayDate = currentPickupDate ? addDaysToDate(currentPickupDate, targetIdx) : '';

      const formattedDay = {
        date: dayDate,
        title: singleDay.title,
        pickupTime: singleDay.pickupTime || '09:00 AM',
        dropTime: singleDay.dropTime || '07:00 PM',
        description: singleDay.description || '',
        stay: singleDay.stay || '',
        meals: singleDay.meals || 'Complimentary Breakfast'
      };

      if (targetIdx < existingItinerary.length) {
        existingItinerary[targetIdx] = formattedDay;
      } else {
        existingItinerary.push(formattedDay);
      }

      const updatedDuration = Math.max(quotationForm.durationDays || 1, existingItinerary.length);
      const fullDesc = existingItinerary.map((d: any, i: number) => {
        const hasStay = /(?:^|\n)\s*(?:stay|hotel|overnight stay)\s*:/i.test(d.description || '');
        const hasMeals = /(?:^|\n)\s*(?:meals?|meal plan)\s*:/i.test(d.description || '');
        const stayClean = (d.stay && !hasStay) ? `\nStay: ${d.stay}` : '';
        const mealsClean = (d.meals && !hasMeals) ? `\nMeals: ${d.meals}` : '';
        return `Day ${i + 1}: ${d.title}\n${d.description || ''}${stayClean}${mealsClean}`;
      }).join('\n\n');

      setQuotationForm((prev: any) => ({
        ...prev,
        durationDays: updatedDuration,
        itinerary: existingItinerary,
        itineraryDescription: fullDesc
      }));

      setExpandedItineraryDays(new Set(existingItinerary.map((_, i) => i)));
      toast.success(`✨ Day ${targetIdx + 1} AI itinerary applied to Quotation!`);
    }
  };

  const handleInlineAiGenerate = async (overridePrompt?: string) => {
    const promptToUse = (overridePrompt || inlineAiPrompt).trim();
    if (!promptToUse) {
      toast.error('Please enter a tour hint prompt or click a preset chip above');
      return;
    }

    setInlineAiGenerating(true);
    try {
      const activeToken = token || localStorage.getItem('auth_token') || localStorage.getItem('token');
      const res = await fetch('/api/admin/quotations/ai-itinerary', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(activeToken ? { Authorization: `Bearer ${activeToken}` } : {})
        },
        body: JSON.stringify({
          prompt: promptToUse,
          mode: 'full_package',
          durationDays: quotationForm.durationDays || 3,
          tourStyle: 'family',
          pickupDate: pickupDatePart
        })
      });

      const data = await res.json();
      if (res.ok && data.success) {
        await handleApplyAiItinerary(data, inlineAiSaveAsPreset);
        setItineraryViewMode('day_cards');
        toast.success(`✨ Gen AI successfully generated ${data.durationDays} Days Itinerary!`);
      } else {
        toast.error(data.error || 'Failed to generate itinerary. Please try again.');
      }
    } catch (err) {
      console.error('Inline AI Generate Error:', err);
      toast.error('Network error during AI itinerary generation.');
    } finally {
      setInlineAiGenerating(false);
    }
  };

  const handleUpdateDayCard = (index: number, field: string, value: string) => {
    setQuotationForm((prev: any) => {
      const currentList = Array.isArray(prev.itinerary) && prev.itinerary.length > 0 
        ? [...prev.itinerary] 
        : [{ date: pickupDatePart || '', title: 'Arrival & Sightseeing Excursion', pickupTime: '09:00 AM', dropTime: '08:00 PM', stay: 'Hotel / Resort Stay', meals: 'Breakfast', description: '' }];
      
      while (currentList.length <= index) {
        currentList.push({
          date: pickupDatePart ? addDaysToDate(pickupDatePart, currentList.length) : '',
          title: `Day ${currentList.length + 1}: Sightseeing Excursion`,
          pickupTime: '09:00 AM',
          dropTime: '08:00 PM',
          stay: 'Hotel / Resort Stay',
          meals: 'Breakfast',
          description: ''
        });
      }

      currentList[index] = {
        ...currentList[index],
        [field]: value
      };

      const updatedDesc = currentList.map((d: any, i: number) => {
        const rawTitle = (d.title || '').trim();
        const hasHeader = /^day\s*\d+/i.test(rawTitle);
        const header = hasHeader ? rawTitle : `Day ${i + 1}: ${rawTitle || 'Sightseeing Tour'}`;
        const descClean = d.description ? `\n${d.description}` : '';
        const hasStay = /(?:^|\n)\s*(?:stay|hotel|overnight stay)\s*:/i.test(d.description || '');
        const hasMeals = /(?:^|\n)\s*(?:meals?|meal plan)\s*:/i.test(d.description || '');
        const stayClean = (d.stay && !hasStay) ? `\nStay: ${d.stay}` : '';
        const mealsClean = (d.meals && !hasMeals) ? `\nMeals: ${d.meals}` : '';
        return `${header}${descClean}${stayClean}${mealsClean}`;
      }).join('\n\n');

      return {
        ...prev,
        itinerary: currentList,
        itineraryDescription: updatedDesc,
        durationDays: Math.max(prev.durationDays || 1, currentList.length)
      };
    });
  };

  const handleAddNewDayCard = () => {
    setQuotationForm((prev: any) => {
      const currentList = Array.isArray(prev.itinerary) ? [...prev.itinerary] : [];
      const newIdx = currentList.length;
      const dayDate = pickupDatePart ? addDaysToDate(pickupDatePart, newIdx) : '';
      const newDay = {
        date: dayDate,
        title: `Day ${newIdx + 1}: Sightseeing & Activities`,
        pickupTime: '09:00 AM',
        dropTime: '08:00 PM',
        stay: 'Hotel / Resort Stay',
        meals: 'Breakfast',
        description: 'Full day excursion, local sightseeing and evening leisure.'
      };
      const updatedList = [...currentList, newDay];
      const newDuration = updatedList.length;

      const updatedDesc = updatedList.map((d: any, i: number) => {
        const rawTitle = (d.title || '').trim();
        const hasHeader = /^day\s*\d+/i.test(rawTitle);
        const header = hasHeader ? rawTitle : `Day ${i + 1}: ${rawTitle || 'Sightseeing Tour'}`;
        const descClean = d.description ? `\n${d.description}` : '';
        const hasStay = /(?:^|\n)\s*(?:stay|hotel|overnight stay)\s*:/i.test(d.description || '');
        const hasMeals = /(?:^|\n)\s*(?:meals?|meal plan)\s*:/i.test(d.description || '');
        const stayClean = (d.stay && !hasStay) ? `\nStay: ${d.stay}` : '';
        const mealsClean = (d.meals && !hasMeals) ? `\nMeals: ${d.meals}` : '';
        return `${header}${descClean}${stayClean}${mealsClean}`;
      }).join('\n\n');

      return {
        ...prev,
        durationDays: newDuration,
        itinerary: updatedList,
        itineraryDescription: updatedDesc
      };
    });
    setItineraryViewMode('day_cards');
    toast.success(`➕ Added Day ${((quotationForm.itinerary?.length || 0) + 1)}!`);
  };

  const handleDeleteDayCard = (index: number) => {
    if ((quotationForm.itinerary?.length || 0) <= 1) {
      toast.error('Itinerary must contain at least 1 day');
      return;
    }
    setQuotationForm((prev: any) => {
      const currentList = Array.isArray(prev.itinerary) ? [...prev.itinerary] : [];
      currentList.splice(index, 1);
      const reindexed = currentList.map((d: any, i: number) => ({
        ...d,
        date: pickupDatePart ? addDaysToDate(pickupDatePart, i) : d.date
      }));
      const updatedDesc = reindexed.map((d: any, i: number) => {
        const rawTitle = (d.title || '').trim();
        const hasHeader = /^day\s*\d+/i.test(rawTitle);
        const header = hasHeader ? rawTitle : `Day ${i + 1}: ${rawTitle || 'Sightseeing'}`;
        const descClean = d.description ? `\n${d.description}` : '';
        const hasStay = /(?:^|\n)\s*(?:stay|hotel|overnight stay)\s*:/i.test(d.description || '');
        const hasMeals = /(?:^|\n)\s*(?:meals?|meal plan)\s*:/i.test(d.description || '');
        const stayClean = (d.stay && !hasStay) ? `\nStay: ${d.stay}` : '';
        const mealsClean = (d.meals && !hasMeals) ? `\nMeals: ${d.meals}` : '';
        return `${header}${descClean}${stayClean}${mealsClean}`;
      }).join('\n\n');
      return {
        ...prev,
        durationDays: reindexed.length,
        itinerary: reindexed,
        itineraryDescription: updatedDesc
      };
    });
    toast.info(`Removed Day ${index + 1}`);
  };

  const handleDuplicateDayCard = (index: number) => {
    setQuotationForm((prev: any) => {
      const currentList = Array.isArray(prev.itinerary) ? [...prev.itinerary] : [];
      const itemToClone = currentList[index];
      if (!itemToClone) return prev;
      const clone = {
        ...itemToClone,
        title: `${itemToClone.title || `Day ${index + 1}`} (Copy)`
      };
      currentList.splice(index + 1, 0, clone);
      const reindexed = currentList.map((d: any, i: number) => ({
        ...d,
        date: pickupDatePart ? addDaysToDate(pickupDatePart, i) : d.date
      }));
      const updatedDesc = reindexed.map((d: any, i: number) => {
        const rawTitle = (d.title || '').trim();
        const hasHeader = /^day\s*\d+/i.test(rawTitle);
        const header = hasHeader ? rawTitle : `Day ${i + 1}: ${rawTitle || 'Sightseeing'}`;
        const descClean = d.description ? `\n${d.description}` : '';
        const hasStay = /(?:^|\n)\s*(?:stay|hotel|overnight stay)\s*:/i.test(d.description || '');
        const hasMeals = /(?:^|\n)\s*(?:meals?|meal plan)\s*:/i.test(d.description || '');
        const stayClean = (d.stay && !hasStay) ? `\nStay: ${d.stay}` : '';
        const mealsClean = (d.meals && !hasMeals) ? `\nMeals: ${d.meals}` : '';
        return `${header}${descClean}${stayClean}${mealsClean}`;
      }).join('\n\n');
      return {
        ...prev,
        durationDays: reindexed.length,
        itinerary: reindexed,
        itineraryDescription: updatedDesc
      };
    });
    toast.success(`Duplicated Day ${index + 1}!`);
  };

  const handleMoveDayCard = (index: number, direction: 'up' | 'down') => {
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    setQuotationForm((prev: any) => {
      const currentList = Array.isArray(prev.itinerary) ? [...prev.itinerary] : [];
      if (targetIndex < 0 || targetIndex >= currentList.length) return prev;
      const temp = currentList[index];
      currentList[index] = currentList[targetIndex];
      currentList[targetIndex] = temp;
      const reindexed = currentList.map((d: any, i: number) => ({
        ...d,
        date: pickupDatePart ? addDaysToDate(pickupDatePart, i) : d.date
      }));
      const updatedDesc = reindexed.map((d: any, i: number) => {
        const rawTitle = (d.title || '').trim();
        const hasHeader = /^day\s*\d+/i.test(rawTitle);
        const header = hasHeader ? rawTitle : `Day ${i + 1}: ${rawTitle || 'Sightseeing'}`;
        const descClean = d.description ? `\n${d.description}` : '';
        const hasStay = /(?:^|\n)\s*(?:stay|hotel|overnight stay)\s*:/i.test(d.description || '');
        const hasMeals = /(?:^|\n)\s*(?:meals?|meal plan)\s*:/i.test(d.description || '');
        const stayClean = (d.stay && !hasStay) ? `\nStay: ${d.stay}` : '';
        const mealsClean = (d.meals && !hasMeals) ? `\nMeals: ${d.meals}` : '';
        return `${header}${descClean}${stayClean}${mealsClean}`;
      }).join('\n\n');
      return {
        ...prev,
        itinerary: reindexed,
        itineraryDescription: updatedDesc
      };
    });
  };

  const handleAppendTimeSlotToDay = (index: number, slot: 'Morning' | 'Afternoon' | 'Evening') => {
    const day = quotationForm.itinerary?.[index];
    const currentDesc = (day?.description || '').trim();
    const slotPrefix = currentDesc ? `\n• ${slot}: ` : `• ${slot}: `;
    handleUpdateDayCard(index, 'description', `${currentDesc}${slotPrefix}`);
  };

  const handleOpenManualItineraryPanel = () => {
    if (showManualItineraryPanel) {
      setShowManualItineraryPanel(false);
      return;
    }
    const currentTitle = quotationForm.packageTitle || '';
    const currentDaysCount = quotationForm.durationDays || (Array.isArray(quotationForm.itinerary) && quotationForm.itinerary.length > 0 ? quotationForm.itinerary.length : 1);

    let currentDaysList: any[] = [];
    if (Array.isArray(quotationForm.itinerary) && quotationForm.itinerary.length > 0) {
      currentDaysList = quotationForm.itinerary.map((d: any, idx: number) => ({
        date: d.date || (pickupDatePart ? addDaysToDate(pickupDatePart, idx) : ''),
        title: (d.title || `Sightseeing Excursion`).replace(/^day\s*\d+[\s\-_:]+/i, '').trim(),
        stay: d.stay || '',
        meals: d.meals || '',
        description: d.description || ''
      }));
    } else {
      currentDaysList = [{
        date: pickupDatePart || '',
        title: 'Arrival & Sightseeing Excursion',
        stay: 'Hotel / Resort Stay',
        meals: 'Breakfast',
        description: 'Chauffeur pickup upon arrival. Hotel check-in, orientation and evening local sightseeing.'
      }];
    }

    const generatedText = currentDaysList.map((d: any, idx: number) => {
      const header = `Day ${idx + 1}: ${d.title || 'Sightseeing Excursion'}`;
      const descClean = d.description ? `\n${d.description}` : '';
      const hasStay = /(?:^|\n)\s*(?:stay|hotel|overnight stay)\s*:/i.test(d.description || '');
      const hasMeals = /(?:^|\n)\s*(?:meals?|meal plan)\s*:/i.test(d.description || '');
      const stayClean = (d.stay && !hasStay) ? `\nStay: ${d.stay}` : '';
      const mealsClean = (d.meals && !hasMeals) ? `\nMeals: ${d.meals}` : '';
      return `${header}${descClean}${stayClean}${mealsClean}`;
    }).join('\n\n');

    setManualItineraryTitle(currentTitle);
    setManualItineraryDays(currentDaysCount);
    setManualItineraryDaysList(currentDaysList);
    setManualItineraryText(quotationForm.itineraryDescription || generatedText);
    setManualItineraryMode('cards');
    setManualSaveAsPreset(false);
    setShowManualItineraryPanel(true);
  };

  const handleManualAddDay = () => {
    setManualItineraryDaysList(prev => {
      const newIdx = prev.length;
      const dayDate = pickupDatePart ? addDaysToDate(pickupDatePart, newIdx) : '';
      const newDay = {
        date: dayDate,
        title: 'Sightseeing & Excursion',
        stay: 'Hotel / Resort Stay',
        meals: 'Breakfast',
        description: 'Morning sightseeing, key landmarks exploration, and evening cultural tour.'
      };
      const updated = [...prev, newDay];
      setManualItineraryDays(updated.length);
      return updated;
    });
  };

  const handleManualUpdateDay = (index: number, field: string, value: string) => {
    setManualItineraryDaysList(prev => {
      const updated = [...prev];
      if (updated[index]) {
        updated[index] = { ...updated[index], [field]: value };
      }
      return updated;
    });
  };

  const handleManualDeleteDay = (index: number) => {
    if (manualItineraryDaysList.length <= 1) {
      toast.error('Itinerary must have at least 1 day');
      return;
    }
    setManualItineraryDaysList(prev => {
      const updated = prev.filter((_, i) => i !== index);
      setManualItineraryDays(updated.length);
      return updated;
    });
  };

  const handleManualDuplicateDay = (index: number) => {
    setManualItineraryDaysList(prev => {
      const source = prev[index];
      if (!source) return prev;
      const copy = { ...source, title: `${source.title} (Copy)` };
      const updated = [...prev.slice(0, index + 1), copy, ...prev.slice(index + 1)];
      setManualItineraryDays(updated.length);
      return updated;
    });
    toast.success(`Day ${index + 1} duplicated!`);
  };

  const handleManualMoveDay = (index: number, direction: 'up' | 'down') => {
    setManualItineraryDaysList(prev => {
      const targetIdx = direction === 'up' ? index - 1 : index + 1;
      if (targetIdx < 0 || targetIdx >= prev.length) return prev;
      const updated = [...prev];
      const temp = updated[index];
      updated[index] = updated[targetIdx];
      updated[targetIdx] = temp;
      return updated;
    });
  };

  const handleManualSwitchToCards = () => {
    if (manualItineraryText && manualItineraryText.trim()) {
      const parsed = parseTextItineraryToDays(manualItineraryText, pickupDatePart || '');
      if (parsed.length > 0) {
        const cleanCards = parsed.map((d: any, idx: number) => ({
          date: d.date || (pickupDatePart ? addDaysToDate(pickupDatePart, idx) : ''),
          title: (d.title || `Sightseeing Excursion`).replace(/^(?:day\s*\d+|d\d+|\d+[\.\)])\s*[:\-_–—\.]*\s*/i, '').trim(),
          stay: d.stay || '',
          meals: d.meals || '',
          description: d.description || ''
        }));
        setManualItineraryDaysList(cleanCards);
        setManualItineraryDays(cleanCards.length);
      }
    }
    setManualItineraryMode('cards');
  };

  const handleManualSwitchToSmartText = () => {
    if (manualItineraryDaysList && manualItineraryDaysList.length > 0) {
      const text = manualItineraryDaysList.map((d: any, idx: number) => {
        const cleanRaw = (d.title || '').replace(/^(?:day\s*\d+|d\d+|\d+[\.\)])\s*[:\-_–—\.]*\s*/i, '').trim();
        const header = `Day ${idx + 1}: ${cleanRaw || 'Sightseeing Tour'}`;
        const descClean = d.description ? `\n${d.description}` : '';
        const hasStay = /(?:^|\n)\s*(?:stay|hotel|overnight stay)\s*:/i.test(d.description || '');
        const hasMeals = /(?:^|\n)\s*(?:meals?|meal plan)\s*:/i.test(d.description || '');
        const stayClean = (d.stay && !hasStay) ? `\nStay: ${d.stay}` : '';
        const mealsClean = (d.meals && !hasMeals) ? `\nMeals: ${d.meals}` : '';
        return `${header}${descClean}${stayClean}${mealsClean}`;
      }).join('\n\n');
      setManualItineraryText(text);
    }
    setManualItineraryMode('text');
  };

  const handleManualFormatAndBeautify = () => {
    if (!manualItineraryText || !manualItineraryText.trim()) {
      toast.error('Please enter itinerary text to format');
      return;
    }
    const parsed = parseTextItineraryToDays(manualItineraryText, pickupDatePart || '');
    if (parsed.length === 0) {
      toast.error('No day structures detected to format');
      return;
    }
    const beautified = parsed.map((d: any, idx: number) => {
      const cleanRaw = (d.title || '').replace(/^(?:day\s*\d+|d\d+|\d+[\.\)])\s*[:\-_–—\.]*\s*/i, '').trim();
      const header = `Day ${idx + 1}: ${cleanRaw || 'Sightseeing Excursion'}`;
      const desc = d.description ? `${d.description}` : 'Sightseeing and local tour excursion.';
      const stay = d.stay ? `\nStay: ${d.stay}` : '';
      const meals = d.meals ? `\nMeals: ${d.meals}` : '';
      return `${header}\n${desc}${stay}${meals}`;
    }).join('\n\n');

    setManualItineraryText(beautified);
    setManualItineraryDays(parsed.length);
    toast.success(`✨ Formatted and beautified ${parsed.length} days!`);
  };

  const handleManualInsertNextDay = () => {
    const currentParsed = parseTextItineraryToDays(manualItineraryText, pickupDatePart || '');
    const nextDayNum = (currentParsed.length || 0) + 1;
    const template = `\n\nDay ${nextDayNum}: Sightseeing & Activities\nMorning excursion, local sightseeing, and evening cultural exploration.\nStay: Hotel / Resort Stay\nMeals: Breakfast`;
    setManualItineraryText(prev => (prev ? `${prev.trim()}${template}` : template.trim()));
    setManualItineraryDays(nextDayNum);
    toast.success(`➕ Added Day ${nextDayNum} template!`);
  };

  const handleManualSyncCardsToText = () => {
    if (!manualItineraryDaysList || manualItineraryDaysList.length === 0) {
      toast.error('No day cards to sync');
      return;
    }
    const text = manualItineraryDaysList.map((d: any, idx: number) => {
      const cleanRaw = (d.title || '').replace(/^(?:day\s*\d+|d\d+|\d+[\.\)])\s*[:\-_–—\.]*\s*/i, '').trim();
      const header = `Day ${idx + 1}: ${cleanRaw || 'Sightseeing Tour'}`;
      const descClean = d.description ? `\n${d.description}` : '';
      const hasStay = /(?:^|\n)\s*(?:stay|hotel|overnight stay)\s*:/i.test(d.description || '');
      const hasMeals = /(?:^|\n)\s*(?:meals?|meal plan)\s*:/i.test(d.description || '');
      const stayClean = (d.stay && !hasStay) ? `\nStay: ${d.stay}` : '';
      const mealsClean = (d.meals && !hasMeals) ? `\nMeals: ${d.meals}` : '';
      return `${header}${descClean}${stayClean}${mealsClean}`;
    }).join('\n\n');
    setManualItineraryText(text);
    setManualItineraryDays(manualItineraryDaysList.length);
    setManualItineraryMode('text');
    toast.success(`🔄 Synced ${manualItineraryDaysList.length} cards to Smart Text editor!`);
  };

  const handleManualParseTextToCards = () => {
    if (!manualItineraryText || !manualItineraryText.trim()) {
      toast.error('Please enter itinerary text to parse');
      return;
    }
    const parsed = parseTextItineraryToDays(manualItineraryText, pickupDatePart || '');
    if (parsed.length > 0) {
      const cleanCards = parsed.map((d: any, idx: number) => ({
        date: d.date || (pickupDatePart ? addDaysToDate(pickupDatePart, idx) : ''),
        title: (d.title || `Sightseeing Excursion`).replace(/^(?:day\s*\d+|d\d+|\d+[\.\)])\s*[:\-_–—\.]*\s*/i, '').trim(),
        stay: d.stay || '',
        meals: d.meals || '',
        description: d.description || ''
      }));
      setManualItineraryDaysList(cleanCards);
      setManualItineraryDays(cleanCards.length);
      setManualItineraryMode('cards');
      toast.success(`🪄 Successfully parsed ${cleanCards.length} days into cards!`);
    } else {
      toast.error('Could not parse text into distinct days. Format as Day 1: ..., Day 2: ...');
    }
  };

  const handleApplyManualItineraryToForm = async () => {
    let finalDays: any[] = [];
    if (manualItineraryMode === 'cards') {
      finalDays = manualItineraryDaysList.map((d, idx) => {
        const cleanRaw = (d.title || '').replace(/^(?:day\s*\d+|d\d+|\d+[\.\)])\s*[:\-_–—\.]*\s*/i, '').trim();
        return {
          date: d.date || (pickupDatePart ? addDaysToDate(pickupDatePart, idx) : ''),
          title: cleanRaw ? `Day ${idx + 1}: ${cleanRaw}` : `Day ${idx + 1}: Sightseeing Tour`,
          pickupTime: '09:00 AM',
          dropTime: '08:00 PM',
          stay: d.stay || '',
          meals: d.meals || '',
          description: d.description || ''
        };
      });
    } else {
      const parsed = parseTextItineraryToDays(manualItineraryText, pickupDatePart || '');
      finalDays = parsed.length > 0 ? parsed : [{
        date: pickupDatePart || '',
        title: manualItineraryTitle ? `Day 1: ${manualItineraryTitle.replace(/^(?:day\s*\d+|d\d+|\d+[\.\)])\s*[:\-_–—\.]*\s*/i, '').trim()}` : 'Day 1: Tour Itinerary',
        pickupTime: '09:00 AM',
        dropTime: '08:00 PM',
        stay: '',
        meals: '',
        description: manualItineraryText
      }];
    }

    const mergedDesc = finalDays.map((d: any, idx: number) => {
      const cleanRaw = (d.title || '').replace(/^(?:day\s*\d+|d\d+|\d+[\.\)])\s*[:\-_–—\.]*\s*/i, '').trim();
      const header = `Day ${idx + 1}: ${cleanRaw || 'Sightseeing Tour'}`;
      const descClean = d.description ? `\n${d.description}` : '';
      const hasStay = /(?:^|\n)\s*(?:stay|hotel|overnight stay)\s*:/i.test(d.description || '');
      const hasMeals = /(?:^|\n)\s*(?:meals?|meal plan)\s*:/i.test(d.description || '');
      const stayClean = (d.stay && !hasStay) ? `\nStay: ${d.stay}` : '';
      const mealsClean = (d.meals && !hasMeals) ? `\nMeals: ${d.meals}` : '';
      return `${header}${descClean}${stayClean}${mealsClean}`;
    }).join('\n\n');

    const finalTitle = (manualItineraryTitle || quotationForm.packageTitle || `${finalDays.length}D/${Math.max(0, finalDays.length - 1)}N Custom Odisha Tour`).trim();
    const finalDuration = finalDays.length;

    setQuotationForm((prev: any) => ({
      ...prev,
      packageTitle: finalTitle,
      durationDays: finalDuration,
      itineraryDescription: mergedDesc,
      itinerary: finalDays
    }));

    if (manualSaveAsPreset) {
      await saveQuotationPackagePreset({
        title: finalTitle,
        durationDays: finalDuration,
        duration: `${finalDuration} Days / ${Math.max(0, finalDuration - 1)} Nights`,
        description: mergedDesc,
        itinerary: finalDays
      });
      toast.success(`✨ Manual Package applied & saved to presets library!`);
    } else {
      toast.success(`✨ Manual Package applied exclusively to this quotation!`);
    }

    setShowManualItineraryPanel(false);
    setItineraryViewMode('day_cards');
  };

  const toggleItineraryDayExpand = (idx: number) => {
    setExpandedItineraryDays(prev => {
      const next = new Set(prev);
      if (next.has(idx)) {
        next.delete(idx);
      } else {
        next.add(idx);
      }
      return next;
    });
  };

  const expandAllItineraryDays = () => {
    if (quotationForm.itinerary) {
      setExpandedItineraryDays(new Set(quotationForm.itinerary.map((_: any, i: number) => i)));
    }
  };
  const getMealPlanPremiumValue = (plan: string): number => {
    const p = (plan || '').toUpperCase();
    if (p.includes('CP')) return 500;
    if (p.includes('MAP')) return 1200;
    if (p.includes('AP')) return 2000;
    return 0; // EP (Room Only)
  };

  const getRoomTypeMultiplierValue = (roomType: string): number => {
    const rt = (roomType || '').toLowerCase();
    if (rt.includes('single')) return 0.8;
    if (rt.includes('double')) return 1.0;
    if (rt.includes('triple')) return 1.35;
    if (rt.includes('quadruple')) return 1.6;
    if (rt.includes('family')) return 1.8;
    if (rt.includes('deluxe')) return 1.2;
    if (rt.includes('suite')) return 2.0;
    return 1.0;
  };

  const calculateEffectiveHotelNightRate = (basePrice: number, roomType: string, mealPlan: string): number => {
    const base = Number(basePrice) || 0;
    const mult = getRoomTypeMultiplierValue(roomType);
    const premium = getMealPlanPremiumValue(mealPlan);
    return Math.round(base * mult) + premium;
  };

  const collapseAllItineraryDays = () => {
    setExpandedItineraryDays(new Set());
  };

  const combinedHotelOptions = Array.from(new Set([
    ...savedCustomHotels
  ])).filter(Boolean);

  const safeParseJSON = (data: any, fallback: any = []) => {
    if (!data) return fallback;
    if (typeof data === 'object') return data;
    try {
      return JSON.parse(data);
    } catch (e) {
      return fallback;
    }
  };

  const getPricingTiers = (pkg: any) => {
    if (!pkg) return [];
    const tiers: any[] = [];
    const parsedPricing = safeParseJSON(pkg.pricing);
    if (Array.isArray(parsedPricing) && parsedPricing.length > 0) {
      parsedPricing.forEach((p: any) => {
        tiers.push({
          label: p.label || p.group || 'Pricing Group',
          price: p.price
        });
      });
    }
    if (tiers.length === 0) {
      tiers.push({
        label: 'Standard Base Package Price',
        price: pkg.price || '0'
      });
    }
    return tiers;
  };

  const pricingTiers = getPricingTiers(selectedPkg);

  const handlePackageSelect = (pkgId: string) => {
    if (!pkgId) {
      setSelectedPkg(null);
      setSelectedPricingTierIdx(0);
      return;
    }
    const pkg = packagesList.find(p => p.id === pkgId);
    if (pkg) {
      setSelectedPkg(pkg);
      setSelectedPricingTierIdx(0);
    }
  };

  const handleSaveItineraryAsPackageTemplate = () => {
    const title = (quotationForm.packageTitle || '').trim();
    const duration = parseDurationDays(quotationForm.durationDays);
    const rawDescription = (quotationForm.itineraryDescription || '').trim();

    if (!title && !rawDescription) {
      toast.error('Please enter a Package Title or Description first');
      return;
    }

    let formattedItinerary: any[] = [];
    const parsedTextDays = parseTextItineraryToDays(rawDescription, pickupDatePart || '');

    if (parsedTextDays.length > 0) {
      formattedItinerary = parsedTextDays.map((d, i) => ({
        day: String(i + 1),
        title: d.title || `Day ${i + 1}`,
        description: d.description || '',
        stay: d.stay || '',
        meals: d.meals || ''
      }));
    } else if (Array.isArray(quotationForm.itinerary) && quotationForm.itinerary.length > 0) {
      formattedItinerary = quotationForm.itinerary.map((item: any, idx: number) => ({
        day: String(idx + 1),
        title: item.title || `Day ${idx + 1}`,
        description: item.description || '',
        stay: item.stay || '',
        meals: item.meals || ''
      }));
    } else {
      formattedItinerary = [{ day: '1', title: title || `${duration} Days Package Tour`, description: rawDescription }];
    }

    const durationCount = Math.max(duration, formattedItinerary.length);

    saveQuotationPackagePreset({
      title: title || `${durationCount} Days Package Tour`,
      durationDays: durationCount,
      itineraryDescription: rawDescription,
      itinerary: formattedItinerary
    });
    setIsItineraryMergedView(true);
    toast.success('Package saved & itinerary automatically merged!');
  };

  const applySelectedPackage = (pkgToApply?: any) => {
    const pkg = pkgToApply || selectedPkg;
    if (!pkg) return;

    let duration = parseDurationDays(pkg.durationDays || pkg.duration);

    const { date: currentPickupDate, time: currentPickupTime } = parseDateTime(quotationForm.pickupDate);
    const { time: currentReturnTime } = parseDateTime(quotationForm.returnDate);

    // Parse JSON itinerary if present
    let rawItinerary: any[] = [];
    if (Array.isArray(pkg.itinerary)) {
      rawItinerary = pkg.itinerary;
    } else if (typeof pkg.itinerary === 'string' && pkg.itinerary.trim()) {
      try {
        const parsed = JSON.parse(pkg.itinerary);
        if (Array.isArray(parsed)) rawItinerary = parsed;
      } catch (e) {
        // Plain text fallback
      }
    }

    // If rawItinerary has 1 item that contains multi-day text, parse it into days
    if (rawItinerary.length === 1 && rawItinerary[0]?.description) {
      const parsed = parseTextItineraryToDays(rawItinerary[0].description, currentPickupDate || '');
      if (parsed.length > 1) {
        rawItinerary = parsed;
      }
    } else if (rawItinerary.length === 0 && (pkg.description || pkg.itineraryDescription)) {
      const parsed = parseTextItineraryToDays(pkg.description || pkg.itineraryDescription, currentPickupDate || '');
      if (parsed.length > 0) {
        rawItinerary = parsed;
      }
    }

    let mappedItinerary: any[] = [];
    let fullDesc = pkg.description || pkg.itineraryDescription || '';

    if (rawItinerary.length > 0) {
      duration = Math.max(duration, rawItinerary.length);
      mappedItinerary = rawItinerary.map((dayItem: any, idx: number) => {
        const dayDate = currentPickupDate ? addDaysToDate(currentPickupDate, idx) : '';
        const dayTitle = dayItem.title || `Day ${idx + 1}`;
        const dayDesc = dayItem.details || dayItem.description || '';
        return {
          date: dayDate,
          title: dayTitle,
          pickupTime: dayItem.pickupTime || '09:00 AM',
          dropTime: (dayItem.dropTime && dayItem.dropTime !== '08:00 PM') ? dayItem.dropTime : '07:00 PM',
          description: dayDesc,
          stay: dayItem.stay || '',
          meals: dayItem.meals || ''
        };
      });

      if (rawItinerary.length === 1 && (pkg.description || mappedItinerary[0].description)) {
        fullDesc = (pkg.description || mappedItinerary[0].description).trim();
      } else {
        fullDesc = mappedItinerary.map((d: any, i: number) => {
          const rawTitle = (d.title || '').trim();
          const lineWithoutEmoji = rawTitle.replace(/^[^\w\s]+\s*/, '').trim();
          const hasDayHeader = /^day\s*\d+/i.test(lineWithoutEmoji) || /^d\d+[\s\-_:]/i.test(lineWithoutEmoji);
          const header = hasDayHeader ? rawTitle : `Day ${i + 1}: ${rawTitle}`;
          const descClean = d.description ? `\n${d.description}` : '';
          const hasStay = /(?:^|\n)\s*(?:stay|hotel|overnight stay)\s*:/i.test(d.description || '');
          const hasMeals = /(?:^|\n)\s*(?:meals?|meal plan)\s*:/i.test(d.description || '');
          const stayClean = (d.stay && !hasStay) ? `\nStay: ${d.stay}` : '';
          const mealsClean = (d.meals && !hasMeals) ? `\nMeals: ${d.meals}` : '';
          return `${header}${descClean}${stayClean}${mealsClean}`;
        }).join('\n\n');
      }
    } else {
      mappedItinerary = [{
        date: currentPickupDate || '',
        title: pkg.title || `${duration} Days Tour Package`,
        pickupTime: currentPickupTime || '09:00 AM',
        dropTime: currentReturnTime || '07:00 PM',
        description: fullDesc || pkg.description || ''
      }];
    }

    const durationCount = Math.max(1, duration);
    let computedReturnDate = returnDatePart;
    if (currentPickupDate) {
      computedReturnDate = addDaysToDate(currentPickupDate, durationCount - 1);
    }

    const mappedHotels = parseHotelsFromItinerary(mappedItinerary, currentPickupDate);

    setQuotationForm((prev: any) => ({
      ...prev,
      packageTitle: pkg.title || prev.packageTitle,
      durationDays: durationCount,
      returnDate: currentPickupDate ? `${computedReturnDate} ${returnTimePart || '18:00'}` : prev.returnDate,
      itineraryDescription: fullDesc,
      itinerary: mappedItinerary,
      hotelDetails: mappedHotels.length > 0 ? mappedHotels : prev.hotelDetails
    }));

    setExpandedItineraryDays(new Set(mappedItinerary.map((_, i) => i)));
    setIsItineraryMergedView(true);
    toast.success(`Loaded preset "${pkg.title}" into quotation!`);
  };

  const handleClearAllPackagesFromDatabase = async () => {
    if (!window.confirm('Are you sure you want to delete ALL package presets from the database? This cannot be undone.')) return;
    try {
      const res = await fetch('/api/admin/packages/all', {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!res.ok) throw new Error('Failed to delete packages');
      setPackagesList([]);
      setSelectedPkg(null);
      toast.success('All packages cleared from database!');
    } catch (err: any) {
      console.error(err);
      toast.error(err.message || 'Failed to clear packages');
    }
  };

  React.useEffect(() => {
    const fetchDropdownData = async () => {
      try {
        const [vehiclesRes, pricingRes, locationsRes, driversRes, packagesRes] = await Promise.all([
          fetch('/api/admin/vehicles', { headers: { 'Authorization': `Bearer ${token}` } }),
          fetch('/api/admin/pricing', { headers: { 'Authorization': `Bearer ${token}` } }),
          fetch('/api/admin/locations', { headers: { 'Authorization': `Bearer ${token}` } }),
          fetch('/api/admin/drivers', { headers: { 'Authorization': `Bearer ${token}` } }),
          fetch('/api/admin/packages', { headers: { 'Authorization': `Bearer ${token}` } })
        ]);

        let names: string[] = [];
        if (vehiclesRes.ok) {
          const vehicles = await vehiclesRes.json();
          if (Array.isArray(vehicles)) {
            setRawVehiclesList(vehicles);
            names = names.concat(vehicles.map((v: any) => v.name));
          }
        }
        if (pricingRes.ok) {
          const pricing = await pricingRes.json();
          if (Array.isArray(pricing)) {
            setPricingChart(pricing);
            names = names.concat(pricing.map((p: any) => p.vehicleName));
          }
        }

        const uniqueNames = Array.from(new Set(names))
          .filter(name => typeof name === 'string' && name.trim().length > 0);

        setVehiclesList(uniqueNames);

        if (locationsRes.ok) {
          const locs = await locationsRes.json();
          if (Array.isArray(locs)) {
            setLocationsList(locs.map((l: any) => l.name));
          }
        }

        if (driversRes.ok) {
          const drivers = await driversRes.json();
          if (Array.isArray(drivers)) {
            setDriversList(drivers);
          }
        }

        if (packagesRes.ok) {
          const pkgs = await packagesRes.json();
          if (Array.isArray(pkgs)) {
            setPackagesList(pkgs);
            // NOTE: We do NOT auto-register fetched packages into the session list.
            // The search bar starts empty on every refresh — only packages
            // explicitly created in the current session will appear.
          }
        }
      } catch (err) {
        console.error("Failed to fetch dropdown options:", err);
      }
    };

    if (token) {
      fetchDropdownData();
    }
  }, [token]);

  // Load and merge custom vehicles from database pricingChart into visualVehicles on mount / fetch
  React.useEffect(() => {
    if (pricingChart.length > 0) {
      setVisualVehicles((prev) => {
        const currentNames = new Set(prev.map(v => v.name.toLowerCase()));
        const merged = [...prev];

        pricingChart.forEach((p: any) => {
          const name = p.vehicleName;
          if (name && !currentNames.has(name.toLowerCase())) {
            let icon = '🚗';
            const lowerName = name.toLowerCase();
            if (lowerName.includes('suv') || lowerName.includes('crysta') || lowerName.includes('innova') || lowerName.includes('ertiga')) icon = '🚙';
            else if (lowerName.includes('traveller') || lowerName.includes('tempo')) icon = '🚍';
            else if (lowerName.includes('winger') || lowerName.includes('urbania')) icon = '🚐';
            else if (lowerName.includes('coach') || lowerName.includes('bus')) icon = '🚎';

            const matchedVeh = rawVehiclesList.find(rv => rv.name.toLowerCase() === name.toLowerCase());

            merged.push({
              name: name,
              capacity: parseInt(p.capacity) || 4,
              description: p.description || 'Custom vehicle from fleet',
              icon: icon,
              pricingId: p.id,
              vehicleId: matchedVeh?.id || ''
            });
            currentNames.add(name.toLowerCase());
          }
        });
        return merged;
      });
    }
  }, [pricingChart, rawVehiclesList]);

  const handleCreateCustomVehicle = async () => {
    if (!newVehicleData.name.trim() || !newVehicleData.ratePerDay) {
      toast.error('Please enter vehicle name and daily rate');
      return;
    }
    setAddingVehicle(true);
    try {
      // 1. Post to /api/admin/vehicles
      const vehiclePayload = {
        name: newVehicleData.name,
        type: 'Custom',
        number: 'OD-NEW-' + Math.floor(1000 + Math.random() * 9000),
        capacity: Number(newVehicleData.capacity)
      };

      const vehRes = await fetch('/api/admin/vehicles', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(vehiclePayload)
      });

      if (!vehRes.ok) throw new Error('Failed to save vehicle permanently');

      const savedVehicle = await vehRes.json();

      // 2. Post to /api/admin/pricing
      const pricingPayload = {
        category: 'Custom Fleet',
        icon: 'Car',
        description: newVehicleData.description || 'Custom vehicle added during quotation',
        vehicleName: newVehicleData.name,
        h8: newVehicleData.ratePerDay,
        h12: newVehicleData.ratePerDay,
        extraKm: '15',
        extraHr: '150',
        night: '300',
        popular: 0,
        capacity: `${newVehicleData.capacity} Pax`,
        sortOrder: 99
      };

      const priceRes = await fetch('/api/admin/pricing', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(pricingPayload)
      });

      if (!priceRes.ok) throw new Error('Failed to save pricing rates');

      const savedPricing = await priceRes.json();

      // Update dropdown lists and pricing states
      setRawVehiclesList((prev) => [...prev, savedVehicle]);
      setPricingChart((prev) => [...prev, savedPricing]);
      setVehiclesList((prev) => [...prev, newVehicleData.name]);

      // Automatically allocate 1 of this vehicle
      handleVehicleQtyChange(newVehicleData.name, 1);

      toast.success('Vehicle saved to fleet permanently and allocated!');
      setNewVehicleData({ name: '', capacity: 4, ratePerDay: '', description: '' });
      setShowAddVehicleForm(false);
    } catch (err: any) {
      console.error(err);
      toast.error(err.message || 'Failed to add custom vehicle');
    } finally {
      setAddingVehicle(false);
    }
  };

  const handleDeleteVehicleFromFleet = async (v: any) => {
    if (!window.confirm(`Are you sure you want to permanently delete ${v.name} from the fleet?`)) return;

    try {
      // 1. Delete from pricing table if pricingId exists
      if (v.pricingId) {
        const res = await fetch(`/api/admin/pricing/${v.pricingId}`, {
          method: 'DELETE',
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (!res.ok) throw new Error('Failed to delete pricing details');
      }

      // 2. Delete from vehicles table if vehicleId exists
      if (v.vehicleId) {
        const res = await fetch(`/api/admin/vehicles/${v.vehicleId}`, {
          method: 'DELETE',
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (!res.ok) throw new Error('Failed to delete vehicle details');
      }

      // Update local states
      setVisualVehicles(prev => prev.filter(item => item.name.toLowerCase() !== v.name.toLowerCase()));
      setPricingChart(prev => prev.filter(p => (p.vehicleName || '').toLowerCase() !== v.name.toLowerCase()));
      setVehiclesList(prev => prev.filter(name => name.toLowerCase() !== v.name.toLowerCase()));

      // Also remove it from active quotation rates if it was allocated
      handleVehicleQtyChange(v.name, -999);

      toast.success('Vehicle removed permanently from fleet!');
    } catch (err: any) {
      console.error(err);
      toast.error(err.message || 'Failed to delete vehicle');
    }
  };

  const handleStartEditVehicle = (v: any) => {
    setEditingVehicleName(v.name);
    setEditVehicleData({
      name: v.name,
      capacity: v.capacity,
      ratePerDay: String(getVehicleRatePerDay(v.name)),
      description: v.description || ''
    });
  };

  const handleSaveVehicleEdits = async (v: any) => {
    if (!editVehicleData.name.trim() || !editVehicleData.ratePerDay) {
      toast.error('Please fill name and rate');
      return;
    }

    try {
      // 1. Update vehicles table
      if (v.vehicleId) {
        const res = await fetch(`/api/admin/vehicles/${v.vehicleId}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({
            name: editVehicleData.name,
            capacity: Number(editVehicleData.capacity)
          })
        });
        if (!res.ok) throw new Error('Failed to update vehicle details');
      }

      // 2. Update pricing table
      if (v.pricingId) {
        const res = await fetch(`/api/admin/pricing/${v.pricingId}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({
            vehicleName: editVehicleData.name,
            h8: editVehicleData.ratePerDay,
            h12: editVehicleData.ratePerDay,
            capacity: `${editVehicleData.capacity} Pax`,
            description: editVehicleData.description
          })
        });
        if (!res.ok) throw new Error('Failed to update pricing rates');
        const updatedPricing = await res.json();

        // Update pricing chart state
        setPricingChart(prev => prev.map(p => p.id === v.pricingId ? updatedPricing : p));
      }

      // Update visual vehicles state
      setVisualVehicles(prev => prev.map(item => {
        if (item.name.toLowerCase() === v.name.toLowerCase()) {
          return {
            ...item,
            name: editVehicleData.name,
            capacity: editVehicleData.capacity,
            description: editVehicleData.description
          };
        }
        return item;
      }));

      // Update vehiclesList
      setVehiclesList(prev => prev.map(name => name.toLowerCase() === v.name.toLowerCase() ? editVehicleData.name : name));

      // Update active quotation rates with new name / rate if it was selected
      setQuotationForm((prev: any) => {
        const duration = Number(prev.durationDays) || 1;
        const currentRates = [...(prev.rates || [])];
        const updatedRates = currentRates.map((r: any) => {
          if (r.cabName.toLowerCase() === v.name.toLowerCase()) {
            return {
              ...r,
              cabName: editVehicleData.name,
              rate: Number(editVehicleData.ratePerDay) * duration
            };
          }
          return r;
        });
        return { ...prev, rates: updatedRates };
      });

      toast.success('Vehicle details updated permanently!');
      setEditingVehicleName(null);
    } catch (err: any) {
      console.error(err);
      toast.error(err.message || 'Failed to update vehicle details');
    }
  };

  const handleCustomPackageImageUpload = async (e: React.ChangeEvent<HTMLInputElement>, isEdit = false) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingPackageImage(true);
    const formData = new FormData();
    formData.append('image', file);

    try {
      const res = await fetch('/api/admin/upload', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` },
        body: formData
      });
      if (!res.ok) throw new Error('Upload failed');
      const data = await res.json();
      if (data.url) {
        if (isEdit) {
          setEditPackageData(prev => ({ ...prev, image: data.url }));
        } else {
          setNewPackageData(prev => ({ ...prev, image: data.url }));
        }
        toast.success('Package image uploaded successfully!');
      }
    } catch (err) {
      console.error(err);
      toast.error('Failed to upload image');
    } finally {
      setUploadingPackageImage(false);
    }
  };

  const handleLocationImageUpload = async (dayIdx: number, locIdx: number, file: File) => {
    if (!file) return;
    const key = `${dayIdx}-${locIdx}`;
    setUploadingLocationImageId(key);
    const formData = new FormData();
    formData.append('image', file);

    try {
      const res = await fetch('/api/admin/upload', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` },
        body: formData
      });
      if (!res.ok) throw new Error('Upload failed');
      const data = await res.json();
      if (data.url) {
        setQuotationForm((prev: any) => {
          const updatedItinerary = [...(prev.itinerary || [])];
          if (updatedItinerary[dayIdx]) {
            const day = { ...updatedItinerary[dayIdx] };
            const locs = Array.isArray(day.locations) ? [...day.locations] : [];
            if (locs[locIdx]) {
              locs[locIdx] = {
                ...locs[locIdx],
                image: data.url,
                images: [data.url]
              };
            }
            day.locations = locs;
            updatedItinerary[dayIdx] = day;
          }
          return { ...prev, itinerary: updatedItinerary };
        });
        toast.success('Location photo uploaded successfully!');
      }
    } catch (err) {
      console.error(err);
      toast.error('Failed to upload location photo');
    } finally {
      setUploadingLocationImageId(null);
    }
  };

  const handleCreateCustomPackage = async () => {
    if (!newPackageData.title.trim() || !newPackageData.duration.trim()) {
      toast.error('Please fill in Package Title and Duration');
      return;
    }

    setAddingPackage(true);
    try {
      const finalItinerary = newPackageDays.map(d => ({
        day: String(d.day),
        title: d.title || `Day ${d.day}`,
        location: d.location || '',
        pickupTime: d.pickupTime || '09:00 AM',
        dropTime: (d.dropTime && d.dropTime !== '08:00 PM') ? d.dropTime : '07:00 PM',
        details: d.details || `Details for Day ${d.day}`,
        description: d.details || `Details for Day ${d.day}`,
        stay: d.stay || '',
        meals: d.meals || ''
      }));

      const durationCount = newPackageDays.length;
      const presetObj = {
        title: newPackageData.title.trim(),
        durationDays: durationCount,
        duration: newPackageData.duration,
        description: newPackageData.description || 'Custom Travel Package',
        itinerary: finalItinerary
      };

      saveQuotationPackagePreset(presetObj);
      setShowAddPackageForm(false);

      // Instantly populate itinerary and duration into quotation form
      applySelectedPackage(presetObj);

      setNewPackageData({ title: '', description: '', duration: '3 Days', image: '' });
      toast.success('New quotation package preset created and loaded into quotation!');
    } catch (err: any) {
      console.error(err);
      toast.error(err.message || 'Failed to save new package');
    } finally {
      setAddingPackage(false);
    }
  };



  const handleDeletePackageFromDatabase = async (pkg: any) => {
    if (!window.confirm(`Are you sure you want to permanently delete package: ${pkg.title}?`)) return;
    try {
      const res = await fetch(`/api/admin/packages/${pkg.id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!res.ok) throw new Error('Failed to delete package from database');

      setPackagesList(prev => prev.filter(p => p.id !== pkg.id));
      if (selectedPkg && selectedPkg.id === pkg.id) {
        setSelectedPkg(null);
        setSelectedPricingTierIdx(0);
      }
      toast.success('Package deleted permanently!');
    } catch (err: any) {
      console.error(err);
      toast.error(err.message || 'Failed to delete package');
    }
  };

  const handleStartEditPackage = (pkg: any) => {
    let title = pkg.title || '';
    let location = '';
    const match = title.match(/^\[(.*?)\]\s*(.*)$/);
    if (match) {
      location = match[1];
      title = match[2];
    }
    setEditingPackageId(pkg.id);
    setEditPackageData({
      title,
      location,
      description: pkg.description || '',
      duration: pkg.duration || '',
      price: String(pkg.price || ''),
      image: pkg.image || ''
    });
  };

  const handleSavePackageEdits = async (pkg: any) => {
    if (!editPackageData.title.trim() || !editPackageData.duration || !editPackageData.price) {
      toast.error('Please fill in Title, Duration, and Price');
      return;
    }

    try {
      const finalTitle = editPackageData.location
        ? `[${editPackageData.location}] ${editPackageData.title.trim()}`
        : editPackageData.title.trim();

      const payload = {
        ...pkg,
        title: finalTitle,
        description: editPackageData.description,
        duration: editPackageData.duration,
        price: String(editPackageData.price),
        image: editPackageData.image
      };

      const res = await fetch(`/api/admin/packages/${pkg.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });

      if (!res.ok) throw new Error('Failed to update package details');
      const updated = await res.json();

      setPackagesList(prev => prev.map(p => p.id === pkg.id ? updated : p));
      if (selectedPkg && selectedPkg.id === pkg.id) {
        setSelectedPkg(updated);
      }

      toast.success('Package updated permanently!');
      setEditingPackageId(null);
    } catch (err: any) {
      console.error(err);
      toast.error(err.message || 'Failed to save package updates');
    }
  };

  const combinedVehicles = Array.from(new Set([...vehiclesList, ...fallbackVehicles]));
  const combinedLocations = Array.from(new Set([...locationsList, ...locationOptions]));

  const parseDateTime = (dateTimeStr: string) => {
    if (!dateTimeStr) return { date: '', time: '09:00' };

    const tIndex = dateTimeStr.indexOf('T');
    const spaceIndex = dateTimeStr.indexOf(' ');

    let datePart = '';
    let timePart = '';

    if (tIndex !== -1) {
      datePart = dateTimeStr.substring(0, tIndex);
      timePart = dateTimeStr.substring(tIndex + 1);
    } else if (spaceIndex !== -1) {
      datePart = dateTimeStr.substring(0, spaceIndex);
      timePart = dateTimeStr.substring(spaceIndex + 1);
    } else {
      if (dateTimeStr.includes('-') && dateTimeStr.length === 10) {
        datePart = dateTimeStr;
      }
    }

    const d = new Date(dateTimeStr);
    if (!datePart && !isNaN(d.getTime())) {
      const pad = (n: number) => String(n).padStart(2, '0');
      datePart = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
      timePart = `${pad(d.getHours())}:${pad(d.getMinutes())}`;
    }

    return {
      date: datePart || '',
      time: timePart ? timePart.substring(0, 5) : '09:00'
    };
  };

  const formatDateForInput = (val: string): string => {
    if (!val) return '';
    const parsed = parseDateTime(val);
    return parsed.date || '';
  };

  const parseDateOnly = (dateStr: string): Date | null => {
    if (!dateStr) return null;
    const parts = dateStr.split('-');
    if (parts.length === 3) {
      const y = parseInt(parts[0], 10);
      const m = parseInt(parts[1], 10) - 1; // 0-indexed month
      const d = parseInt(parts[2], 10);
      if (!isNaN(y) && !isNaN(m) && !isNaN(d)) {
        return new Date(y, m, d);
      }
    }
    const dObj = new Date(dateStr);
    return isNaN(dObj.getTime()) ? null : dObj;
  };

  const getDaysDiff = (dateStr1: string, dateStr2: string): number => {
    const d1 = parseDateOnly(dateStr1);
    const d2 = parseDateOnly(dateStr2);
    if (!d1 || !d2) return 1;
    const utc1 = Date.UTC(d1.getFullYear(), d1.getMonth(), d1.getDate());
    const utc2 = Date.UTC(d2.getFullYear(), d2.getMonth(), d2.getDate());
    const diffMs = utc2 - utc1;
    return Math.max(1, Math.floor(diffMs / (1000 * 60 * 60 * 24)) + 1);
  };

  const getNightsDiff = (dateStr1: string, dateStr2: string): number => {
    const d1 = parseDateOnly(dateStr1);
    const d2 = parseDateOnly(dateStr2);
    if (!d1 || !d2) return 1;
    const utc1 = Date.UTC(d1.getFullYear(), d1.getMonth(), d1.getDate());
    const utc2 = Date.UTC(d2.getFullYear(), d2.getMonth(), d2.getDate());
    const diffMs = utc2 - utc1;
    return Math.max(1, Math.floor(diffMs / (1000 * 60 * 60 * 24)));
  };

  const parseDurationDays = (durationStr: any): number => {
    if (typeof durationStr === 'number') return Math.max(1, durationStr);
    if (!durationStr || typeof durationStr !== 'string') return 1;
    const str = durationStr.trim();

    const dayMatch = str.match(/(\d+)\s*(?:days?|d\b)/i);
    if (dayMatch) {
      return Math.max(1, parseInt(dayMatch[1], 10));
    }

    const nightMatch = str.match(/(\d+)\s*(?:nights?|n\b)/i);
    if (nightMatch) {
      return Math.max(1, parseInt(nightMatch[1], 10) + 1);
    }

    const numMatch = str.match(/\d+/);
    if (numMatch) {
      return Math.max(1, parseInt(numMatch[0], 10));
    }

    return 1;
  };

  const parseTextItineraryToDays = (text: string, startDateStr: string = '') => {
    if (!text || !text.trim()) return [];
    const normalizedText = text.replace(/\r\n/g, '\n').replace(/\r/g, '\n').trim();
    const rawLines = normalizedText.split('\n').map(l => l.trim()).filter(Boolean);
    const parsedDays: any[] = [];
    let currentDay: any = null;

    const isHeaderLine = (line: string): boolean => {
      const trimmed = line.trim();
      if (!trimmed) return false;
      const stripped = trimmed.replace(/^[#\*\_\-\•\>\s]+/, '').trim();
      
      // 1. Matches: "Day 1", "Day 01", "Day 1:", "Day 1 -", "Day 1.", "Day-1", "DAY 1"
      if (/^day\s*\d+/i.test(stripped)) return true;
      
      // 2. Matches: "D1:", "D01:", "D1 -", "D1 "
      if (/^d\d+[\s\-_:\.]/i.test(stripped)) return true;
      
      // 3. Matches: "Day One", "Day Two", etc.
      if (/^day\s*(?:one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve)/i.test(stripped)) return true;
      
      // 4. Matches numbered lists: "1. Day 1: ...", "1) Day 1", "1. Arrival in ...", "1) Puri Tour"
      if (/^\d+[\.\)]\s*(?:day\s*\d+|[a-zA-Z])/i.test(stripped) && stripped.length <= 120) {
        if (!/^\d+\s*(?:hours?|hrs?|km|kms?|pax|persons?|nights?|adults?|rooms?)/i.test(stripped)) {
          return true;
        }
      }
      return false;
    };

    const buildDayObj = (day: any, dayIdx: number) => {
      let extractedStay = '';
      let extractedMeals = '';
      const cleanDescLines = (day.descLines || []).filter((line: string) => {
        const stayMatch = line.match(/^(?:stay|hotel|night stay|overnight stay|overnight|halt)\s*[:\-]\s*(.+)$/i);
        if (stayMatch) {
          if (!extractedStay) extractedStay = stayMatch[1].trim();
          return false;
        }
        const mealMatch = line.match(/^(?:meals?|meal plan|food)\s*[:\-]\s*(.+)$/i);
        if (mealMatch) {
          if (!extractedMeals) extractedMeals = mealMatch[1].trim();
          return false;
        }
        return true;
      });

      // Clean title from markdown, numbers, and "Day X:" prefixes so it never causes double headers
      let rawTitle = (day.title || '').trim();
      rawTitle = rawTitle
        .replace(/^[#\*\_\-\•\>\s]+/, '')
        .replace(/[#\*\_\s]+$/, '')
        .replace(/^(?:day\s*\d+|d\d+|\d+[\.\)])\s*[:\-_–—\.]*\s*/i, '')
        .trim();

      const finalTitle = rawTitle ? `Day ${dayIdx + 1}: ${rawTitle}` : `Day ${dayIdx + 1}: Sightseeing Tour`;

      return {
        date: startDateStr ? addDaysToDate(startDateStr, dayIdx) : '',
        title: finalTitle,
        pickupTime: '09:00 AM',
        dropTime: '08:00 PM',
        description: cleanDescLines.join('\n').trim(),
        stay: extractedStay || '',
        meals: extractedMeals || ''
      };
    };

    rawLines.forEach((line) => {
      if (isHeaderLine(line)) {
        if (currentDay) {
          parsedDays.push(buildDayObj(currentDay, parsedDays.length));
        }
        currentDay = { title: line, descLines: [] };
      } else {
        if (currentDay) {
          currentDay.descLines.push(line);
        } else {
          currentDay = {
            title: `Day 1: Sightseeing Excursion`,
            descLines: [line]
          };
        }
      }
    });

    if (currentDay) {
      parsedDays.push(buildDayObj(currentDay, parsedDays.length));
    }

    // Fallback: If only 1 day was found but user pasted multiple paragraphs separated by blank lines
    if (parsedDays.length === 1 && normalizedText.includes('\n\n')) {
      const paragraphs = normalizedText.split(/\n\s*\n/).map(p => p.trim()).filter(Boolean);
      if (paragraphs.length > 1) {
        return paragraphs.map((para, idx) => {
          const pLines = para.split('\n').map(l => l.trim()).filter(Boolean);
          const firstLine = pLines[0] || `Day ${idx + 1}: Sightseeing Excursion`;
          const remainingLines = pLines.slice(1);
          return buildDayObj({
            title: isHeaderLine(firstLine) ? firstLine : `Day ${idx + 1}: ${firstLine.slice(0, 55)}`,
            descLines: remainingLines.length > 0 ? remainingLines : [firstLine]
          }, idx);
        });
      }
    }

    return parsedDays;
  };

  const addDaysToDate = (dateStr: string, days: number): string => {
    const d = parseDateOnly(dateStr);
    if (!d || isNaN(days)) return '';
    d.setDate(d.getDate() + days);
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  };

  const adjustItineraryLength = (itinerary: any[], newDuration: number, startDateStr: string) => {
    if (newDuration <= 0) return [];
    let result = [...itinerary];

    // If single item containing multi-day text, parse it into distinct days first
    if (result.length === 1 && result[0]?.description) {
      const parsed = parseTextItineraryToDays(result[0].description, startDateStr);
      if (parsed.length > 1) {
        result = parsed;
      }
    }

    if (result.length > newDuration) {
      result = result.slice(0, newDuration);
    } else if (result.length < newDuration) {
      for (let idx = result.length; idx < newDuration; idx++) {
        result.push({
          date: startDateStr ? addDaysToDate(startDateStr, idx) : '',
          title: `Day ${idx + 1}`,
          pickupTime: '09:00 AM',
          dropTime: '07:00 PM',
          description: '',
          stay: '',
          meals: ''
        });
      }
    }
    // Always make sure the dates align
    if (startDateStr) {
      result = result.map((day, idx) => ({
        ...day,
        date: addDaysToDate(startDateStr, idx)
      }));
    }
    return result;
  };

  const parseHotelsFromItinerary = (itineraryDays: any[], startDateStr: string) => {
    const hotelRows: any[] = [];
    if (!Array.isArray(itineraryDays) || itineraryDays.length <= 1) return hotelRows;

    // We only care about nights, which are N-1 days of stay.
    const nights = itineraryDays.slice(0, -1);

    let i = 0;
    while (i < nights.length) {
      const stayVal = (nights[i].stay || '').trim();
      if (!stayVal || stayVal.toLowerCase() === 'no stay' || stayVal.toLowerCase() === 'none' || stayVal.toLowerCase() === 'train' || stayVal.toLowerCase() === 'flight') {
        i++;
        continue;
      }

      let j = i;
      while (j < nights.length && (nights[j].stay || '').trim() === stayVal) {
        j++;
      }

      const nightsCount = j - i;
      const checkInDate = startDateStr ? addDaysToDate(startDateStr, i) : '';
      const checkOutDate = startDateStr ? addDaysToDate(startDateStr, j) : '';

      // Find matching hotel
      let matchedHotelName = stayVal;
      const lowerStay = stayVal.toLowerCase();
      const foundHotel = (hotels || []).find((h: any) =>
        h.name.toLowerCase().includes(lowerStay) || lowerStay.includes(h.name.toLowerCase())
      ) || (savedHotelPresets || []).find((h: any) =>
        (h.hotelName || '').toLowerCase().includes(lowerStay) || lowerStay.includes((h.hotelName || '').toLowerCase())
      );

      if (foundHotel) {
        matchedHotelName = foundHotel.hotelName || `${foundHotel.name}, ${foundHotel.location}`;
      }

      hotelRows.push({
        hotelName: matchedHotelName,
        checkIn: checkInDate,
        checkOut: checkOutDate,
        nights: nightsCount,
        roomCategory: 'Deluxe Room',
        roomsCount: 1,
        roomType: 'Double',
        mealPlan: 'CP'
      });

      i = j;
    }

    return hotelRows;
  };

  const { date: pickupDatePart, time: pickupTimePart } = parseDateTime(quotationForm.pickupDate);
  const { date: returnDatePart, time: returnTimePart } = parseDateTime(quotationForm.returnDate);

  const handlePickupDateChange = (newDate: string) => {
    const oldDate = pickupDatePart;
    setQuotationForm((prev: any) => {
      let updatedItinerary = prev.itinerary || [];
      let updatedHotels = prev.hotelDetails || [];
      let newReturnDate = returnDatePart;

      if (oldDate && newDate && oldDate !== newDate) {
        const d1 = new Date(oldDate);
        const d2 = new Date(newDate);
        if (!isNaN(d1.getTime()) && !isNaN(d2.getTime())) {
          const utc1 = Date.UTC(d1.getFullYear(), d1.getMonth(), d1.getDate());
          const utc2 = Date.UTC(d2.getFullYear(), d2.getMonth(), d2.getDate());
          const deltaDays = Math.floor((utc2 - utc1) / (1000 * 60 * 60 * 24));

          if (deltaDays !== 0) {
            // Shift all itinerary dates
            updatedItinerary = updatedItinerary.map((day: any) => {
              if (!day.date) return day;
              return { ...day, date: addDaysToDate(day.date, deltaDays) };
            });

            // Shift all hotel dates
            updatedHotels = updatedHotels.map((h: any) => ({
              ...h,
              checkIn: h.checkIn ? addDaysToDate(h.checkIn, deltaDays) : '',
              checkOut: h.checkOut ? addDaysToDate(h.checkOut, deltaDays) : ''
            }));

            // Also shift return date if it exists
            if (returnDatePart) {
              newReturnDate = addDaysToDate(returnDatePart, deltaDays);
            }
          }
        }
      } else if (newDate) {
        if (returnDatePart) {
          const duration = getDaysDiff(newDate, returnDatePart);
          return {
            ...prev,
            pickupDate: `${newDate} ${pickupTimePart}`,
            durationDays: duration,
            itinerary: adjustItineraryLength(prev.itinerary || [], duration, newDate)
          };
        } else {
          const duration = prev.durationDays || 1;
          newReturnDate = addDaysToDate(newDate, duration - 1);
          updatedItinerary = adjustItineraryLength(prev.itinerary || [], duration, newDate);
        }
      }

      return {
        ...prev,
        pickupDate: `${newDate} ${pickupTimePart}`,
        returnDate: `${newReturnDate} ${returnTimePart}`,
        itinerary: updatedItinerary,
        hotelDetails: updatedHotels
      };
    });
  };

  const handlePickupTimeChange = (newTime: string) => {
    setQuotationForm((prev: any) => ({ ...prev, pickupDate: `${pickupDatePart} ${newTime}` }));
  };

  const handleReturnDateChange = (newDate: string) => {
    setQuotationForm((prev: any) => {
      let duration = prev.durationDays || 1;
      let updatedItinerary = prev.itinerary || [];
      if (pickupDatePart && newDate) {
        duration = getDaysDiff(pickupDatePart, newDate);
        updatedItinerary = adjustItineraryLength(prev.itinerary || [], duration, pickupDatePart);
      }
      return {
        ...prev,
        returnDate: `${newDate} ${returnTimePart}`,
        durationDays: duration,
        itinerary: updatedItinerary
      };
    });
  };

  const handleReturnTimeChange = (newTime: string) => {
    setQuotationForm((prev: any) => ({ ...prev, returnDate: `${returnDatePart} ${newTime}` }));
  };

  const handlePaxCountChange = (newPax: number) => {
    const pax = Math.max(0, newPax);
    const recommendedRooms = Math.ceil(pax / 2);

    const updatedHotels = (quotationForm.hotelDetails || []).map((h: any) => ({
      ...h,
      roomsCount: recommendedRooms
    }));

    const updatedRates = (quotationForm.rates || []).map((r: any) => {
      const lowerName = (r.cabName || '').toLowerCase();
      if (
        lowerName.includes('pax') ||
        lowerName.includes('person') ||
        lowerName.includes('guest') ||
        lowerName.includes('ticket') ||
        lowerName.includes('per head') ||
        lowerName.includes('per person')
      ) {
        return { ...r, qty: pax };
      }
      return r;
    });

    setQuotationForm((prev: any) => ({
      ...prev,
      paxCount: pax,
      hotelDetails: updatedHotels,
      rates: updatedRates
    }));
  };

  const handleDurationDaysChange = (newDuration: number) => {
    const duration = Math.max(1, newDuration);

    const newExpanded = new Set<number>();
    for (let i = 0; i < duration; i++) {
      newExpanded.add(i);
    }
    setExpandedItineraryDays(newExpanded);

    setQuotationForm((prev: any) => {
      let newReturnDate = returnDatePart;
      let updatedItinerary = prev.itinerary || [];

      if (pickupDatePart) {
        newReturnDate = duration > 0 ? addDaysToDate(pickupDatePart, duration - 1) : pickupDatePart;
      }
      updatedItinerary = adjustItineraryLength(prev.itinerary || [], duration, pickupDatePart || '');

      const updatedRates = (prev.rates || []).map((r: any) => {
        const ratePerDay = r.ratePerDay || getVehicleRatePerDay(r.cabName);
        if (ratePerDay > 0) {
          return {
            ...r,
            ratePerDay: ratePerDay,
            rate: ratePerDay * duration * (Number(r.qty) || 1)
          };
        }
        return r;
      });

      return {
        ...prev,
        durationDays: duration,
        returnDate: `${newReturnDate} ${returnTimePart}`,
        itinerary: updatedItinerary,
        rates: updatedRates
      };
    });
  };

  const handleVehicleQtyChange = (vehicleName: string, change: number) => {
    const duration = Number(quotationForm.durationDays) || 1;
    const ratePerDay = getVehicleRatePerDay(vehicleName);
    const tripRate = ratePerDay * duration;

    setQuotationForm((prev: any) => {
      const currentRates = [...(prev.rates || [])];
      const existingIdx = currentRates.findIndex(
        (r: any) => (r.cabName || '').toLowerCase() === vehicleName.toLowerCase()
      );

      if (existingIdx !== -1) {
        const currentQty = currentRates[existingIdx].qty || 0;
        const newQty = Math.max(0, currentQty + change);

        if (newQty === 0) {
          currentRates.splice(existingIdx, 1);
        } else {
          const existingRate = currentRates[existingIdx].rate ?? tripRate;
          currentRates[existingIdx] = {
            ...currentRates[existingIdx],
            qty: newQty,
            rate: existingRate
          };
        }
      } else if (change > 0) {
        currentRates.push({
          cabName: vehicleName,
          qty: change,
          rate: tripRate
        });
      }

      return {
        ...prev,
        rates: currentRates
      };
    });
  };

  const handleVehicleRateChange = (vehicleName: string, newRatePerDay: number) => {
    const duration = Number(quotationForm.durationDays) || 1;
    const newTripRate = newRatePerDay * duration;

    setQuotationForm((prev: any) => {
      const currentRates = [...(prev.rates || [])];
      const existingIdx = currentRates.findIndex(
        (r: any) => (r.cabName || '').toLowerCase() === vehicleName.toLowerCase()
      );

      if (existingIdx !== -1) {
        currentRates[existingIdx] = {
          ...currentRates[existingIdx],
          rate: newTripRate
        };
      }

      return {
        ...prev,
        rates: currentRates
      };
    });
  };

  const getAllocatedVehicleRates = (vehicleName: string) => {
    const duration = Number(quotationForm.durationDays) || 1;
    const matched = (quotationForm.rates || []).find(
      (r: any) => (r.cabName || '').toLowerCase() === vehicleName.toLowerCase()
    );

    if (matched) {
      const totalTripPrice = Number(matched.rate) || 0;
      const ratePerDay = Math.round(totalTripPrice / duration);
      return { ratePerDay, totalTripPrice };
    }

    const ratePerDay = getVehicleRatePerDay(vehicleName);
    return { ratePerDay, totalTripPrice: ratePerDay * duration };
  };

  const getVehicleQtyFromRates = (vehicleName: string): number => {
    const matched = (quotationForm.rates || []).find(
      (r: any) => (r.cabName || '').toLowerCase() === vehicleName.toLowerCase()
    );
    return matched ? Number(matched.qty) || 0 : 0;
  };

  const calculateTotalSeatingCapacity = (): number => {
    let totalCapacity = 0;
    (quotationForm.rates || []).forEach((r: any) => {
      const matched = VISUAL_VEHICLES.find(
        (vv) => (vv.name || '').toLowerCase() === (r.cabName || '').toLowerCase()
      );
      if (matched) {
        totalCapacity += (Number(r.qty) || 0) * matched.capacity;
      } else {
        const name = (r.cabName || '').toLowerCase();
        let cap = 0;
        if (name.includes('dzire') || name.includes('sedan') || name.includes('etios') || name.includes('xcent') || name.includes('amaze')) cap = 4;
        else if (name.includes('ertiga')) cap = 6;
        else if (name.includes('crysta') || name.includes('innova')) cap = 7;
        else if (name.includes('winger')) cap = 9;
        else if (name.includes('13-seater') || name.includes('13 seater')) cap = 13;
        else if (name.includes('17-seater') || name.includes('17 seater')) cap = 17;
        else if (name.includes('25-seater') || name.includes('25 seater')) cap = 25;
        else if (name.includes('35-seater') || name.includes('35 seater')) cap = 35;
        else if (name.includes('44-seater') || name.includes('44 seater') || name.includes('44')) cap = 44;
        else if (name.includes('coach') || name.includes('bus')) cap = 45;

        totalCapacity += (Number(r.qty) || 0) * cap;
      }
    });
    return totalCapacity;
  };

  const handleHotelCheckInChange = (idx: number, newCheckIn: string) => {
    setQuotationForm((prev: any) => {
      const hotelsList = [...prev.hotelDetails];
      const h = { ...hotelsList[idx], checkIn: newCheckIn };
      if (h.checkIn && h.nights) {
        h.checkOut = addDaysToDate(h.checkIn, h.nights);
      } else if (h.checkIn && h.checkOut) {
        h.nights = getNightsDiff(h.checkIn, h.checkOut);
      }
      hotelsList[idx] = h;
      return { ...prev, hotelDetails: hotelsList };
    });
  };

  const handleMoveHotelOption = (indexInForm: number, direction: 'up' | 'down') => {
    setQuotationForm((prev: any) => {
      const currentList = [...(prev.hotelDetails || [])];
      const targetIndex = direction === 'up' ? indexInForm - 1 : indexInForm + 1;
      if (targetIndex < 0 || targetIndex >= currentList.length) return prev;
      const temp = currentList[indexInForm];
      currentList[indexInForm] = currentList[targetIndex];
      currentList[targetIndex] = temp;
      return { ...prev, hotelDetails: currentList };
    });
  };

  const handleToggleAmenity = (indexInForm: number, amenityName: string) => {
    setQuotationForm((prev: any) => ({
      ...prev,
      hotelDetails: (prev.hotelDetails || []).map((h: any, j: number) => {
        if (j !== indexInForm) return h;
        const currentArr: string[] = Array.isArray(h.amenities)
          ? h.amenities
          : (typeof h.amenities === 'string' && h.amenities ? h.amenities.split(', ') : []);
        const exists = currentArr.includes(amenityName);
        const updatedArr = exists ? currentArr.filter(a => a !== amenityName) : [...currentArr, amenityName];
        return {
          ...h,
          amenities: updatedArr,
          details: updatedArr.length > 0 ? `Includes: ${updatedArr.join(', ')}` : (h.details || '')
        };
      })
    }));
  };

  const handleHotelCheckOutChange = (idx: number, newCheckOut: string) => {
    setQuotationForm((prev: any) => {
      const hotelsList = [...prev.hotelDetails];
      const h = { ...hotelsList[idx], checkOut: newCheckOut };
      if (h.checkIn && h.checkOut) {
        h.nights = getNightsDiff(h.checkIn, h.checkOut);
      } else if (h.checkOut && h.nights) {
        h.checkIn = addDaysToDate(h.checkOut, -h.nights);
      }
      hotelsList[idx] = h;
      return { ...prev, hotelDetails: hotelsList };
    });
  };

  const handleHotelNightsChange = (idx: number, newNights: number) => {
    setQuotationForm((prev: any) => {
      const hotelsList = [...prev.hotelDetails];
      const h = { ...hotelsList[idx], nights: Math.max(1, newNights) };
      if (h.checkIn) {
        h.checkOut = addDaysToDate(h.checkIn, h.nights);
      } else if (h.checkOut) {
        h.checkIn = addDaysToDate(h.checkOut, -h.nights);
      }
      hotelsList[idx] = h;
      return { ...prev, hotelDetails: hotelsList };
    });
  };

  const getVehicleRatePerDay = (name: string): number => {
    const matched = (pricingChart || []).find(
      (p: any) => (p.vehicleName || '').toLowerCase() === (name || '').toLowerCase()
    );
    if (matched) {
      const rate = Number(matched.h12) || Number(matched.h8) || 0;
      if (rate > 0) return rate;
    }

    const n = (name || '').toLowerCase();
    if (n.includes('dzire') || n.includes('sedan') || n.includes('etios')) return 2500;
    if (n.includes('ertiga')) return 3500;
    if (n.includes('crysta') || n.includes('innova')) return 5000;
    if (n.includes('12-seater') || n.includes('13-seater') || n.includes('tempo')) return 6500;
    if (n.includes('17-seater') || n.includes('urbania')) return 8500;
    if (n.includes('winger')) return 5500;
    if (n.includes('coach') || n.includes('bus')) return 12000;
    return 3000;
  };

  const getHotelBasePrice = (name: string, roomType: string): number => {
    if (!name) return 2500;

    // 1. Clean the selected value by taking the part before the comma
    const cleanName = name.split(',')[0].trim().toLowerCase();

    // 2. Search in fetched hotels
    const hotelObj = (hotels || []).find((h: any) => {
      const hName = (h.name || '').toLowerCase();
      return hName === cleanName || hName.includes(cleanName) || cleanName.includes(hName);
    });

    // Helper to extract numeric price
    const extractPrice = (priceStr: any): number => {
      if (!priceStr) return 0;
      const parsed = parseInt(String(priceStr).replace(/[^\d]/g, ''), 10);
      return isNaN(parsed) ? 0 : parsed;
    };

    let basePrice = 0;
    if (hotelObj) {
      basePrice = extractPrice(hotelObj.price);
    }

    if (basePrice <= 0) {
      // Category-based fallback if hotel contains star classification
      const lowerName = name.toLowerCase();
      if (lowerName.includes('5 star') || lowerName.includes('5star') || lowerName.includes('luxury')) {
        basePrice = 7500;
      } else if (lowerName.includes('4 star') || lowerName.includes('4star') || lowerName.includes('premium')) {
        basePrice = 4500;
      } else if (lowerName.includes('3 star') || lowerName.includes('3star')) {
        basePrice = 3000;
      } else {
        basePrice = 2500;
      }
    }

    // Apply multipliers based on roomType (Single, Double, Triple, Suite, etc.)
    const rt = (roomType || '').toLowerCase();
    if (rt.includes('single')) {
      return Math.round(basePrice * 0.75); // Single sharing is cheaper
    }
    if (rt.includes('double')) {
      return basePrice; // Double sharing is the standard base price
    }
    if (rt.includes('triple')) {
      return Math.round(basePrice * 1.35); // Extra mattress/bed
    }
    if (rt.includes('quadruple')) {
      return Math.round(basePrice * 1.6);
    }
    if (rt.includes('family')) {
      return Math.round(basePrice * 1.8);
    }
    if (rt.includes('suite')) {
      return Math.round(basePrice * 2.2); // Luxury executive suite premium
    }
    if (rt.includes('deluxe')) {
      return Math.round(basePrice * 1.25); // Deluxe room premium
    }

    return basePrice;
  };

  const getMealPremium = (mealPlan: string): number => {
    const mp = (mealPlan || '').toUpperCase();
    if (mp === 'EP') return 0;
    if (mp === 'CP') return 300;
    if (mp === 'MAP') return 800;
    if (mp === 'AP') return 1500;
    return 300;
  };

  const getHotelEstimate = (h: any) => {
    if (!h || !h.hotelName) return 0;
    const baseRate = Number(h.pricePerNight) || 0;
    const roomExtra = Number(h.roomExtraPrice) || 0;
    const effectiveNightRate = baseRate + roomExtra;
    return (Number(h.nights) || 1) * (Number(h.roomsCount) || 1) * effectiveNightRate;
  };

  const calcQuotationRates = (qOrRatesJson: any, customGstRate: number = 5) => {
    try {
      let ratesJson: any = '[]';
      let hotelDetailsJson: any = '[]';
      let quotationType = 'E-Tour';
      let manualSubtotalOverride: any = null;
      let manualDiscountOverride: any = null;
      let manualTaxOverride: any = null;
      let manualAdvanceOverride: any = null;
      let discountType = 'none';
      let discountValue = 0;
      let gstRate = customGstRate;
      let advancePercent = 50;

      if (typeof qOrRatesJson === 'object' && qOrRatesJson !== null && !Array.isArray(qOrRatesJson)) {
        ratesJson = qOrRatesJson.rates || '[]';
        hotelDetailsJson = qOrRatesJson.hotelDetails || '[]';
        quotationType = qOrRatesJson.quotationType || 'E-Tour';
        manualSubtotalOverride = qOrRatesJson.manualSubtotalOverride;
        manualDiscountOverride = qOrRatesJson.manualDiscountOverride;
        manualTaxOverride = qOrRatesJson.manualTaxOverride;
        manualAdvanceOverride = qOrRatesJson.manualAdvanceOverride;
        discountType = qOrRatesJson.discountType || 'none';
        discountValue = Number(qOrRatesJson.discountValue) || 0;
        gstRate = Number(qOrRatesJson.gstRate) !== undefined && qOrRatesJson.gstRate !== null ? Number(qOrRatesJson.gstRate) : customGstRate;
        advancePercent = qOrRatesJson.advancePercent !== undefined && qOrRatesJson.advancePercent !== null ? Number(qOrRatesJson.advancePercent) : 50;
      } else {
        ratesJson = qOrRatesJson || '[]';
      }

      const rates = typeof ratesJson === 'string' ? JSON.parse(ratesJson || '[]') : (Array.isArray(ratesJson) ? ratesJson : []);
      const arr = Array.isArray(rates) ? rates : [];
      let autoVehicleSub = 0;
      arr.forEach((r: any) => {
        autoVehicleSub += (Number(r.qty) || 1) * (Number(r.rate) || 0);
      });

      let autoHotelSub = 0;
      if (quotationType !== 'E-Cab' && hotelDetailsJson) {
        const hotels = typeof hotelDetailsJson === 'string' ? JSON.parse(hotelDetailsJson || '[]') : (Array.isArray(hotelDetailsJson) ? hotelDetailsJson : []);
        if (Array.isArray(hotels)) {
          hotels.forEach((h: any) => {
            if (!h || !h.hotelName) return;
            autoHotelSub += calcHotelEstimate(h);
          });
        }
      }

      const autoSub = autoVehicleSub + autoHotelSub;

      const sub = manualSubtotalOverride !== undefined && manualSubtotalOverride !== null && manualSubtotalOverride !== ''
        ? Number(manualSubtotalOverride) || 0
        : autoSub;

      let calculatedDiscount = 0;
      if (discountType === 'percentage') {
        calculatedDiscount = (sub * discountValue) / 100;
      } else if (discountType === 'fixed' || discountType === 'preset' || discountType === 'coupon') {
        calculatedDiscount = discountValue;
      }

      if (manualDiscountOverride !== undefined && manualDiscountOverride !== null && manualDiscountOverride !== '') {
        calculatedDiscount = Number(manualDiscountOverride) || 0;
      }

      const discount = Math.min(Math.max(calculatedDiscount, 0), sub);
      const netSub = Math.max(sub - discount, 0);

      let cgst = netSub * (gstRate / 200);
      let sgst = netSub * (gstRate / 200);

      if (manualTaxOverride !== undefined && manualTaxOverride !== null && manualTaxOverride !== '') {
        const manualTax = Number(manualTaxOverride) || 0;
        cgst = manualTax / 2;
        sgst = manualTax / 2;
      }

      const total = netSub + cgst + sgst;
      let advance = (total * advancePercent) / 100;
      if (manualAdvanceOverride !== undefined && manualAdvanceOverride !== null && manualAdvanceOverride !== '') {
        advance = Number(manualAdvanceOverride) || 0;
      }

      return { sub, discount, netSub, cgst, sgst, gstRate, total, advancePercent, advance, manualAdvanceOverride };
    } catch (e) {
      return { sub: 0, discount: 0, netSub: 0, cgst: 0, sgst: 0, gstRate: 5, total: 0, advancePercent: 50, advance: 0 };
    }
  };

  const filtered = quotations.filter(q => {
    // 1. Status Filtering
    if (statusFilter !== 'all') {
      if (statusFilter === 'confirmed') {
        if (q.status !== 'confirmed' && q.status !== 'paid' && q.status !== 'advance_paid' && q.status !== 'advance_received') return false;
      } else if (statusFilter === 'advance_paid' || statusFilter === 'advance_received') {
        if (q.status === 'completed' || q.status === 'cancelled') return false;
        if (q.status === 'sent' || q.status === 'chauffeur_allocated') return false;
        if (q.status !== 'advance_paid' && q.status !== 'advance_received' && q.status !== 'paid' && q.status !== 'confirmed' && !(q.advancePaid && q.advancePaid > 0)) return false;
      } else if (statusFilter === 'pending') {
        if (q.status !== 'pending' && q.status !== 'pending_approval' && q.status !== 'followup' && q.status !== 'follow_up') return false;
      } else if (statusFilter === 'draft') {
        if (q.status !== 'draft' && q.status !== 'enquiry') return false;
      } else if (statusFilter === 'sent') {
        if (q.status !== 'sent' && q.status !== 'chauffeur_allocated') return false;
      } else if (q.status !== statusFilter) {
        return false;
      }
    }

    // 2. Quotation Type / Category Filtering (E-Tour vs E-Cab)
    if (typeFilter !== 'all' && q.quotationType !== typeFilter) return false;

    // 3. Client Category / Brand Filtering
    if (clientFilter !== 'all') {
      const cat = (q as any).clientCategory || 'Normal Customer';
      if (cat !== clientFilter) return false;
    }

    // 3b. Representative & Creator Filtering (Strict Sub-Admin Isolation & Main Admin Filter Controls)
    const rep = (q.representative || '').toLowerCase();
    const created = ((q as any).createdBy || '').toLowerCase();
    const userEmailLower = (user?.email || '').toLowerCase().trim();
    const userNameLower = (user?.name || '').toLowerCase().trim();

    if (isBalaram) {
      const isBalaramItem = rep.includes('balaram') || rep.includes('sidyanta') || rep.includes('panda') || rep.includes('sid') || created.includes('balaram');
      if (!isBalaramItem) return false;
    } else if (isBandana) {
      const isBandanaItem = rep.includes('bandana') || rep.includes('sahoo') || created.includes('bandana');
      if (!isBandanaItem) return false;
    } else if (isBijaylaxmi) {
      const isBijaylaxmiItem = rep.includes('bijaylaxmi') || created.includes('bijaylaxmi');
      if (!isBijaylaxmiItem) return false;
    } else if (isSubAdmin) {
      const matchesEmail = userEmailLower && (created === userEmailLower || created.includes(userEmailLower) || rep.includes(userEmailLower));
      const matchesName = userNameLower && (rep.includes(userNameLower) || created.includes(userNameLower));
      if (!matchesEmail && !matchesName) return false;
    } else if (repFilter !== 'all') {
      if (repFilter === 'balaram') {
        const isBalaramItem = rep.includes('balaram') || rep.includes('sidyanta') || rep.includes('panda') || rep.includes('sid') || created.includes('balaram');
        if (!isBalaramItem) return false;
      } else if (repFilter === 'bandana') {
        const isBandanaItem = rep.includes('bandana') || rep.includes('sahoo') || created.includes('bandana');
        if (!isBandanaItem) return false;
      } else if (repFilter === 'bijaylaxmi') {
        const isBijaylaxmiItem = rep.includes('bijaylaxmi') || created.includes('bijaylaxmi');
        if (!isBijaylaxmiItem) return false;
      } else if (repFilter === 'admin') {
        const isSubAdminItem = rep.includes('balaram') || rep.includes('bandana') || rep.includes('bijaylaxmi') || rep.includes('sidyanta') || rep.includes('sahoo') || created.includes('balaram') || created.includes('bandana') || created.includes('bijaylaxmi');
        if (isSubAdminItem) return false;
      } else {
        const target = repFilter.toLowerCase();
        if (!rep.includes(target) && !created.includes(target)) return false;
      }
    }

    // 4. Search Query Filtering
    if (search.trim()) {
      const s = search.toLowerCase();
      const matchName = (q.guestName || '').toLowerCase().includes(s);
      const matchPhone = (q.guestPhone || '').includes(s);
      const matchEmail = (q.guestEmail || '').toLowerCase().includes(s);
      const matchId = (q.id || '').toLowerCase().includes(s);
      const matchAgency = (q as any).agencyName ? ((q as any).agencyName || '').toLowerCase().includes(s) : false;
      const matchPackage = (q as any).packageTitle ? ((q as any).packageTitle || '').toLowerCase().includes(s) : false;
      return matchName || matchPhone || matchEmail || matchId || matchAgency || matchPackage;
    }

    return true;
  }).sort((a, b) => {
    if (sortBy === 'oldest') {
      return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
    } else if (sortBy === 'highest_amount') {
      const totalA = calcQuotationRates(a).total;
      const totalB = calcQuotationRates(b).total;
      return totalB - totalA;
    } else if (sortBy === 'lowest_amount') {
      const totalA = calcQuotationRates(a).total;
      const totalB = calcQuotationRates(b).total;
      return totalA - totalB;
    }
    // Default: 'newest' (Most recently created or updated items appear first)
    const getTs = (item: any) => new Date(item.updatedAt || item.createdAt || 0).getTime();
    return getTs(b) - getTs(a);
  });

  const exportQuotationsCSV = () => {
    const rows = quotations.map(q => {
      const { sub, cgst, sgst, total } = calcQuotationRates(q);
      return [q.id, q.guestName, q.guestPhone, q.guestEmail, q.paxCount, q.durationDays, q.pickupDate, q.status, sub, cgst, sgst, total, new Date(q.createdAt).toLocaleDateString('en-IN')].join(',');
    });
    const csv = ['ID,Guest,Phone,Email,Pax,Days,Pickup Date,Status,Sub Total,CGST,SGST,Grand Total,Created', ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `quotations_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    toast.success('Quotations exported!');
  };

  const sendQuotation = (id: string) => {
    navigate(`/admin/quotation-preview/${id}?autoSend=true`);
  };

  const sendGstQuotation = async (id: string) => {
    if (sendingGstQuotationId === id) return;
    setSendingGstQuotationId(id);
    const targetQ = quotations.find(item => item.id === id);
    const guestLabel = targetQ?.guestName || 'Customer';
    const displayId = id.replace(/^EN-/i, '');
    try {
      toast.loading(`Dispatching quotation #${displayId} exclusively to GST Accounts (acctheroyaljourney@gmail.com)…`, { id: `gst-${id}` });
      const token = localStorage.getItem('auth_token') || localStorage.getItem('token');
      const res = await fetch(`/api/admin/quotations/${id}/send`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        body: JSON.stringify({
          customEmail: 'acctheroyaljourney@gmail.com',
          customName: `${guestLabel} [GST Accounts Filing]`,
          isGstSend: true,
          updateRecord: false
        })
      });
      const data = await res.json();
      toast.dismiss(`gst-${id}`);
      if (res.ok && data.success) {
        toast.success(`✅ Success GST: Quotation #${displayId} sent exclusively to acctheroyaljourney@gmail.com!`, { duration: 5000 });
        setQuotations(prev => prev.map(item => item.id === id ? { ...item, gstSent: true, gstSentAt: new Date().toISOString() } : item));
      } else {
        toast.error(data.error || 'Failed to dispatch to GST accounts');
      }
    } catch (err) {
      console.error('GST Direct Dispatch Error:', err);
      toast.dismiss(`gst-${id}`);
      toast.error('Network error while dispatching to GST Accounts');
    } finally {
      setSendingGstQuotationId(null);
    }
  };

  const openEditQuotation = (q: QuotationItem) => {
    let parsedItinerary: any[] = [];
    try {
      parsedItinerary = typeof q.itinerary === 'string' ? JSON.parse(q.itinerary || '[]') : (q.itinerary || []);
    } catch (e) {
      parsedItinerary = [];
    }

    let fullItineraryText = (q as any).itineraryDescription || '';
    if (!fullItineraryText && parsedItinerary.length > 0) {
      if (parsedItinerary.length === 1 && parsedItinerary[0]?.description) {
        fullItineraryText = parsedItinerary[0].description;
      } else {
        fullItineraryText = parsedItinerary.map((d: any, i: number) => {
          const rawTitle = (d.title || '').trim();
          const lineWithoutEmoji = rawTitle.replace(/^[^\w\s]+\s*/, '').trim();
          const hasDayHeader = /^day\s*\d+/i.test(lineWithoutEmoji) || /^d\d+[\s\-_:]/i.test(lineWithoutEmoji);
          const header = hasDayHeader ? rawTitle : `Day ${i + 1}: ${rawTitle}`;
          const descClean = d.description ? `\n${d.description}` : '';
          const stayClean = d.stay ? `\nStay: ${d.stay}` : '';
          const mealsClean = d.meals ? `\nMeals: ${d.meals}` : '';
        return `${header}${descClean}${stayClean}${mealsClean}`;
        }).join('\n\n');
      }
    }

    const title = (q as any).packageTitle || (q as any).title || (parsedItinerary[0]?.title ? parsedItinerary[0].title.replace(/^[^\w\s]+\s*/, '').replace(/^Day\s*\d+:\s*/i, '') : '');

    const { date: pDate, time: pTime } = parseDateTime(q.pickupDate);
    const { date: rDate, time: rTime } = parseDateTime(q.returnDate);

    let actualDurationDays = 1;
    if (q.durationDays !== undefined && q.durationDays !== null && Number(q.durationDays) > 0) {
      actualDurationDays = Number(q.durationDays);
    } else if (parsedItinerary && parsedItinerary.length > 0) {
      actualDurationDays = parsedItinerary.length;
    } else if (pDate && rDate) {
      actualDurationDays = getDaysDiff(pDate, rDate);
    }

    let effectiveReturnDate = q.returnDate;
    if (pDate && actualDurationDays > 0) {
      if (!rDate || (rDate === pDate && actualDurationDays > 1)) {
        effectiveReturnDate = `${addDaysToDate(pDate, actualDurationDays - 1)} ${rTime || '07:00 PM'}`;
      }
    }

    setQuotationForm({
      bookingId: q.bookingId || '',
      packageTitle: title,
      itineraryDescription: fullItineraryText,
      guestName: q.guestName, guestPhone: q.guestPhone, guestEmail: q.guestEmail,
      gstin: q.gstin || '', companyName: q.companyName || '', address: q.address || '',
      paxCount: q.paxCount, durationDays: actualDurationDays,
      pickupDate: q.pickupDate, pickupAddress: q.pickupAddress,
      returnDate: effectiveReturnDate, returnAddress: q.returnAddress,
      itinerary: parsedItinerary,
      hotelDetails: JSON.parse(q.hotelDetails || '[]'),
      inclusions: JSON.parse(q.inclusions || '[]'),
      exclusions: JSON.parse(q.exclusions || '[]'),
      rates: JSON.parse(q.rates || '[]'),
      gstRate: q.gstRate !== undefined ? q.gstRate : 5,
      discountType: q.discountType || 'none',
      discountValue: q.discountValue || 0,
      discountReason: q.discountReason || '',
      couponCode: q.couponCode || '',
      manualSubtotalOverride: q.manualSubtotalOverride !== undefined && q.manualSubtotalOverride !== null ? String(q.manualSubtotalOverride) : '',
      manualDiscountOverride: q.manualDiscountOverride !== undefined && q.manualDiscountOverride !== null ? String(q.manualDiscountOverride) : '',
      manualTaxOverride: q.manualTaxOverride !== undefined && q.manualTaxOverride !== null ? String(q.manualTaxOverride) : '',
      manualAdvanceOverride: q.manualAdvanceOverride !== undefined && q.manualAdvanceOverride !== null ? String(q.manualAdvanceOverride) : '',
      advancePercent: q.advancePercent !== undefined ? q.advancePercent : 50,
      status: q.status || 'draft',
      advancePaid: q.advancePaid !== undefined && q.advancePaid !== null ? q.advancePaid : 0,
      paymentMode: q.paymentMode || 'Google Pay (GPay)',
      paymentRef: q.paymentRef || '',
      paymentDate: q.paymentDate || '',
      representative: q.representative || 'balaram',
      driverId: q.driverId || '',
      quotationType: q.quotationType || 'E-Tour',
      clientCategory: (q as any).clientCategory || 'Normal Customer',
      quotationBrand: (q as any).quotationBrand || 'Royal Journey',
      agencyName: (q as any).agencyName || '',
      agencyContactPerson: (q as any).agencyContactPerson || '',
      agencyPhone: (q as any).agencyPhone || '',
      agencyEmail: (q as any).agencyEmail || '',
      agencyGst: (q as any).agencyGst || ''
    });
    setEditingQuotation(q);
    setShowQuotationWizard(true);
  };

  const cloneQuotation = (q: QuotationItem) => {
    let parsedItinerary: any[] = [];
    try {
      parsedItinerary = typeof q.itinerary === 'string' ? JSON.parse(q.itinerary || '[]') : (q.itinerary || []);
    } catch (e) {
      parsedItinerary = [];
    }

    let fullItineraryText = (q as any).itineraryDescription || '';
    if (!fullItineraryText && parsedItinerary.length > 0) {
      if (parsedItinerary.length === 1 && parsedItinerary[0]?.description) {
        fullItineraryText = parsedItinerary[0].description;
      } else {
        fullItineraryText = parsedItinerary.map((d: any, i: number) => {
          const rawTitle = (d.title || '').trim();
          const lineWithoutEmoji = rawTitle.replace(/^[^\w\s]+\s*/, '').trim();
          const hasDayHeader = /^day\s*\d+/i.test(lineWithoutEmoji) || /^d\d+[\s\-_:]/i.test(lineWithoutEmoji);
          const header = hasDayHeader ? rawTitle : `Day ${i + 1}: ${rawTitle}`;
          const descClean = d.description ? `\n${d.description}` : '';
          const stayClean = d.stay ? `\nStay: ${d.stay}` : '';
          const mealsClean = d.meals ? `\nMeals: ${d.meals}` : '';
          return `${header}${descClean}${stayClean}${mealsClean}`;
        }).join('\n\n');
      }
    }

    const title = (q as any).packageTitle || (q as any).title || (parsedItinerary[0]?.title ? parsedItinerary[0].title.replace(/^[^\w\s]+\s*/, '').replace(/^Day\s*\d+:\s*/i, '') : '');

    const { date: pDate, time: pTime } = parseDateTime(q.pickupDate);
    const { date: rDate, time: rTime } = parseDateTime(q.returnDate);

    let actualDurationDays = 1;
    if (q.durationDays !== undefined && q.durationDays !== null && Number(q.durationDays) > 0) {
      actualDurationDays = Number(q.durationDays);
    } else if (parsedItinerary && parsedItinerary.length > 0) {
      actualDurationDays = parsedItinerary.length;
    } else if (pDate && rDate) {
      actualDurationDays = getDaysDiff(pDate, rDate);
    }

    let effectiveReturnDate = q.returnDate;
    if (pDate && actualDurationDays > 0) {
      if (!rDate || (rDate === pDate && actualDurationDays > 1)) {
        effectiveReturnDate = `${addDaysToDate(pDate, actualDurationDays - 1)} ${rTime || '07:00 PM'}`;
      }
    }

    setQuotationForm({
      bookingId: '',
      packageTitle: title,
      itineraryDescription: fullItineraryText,
      guestName: q.guestName, guestPhone: q.guestPhone, guestEmail: q.guestEmail,
      gstin: q.gstin || '', companyName: q.companyName || '', address: q.address || '',
      paxCount: q.paxCount, durationDays: actualDurationDays,
      pickupDate: q.pickupDate, pickupAddress: q.pickupAddress,
      returnDate: effectiveReturnDate, returnAddress: q.returnAddress,
      itinerary: parsedItinerary,
      hotelDetails: JSON.parse(q.hotelDetails || '[]'),
      inclusions: JSON.parse(q.inclusions || '[]'),
      exclusions: JSON.parse(q.exclusions || '[]'),
      rates: JSON.parse(q.rates || '[]'),
      gstRate: q.gstRate !== undefined ? q.gstRate : 5,
      discountType: q.discountType || 'none',
      discountValue: q.discountValue || 0,
      discountReason: q.discountReason || '',
      couponCode: q.couponCode || '',
      manualSubtotalOverride: q.manualSubtotalOverride !== undefined && q.manualSubtotalOverride !== null ? String(q.manualSubtotalOverride) : '',
      manualDiscountOverride: q.manualDiscountOverride !== undefined && q.manualDiscountOverride !== null ? String(q.manualDiscountOverride) : '',
      manualTaxOverride: q.manualTaxOverride !== undefined && q.manualTaxOverride !== null ? String(q.manualTaxOverride) : '',
      manualAdvanceOverride: q.manualAdvanceOverride !== undefined && q.manualAdvanceOverride !== null ? String(q.manualAdvanceOverride) : '',
      advancePercent: q.advancePercent !== undefined ? q.advancePercent : 50,
      representative: q.representative || 'balaram',
      driverId: q.driverId || '',
      quotationType: q.quotationType || 'E-Tour',
      clientCategory: (q as any).clientCategory || 'Normal Customer',
      quotationBrand: (q as any).quotationBrand || 'Royal Journey',
      agencyName: (q as any).agencyName || '',
      agencyContactPerson: (q as any).agencyContactPerson || '',
      agencyPhone: (q as any).agencyPhone || '',
      agencyEmail: (q as any).agencyEmail || '',
      agencyGst: (q as any).agencyGst || ''
    });
    setEditingQuotation(null);
    setShowQuotationWizard(true);
  };

  const saveQuotation = async () => {
    // Validate that at least one of (Guest Name or Agency Name) and one of (Guest Phone or Agency Phone) and Email exists
    const isAgency = quotationForm.clientCategory === 'Travel Agency';
    let effectiveGuestName = (quotationForm.guestName || '').trim();
    let effectiveGuestPhone = (quotationForm.guestPhone || '').trim();
    let effectiveGuestEmail = (quotationForm.guestEmail || '').trim();

    if (isAgency) {
      if (!effectiveGuestName && quotationForm.agencyName) {
        effectiveGuestName = quotationForm.agencyName.trim();
      }
      if (!effectiveGuestPhone && quotationForm.agencyPhone) {
        effectiveGuestPhone = quotationForm.agencyPhone.trim();
      }
      if (!effectiveGuestEmail && quotationForm.agencyEmail) {
        effectiveGuestEmail = quotationForm.agencyEmail.trim();
      }
    }

    if (!effectiveGuestName || !effectiveGuestPhone || !effectiveGuestEmail) {
      if (quotationForm.clientCategory === 'Travel Agency') {
        toast.error('Please enter Agency details (Name, Phone, Email) or Lead Guest details');
      } else {
        toast.error('Please fill in required guest details (Name, Phone, Email)');
      }
      return;
    }

    try {
      if (Array.isArray(quotationForm.hotelDetails)) {
        quotationForm.hotelDetails.forEach((h: any) => {
          if (h && h.hotelName && h.hotelName.trim()) {
            saveCustomHotelName(h.hotelName);
          }
        });
      }

      let itineraryToSave = quotationForm.itinerary;
      if (bulkItineraryText && bulkItineraryText.trim()) {
        const rawLines = bulkItineraryText.trim().split(/\r?\n/).map(l => l.trim()).filter(Boolean);
        const days: any[] = [];
        let currentDay: any = null;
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
                pickupTime: '09:00 AM',
                dropTime: '07:00 PM',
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
            title: currentDay.title,
            pickupTime: '09:00 AM',
            dropTime: '07:00 PM',
            description: currentDay.descLines.join('\n').trim()
          });
        }

        if (pkgTitlePrefix && days.length > 0) {
          days[0].title = `${days[0].title} (${pkgTitlePrefix})`;
        }

        if (days.length > 0) {
          itineraryToSave = days;
        }
      }

      const finalDurationDays = Number(quotationForm.durationDays) > 0
        ? Number(quotationForm.durationDays)
        : ((Array.isArray(itineraryToSave) && itineraryToSave.length > 0) ? itineraryToSave.length : 1);

      const payload = {
        ...quotationForm,
        guestName: effectiveGuestName,
        guestPhone: effectiveGuestPhone,
        guestEmail: effectiveGuestEmail,
        packageTitle: quotationForm.packageTitle || '',
        itineraryDescription: quotationForm.itineraryDescription || '',
        kmLimit: quotationForm.kmLimit || '',
        extraKmRate: quotationForm.extraKmRate || '',
        rentalLocationNote: quotationForm.rentalLocationNote || '',
        durationDays: finalDurationDays,
        itinerary: JSON.stringify(itineraryToSave),
        hotelDetails: JSON.stringify(quotationForm.hotelDetails),
        inclusions: JSON.stringify(quotationForm.inclusions),
        exclusions: JSON.stringify(quotationForm.exclusions),
        rates: JSON.stringify(quotationForm.rates)
      };
      const url = editingQuotation ? `/api/admin/quotations/${editingQuotation.id}` : '/api/admin/quotations';
      const method = editingQuotation ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        const saved = await res.json();
        if (editingQuotation) {
          setQuotations(quotations.map(q => q.id === editingQuotation.id ? saved : q));
        } else {
          setQuotations([saved, ...quotations]);
        }
        setShowQuotationWizard(false);
        toast.success('Quotation saved successfully!');
      } else throw new Error();
    } catch (err) {
      toast.error('Failed to save quotation');
    }
  };

  // Perform live rate calculations with Discounts and Manual Overrides
  const ratesList = quotationForm.rates || [];
  let vehicleSub = 0;
  ratesList.forEach((r: any) => {
    if (r.cabName && r.cabName.startsWith('Hotel:')) return;
    vehicleSub += (Number(r.qty) || 1) * (Number(r.rate) || 0);
  });

  const hotelsList = quotationForm.quotationType === 'E-Cab' ? [] : (quotationForm.hotelDetails || []);
  let hotelSub = 0;
  hotelsList.forEach((h: any) => {
    hotelSub += calcHotelEstimate(h);
  });

  const autoSub = vehicleSub + hotelSub;

  const currentSub = quotationForm.manualSubtotalOverride !== undefined &&
    quotationForm.manualSubtotalOverride !== null &&
    quotationForm.manualSubtotalOverride !== ''
    ? Number(quotationForm.manualSubtotalOverride) || 0
    : autoSub;

  // Calculate discount
  let calculatedDiscount = 0;
  const discType = quotationForm.discountType || 'none';
  const discVal = Number(quotationForm.discountValue) || 0;

  if (discType === 'percentage') {
    calculatedDiscount = (currentSub * discVal) / 100;
  } else if (discType === 'fixed' || discType === 'preset' || discType === 'coupon') {
    calculatedDiscount = discVal;
  }

  if (quotationForm.manualDiscountOverride !== undefined &&
    quotationForm.manualDiscountOverride !== null &&
    quotationForm.manualDiscountOverride !== '') {
    calculatedDiscount = Number(quotationForm.manualDiscountOverride) || 0;
  }

  const finalDiscountAmount = Math.min(Math.max(calculatedDiscount, 0), currentSub);
  const netSubtotalAfterDiscount = Math.max(currentSub - finalDiscountAmount, 0);

  const liveGstRate = quotationForm.gstRate !== undefined && quotationForm.gstRate !== null ? Number(quotationForm.gstRate) : 5;
  let currentCgst = netSubtotalAfterDiscount * (liveGstRate / 200);
  let currentSgst = netSubtotalAfterDiscount * (liveGstRate / 200);

  if (quotationForm.manualTaxOverride !== undefined &&
    quotationForm.manualTaxOverride !== null &&
    quotationForm.manualTaxOverride !== '') {
    const manualTax = Number(quotationForm.manualTaxOverride) || 0;
    currentCgst = manualTax / 2;
    currentSgst = manualTax / 2;
  }

  const currentTaxTotal = currentCgst + currentSgst;
  const currentTotal = netSubtotalAfterDiscount + currentTaxTotal;
  const advPercent = quotationForm.advancePercent !== undefined && quotationForm.advancePercent !== null ? Number(quotationForm.advancePercent) : 50;
  let currentAdvance = (currentTotal * advPercent) / 100;
  if (quotationForm.manualAdvanceOverride !== undefined &&
    quotationForm.manualAdvanceOverride !== null &&
    quotationForm.manualAdvanceOverride !== '') {
    currentAdvance = Number(quotationForm.manualAdvanceOverride) || 0;
  }
  if (quotationForm.advancePaid !== undefined && quotationForm.advancePaid !== null && Number(quotationForm.advancePaid) > 0) {
    currentAdvance = Number(quotationForm.advancePaid);
  }
  const effectiveAdvPercent = currentTotal > 0 ? Math.round((currentAdvance / currentTotal) * 100) : advPercent;
  const currentBalance = Math.max(currentTotal - currentAdvance, 0);



  const autoGenerateRates = () => {
    const duration = Number(quotationForm.durationDays) || 1;
    const newRates: any[] = [];
    const currentRates = quotationForm.rates || [];

    const isVehicle = (name: string): boolean => {
      const n = (name || '').toLowerCase();
      return combinedVehicles.some(v => v.toLowerCase() === n) ||
        n.includes('dzire') || n.includes('sedan') || n.includes('etios') ||
        n.includes('ertiga') || n.includes('crysta') || n.includes('innova') ||
        n.includes('traveller') || n.includes('urbania') || n.includes('winger') ||
        n.includes('coach') || n.includes('bus') || n.includes('swift') ||
        n.includes('xcent') || n.includes('amaze') || n.includes('tavera');
    };

    currentRates.forEach((r: any) => {
      if (r.cabName.startsWith('Hotel:')) return;

      if (isVehicle(r.cabName)) {
        const ratePerDay = getVehicleRatePerDay(r.cabName);
        newRates.push({
          cabName: r.cabName,
          qty: Number(r.qty) || 1,
          rate: ratePerDay * duration
        });
      } else {
        // Preserve custom rate lines exactly as they are
        newRates.push({
          cabName: r.cabName,
          qty: Number(r.qty) || 1,
          rate: Number(r.rate) || 0
        });
      }
    });

    const hasVehicle = newRates.some((r: any) => isVehicle(r.cabName));
    if (!hasVehicle) {
      newRates.push({
        cabName: 'AC Swift Dzire (Sedan)',
        qty: 1,
        rate: 2500 * duration
      });
    }

    const hotelsList = quotationForm.quotationType === 'E-Cab' ? [] : (quotationForm.hotelDetails || []);
    hotelsList.forEach((h: any) => {
      if (!h.hotelName) return;
      const totalHotelCost = calcHotelEstimate(h);
      const roomSummaryText = getRoomBreakdownSummary(h);

      newRates.push({
        cabName: `Hotel: ${h.hotelName} (${roomSummaryText}, ${h.nights || 1} Nights, ${h.mealPlan || 'EP'})`,
        qty: 1,
        rate: totalHotelCost
      });
    });

    setQuotationForm({
      ...quotationForm,
      rates: newRates
    });
    toast.success('Prices calculated and rate lines generated automatically!');
  };

  const handleAssignDriver = async () => {
    if (!assignDriverModal.quotation) return;
    const q = assignDriverModal.quotation;

    try {
      let finalDriverId: string | null = assignDriverSelectedId || null;
      let customPayload: any = {
        customDriverName: '',
        customDriverPhone: '',
        customVehicleModel: '',
        customVehicleNumber: ''
      };

      if (driverAllocationMode === 'custom') {
        if (!customDriverData.name.trim() || !customDriverData.phone.trim()) {
          toast.error('Please enter Chauffeur Name and Phone Number');
          return;
        }

        if (customDriverData.saveToFleet) {
          // Save to fleet database permanently
          const driverRes = await fetch('/api/admin/drivers', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({
              name: customDriverData.name.trim(),
              phone: customDriverData.phone.trim(),
              cabType: customDriverData.vehicleModel.trim() || getQuotationVehicleNames(q.rates),
              cabNo: customDriverData.vehicleNumber.trim() || 'N/A',
              license: 'External Vendor',
              experience: '5 Years'
            })
          });

          if (driverRes.ok) {
            const newDriver = await driverRes.json();
            finalDriverId = newDriver.id;
            setDriversList(prev => [...prev, newDriver]);
            toast.success(`Saved "${newDriver.name}" to Fleet Directory & Allocated!`);
          }
        } else {
          // Assign directly to quotation without polluting main fleet directory
          finalDriverId = 'custom';
          customPayload = {
            customDriverName: customDriverData.name.trim(),
            customDriverPhone: customDriverData.phone.trim(),
            customVehicleModel: customDriverData.vehicleModel.trim() || getQuotationVehicleNames(q.rates),
            customVehicleNumber: customDriverData.vehicleNumber.trim() || 'N/A'
          };
        }
      }

      const targetStatus = finalDriverId ? 'sent' : (q.status === 'sent' || q.status === 'chauffeur_allocated' ? 'advance_paid' : q.status);

      const res = await fetch(`/api/admin/quotations/${q.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          driverId: finalDriverId,
          status: targetStatus,
          ...customPayload
        })
      });

      if (res.ok) {
        toast.success(finalDriverId ? 'Chauffeur allocated successfully!' : 'Chauffeur unassigned.');
        const refetch = await fetch('/api/admin/quotations', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (refetch.ok) {
          const list = await refetch.json();
          setQuotations(list);
          const matched = list.find((item: any) => item.id === q.id);
          setAssignDriverModal(prev => ({ ...prev, quotation: matched }));
        }
      } else {
        toast.error('Failed to update driver assignment');
      }
    } catch (err) {
      console.error(err);
      toast.error('Network error');
    }
  };

  const sendDispatchWhatsApp = (type: 'driver' | 'admin') => {
    if (!assignDriverModal.quotation) return;
    const q = assignDriverModal.quotation;

    const registeredDriver = driversList.find((d: any) => d.id === q.driverId);
    const driverName = q.customDriverName || (registeredDriver ? registeredDriver.name : '');
    const driverPhone = q.customDriverPhone || (registeredDriver ? registeredDriver.phone : '');
    const driverCabNo = q.customVehicleNumber || (registeredDriver ? registeredDriver.cabNo || registeredDriver.license : '');
    const driverCabType = q.customVehicleModel || (registeredDriver ? registeredDriver.cabType : getQuotationVehicleNames(q.rates));

    if (!driverPhone && type === 'driver') {
      toast.error('Please assign and save a driver first.');
      return;
    }

    let targetPhone = '';
    if (type === 'driver') {
      targetPhone = driverPhone || '';
    } else {
      targetPhone = adminPhoneForShare || '';
    }

    if (!targetPhone) {
      toast.error('Phone number not found.');
      return;
    }

    const cleanPhone = targetPhone.replace(/\D/g, '');
    const formattedPhone = cleanPhone.length === 10 ? `91${cleanPhone}` : cleanPhone;

    let parsedItinerary: any[] = [];
    try {
      parsedItinerary = JSON.parse(q.itinerary || '[]');
    } catch (e) {
      parsedItinerary = [];
    }
    let itineraryText = '';
    parsedItinerary.forEach((day: any, idx: number) => {
      itineraryText += `• *Day ${idx + 1} (${day.date || ''})*: ${day.title || ''}\n  _${day.description || ''}_\n\n`;
    });

    let parsedHotels: any[] = [];
    try {
      parsedHotels = JSON.parse(q.hotelDetails || '[]');
    } catch (e) {
      parsedHotels = [];
    }
    let hotelsText = '';
    parsedHotels.forEach((h: any, idx: number) => {
      hotelsText += `• *Hotel ${idx + 1}*: ${h.hotelName || ''}\n  Check-in: ${h.checkIn || ''} | Check-out: ${h.checkOut || ''} (${h.nights || 1} Nights)\n  Rooms: ${h.roomsCount || 1}x ${h.roomType || ''} (${h.roomType || ''} Sharing, Meal: ${h.mealPlan || 'CP'})\n\n`;
    });

    let parsedInclusions: string[] = [];
    try {
      parsedInclusions = JSON.parse(q.inclusions || '[]');
    } catch (e) {
      parsedInclusions = [];
    }
    let inclusionsText = '';
    parsedInclusions.forEach((inc: string) => {
      inclusionsText += `✅ ${inc}\n`;
    });

    const driverDetailsText = driverName
      ? `*Name:* ${driverName}\n*Phone:* ${driverPhone}\n*Vehicle Model:* ${driverCabType}\n*Vehicle Plate No:* ${driverCabNo || 'N/A'}`
      : 'No driver details';

    const messageText = `🚩 *ROYAL JOURNEY - CHAUFFEUR DISPATCH ORDER* 🚩

*Quotation ID:* ${q.id}
*Guest Name:* ${q.guestName}
*Guest Phone:* ${q.guestPhone}
*Pax Count:* ${q.paxCount} Pax
*Duration:* ${q.durationDays} Days

*PICKUP INFO:*
*Pickup Date/Time:* ${q.pickupDate}
*Pickup Point:* ${q.pickupAddress}
*Drop Point:* ${q.returnAddress}

----------------------------------------
*ITINERARY:*
${itineraryText}
----------------------------------------
${q.quotationType !== 'E-Cab' ? `*HOTELS:*\n${hotelsText}----------------------------------------\n` : ''}*INCLUSIONS:*
${inclusionsText}
----------------------------------------
*CHAUFFEUR ASSIGNED:*
${driverDetailsText}

*Please review the itinerary, coordinate with the guest, and reply with confirmation.*
Have a safe journey! 🚘✨`;

    const isMobile = typeof navigator !== 'undefined' && /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
    const whatsappUrl = isMobile
      ? `https://api.whatsapp.com/send?phone=${formattedPhone}&text=${encodeURIComponent(messageText)}`
      : `https://web.whatsapp.com/send?phone=${formattedPhone}&text=${encodeURIComponent(messageText)}`;

    window.open(whatsappUrl, '_blank');
  };

  const copyDispatchTextToClipboard = () => {
    if (!assignDriverModal.quotation) return;
    const q = assignDriverModal.quotation;

    const registeredDriver = driversList.find((d: any) => d.id === q.driverId);
    const driverName = q.customDriverName || (registeredDriver ? registeredDriver.name : '');
    const driverPhone = q.customDriverPhone || (registeredDriver ? registeredDriver.phone : '');
    const driverCabNo = q.customVehicleNumber || (registeredDriver ? registeredDriver.cabNo || registeredDriver.license : '');
    const driverCabType = q.customVehicleModel || (registeredDriver ? registeredDriver.cabType : getQuotationVehicleNames(q.rates));

    let parsedItinerary: any[] = [];
    try {
      parsedItinerary = JSON.parse(q.itinerary || '[]');
    } catch (e) {
      parsedItinerary = [];
    }
    let itineraryText = '';
    parsedItinerary.forEach((day: any, idx: number) => {
      itineraryText += `• Day ${idx + 1} (${day.date || ''}): ${day.title || ''}\n  ${day.description || ''}\n\n`;
    });

    let parsedHotels: any[] = [];
    try {
      parsedHotels = JSON.parse(q.hotelDetails || '[]');
    } catch (e) {
      parsedHotels = [];
    }
    let hotelsText = '';
    parsedHotels.forEach((h: any, idx: number) => {
      hotelsText += `• Hotel ${idx + 1}: ${h.hotelName || ''}\n  Check-in: ${h.checkIn || ''} | Check-out: ${h.checkOut || ''} (${h.nights || 1} Nights)\n  Rooms: ${h.roomsCount || 1}x ${h.roomType || ''} (${h.roomType || ''} Sharing, Meal: ${h.mealPlan || 'CP'})\n\n`;
    });

    let parsedInclusions: string[] = [];
    try {
      parsedInclusions = JSON.parse(q.inclusions || '[]');
    } catch (e) {
      parsedInclusions = [];
    }
    let inclusionsText = '';
    parsedInclusions.forEach((inc: string) => {
      inclusionsText += `✅ ${inc}\n`;
    });

    const driverDetailsText = driverName
      ? `Name: ${driverName}\nPhone: ${driverPhone}\nVehicle Model: ${driverCabType}\nVehicle Plate No: ${driverCabNo || 'N/A'}`
      : 'No driver details';

    const messageText = `🚩 ROYAL JOURNEY - CHAUFFEUR DISPATCH ORDER 🚩

Quotation ID: ${q.id}
Guest Name: ${q.guestName}
Guest Phone: ${q.guestPhone}
Pax Count: ${q.paxCount} Pax
Duration: ${q.durationDays} Days

PICKUP INFO:
Pickup Date/Time: ${q.pickupDate}
Pickup Point: ${q.pickupAddress}
Drop Point: ${q.returnAddress}

----------------------------------------
ITINERARY:
${itineraryText}----------------------------------------
${q.quotationType !== 'E-Cab' ? `HOTELS:\n${hotelsText}----------------------------------------\n` : ''}INCLUSIONS:
${inclusionsText}----------------------------------------
CHAUFFEUR ASSIGNED:
${driverDetailsText}

Please review the itinerary, coordinate with the guest, and reply with confirmation.
Have a safe journey! 🚘✨`;

    try {
      navigator.clipboard.writeText(messageText);
      toast.success('📋 Dispatch order copied to clipboard! You can paste it directly into WhatsApp or SMS.');
    } catch (err) {
      toast.error('Failed to copy to clipboard automatically.');
    }
  };

  const filteredPackages = packagesList.filter(p =>
    (p.title || '').toLowerCase().includes(pkgSearch.toLowerCase()) ||
    (p.duration || '').toLowerCase().includes(pkgSearch.toLowerCase())
  );

  // Render Quotation Creation & Editing Studio
  if (showQuotationWizard) {
    return (
      <div className="space-y-4 sm:space-y-6">

        {/* Clean Header Bar with Top Save Action */}
        <div className="bg-white p-4 sm:p-6 rounded-2xl sm:rounded-3xl border border-gray-150 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setShowQuotationWizard(false)}
              className="p-2 hover:bg-gray-100 rounded-xl transition-all border border-gray-200 text-gray-600 hover:text-gray-900 flex items-center gap-1 text-xs font-black shrink-0"
            >
              <ArrowLeft size={16} />
              <span>Back</span>
            </button>
            <div>
              <h2 className="text-base sm:text-xl font-black text-blue-950 flex items-center gap-2">
                <span>{editingQuotation ? `Edit Quotation: ${editingQuotation.id}` : 'Create New Quotation'}</span>
              </h2>
              <p className="text-[10px] sm:text-xs text-gray-400 font-medium">Complete form details to generate client quotation</p>
            </div>
          </div>

          <div className="flex items-center gap-2 justify-end">
            <button
              type="button"
              onClick={() => setShowQuotationWizard(false)}
              className="px-3.5 py-2 border border-gray-200 text-gray-500 rounded-xl text-xs font-bold hover:bg-gray-50 transition-all"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={saveQuotation}
              className="px-5 py-2.5 bg-gradient-to-r from-emerald-600 to-green-600 hover:from-emerald-700 hover:to-green-700 text-white rounded-xl text-xs font-black transition-all flex items-center gap-1.5 shadow-md shadow-green-600/15 active:scale-95"
            >
              <Check size={16} /> <span>Save Quotation</span>
            </button>
          </div>
        </div>

        {/* Main 2-Column Form Content layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">

          {/* Left Fields Column (Scrollable form sections) */}
          <div className="lg:col-span-2 space-y-6">

            {/* SECTION 1: Guest Information */}
            <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm space-y-6">
              <div className="flex items-center gap-2 border-b border-gray-50 pb-4">
                <div className="p-2 bg-orange-50 text-orange-600 rounded-xl">
                  <User size={18} />
                </div>
                <div>
                  <h3 className="font-black text-sm text-blue-950">Guest & Booking Information</h3>
                  <p className="text-[10px] text-gray-400">Essential contact details and travel duration parameters</p>
                </div>
              </div>

              {/* Quotation Type Toggle */}
              <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                <div>
                  <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest block font-bold">Quotation Category</span>
                  <span className="text-[9px] text-slate-400">Select the workflow category for this quotation</span>
                </div>
                <div className="flex bg-slate-200/50 p-1 rounded-xl w-full sm:w-auto">
                  <button
                    type="button"
                    onClick={() => setQuotationForm({ ...quotationForm, quotationType: 'E-Cab' })}
                    className={`flex-1 sm:flex-none px-4 py-2 rounded-lg text-xs font-black uppercase transition-all flex items-center justify-center gap-1.5 ${quotationForm.quotationType === 'E-Cab'
                        ? 'bg-blue-950 text-white shadow-md shadow-blue-950/15'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/30'
                      }`}
                  >
                    <span>🚗</span> E-Cab (Cab Only)
                  </button>
                  <button
                    type="button"
                    onClick={() => setQuotationForm({ ...quotationForm, quotationType: 'E-Tour' })}
                    className={`flex-1 sm:flex-none px-4 py-2 rounded-lg text-xs font-black uppercase transition-all flex items-center justify-center gap-1.5 ${quotationForm.quotationType === 'E-Tour'
                        ? 'bg-blue-950 text-white shadow-md shadow-blue-950/15'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/30'
                      }`}
                  >
                    <span>🌴</span> E-Tour (Full Package)
                  </button>
                </div>
              </div>

              {/* ── Quotation Brand / Client Category Selector ── */}
              <div className="space-y-3">
                <div className="flex items-center gap-2 border-b border-gray-50 pb-2">
                  <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Quotation Type & Brand</span>
                  <span className="text-[8.5px] text-slate-400 ml-1">— Who is this quotation prepared for?</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {/* Normal Customer */}
                  <button
                    type="button"
                    onClick={() => setQuotationForm({ ...quotationForm, clientCategory: 'Normal Customer', quotationBrand: 'Royal Journey', agencyName: '', agencyEmail: '', agencyPhone: '', agencyGst: '', agencyContactPerson: '' })}
                    className={`relative group rounded-2xl p-3.5 border-2 transition-all text-left cursor-pointer ${(quotationForm.clientCategory || 'Normal Customer') === 'Normal Customer'
                        ? 'border-orange-500 bg-orange-50 shadow-md shadow-orange-500/10'
                        : 'border-gray-100 bg-white hover:border-orange-200 hover:bg-orange-50/30'
                      }`}
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-base">👤</span>
                      {(quotationForm.clientCategory || 'Normal Customer') === 'Normal Customer' && (
                        <span className="w-3.5 h-3.5 rounded-full bg-orange-500 flex items-center justify-center">
                          <span className="w-1.5 h-1.5 rounded-full bg-white block" />
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] font-black text-slate-800 leading-none">Normal Customer</p>
                    <p className="text-[9px] text-slate-400 mt-0.5">Royal Journey branding</p>
                    <p className="text-[8px] font-bold mt-1 text-orange-600/80">Quotation addressed to customer's name</p>
                  </button>

                  {/* Travel Agency */}
                  <button
                    type="button"
                    onClick={() => setQuotationForm({ ...quotationForm, clientCategory: 'Travel Agency', quotationBrand: 'Royal Journey' })}
                    className={`relative group rounded-2xl p-3.5 border-2 transition-all text-left cursor-pointer ${quotationForm.clientCategory === 'Travel Agency'
                        ? 'border-blue-500 bg-blue-50 shadow-md shadow-blue-500/10'
                        : 'border-gray-100 bg-white hover:border-blue-200 hover:bg-blue-50/30'
                      }`}
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-base">🏢</span>
                      {quotationForm.clientCategory === 'Travel Agency' && (
                        <span className="w-3.5 h-3.5 rounded-full bg-blue-500 flex items-center justify-center">
                          <span className="w-1.5 h-1.5 rounded-full bg-white block" />
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] font-black text-slate-800 leading-none">Travel Agency</p>
                    <p className="text-[9px] text-slate-400 mt-0.5">B2B Partner Quotation</p>
                    <p className="text-[8px] font-bold mt-1 text-blue-600/80">Issued by Royal Journey Tour Travels with Agency details</p>
                  </button>

                  {/* Odisha Tour Travels */}
                  <button
                    type="button"
                    onClick={() => setQuotationForm({ ...quotationForm, clientCategory: 'Odisha Tour Travels', quotationBrand: 'Odisha Tour Travels', agencyName: '', agencyEmail: '', agencyPhone: '', agencyGst: '', agencyContactPerson: '' })}
                    className={`relative group rounded-2xl p-3.5 border-2 transition-all text-left cursor-pointer ${quotationForm.clientCategory === 'Odisha Tour Travels'
                        ? 'border-emerald-500 bg-emerald-50 shadow-md shadow-emerald-500/10'
                        : 'border-gray-100 bg-white hover:border-emerald-200 hover:bg-emerald-50/30'
                      }`}
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-base">🌿</span>
                      {quotationForm.clientCategory === 'Odisha Tour Travels' && (
                        <span className="w-3.5 h-3.5 rounded-full bg-emerald-500 flex items-center justify-center">
                          <span className="w-1.5 h-1.5 rounded-full bg-white block" />
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] font-black text-slate-800 leading-none">Odisha Tour Travels</p>
                    <p className="text-[9px] text-slate-400 mt-0.5">OTT logo &amp; brand on quotation</p>
                    <p className="text-[8px] font-bold mt-1 text-emerald-600/80">Issued under Odisha Tour Travels identity</p>
                  </button>
                </div>

                {/* Travel Agency Expanded Fields */}
                {quotationForm.clientCategory === 'Travel Agency' && (
                  <div className="bg-gradient-to-br from-blue-50/90 via-indigo-50/60 to-white border-2 border-blue-200/80 rounded-2xl p-4 space-y-3.5 shadow-xs">
                    <div className="flex items-center gap-2 border-b border-blue-100 pb-2.5">
                      <span className="px-2 py-0.5 bg-blue-600 text-white rounded-md text-[10px] font-black tracking-wider uppercase shadow-2xs">🏢 B2B PARTNER</span>
                      <div>
                        <p className="text-xs font-black text-blue-950 uppercase tracking-wider">Travel Agency Profile</p>
                        <p className="text-[9.5px] text-blue-700/80 font-medium">B2B Agency details print on quotation header &amp; PDF</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[9px] font-black text-blue-900 uppercase tracking-widest mb-1">Agency / Company Name <span className="text-red-500">*</span></label>
                        <input
                          type="text"
                          placeholder="e.g. Sunrise Travels Pvt Ltd"
                          value={quotationForm.agencyName || ''}
                          onChange={e => setQuotationForm({ ...quotationForm, agencyName: e.target.value })}
                          className="w-full px-3 py-2 rounded-xl border border-blue-200 text-xs focus:outline-none focus:border-blue-600 bg-white font-bold text-slate-800"
                        />
                      </div>
                      <div>
                        <label className="block text-[9px] font-black text-blue-900 uppercase tracking-widest mb-1">Contact Person Name</label>
                        <input
                          type="text"
                          placeholder="e.g. Mr. Rajesh Kumar"
                          value={quotationForm.agencyContactPerson || ''}
                          onChange={e => setQuotationForm({ ...quotationForm, agencyContactPerson: e.target.value })}
                          className="w-full px-3 py-2 rounded-xl border border-blue-200 text-xs focus:outline-none focus:border-blue-600 bg-white font-bold text-slate-800"
                        />
                      </div>
                      <div>
                        <label className="block text-[9px] font-black text-blue-900 uppercase tracking-widest mb-1">Agency Phone</label>
                        <input
                          type="tel"
                          placeholder="e.g. +91 9876543210"
                          value={quotationForm.agencyPhone || ''}
                          onChange={e => setQuotationForm({ ...quotationForm, agencyPhone: e.target.value })}
                          className="w-full px-3 py-2 rounded-xl border border-blue-200 text-xs focus:outline-none focus:border-blue-600 bg-white font-bold text-slate-800"
                        />
                      </div>
                      <div>
                        <label className="block text-[9px] font-black text-blue-900 uppercase tracking-widest mb-1">Agency Email</label>
                        <input
                          type="email"
                          placeholder="e.g. agency@example.com"
                          value={quotationForm.agencyEmail || ''}
                          onChange={e => setQuotationForm({ ...quotationForm, agencyEmail: e.target.value })}
                          className="w-full px-3 py-2 rounded-xl border border-blue-200 text-xs focus:outline-none focus:border-blue-600 bg-white font-bold text-slate-800"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="block text-[9px] font-black text-blue-900 uppercase tracking-widest mb-1">Agency GST Number (Optional)</label>
                        <input
                          type="text"
                          placeholder="e.g. 21AAAAA1111A1Z1"
                          value={quotationForm.agencyGst || ''}
                          onChange={e => setQuotationForm({ ...quotationForm, agencyGst: e.target.value })}
                          className="w-full px-3 py-2 rounded-xl border border-blue-200 text-xs focus:outline-none focus:border-blue-600 bg-white font-bold uppercase tracking-wider text-slate-800"
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Direct Customer Guest Details Section — Only shown when NOT Travel Agency */}
              {quotationForm.clientCategory !== 'Travel Agency' && (
                <div className="pt-2 space-y-3">
                  <div className="flex items-center justify-between border-b border-gray-100 pb-2">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-black text-slate-800 uppercase tracking-widest">
                        👤 Primary Guest Details
                      </span>
                      <span className="px-2 py-0.5 rounded text-[8.5px] font-extrabold uppercase bg-orange-50 text-orange-700 border border-orange-200">
                        Direct B2C Customer
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[9px] font-black text-gray-500 uppercase tracking-widest mb-1.5">
                        Guest Name <span className="text-red-500">*</span>
                      </label>
                      <div className="relative">
                        <User className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={14} />
                        <input
                          type="text"
                          placeholder="e.g. John Doe"
                          value={quotationForm.guestName || ''}
                          onChange={e => setQuotationForm({ ...quotationForm, guestName: e.target.value })}
                          className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 text-xs focus:outline-none focus:border-orange-500 transition-colors font-semibold"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-[9px] font-black text-gray-500 uppercase tracking-widest mb-1.5">
                        Phone Number <span className="text-red-500">*</span>
                      </label>
                      <div className="relative">
                        <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={14} />
                        <input
                          type="tel"
                          placeholder="e.g. +91 9876543210"
                          value={quotationForm.guestPhone || ''}
                          onChange={e => setQuotationForm({ ...quotationForm, guestPhone: e.target.value })}
                          className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 text-xs focus:outline-none focus:border-orange-500 transition-colors font-semibold"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-[9px] font-black text-gray-500 uppercase tracking-widest mb-1.5">
                        Email Address <span className="text-red-500">*</span>
                      </label>
                      <div className="relative">
                        <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={14} />
                        <input
                          type="email"
                          placeholder="e.g. guest@example.com"
                          value={quotationForm.guestEmail || ''}
                          onChange={e => setQuotationForm({ ...quotationForm, guestEmail: e.target.value })}
                          className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 text-xs focus:outline-none focus:border-orange-500 transition-colors font-semibold"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1.5">GSTIN (Optional)</label>
                      <div className="relative">
                        <Building2 className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={14} />
                        <input
                          type="text"
                          placeholder="e.g. 21AAAAA1111A1Z1"
                          value={quotationForm.gstin || ''}
                          onChange={e => setQuotationForm({ ...quotationForm, gstin: e.target.value })}
                          className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 text-xs focus:outline-none focus:border-orange-500 transition-colors uppercase tracking-wider font-semibold"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1.5">Company Name (Optional)</label>
                      <div className="relative">
                        <Building2 className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={14} />
                        <input
                          type="text"
                          placeholder="e.g. Acme Corp"
                          value={quotationForm.companyName || ''}
                          onChange={e => setQuotationForm({ ...quotationForm, companyName: e.target.value })}
                          className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 text-xs focus:outline-none focus:border-orange-500 transition-colors"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1.5">Billing Address (Optional)</label>
                      <div className="relative">
                        <MapPin className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={14} />
                        <input
                          type="text"
                          placeholder="e.g. Suite 101, Bhubaneswar"
                          value={quotationForm.address || ''}
                          onChange={e => setQuotationForm({ ...quotationForm, address: e.target.value })}
                          className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-gray-200 text-sm sm:text-xs focus:outline-none focus:border-orange-500 transition-colors bg-white text-slate-800"
                        />
                        <button
                          type="button"
                          onClick={() => setFullscreenTextEdit({
                            isOpen: true,
                            title: "Edit Billing Address",
                            value: quotationForm.address || '',
                            onSave: (val) => setQuotationForm({ ...quotationForm, address: val })
                          })}
                          className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-gray-400 hover:text-orange-500 hover:bg-gray-50 rounded-lg transition-all"
                          title="Expand Editor"
                        >
                          <Maximize2 size={12} />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              <div className="pt-6 border-t border-gray-100">
                <div>
                  <label className="block text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1.5">GST Rate Selection</label>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setQuotationForm({ ...quotationForm, gstRate: 5 })}
                      className={`flex-1 py-2 px-3 rounded-xl border text-xs font-black transition-all ${(quotationForm.gstRate || 5) === 5
                          ? 'bg-orange-500 text-white border-orange-500 shadow-md shadow-orange-500/20'
                          : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50'
                        }`}
                    >
                      5% GST (Standard)
                    </button>
                    <button
                      type="button"
                      onClick={() => setQuotationForm({ ...quotationForm, gstRate: 18 })}
                      className={`flex-1 py-2 px-3 rounded-xl border text-xs font-black transition-all ${(quotationForm.gstRate || 5) === 18
                          ? 'bg-orange-500 text-white border-orange-500 shadow-md shadow-orange-500/20'
                          : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50'
                        }`}
                    >
                      18% GST (Luxury)
                    </button>
                  </div>
                </div>

                <div className="col-span-1 md:col-span-2">
                  <label className="block text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1.5">
                    Prepared By (Executive Tour Representative)
                  </label>
                  
                  {/* Visual Photo Cards for Representatives */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 mb-2.5">
                    {[
                      { id: 'balaram', name: 'Mr. Balaram Samantara', title: 'Sales Manager', img: '/team/balaram.png', lic: 'TRJ/OD-MEMBER/0455' },
                      { id: 'bandana', name: 'Ms. Bandana Sahoo', title: 'Sales Executive', img: '/team/bandana.jpg', lic: 'TRJ/OD-MEMBER/0988' },
                      { id: 'bijaylaxmi', name: 'Ms. Bijaylaxmi', title: 'Tour Specialist', img: '/team/bijaylaxmi.jpg', lic: 'TRJ/OD-MEMBER/0762' },
                    ].map(officer => {
                      const isSelected = (quotationForm.representative || 'balaram') === officer.id;
                      return (
                        <button
                          key={officer.id}
                          type="button"
                          onClick={() => setQuotationForm({ ...quotationForm, representative: officer.id })}
                          className={`p-2.5 rounded-2xl border text-left flex items-center gap-3 transition-all cursor-pointer relative ${
                            isSelected 
                              ? 'bg-gradient-to-br from-orange-50 to-amber-50/80 border-orange-500 ring-2 ring-orange-500/20 shadow-sm' 
                              : 'bg-white border-gray-200 hover:border-orange-300 hover:bg-gray-50/60'
                          }`}
                        >
                          <div className="relative shrink-0">
                            <img 
                              src={officer.img} 
                              alt={officer.name} 
                              className={`w-11 h-11 rounded-xl object-cover ring-2 ${isSelected ? 'ring-orange-500 shadow-xs' : 'ring-gray-200'}`} 
                            />
                            {isSelected && (
                              <span className="absolute -top-1 -right-1 w-4 h-4 bg-orange-600 rounded-full text-white text-[9px] flex items-center justify-center font-bold shadow-xs">
                                ✓
                              </span>
                            )}
                          </div>
                          <div className="min-w-0">
                            <p className={`text-xs font-black truncate leading-tight ${isSelected ? 'text-orange-950' : 'text-slate-800'}`}>
                              {officer.name}
                            </p>
                            <p className="text-[10px] text-gray-500 truncate font-semibold mt-0.5">
                              {officer.title}
                            </p>
                            <p className="text-[8px] font-mono text-amber-700 font-bold truncate">
                              {officer.lic}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  <div className="relative">
                    <User className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={14} />
                    <select
                      value={quotationForm.representative || 'balaram'}
                      onChange={e => setQuotationForm({ ...quotationForm, representative: e.target.value })}
                      className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-gray-200 text-xs focus:outline-none focus:border-orange-500 transition-colors bg-white font-bold text-slate-800 appearance-none cursor-pointer"
                    >
                      <option value="balaram">Mr. Balaram Samantara (Sales Manager)</option>
                      <option value="bandana">Ms. Bandana Sahoo (Sales Executive)</option>
                      <option value="bijaylaxmi">Ms. Bijaylaxmi (Tour Specialist)</option>
                      <option value="both">Both Representatives (Joint Support)</option>
                    </select>
                    <div className="absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none text-gray-500 text-xs">
                      ▼
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 border-t border-gray-50 pt-4">
              {/* Advanced Passenger Breakdown Suite (Adults, Children / Small Boys & Girls, Kids Notes) */}
              <div className="col-span-2 md:col-span-4 bg-gradient-to-br from-orange-50/80 via-slate-50 to-amber-50/60 p-4 rounded-2xl border border-orange-200/80 space-y-3.5 shadow-2xs">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-orange-200/60 pb-2.5">
                  <div className="flex items-center gap-2">
                    <span className="w-7 h-7 rounded-xl bg-orange-500 text-white flex items-center justify-center text-xs font-black shadow-2xs">
                      👥
                    </span>
                    <div>
                      <h4 className="text-xs font-black text-slate-900 uppercase tracking-wider">
                        Passenger Breakdown (Adults &amp; Children)
                      </h4>
                      <p className="text-[10px] text-slate-500 font-bold">
                        Specify adults and small boys/girls (children) with age notes for clear proposal presentation.
                      </p>
                    </div>
                  </div>
                  <span className="px-3.5 py-1 bg-orange-600 text-white rounded-full text-[10.5px] font-black uppercase tracking-wider shadow-2xs font-mono self-start sm:self-auto">
                    Total Pax: {quotationForm.paxCount || (Number(quotationForm.adultCount || 0) + Number(quotationForm.childCount || 0))}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {/* Adults Count */}
                  <div className="bg-white p-3 rounded-xl border border-slate-200 shadow-2xs space-y-1">
                    <label className="block text-[9.5px] font-black text-slate-700 uppercase tracking-wider flex items-center justify-between">
                      <span>👨👩 Adults Count</span>
                      <span className="text-[8.5px] text-slate-400">12+ Yrs</span>
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={quotationForm.adultCount !== undefined ? quotationForm.adultCount : (quotationForm.paxCount !== undefined ? quotationForm.paxCount : 0)}
                      onChange={e => {
                        const ad = Math.max(0, Number(e.target.value));
                        const ch = Number(quotationForm.childCount || 0);
                        const tot = ad + ch;
                        setQuotationForm((prev: any) => ({
                          ...prev,
                          adultCount: ad,
                          paxCount: tot
                        }));
                        handlePaxCountChange(tot);
                      }}
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs font-black text-slate-900 bg-slate-50 focus:bg-white focus:outline-none focus:border-orange-500"
                      placeholder="Adults count"
                    />
                  </div>

                  {/* Children / Small Boys & Girls Count */}
                  <div className="bg-white p-3 rounded-xl border border-slate-200 shadow-2xs space-y-1">
                    <label className="block text-[9.5px] font-black text-slate-700 uppercase tracking-wider flex items-center justify-between">
                      <span>👦👧 Children / Kids</span>
                      <span className="text-[8.5px] text-slate-400">Small Boys &amp; Girls</span>
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={quotationForm.childCount !== undefined ? quotationForm.childCount : 0}
                      onChange={e => {
                        const ch = Math.max(0, Number(e.target.value));
                        const ad = Number(quotationForm.adultCount !== undefined ? quotationForm.adultCount : (quotationForm.paxCount || 2));
                        const tot = ad + ch;
                        setQuotationForm((prev: any) => ({
                          ...prev,
                          childCount: ch,
                          paxCount: tot
                        }));
                        handlePaxCountChange(tot);
                      }}
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs font-black text-slate-900 bg-slate-50 focus:bg-white focus:outline-none focus:border-orange-500"
                      placeholder="Kids count"
                    />
                  </div>

                  {/* Kids Age / Details Note */}
                  <div className="bg-white p-3 rounded-xl border border-slate-200 shadow-2xs space-y-1">
                    <label className="block text-[9.5px] font-black text-slate-700 uppercase tracking-wider">
                      <span>📝 Kids Age / Bed Note</span>
                    </label>
                    <input
                      type="text"
                      value={quotationForm.kidsNote || ''}
                      onChange={e => setQuotationForm((prev: any) => ({ ...prev, kidsNote: e.target.value }))}
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs font-bold text-slate-900 bg-slate-50 focus:bg-white focus:outline-none focus:border-orange-500"
                      placeholder="e.g. 1 Kid (5 yrs), 1 Kid (8 yrs with extra bed)"
                    />
                  </div>
                </div>
              </div>
                <div>
                  <label className="block text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1">Duration (Days)</label>
                  <input
                    type="number"
                    min={0}
                    value={quotationForm.durationDays}
                    onChange={e => handleDurationDaysChange(Number(e.target.value))}
                    className="w-full px-4 py-2 rounded-xl border border-gray-200 text-xs focus:outline-none focus:border-orange-500 font-bold"
                  />
                </div>
                <div className="col-span-2 grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1">Pickup Date</label>
                    <input
                      type="date"
                      value={pickupDatePart}
                      onChange={e => handlePickupDateChange(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-gray-200 text-xs focus:outline-none focus:border-orange-500 font-bold text-gray-700 bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1">Pickup Time</label>
                    <input
                      type="time"
                      value={pickupTimePart}
                      onChange={e => handlePickupTimeChange(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-gray-200 text-xs focus:outline-none focus:border-orange-500 font-bold text-gray-700 bg-white"
                    />
                  </div>
                </div>
                <div className="col-span-2">
                  <label className="block text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1">Pickup Location Address</label>
                  <div className="relative">
                    <SearchableDropdown
                      placeholder="e.g. Bhubaneswar Airport (BBI)"
                      value={quotationForm.pickupAddress}
                      onChange={val => setQuotationForm({ ...quotationForm, pickupAddress: val })}
                      options={combinedLocations}
                      icon={<MapPin size={13} />}
                    />
                  </div>
                </div>
                <div className="col-span-2 grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1">Return Date</label>
                    <input
                      type="date"
                      value={returnDatePart}
                      onChange={e => handleReturnDateChange(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-gray-200 text-xs focus:outline-none focus:border-orange-500 font-bold text-gray-700 bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1">Return Time</label>
                    <input
                      type="time"
                      value={returnTimePart}
                      onChange={e => handleReturnTimeChange(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-gray-200 text-xs focus:outline-none focus:border-orange-500 font-bold text-gray-700 bg-white"
                    />
                  </div>
                </div>
                <div className="col-span-2">
                  <label className="block text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1">Return Drop Address</label>
                  <div className="relative">
                    <SearchableDropdown
                      placeholder="e.g. Bhubaneswar Airport (BBI)"
                      value={quotationForm.returnAddress}
                      onChange={val => setQuotationForm({ ...quotationForm, returnAddress: val })}
                      options={combinedLocations}
                      icon={<MapPin size={13} />}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Visual Vehicle Selection Section (Starting at 0, synced with rates) */}
            <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm space-y-5">
              <div className="flex items-center gap-2 border-b border-gray-50 pb-4">
                <div className="p-2 bg-amber-50 text-amber-700 rounded-xl">
                  <Car size={18} />
                </div>
                <div>
                  <h3 className="font-black text-sm text-blue-950">Vehicle Allocation & Selection</h3>
                  <p className="text-[10px] text-gray-400">Search and select vehicles to allocate to this trip.</p>
                </div>
              </div>

              {/* Dropdown Selector Row */}
              <div className="flex flex-col lg:flex-row gap-3">
                <div className="flex-1 min-w-0">
                  <label className="block text-[8px] font-black text-gray-400 uppercase tracking-widest mb-1.5">Select Vehicle to Allocate</label>
                  <SearchableDropdown
                    placeholder="Search and select a vehicle from fleet..."
                    value=""
                    onChange={(val) => {
                      if (val) {
                        const matched = visualVehicles.find(v => v.name.toLowerCase() === val.toLowerCase());
                        if (matched) {
                          const currentQty = getVehicleQtyFromRates(matched.name);
                          if (currentQty === 0) {
                            handleVehicleQtyChange(matched.name, 1);
                            toast.success(`${matched.name} added to allocation!`);
                          } else {
                            toast.info(`${matched.name} is already allocated. Increase its quantity below.`);
                          }
                        }
                      }
                    }}
                    options={visualVehicles.map(v => v.name)}
                    icon={<Car size={13} className="text-amber-600" />}
                  />
                </div>

                {!showAddVehicleForm && (
                  <div className="flex flex-wrap sm:flex-nowrap items-stretch sm:items-end gap-2 w-full lg:w-auto">
                    <button
                      type="button"
                      onClick={() => setShowAddVehicleForm(true)}
                      className="flex-1 sm:flex-initial px-3 sm:px-4 py-2 bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-705 rounded-xl text-xs font-black transition-all flex items-center justify-center gap-1.5 min-h-[36px] text-center"
                    >
                      <span>➕</span> New Vehicle
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowFleetManager(!showFleetManager)}
                      className={`flex-1 sm:flex-initial px-3 sm:px-4 py-2 border rounded-xl text-xs font-black transition-all flex items-center justify-center gap-1.5 min-h-[36px] text-center ${showFleetManager ? 'border-orange-300 text-orange-600 bg-orange-50/20' : 'border-slate-200 text-slate-705 bg-slate-100 hover:bg-slate-250'
                        }`}
                    >
                      🔧 {showFleetManager ? 'Close Manager' : 'Manage Fleet'}
                    </button>
                  </div>
                )}
              </div>

              {/* Inline Custom Vehicle Form */}
              {showAddVehicleForm && (
                <div className="bg-slate-50/50 p-4 border border-slate-200 rounded-2xl space-y-3.5 transition-all">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Add New Vehicle details</span>
                    <button
                      type="button"
                      onClick={() => setShowAddVehicleForm(false)}
                      className="text-xs text-slate-400 hover:text-slate-600 font-bold"
                    >
                      Cancel
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-[8px] font-black text-gray-400 uppercase tracking-widest mb-1">Vehicle Model / Name</label>
                      <input
                        type="text"
                        placeholder="e.g. AC Kia Carens"
                        value={newVehicleData.name}
                        onChange={e => setNewVehicleData({ ...newVehicleData, name: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl border border-gray-200 text-xs focus:outline-none focus:border-orange-500 bg-white font-bold text-slate-800"
                      />
                    </div>
                    <div>
                      <label className="block text-[8px] font-black text-gray-400 uppercase tracking-widest mb-1">Capacity (Seats)</label>
                      <input
                        type="number"
                        min={1}
                        value={newVehicleData.capacity}
                        onChange={e => setNewVehicleData({ ...newVehicleData, capacity: Number(e.target.value) })}
                        className="w-full px-3 py-2 rounded-xl border border-gray-200 text-xs focus:outline-none focus:border-orange-500 bg-white font-bold text-slate-800"
                      />
                    </div>
                    <div>
                      <label className="block text-[8px] font-black text-gray-400 uppercase tracking-widest mb-1">Daily Rate (₹)</label>
                      <input
                        type="number"
                        min={0}
                        placeholder="e.g. 4000"
                        value={newVehicleData.ratePerDay}
                        onChange={e => setNewVehicleData({ ...newVehicleData, ratePerDay: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl border border-gray-200 text-xs focus:outline-none focus:border-orange-500 bg-white font-bold text-slate-800"
                      />
                    </div>
                    <div className="sm:col-span-3">
                      <label className="block text-[8px] font-black text-gray-400 uppercase tracking-widest mb-1">Description (Optional)</label>
                      <div className="relative">
                        <input
                          type="text"
                          placeholder="e.g. Luxurious 6-seater SUV with ample legroom"
                          value={newVehicleData.description}
                          onChange={e => setNewVehicleData({ ...newVehicleData, description: e.target.value })}
                          className="w-full pl-3 pr-8 py-2 rounded-xl border border-gray-200 text-xs focus:outline-none focus:border-orange-500 bg-white text-slate-800"
                        />
                        <button
                          type="button"
                          onClick={() => setFullscreenTextEdit({
                            isOpen: true,
                            title: 'Edit Vehicle Description',
                            value: newVehicleData.description,
                            onSave: (val) => setNewVehicleData(prev => ({ ...prev, description: val }))
                          })}
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 p-0.5 text-slate-400 hover:text-orange-600 rounded transition-all"
                          title="Expand Editor"
                        >
                          <Maximize2 size={11} />
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-end gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setShowAddVehicleForm(false)}
                      className="px-3.5 py-1.5 border border-slate-200 text-slate-500 hover:bg-slate-100 rounded-lg text-[10px] font-bold transition-all"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={handleCreateCustomVehicle}
                      disabled={addingVehicle}
                      className="px-4 py-1.5 bg-green-600 text-white rounded-lg text-[10px] font-black hover:bg-green-700 transition-all flex items-center gap-1"
                    >
                      {addingVehicle ? 'Saving...' : 'Save & Allocate'}
                    </button>
                  </div>
                </div>
              )}

              {/* Fleet Manager Panel */}
              {showFleetManager && (
                <div className="bg-slate-50/50 p-4 border border-slate-200 rounded-2xl space-y-3 transition-all">
                  <div className="flex items-center justify-between border-b border-slate-200/50 pb-2">
                    <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Fleet Manager Database ({visualVehicles.length} vehicles)</span>
                    <span className="text-[8px] text-gray-400 font-semibold">Changes here update permanently</span>
                  </div>

                  {visualVehicles.length === 0 ? (
                    <div className="text-center py-4 text-xs text-slate-400 font-medium">No vehicles in database yet. Add a new one above.</div>
                  ) : (
                    <div className="divide-y divide-slate-100 max-h-60 overflow-y-auto pr-1">
                      {visualVehicles.map((v) => {
                        const isEditing = editingVehicleName === v.name;
                        return (
                          <div key={v.name} className="py-2.5 flex flex-col gap-2">
                            {!isEditing ? (
                              <div className="flex items-center justify-between gap-3">
                                <div className="flex items-center gap-2">
                                  <span className="text-xl">{v.icon}</span>
                                  <div>
                                    <h5 className="text-xs font-black text-slate-700">{v.name}</h5>
                                    <span className="text-[9px] text-slate-400 font-bold">👥 {v.capacity} Seats • ₹{getVehicleRatePerDay(v.name)}/day</span>
                                  </div>
                                </div>
                                <div className="flex items-center gap-1.5">
                                  <button
                                    type="button"
                                    onClick={() => handleStartEditVehicle(v)}
                                    className="p-1.5 hover:bg-slate-200 text-slate-650 rounded-lg transition-all text-[10px] font-bold"
                                    title="Edit vehicle details permanently"
                                  >
                                    ✏️ Edit
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleDeleteVehicleFromFleet(v)}
                                    className="p-1.5 hover:bg-red-50 text-red-650 rounded-lg transition-all text-[10px] font-bold"
                                    title="Delete vehicle permanently"
                                  >
                                    🗑️ Delete
                                  </button>
                                </div>
                              </div>
                            ) : (
                              <div className="bg-white p-3 border border-slate-200 rounded-xl space-y-3 shadow-xs">
                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                                  <div>
                                    <label className="block text-[7px] font-black text-gray-400 uppercase tracking-widest mb-0.5">Model Name</label>
                                    <input
                                      type="text"
                                      value={editVehicleData.name}
                                      onChange={e => setEditVehicleData({ ...editVehicleData, name: e.target.value })}
                                      className="w-full px-2 py-1 rounded-lg border border-gray-200 text-xs font-bold text-slate-800"
                                    />
                                  </div>
                                  <div>
                                    <label className="block text-[7px] font-black text-gray-400 uppercase tracking-widest mb-0.5">Seats</label>
                                    <input
                                      type="number"
                                      value={editVehicleData.capacity}
                                      onChange={e => setEditVehicleData({ ...editVehicleData, capacity: Number(e.target.value) })}
                                      className="w-full px-2 py-1 rounded-lg border border-gray-200 text-xs font-bold text-slate-800"
                                    />
                                  </div>
                                  <div>
                                    <label className="block text-[7px] font-black text-gray-400 uppercase tracking-widest mb-0.5">Daily Rate (₹)</label>
                                    <input
                                      type="number"
                                      value={editVehicleData.ratePerDay}
                                      onChange={e => setEditVehicleData({ ...editVehicleData, ratePerDay: e.target.value })}
                                      className="w-full px-2 py-1 rounded-lg border border-gray-200 text-xs font-bold text-slate-800"
                                    />
                                  </div>
                                </div>
                                <div>
                                  <label className="block text-[7px] font-black text-gray-400 uppercase tracking-widest mb-0.5">Description</label>
                                  <div className="relative">
                                    <input
                                      type="text"
                                      value={editVehicleData.description}
                                      onChange={e => setEditVehicleData({ ...editVehicleData, description: e.target.value })}
                                      className="w-full pl-2 pr-8 py-1 rounded-lg border border-gray-200 text-xs text-slate-800"
                                    />
                                    <button
                                      type="button"
                                      onClick={() => setFullscreenTextEdit({
                                        isOpen: true,
                                        title: 'Edit Vehicle Description',
                                        value: editVehicleData.description,
                                        onSave: (val) => setEditVehicleData(prev => ({ ...prev, description: val }))
                                      })}
                                      className="absolute right-2 top-1/2 -translate-y-1/2 p-0.5 text-slate-400 hover:text-orange-600 rounded transition-all"
                                      title="Expand Editor"
                                    >
                                      <Maximize2 size={11} />
                                    </button>
                                  </div>
                                </div>
                                <div className="flex justify-end gap-1.5 pt-1">
                                  <button
                                    type="button"
                                    onClick={() => setEditingVehicleName(null)}
                                    className="px-2.5 py-1 border border-slate-200 text-slate-505 rounded-md text-[9px] font-bold"
                                  >
                                    Cancel
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleSaveVehicleEdits(v)}
                                    className="px-3 py-1 bg-green-600 text-white rounded-md text-[9px] font-black hover:bg-green-700"
                                  >
                                    Save Permanently
                                  </button>
                                </div>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {/* Seating Capacity Alert Banner */}
              {(() => {
                const totalCap = calculateTotalSeatingCapacity();
                const neededCap = Number(quotationForm.paxCount) || 0;
                if (totalCap === 0) {
                  return (
                    <div className="p-3 bg-amber-50/50 border border-amber-200 rounded-2xl flex items-center gap-2.5 text-xs text-amber-800">
                      <span className="text-base">⚠️</span>
                      <div>
                        <span className="font-bold">No vehicles selected yet.</span> Select a vehicle from the dropdown above to begin allocation.
                      </div>
                    </div>
                  );
                } else if (totalCap < neededCap) {
                  return (
                    <div className="p-3 bg-orange-50 border border-orange-200 rounded-2xl flex items-center gap-2.5 text-xs text-orange-850">
                      <span className="text-base">⚠️</span>
                      <div>
                        <span className="font-bold">Under-capacity Warning:</span> Allocated vehicles seat <span className="font-bold">{totalCap} Pax</span>, but you have <span className="font-bold">{neededCap} travelers</span>. Please select more vehicles.
                      </div>
                    </div>
                  );
                } else {
                  return (
                    <div className="p-3 bg-emerald-50 border border-emerald-250 rounded-2xl flex items-center gap-2.5 text-xs text-emerald-800">
                      <span className="text-base">✅</span>
                      <div>
                        <span className="font-bold">Capacity Matched:</span> Allocated seating accommodates up to <span className="font-bold">{totalCap} Pax</span> (Comfortably fits {neededCap} travelers).
                      </div>
                    </div>
                  );
                }
              })()}

              {/* Allocated Vehicles List */}
              {(() => {
                const allocated = visualVehicles.filter(v => getVehicleQtyFromRates(v.name) > 0);
                if (allocated.length > 0) {
                  return (
                    <div className="space-y-3">
                      <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Allocated Vehicles</h4>
                      <div className="space-y-2">
                        {allocated.map((v) => {
                          const qty = getVehicleQtyFromRates(v.name);
                          const duration = Number(quotationForm.durationDays) || 1;
                          const { ratePerDay, totalTripPrice } = getAllocatedVehicleRates(v.name);
                          return (
                            <div
                              key={v.name}
                              className="p-4 rounded-2xl border border-amber-300 bg-amber-50/10 transition-all flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-xs bg-white"
                            >
                              <div className="flex items-center gap-3">
                                <span className="text-2xl">{v.icon}</span>
                                <div>
                                  <h4 className="font-black text-xs text-slate-800">{v.name}</h4>
                                  <div className="flex items-center gap-2 mt-0.5">
                                    <span className="inline-flex items-center gap-1 px-2 py-0.25 bg-slate-200/50 text-slate-655 rounded-md text-[9px] font-bold">
                                      👥 {v.capacity} Seater
                                    </span>
                                    <span className="text-[9px] font-extrabold text-amber-700 bg-amber-100/60 px-2 py-0.5 rounded-lg">
                                      Total: ₹{(qty * totalTripPrice).toLocaleString('en-IN')}
                                    </span>
                                  </div>
                                </div>
                              </div>

                              <div className="flex items-center justify-between sm:justify-end gap-6 w-full sm:w-auto border-t sm:border-t-0 border-dashed border-slate-200 pt-2 sm:pt-0">
                                <div className="flex flex-col items-start sm:items-end">
                                  <label className="text-[7px] font-black text-slate-400 uppercase tracking-widest mb-0.5">Edit Rate / Day</label>
                                  <div className="flex items-center gap-1">
                                    <span className="text-[10px] font-extrabold text-slate-500">₹</span>
                                    <input
                                      type="number"
                                      min={0}
                                      value={ratePerDay || ''}
                                      onChange={(e) => {
                                        const val = Number(e.target.value) || 0;
                                        handleVehicleRateChange(v.name, val);
                                      }}
                                      className="w-18 px-1.5 py-0.5 rounded-lg border border-slate-200 text-[10px] font-black text-slate-800 focus:outline-none focus:border-orange-500 text-center"
                                    />
                                    <span className="text-[8px] text-slate-400 font-bold">/d</span>
                                  </div>
                                  <span className="text-[8px] text-slate-400 mt-0.5 font-semibold">₹{totalTripPrice.toLocaleString('en-IN')} total ({duration}d)</span>
                                </div>

                                <div className="flex items-center bg-white border border-slate-200 rounded-xl overflow-hidden shadow-xs">
                                  <button
                                    type="button"
                                    onClick={() => handleVehicleQtyChange(v.name, -1)}
                                    className="px-3 py-1.5 font-black text-slate-655 hover:bg-slate-100 active:bg-slate-200 transition-all"
                                  >
                                    -
                                  </button>
                                  <span className="px-4 py-1.5 text-xs font-black text-slate-855 bg-slate-50/20 min-w-8 text-center select-none">
                                    {qty}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => handleVehicleQtyChange(v.name, 1)}
                                    className="px-3 py-1.5 font-black text-slate-655 hover:bg-slate-100 active:bg-slate-200 transition-all border-l border-slate-200"
                                  >
                                    +
                                  </button>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                }
                return null;
              })()}
            </div>

            {/* SECTION 1: Package Itinerary Details (Exact Screenshot Design) */}
            <div className="space-y-5">

              {/* ✨ 1. GEN AI ITINERARY GENERATOR (Dark Luxury Box - Exact UI from Screenshot) */}
              <div className="bg-[#0f172a] rounded-3xl p-5 sm:p-6 text-white space-y-4 shadow-xl border border-slate-800/90 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-bl from-amber-500/10 via-purple-500/10 to-transparent blur-3xl pointer-events-none" />

                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    <Sparkles className="text-amber-400 animate-pulse shrink-0" size={17} />
                    <h3 className="font-extrabold text-xs sm:text-sm tracking-wide text-amber-400 uppercase">
                      GEN AI ITINERARY GENERATOR
                    </h3>
                    <span className="text-[11px] text-slate-400 font-normal">
                      (Type your trip hints or click a preset below)
                    </span>
                  </div>

                  {/* Save as preset toggle */}
                  <label className="flex items-center gap-2 text-[10px] text-slate-300 font-bold cursor-pointer hover:text-white transition-colors bg-white/5 px-3 py-1 rounded-xl border border-white/10 self-start sm:self-auto">
                    <input
                      type="checkbox"
                      checked={inlineAiSaveAsPreset}
                      onChange={(e) => setInlineAiSaveAsPreset(e.target.checked)}
                      className="rounded accent-amber-500 cursor-pointer"
                    />
                    <span>💾 Save as Reusable Preset</span>
                  </label>
                </div>

                {/* Preset Prompt Pills */}
                <div className="flex flex-wrap items-center gap-2 pt-0.5">
                  {[
                    { label: '4D/3N Golden Triangle (Puri, Konark, Chilika)', icon: '🌞', prompt: '4 Days Golden Triangle tour: Bhubaneswar, Puri Jagannath Temple, Konark Sun Temple, and Chilika Lake' },
                    { label: '3D/2N Daringbadi Kashmir of Odisha', icon: '🌲', prompt: '3 Days Daringbadi hill station tour with coffee garden, Midubanda waterfall, Pine forest, and nature walk' },
                    { label: '2D/1N Bhitarkanika Wildlife Safari', icon: '🐊', prompt: '2 Days Bhitarkanika National Park mangrove boat safari, saltwater crocodiles, and bird sanctuary' },
                    { label: '3D/2N Gopalpur Beach & Tampara', icon: '🌊', prompt: '3 Days Gopalpur on sea coastal vacation with Tampara Lake water sports and Tara Tarini Temple' }
                  ].map((chip) => (
                    <button
                      key={chip.label}
                      type="button"
                      onClick={() => {
                        setInlineAiPrompt(chip.prompt);
                        handleInlineAiGenerate(chip.prompt);
                      }}
                      className="px-3.5 py-1.5 bg-slate-800/80 hover:bg-slate-700/90 text-slate-200 hover:text-white rounded-full text-[11px] font-bold border border-slate-700/80 transition-all flex items-center gap-1.5 active:scale-95 shadow-2xs cursor-pointer"
                    >
                      <span>{chip.icon}</span>
                      <span>{chip.label}</span>
                    </button>
                  ))}
                </div>

                {/* Prompt Input & Generate Button */}
                <div className="flex flex-col sm:flex-row items-stretch gap-2.5 pt-1">
                  <div className="relative flex-1">
                    <input
                      type="text"
                      placeholder="e.g. 4 days tour for 48 pax corporate group with Puri Jagannath darshan, Konark & Chilika"
                      value={inlineAiPrompt}
                      onChange={(e) => setInlineAiPrompt(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleInlineAiGenerate();
                        }
                      }}
                      className="w-full px-4 py-3 bg-[#0a0f1d] border border-slate-700/90 rounded-2xl text-xs text-white placeholder-slate-400 focus:outline-none focus:border-amber-400 transition-all shadow-inner"
                    />
                  </div>

                  <button
                    type="button"
                    disabled={inlineAiGenerating}
                    onClick={() => handleInlineAiGenerate()}
                    className="px-6 py-3 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-slate-950 font-black rounded-2xl text-xs transition-all shadow-lg shadow-amber-500/25 active:scale-95 flex items-center justify-center gap-2 cursor-pointer shrink-0 disabled:opacity-50"
                  >
                    {inlineAiGenerating ? (
                      <>
                        <RotateCw size={14} className="animate-spin text-slate-950" />
                        <span>Generating...</span>
                      </>
                    ) : (
                      <>
                        <Sparkles size={14} className="text-slate-950" />
                        <span>Generate with AI</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* 2. SELECT PACKAGE PRESET TO LOAD (Clean Action Toolbar) */}
              <div className="space-y-1.5">
                <label className="block text-[8.5px] font-black text-slate-400 uppercase tracking-widest">
                  SELECT PACKAGE PRESET TO LOAD
                </label>

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
                  <div className="flex-1 min-w-0">
                    <SearchableDropdown
                      placeholder="Search and select a package preset..."
                      value={selectedPkg?.title || ''}
                      onChange={(val) => {
                        if (val) {
                          const matched = availableQuotationPackages.find(p => p.title.toLowerCase() === val.toLowerCase());
                          if (matched) {
                            handlePackageSelect(matched.id);
                            applySelectedPackage(matched);
                          }
                        }
                      }}
                      options={availableQuotationPackages.map(p => p.title)}
                      icon={<FileSpreadsheet size={15} className="text-amber-600" />}
                    />
                  </div>

                  <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedPkg(null);
                        setQuotationForm((prev: any) => ({
                          ...prev,
                          packageTitle: '',
                          durationDays: 1,
                          itineraryDescription: '',
                          itinerary: [{ date: pickupDatePart || '', title: 'Arrival & Sightseeing Excursion', pickupTime: '09:00 AM', dropTime: '08:00 PM', stay: 'Hotel / Resort Stay', meals: 'Breakfast', description: '' }]
                        }));
                        setIsItineraryMergedView(false);
                        toast.info('Form cleared for writing a new package itinerary.');
                      }}
                      className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-700 rounded-2xl text-xs font-black transition-all flex items-center justify-center gap-1.5 active:scale-95 cursor-pointer shadow-2xs"
                    >
                      <Plus size={14} className="text-indigo-600" />
                      <span>Add Package</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleOpenManualItineraryPanel}
                      className={`px-4 py-2.5 border rounded-2xl text-xs font-black transition-all flex items-center justify-center gap-1.5 active:scale-95 cursor-pointer shadow-2xs ${
                        showManualItineraryPanel
                          ? 'border-amber-400 text-amber-900 bg-amber-50 shadow-xs ring-2 ring-amber-400/40'
                          : 'border-slate-200 text-slate-700 bg-slate-100 hover:bg-slate-200'
                      }`}
                    >
                      <Pencil size={14} className="text-amber-600" />
                      <span>{showManualItineraryPanel ? 'Close Manual' : 'Manual Entry'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setShowPackageManager(!showPackageManager)}
                      className={`px-4 py-2.5 border rounded-2xl text-xs font-black transition-all flex items-center justify-center gap-1.5 active:scale-95 cursor-pointer shadow-2xs ${
                        showPackageManager
                          ? 'border-orange-300 text-orange-700 bg-orange-50/40'
                          : 'border-slate-200 text-slate-700 bg-slate-100 hover:bg-slate-200'
                      }`}
                    >
                      <span className="text-sm">📁</span>
                      <span>{showPackageManager ? 'Close Manager' : 'Manage Packages'}</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* ── ADVANCED EXECUTIVE MANUAL ITINERARY STUDIO ── */}
              {showManualItineraryPanel && (
                <div className="bg-slate-900 border-2 border-amber-500/30 rounded-3xl p-4 sm:p-6 text-white space-y-5 shadow-2xl relative overflow-hidden animate-fade-in">
                  {/* Studio Header */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 text-slate-950 flex items-center justify-center font-black text-lg shadow-md shrink-0">
                        ✏️
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="font-black text-sm text-white tracking-wide uppercase">
                            Advanced Manual Itinerary Studio
                          </h4>
                          <span className="px-2 py-0.5 rounded-md text-[9px] font-black uppercase tracking-wider bg-amber-500/20 text-amber-400 border border-amber-500/30">
                            Custom Direct Entry
                          </span>
                        </div>
                        <p className="text-[10.5px] text-slate-400 mt-0.5">
                          Build day-by-day directly or paste raw text to auto-parse into executive cards.
                        </p>
                      </div>
                    </div>

                    {/* Mode Switcher + Close */}
                    <div className="flex items-center gap-2 self-end sm:self-auto">
                      <div className="flex items-center bg-slate-800/90 p-1 rounded-xl border border-slate-700">
                        <button
                          type="button"
                          onClick={handleManualSwitchToCards}
                          className={`px-3 py-1 rounded-lg text-xs font-black transition-all flex items-center gap-1.5 cursor-pointer ${
                            manualItineraryMode === 'cards'
                              ? 'bg-amber-500 text-slate-950 shadow-xs'
                              : 'text-slate-300 hover:text-white'
                          }`}
                        >
                          <span>📑 Day Cards ({manualItineraryDaysList.length})</span>
                        </button>
                        <button
                          type="button"
                          onClick={handleManualSwitchToSmartText}
                          className={`px-3 py-1 rounded-lg text-xs font-black transition-all flex items-center gap-1.5 cursor-pointer ${
                            manualItineraryMode === 'text'
                              ? 'bg-amber-500 text-slate-950 shadow-xs'
                              : 'text-slate-300 hover:text-white'
                          }`}
                        >
                          <span>📄 Smart Text</span>
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => setShowManualItineraryPanel(false)}
                        className="w-8 h-8 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white flex items-center justify-center font-bold text-sm cursor-pointer transition-all border border-slate-700"
                        title="Close Studio"
                      >
                        ✕
                      </button>
                    </div>
                  </div>

                  {/* Package Metadata Row (Title, Duration & Quick Presets) */}
                  <div className="bg-slate-950/70 border border-slate-800 rounded-2xl p-3.5 space-y-3">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div className="sm:col-span-2 space-y-1">
                        <label className="block text-[9px] font-black text-amber-400 uppercase tracking-widest">
                          Package / Route Title
                        </label>
                        <input
                          type="text"
                          placeholder="e.g. 4D/3N Majestic Odisha Tour: Bhubaneswar - Puri - Konark - Chilika"
                          value={manualItineraryTitle}
                          onChange={e => setManualItineraryTitle(e.target.value)}
                          className="w-full px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs font-bold text-white placeholder-slate-500 focus:outline-none focus:border-amber-400"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="block text-[9px] font-black text-amber-400 uppercase tracking-widest">
                          Duration (Days / Nights)
                        </label>
                        <div className="flex items-center gap-2">
                          <input
                            type="number"
                            min={1}
                            value={manualItineraryDays}
                            onChange={e => {
                              const newCount = Math.max(1, Number(e.target.value));
                              setManualItineraryDays(newCount);
                              // Adjust days list length if user modifies duration directly
                              setManualItineraryDaysList(prev => {
                                if (prev.length < newCount) {
                                  const padded = [...prev];
                                  for (let i = prev.length; i < newCount; i++) {
                                    padded.push({
                                      date: pickupDatePart ? addDaysToDate(pickupDatePart, i) : '',
                                      title: 'Sightseeing Excursion',
                                      stay: 'Hotel / Resort Stay',
                                      meals: 'Breakfast',
                                      description: 'Full day sightseeing excursion and local tour.'
                                    });
                                  }
                                  return padded;
                                }
                                return prev;
                              });
                            }}
                            className="w-20 px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs font-black text-white text-center focus:outline-none focus:border-amber-400 font-mono"
                          />
                          <span className="flex-1 px-2.5 py-2 rounded-xl bg-slate-800/80 border border-slate-700 text-[11px] font-extrabold text-slate-300 text-center truncate">
                            {manualItineraryDays} Days / {Math.max(0, manualItineraryDays - 1)} Nights
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Quick Pre-fill Title Chips */}
                    <div className="flex items-center gap-1.5 flex-wrap pt-1">
                      <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider mr-1">Quick Titles:</span>
                      {[
                        { title: '4D/3N Golden Triangle (Bhubaneswar - Puri - Konark - Chilika)', days: 4 },
                        { title: '3D/2N Daringbadi Nature & Hill Station Escape', days: 3 },
                        { title: '2D/1N Bhitarkanika Wildlife Safari & Boat Cruise', days: 2 },
                        { title: '3D/2N Gopalpur On Sea & Tampara Lake Tour', days: 3 }
                      ].map((chip, cIdx) => (
                        <button
                          key={cIdx}
                          type="button"
                          onClick={() => {
                            setManualItineraryTitle(chip.title);
                            setManualItineraryDays(chip.days);
                            if (manualItineraryDaysList.length < chip.days) {
                              const padded = [...manualItineraryDaysList];
                              for (let i = manualItineraryDaysList.length; i < chip.days; i++) {
                                padded.push({
                                  date: pickupDatePart ? addDaysToDate(pickupDatePart, i) : '',
                                  title: `Day ${i + 1} Tour Experience`,
                                  stay: 'Hotel / Resort Stay',
                                  meals: 'Breakfast',
                                  description: 'Curated sightseeing tour and heritage visit.'
                                });
                              }
                              setManualItineraryDaysList(padded);
                            }
                          }}
                          className="px-2.5 py-1 rounded-lg text-[9.5px] font-bold bg-slate-800 hover:bg-slate-700 text-amber-300/90 border border-slate-700 hover:border-amber-400/40 transition-all cursor-pointer truncate max-w-[280px]"
                        >
                          {chip.title}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Mode 1: Day-by-Day Cards Builder */}
                  {manualItineraryMode === 'cards' && (
                    <div className="space-y-3.5">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                          <span>📑 Day-Wise Itinerary Cards</span>
                          <span className="px-2 py-0.2 bg-amber-500/20 text-amber-300 rounded-full text-[9px] font-extrabold">
                            {manualItineraryDaysList.length} Days
                          </span>
                        </span>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={handleManualSyncCardsToText}
                            className="text-[10px] font-bold text-amber-400 hover:text-amber-300 underline cursor-pointer"
                          >
                            🔄 Sync to Text Editor
                          </button>
                        </div>
                      </div>

                      <div className="space-y-3 max-h-[460px] overflow-y-auto pr-1 scrollbar-thin">
                        {manualItineraryDaysList.map((day, idx) => {
                          const dayNumStr = String(idx + 1).padStart(2, '0');
                          return (
                            <div
                              key={idx}
                              className="bg-slate-950/80 rounded-2xl border border-slate-800 p-4 space-y-3 hover:border-slate-700 transition-all shadow-inner"
                            >
                              {/* Header: Day Badge, Title & Actions */}
                              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
                                <div className="flex items-center gap-2.5 flex-1">
                                  <span className="w-8 h-8 rounded-xl bg-amber-500 text-slate-950 flex items-center justify-center text-xs font-black tracking-tight shrink-0 shadow-sm">
                                    {dayNumStr}
                                  </span>
                                  <input
                                    type="text"
                                    placeholder={`Day ${idx + 1} Title (e.g. Arrival in Bhubaneswar & Temple Trail)`}
                                    value={day.title || ''}
                                    onChange={e => handleManualUpdateDay(idx, 'title', e.target.value)}
                                    className="flex-1 px-3.5 py-1.5 rounded-xl bg-slate-900 border border-slate-700 text-xs font-black text-white focus:outline-none focus:border-amber-400"
                                  />
                                </div>

                                <div className="flex items-center gap-1 self-end sm:self-auto shrink-0">
                                  <button
                                    type="button"
                                    disabled={idx === 0}
                                    onClick={() => handleManualMoveDay(idx, 'up')}
                                    className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer text-xs"
                                    title="Move Up"
                                  >
                                    ▲
                                  </button>
                                  <button
                                    type="button"
                                    disabled={idx === manualItineraryDaysList.length - 1}
                                    onClick={() => handleManualMoveDay(idx, 'down')}
                                    className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer text-xs"
                                    title="Move Down"
                                  >
                                    ▼
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleManualDuplicateDay(idx)}
                                    className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 cursor-pointer text-xs"
                                    title="Duplicate Day"
                                  >
                                    📋
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleManualDeleteDay(idx)}
                                    className="p-1.5 rounded-lg bg-red-950/60 hover:bg-red-900/80 text-red-400 cursor-pointer text-xs"
                                    title="Delete Day"
                                  >
                                    🗑️
                                  </button>
                                </div>
                              </div>

                              {/* 2-Column: Night Stay & Meals */}
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                                <div className="space-y-0.5">
                                  <label className="block text-[8px] font-black uppercase tracking-wider text-indigo-400 flex items-center gap-1">
                                    <span>🏨</span> Night Stay / Hotel Halt
                                  </label>
                                  <input
                                    type="text"
                                    placeholder="e.g. Swosti Grand / Puri Beach Resort / Similipal Eco Cottage"
                                    value={day.stay || ''}
                                    onChange={e => handleManualUpdateDay(idx, 'stay', e.target.value)}
                                    className="w-full px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-700 text-xs font-bold text-indigo-200 placeholder-slate-600 focus:outline-none focus:border-indigo-400"
                                  />
                                </div>

                                <div className="space-y-0.5">
                                  <label className="block text-[8px] font-black uppercase tracking-wider text-emerald-400 flex items-center gap-1">
                                    <span>🍽️</span> Meal Plan
                                  </label>
                                  <input
                                    type="text"
                                    placeholder="e.g. Breakfast & Dinner Included / MAP Plan"
                                    value={day.meals || ''}
                                    onChange={e => handleManualUpdateDay(idx, 'meals', e.target.value)}
                                    className="w-full px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-700 text-xs font-bold text-emerald-200 placeholder-slate-600 focus:outline-none focus:border-emerald-400"
                                  />
                                </div>
                              </div>

                              {/* Activities & Description */}
                              <div className="space-y-1.5">
                                <div className="flex items-center justify-between">
                                  <label className="block text-[8px] font-black uppercase tracking-wider text-slate-400">
                                    Sightseeing Spots &amp; Activities Description
                                  </label>
                                  <div className="flex items-center gap-1.5">
                                    <span className="text-[8px] text-slate-500 font-bold uppercase mr-1">Insert Time:</span>
                                    {['Morning', 'Afternoon', 'Evening'].map((slot) => (
                                      <button
                                        key={slot}
                                        type="button"
                                        onClick={() => {
                                          const current = day.description || '';
                                          const prefix = current ? `\n• ${slot}: ` : `• ${slot}: `;
                                          handleManualUpdateDay(idx, 'description', `${current}${prefix}`);
                                        }}
                                        className="px-2 py-0.5 rounded-md text-[8.5px] font-extrabold bg-slate-800 hover:bg-slate-700 text-amber-300 border border-slate-700 transition-all cursor-pointer"
                                      >
                                        + {slot}
                                      </button>
                                    ))}
                                  </div>
                                </div>
                                <textarea
                                  rows={3}
                                  placeholder="Describe detailed morning, afternoon and evening sightseeing, temple visits, boating, lunch break, etc."
                                  value={day.description || ''}
                                  onChange={e => handleManualUpdateDay(idx, 'description', e.target.value)}
                                  className="w-full p-3 rounded-xl bg-slate-900 border border-slate-700 text-xs text-slate-200 placeholder-slate-600 focus:outline-none focus:border-amber-400 resize-y leading-relaxed font-normal"
                                />
                              </div>
                            </div>
                          );
                        })}
                      </div>

                      {/* Add Day Button */}
                      <button
                        type="button"
                        onClick={handleManualAddDay}
                        className="w-full py-2.5 rounded-xl border border-dashed border-slate-700 hover:border-amber-500/60 bg-slate-950/40 hover:bg-slate-950/80 text-amber-400 font-black text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-xs"
                      >
                        <Plus size={14} /> Add Day {manualItineraryDaysList.length + 1}
                      </button>
                    </div>
                  )}

                  {/* Mode 2: Smart Bulk Text / Paste */}
                  {manualItineraryMode === 'text' && (() => {
                    const liveDetectedDays = parseTextItineraryToDays(manualItineraryText, pickupDatePart || '');
                    const stayCount = liveDetectedDays.filter(d => d.stay).length;
                    const mealsCount = liveDetectedDays.filter(d => d.meals).length;

                    return (
                      <div className="space-y-3.5">
                        {/* Action Toolbar */}
                        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-2.5 bg-slate-950/70 p-3 rounded-2xl border border-slate-800">
                          <div>
                            <span className="text-[11px] font-black uppercase tracking-wider text-amber-400 block flex items-center gap-1.5">
                              <span>📄</span> Smart Itinerary Text Editor
                            </span>
                            <span className="text-[9.5px] text-slate-400">
                              Type or paste complete text. Days, stays &amp; meals are parsed automatically in real-time.
                            </span>
                          </div>

                          <div className="flex items-center gap-1.5 flex-wrap self-end lg:self-auto">
                            <button
                              type="button"
                              onClick={handleManualFormatAndBeautify}
                              className="px-2.5 py-1.5 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-slate-950 rounded-xl text-[10.5px] font-black flex items-center gap-1 shadow-xs cursor-pointer transition-all active:scale-95"
                              title="Format and standardize day headers and spacing"
                            >
                              <Sparkles size={12} /> Format &amp; Beautify
                            </button>

                            <button
                              type="button"
                              onClick={handleManualInsertNextDay}
                              className="px-2.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-amber-300 rounded-xl text-[10.5px] font-extrabold border border-slate-700 flex items-center gap-1 cursor-pointer transition-all"
                            >
                              <Plus size={12} /> Add Day {liveDetectedDays.length + 1}
                            </button>

                            <button
                              type="button"
                              onClick={() => {
                                setManualItineraryTitle('4D/3N Golden Triangle (Bhubaneswar - Puri - Konark - Chilika)');
                                setManualItineraryDays(4);
                                setManualItineraryText(
`Day 1: Arrival in Bhubaneswar & Ancient Heritage Temple Trail
Warm welcome upon arrival at Bhubaneswar Airport / Railway Station. Transfer to hotel for check-in and refresh. Post lunch proceed for guided temple tour visiting 11th-century Lingaraj Temple, Mukteswar Temple, Rajarani Temple and historic Dhauli Peace Pagoda.
Stay: Hotel in Bhubaneswar
Meals: Dinner

Day 2: Bhubaneswar to Konark Sun Temple & Puri Beach
After leisurely breakfast, drive to Konark to explore the world heritage Konark Sun Temple and golden Chandrabhaga Beach. Proceed to Puri, check in at beach resort. Evening holy darshan of Sri Jagannath Temple and stroll along Golden Beach.
Stay: Hotel / Resort in Puri
Meals: Breakfast & Dinner

Day 3: Chilika Lake (Satapada Dolphin Cruise) & Puri Beach Leisure
Morning scenic drive to Chilika Lake Satapada. Embark on motorized boat safari to spot rare Irrawaddy Dolphins and visit Sea Mouth island. Return to Puri for evening souvenir shopping and beach stroll.
Stay: Hotel / Resort in Puri
Meals: Breakfast

Day 4: Raghurajpur Heritage Craft Village & Departure
Enjoy breakfast at resort. Check out and visit Raghurajpur heritage crafts village to witness authentic Pattachitra palm-leaf paintings. Chauffeur drop at Bhubaneswar Airport / Railway Station.`
                                );
                                toast.info('4-Day Golden Triangle itinerary loaded!');
                              }}
                              className="px-2 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white rounded-xl text-[10px] font-bold border border-slate-700 cursor-pointer transition-all"
                            >
                              📋 Golden Triangle (4D)
                            </button>

                            <button
                              type="button"
                              onClick={() => {
                                setManualItineraryTitle('3D/2N Daringbadi Kashmir of Odisha Hill Escape');
                                setManualItineraryDays(3);
                                setManualItineraryText(
`Day 1: Arrival & Scenic Hill Drive to Daringbadi
Chauffeur pickup from Berhampur / Bhubaneswar. Scenic ascent through Eastern Ghats pine forests. Hotel check-in at Daringbadi. Evening visit Hill View Point and Sunset Point.
Stay: Hill Resort in Daringbadi
Meals: Dinner

Day 2: Daringbadi Valley, Coffee Plantations & Waterfalls
Full day exploration of Daringbadi Nature Park, aromatic Coffee Plantations, Black Pepper gardens, Midubanda Waterfall, and Lover's Point. Evening bonfire and cultural night.
Stay: Hill Resort in Daringbadi
Meals: Breakfast & Dinner

Day 3: Silent Valley, Emu Farm & Departure Drop
Morning visit to Silent Valley pine forest and Emu Farm. Check out and descend towards Berhampur / Bhubaneswar Airport or Railway Station with memorable hill memories.`
                                );
                                toast.info('3-Day Daringbadi itinerary loaded!');
                              }}
                              className="px-2 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white rounded-xl text-[10px] font-bold border border-slate-700 cursor-pointer transition-all"
                            >
                              🌲 Daringbadi (3D)
                            </button>

                            <button
                              type="button"
                              onClick={() => {
                                if (window.confirm('Clear all text in the smart editor?')) {
                                  setManualItineraryText('');
                                  setManualItineraryDays(1);
                                  toast.info('Text editor cleared.');
                                }
                              }}
                              className="px-2 py-1.5 bg-red-950/50 hover:bg-red-900/60 text-red-300 rounded-xl text-[10px] font-bold border border-red-800/40 cursor-pointer transition-all"
                              title="Clear editor"
                            >
                              🗑️ Clear
                            </button>
                          </div>
                        </div>

                        {/* Live Detection Summary Bar */}
                        <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2 bg-slate-950/80 rounded-xl border border-slate-800 text-[10px] font-black">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className={`px-2.5 py-0.5 rounded-md uppercase tracking-wider flex items-center gap-1 ${
                              liveDetectedDays.length > 0
                                ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                                : 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                            }`}>
                              <span>{liveDetectedDays.length > 0 ? '✅' : '⚠️'}</span>
                              <span>{liveDetectedDays.length} Days Detected</span>
                            </span>

                            <span className="px-2.5 py-0.5 rounded-md uppercase tracking-wider bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 flex items-center gap-1">
                              <span>🏨</span>
                              <span>{stayCount} Night Stays</span>
                            </span>

                            <span className="px-2.5 py-0.5 rounded-md uppercase tracking-wider bg-teal-500/20 text-teal-300 border border-teal-500/30 flex items-center gap-1">
                              <span>🍽️</span>
                              <span>{mealsCount} Meal Plans</span>
                            </span>
                          </div>

                          {liveDetectedDays.length === 0 && (
                            <span className="text-[9.5px] text-amber-400/90 font-medium italic">
                              💡 Tip: Start days with "Day 1:", "Day 2:" or "1.", "2."
                            </span>
                          )}
                        </div>

                        {/* Textarea */}
                        <textarea
                          rows={11}
                          placeholder={`Enter or paste your multi-day itinerary here...\n\nExample:\nDay 1: Arrival in Bhubaneswar & Ancient Temple Trail\nChauffeur welcome upon arrival. Transfer to hotel. Post lunch visit Lingaraj Temple, Mukteswar Temple, and Dhauli Peace Pagoda.\nStay: Hotel in Bhubaneswar\nMeals: Dinner\n\nDay 2: Bhubaneswar to Konark Sun Temple & Puri\nAfter breakfast proceed to Konark to visit the Sun Temple & Chandrabhaga beach. Evening Jagannath Temple darshan.\nStay: Hotel / Resort in Puri\nMeals: Breakfast & Dinner`}
                          value={manualItineraryText}
                          onChange={e => {
                            const val = e.target.value;
                            setManualItineraryText(val);
                            const parsed = parseTextItineraryToDays(val, pickupDatePart || '');
                            if (parsed.length > 0) {
                              setManualItineraryDays(parsed.length);
                            }
                          }}
                          className="w-full p-4 rounded-2xl bg-slate-950 border border-slate-700 text-xs text-slate-100 placeholder-slate-600 focus:outline-none focus:border-amber-400 resize-y leading-relaxed font-mono shadow-inner min-h-[220px]"
                        />

                        {/* Live Micro-Cards Grid Preview */}
                        {liveDetectedDays.length > 0 && (
                          <div className="space-y-2 pt-1 border-t border-slate-800">
                            <div className="flex items-center justify-between">
                              <span className="text-[9.5px] font-black uppercase tracking-wider text-slate-400 flex items-center gap-1">
                                <span>⚡ Real-Time Day Structure Preview ({liveDetectedDays.length} Cards):</span>
                              </span>
                              <button
                                type="button"
                                onClick={handleManualSwitchToCards}
                                className="text-[9.5px] font-extrabold text-amber-400 hover:text-amber-300 underline cursor-pointer"
                              >
                                📑 Open in Day Cards Builder →
                              </button>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-2.5 max-h-56 overflow-y-auto pr-1 scrollbar-thin">
                              {liveDetectedDays.map((card, cIdx) => (
                                <div
                                  key={cIdx}
                                  className="bg-slate-950/90 border border-slate-800 hover:border-slate-700 rounded-xl p-2.5 space-y-1.5 text-xs transition-all shadow-xs"
                                >
                                  <div className="flex items-center justify-between gap-1">
                                    <span className="px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-400 border border-amber-500/30 text-[9px] font-black uppercase">
                                      DAY {String(cIdx + 1).padStart(2, '0')}
                                    </span>
                                    {card.stay && (
                                      <span className="text-[8px] font-bold text-indigo-300 truncate max-w-[120px]" title={card.stay}>
                                        🏨 {card.stay}
                                      </span>
                                    )}
                                  </div>

                                  <h6 className="font-extrabold text-[11px] text-white line-clamp-1">
                                    {card.title}
                                  </h6>

                                  {card.description && (
                                    <p className="text-[9.5px] text-slate-400 line-clamp-2 leading-relaxed">
                                      {card.description}
                                    </p>
                                  )}

                                  {card.meals && (
                                    <div className="pt-1 border-t border-slate-800/80">
                                      <span className="text-[8px] font-bold text-emerald-300 truncate block">
                                        🍽️ {card.meals}
                                      </span>
                                    </div>
                                  )}
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })()}

                  {/* Footer Action Bar */}
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pt-3 border-t border-slate-800">
                    {/* Left: Reusable Preset Checkbox */}
                    <label className="flex items-center gap-2 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={manualSaveAsPreset}
                        onChange={e => setManualSaveAsPreset(e.target.checked)}
                        className="w-4 h-4 rounded text-amber-500 focus:ring-amber-400 bg-slate-800 border-slate-700"
                      />
                      <span className="text-xs font-bold text-slate-300 flex items-center gap-1">
                        <span>💾 Save as Reusable Preset in Library / Dashboard</span>
                      </span>
                    </label>

                    {/* Right: Action Buttons */}
                    <div className="flex items-center gap-2.5 self-end sm:self-auto">
                      <button
                        type="button"
                        onClick={() => setShowManualItineraryPanel(false)}
                        className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-bold transition-all cursor-pointer border border-slate-700"
                      >
                        Cancel
                      </button>

                      <button
                        type="button"
                        onClick={handleApplyManualItineraryToForm}
                        className="px-6 py-2.5 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white rounded-xl text-xs font-black transition-all flex items-center gap-2 shadow-lg cursor-pointer"
                      >
                        <Check size={14} /> Apply to Quotation Form
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* ── Package Manager Panel (Toggled) ── */}
              {showPackageManager && (
                <div className="bg-slate-900 rounded-2xl p-5 text-white space-y-4 shadow-lg border border-slate-800 animate-fade-in">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-3">
                    <div className="flex items-center gap-2">
                      <div className="p-2 bg-orange-500/20 text-orange-400 rounded-xl">
                        <FileSpreadsheet size={18} />
                      </div>
                      <div>
                        <h4 className="font-extrabold text-sm text-white flex items-center gap-2">
                          Managed Package Presets Database ({availableQuotationPackages.length})
                        </h4>
                        <p className="text-[10px] text-slate-400">View, search, load or delete saved package templates</p>
                      </div>
                    </div>

                    {availableQuotationPackages.length > 0 && (
                      <button
                        type="button"
                        onClick={handleClearAllQuotationPackagePresets}
                        className="px-2.5 py-1 bg-red-950/80 hover:bg-red-900 text-red-300 rounded-xl text-xs font-bold transition-all border border-red-800/40 flex items-center gap-1 cursor-pointer"
                      >
                        <Trash2 size={12} /> Clear Managed Database
                      </button>
                    )}
                  </div>

                  {availableQuotationPackages.length === 0 ? (
                    <div className="p-6 text-center text-xs text-slate-400 space-y-2 bg-slate-950/60 rounded-xl border border-dashed border-slate-800">
                      <p>No saved quotation package presets in database yet.</p>
                      <p className="text-[10px] text-slate-500">
                        Fill in your package title &amp; description in the form below and click <strong>"Save as Reusable Preset"</strong>!
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-3 max-h-80 overflow-y-auto pr-1 scrollbar-thin">
                      {availableQuotationPackages.map((pkg: any) => (
                        <div key={pkg.id} className="bg-white/5 hover:bg-white/10 p-3.5 rounded-xl border border-white/10 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                          <div className="space-y-1 flex-1">
                            <div className="flex items-center gap-2">
                              <span className="px-2 py-0.5 bg-orange-500 text-white rounded text-[9px] font-black uppercase">
                                {pkg.duration || 'Preset'}
                              </span>
                              <h5 className="font-bold text-xs text-white">{pkg.title}</h5>
                            </div>
                            <p className="text-[10px] text-slate-400 italic line-clamp-2">{pkg.description}</p>
                          </div>

                          <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                            <button
                              type="button"
                              onClick={() => {
                                handlePackageSelect(pkg.id);
                                applySelectedPackage(pkg);
                              }}
                              className="px-3 py-1.5 bg-orange-500 hover:bg-orange-600 text-white rounded-xl text-xs font-black transition-all flex items-center gap-1 cursor-pointer"
                            >
                              <CheckCircle size={12} /> Load to Form
                            </button>
                            <button
                              type="button"
                              onClick={() => deleteQuotationPackagePreset(pkg)}
                              className="p-1.5 hover:bg-red-500/20 text-red-400 rounded-lg transition-all cursor-pointer"
                              title="Delete from database"
                            >
                              <Trash2 size={13} />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* 3. Main Package Card (Title, Duration & Separated Day Cards) */}
              <div className="bg-white rounded-3xl border-2 border-slate-200/90 p-4 sm:p-5 space-y-4 shadow-xs">
                {/* Row 1: Package Title & Duration */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="md:col-span-2 space-y-1">
                    <label className="block text-[9px] font-black text-slate-500 uppercase tracking-widest">
                      PACKAGE / ROUTE TITLE
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. 5D/4N Majestic Odisha Tour: Bhubaneswar - Puri - Konark - Chilika"
                      value={quotationForm.packageTitle || ''}
                      onChange={e => setQuotationForm({ ...quotationForm, packageTitle: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-2xl border border-slate-200 text-xs font-bold focus:outline-none focus:border-amber-500 bg-white text-slate-900 shadow-2xs"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="block text-[9px] font-black text-slate-500 uppercase tracking-widest">
                      DURATION (DAYS / NIGHTS)
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="number"
                        min={1}
                        placeholder="0"
                        value={quotationForm.durationDays || 1}
                        onChange={e => {
                          const days = Math.max(1, Number(e.target.value));
                          handleDurationDaysChange(days);
                        }}
                        className="w-24 px-3.5 py-2.5 rounded-2xl border border-slate-200 text-xs font-black focus:outline-none focus:border-amber-500 bg-white text-slate-900 shadow-2xs font-mono"
                      />
                      <span className="flex-1 px-3 py-2.5 bg-slate-100 border border-slate-200 rounded-2xl text-xs font-black text-slate-700 flex items-center justify-center text-center">
                        {quotationForm.durationDays || 1} Days / {Math.max(0, (quotationForm.durationDays || 1) - 1)} Nights
                      </span>
                    </div>
                  </div>
                </div>

                {/* Row 2: Tabs & Action Toolbar */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-t border-slate-100 pt-3">
                  {/* Left Tabs */}
                  {/* Left Tabs: Bulk Multi-Day Text FIRST, Day Cards SECOND */}
                  <div className="flex items-center gap-2 bg-slate-100 p-1 rounded-2xl border border-slate-200/80">
                    <button
                      type="button"
                      onClick={() => setItineraryViewMode('bulk_text')}
                      className={`px-3.5 py-1.5 rounded-xl text-xs font-black transition-all flex items-center gap-1.5 cursor-pointer ${
                        itineraryViewMode === 'bulk_text'
                          ? 'bg-white text-orange-600 shadow-sm border border-slate-200'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      <span className="text-base">📄</span>
                      <span>Bulk Multi-Day Text</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setItineraryViewMode('day_cards')}
                      className={`px-3.5 py-1.5 rounded-xl text-xs font-black transition-all flex items-center gap-1.5 cursor-pointer ${
                        itineraryViewMode === 'day_cards'
                          ? 'bg-white text-orange-600 shadow-sm border border-slate-200'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      <span className="text-base">📑</span>
                      <span>Separated Day Cards ({Array.isArray(quotationForm.itinerary) && quotationForm.itinerary.length > 0 ? quotationForm.itinerary.length : 1} Days)</span>
                    </button>
                  </div>

                  {/* Right Action Buttons */}
                  <div className="flex items-center gap-2 self-end sm:self-auto flex-wrap">
                    <button
                      type="button"
                      onClick={handleAddNewDayCard}
                      className="px-3.5 py-1.5 bg-orange-50 hover:bg-orange-100 text-orange-600 border border-orange-200/90 rounded-2xl text-xs font-black transition-all flex items-center gap-1.5 active:scale-95 cursor-pointer shadow-2xs"
                    >
                      <Plus size={14} />
                      <span>Add Day {((quotationForm.itinerary?.length || 1) + 1)}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setFullscreenTextEdit({
                        isOpen: true,
                        title: 'Edit Full Package Itinerary & Description',
                        value: quotationForm.itineraryDescription !== undefined ? quotationForm.itineraryDescription : (quotationForm.itinerary?.[0]?.description) || '',
                        onSave: (val) => {
                          const parsedDays = parseTextItineraryToDays(val, pickupDatePart || '');
                          const updatedItinerary = parsedDays.length > 0 ? parsedDays : [{ date: pickupDatePart || '', title: quotationForm.packageTitle || 'Package Tour', description: val }];
                          setQuotationForm({
                            ...quotationForm,
                            itineraryDescription: val,
                            durationDays: parsedDays.length > 0 ? Math.max(quotationForm.durationDays || 1, parsedDays.length) : quotationForm.durationDays,
                            itinerary: updatedItinerary
                          });
                        }
                      })}
                      className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 rounded-2xl text-xs font-bold transition-all flex items-center gap-1 cursor-pointer"
                    >
                      <Maximize2 size={13} />
                      <span>Full Screen</span>
                    </button>
                  </div>
                </div>

                {/* View 1: Separated Day Cards (Exact Screenshot Layout) */}
                {itineraryViewMode === 'day_cards' ? (
                  <div className="space-y-4 pt-1">
                    {(() => {
                      const daysList = Array.isArray(quotationForm.itinerary) && quotationForm.itinerary.length > 0
                        ? quotationForm.itinerary
                        : [{
                            date: pickupDatePart || '',
                            title: 'Arrival & Sightseeing Excursion',
                            pickupTime: '09:00 AM',
                            dropTime: '08:00 PM',
                            stay: 'Hotel / Resort Stay',
                            meals: 'Breakfast',
                            description: 'Chauffeur pickup from Airport/Station. Hotel check-in, orientation and evening local sightseeing.'
                          }];

                      return daysList.map((dayItem: any, idx: number) => {
                        const dayNumStr = String(idx + 1).padStart(2, '0');
                        return (
                          <div
                            key={idx}
                            className="bg-white rounded-2xl border border-slate-200/90 p-4 sm:p-5 space-y-3.5 shadow-2xs hover:border-slate-300 transition-all"
                          >
                            {/* Header row: DAY XX badge + Title input + Action buttons */}
                            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
                              <div className="flex items-center gap-2 flex-1">
                                <span className="px-3 py-1.5 bg-amber-500 text-white rounded-xl text-xs font-black tracking-wider uppercase shrink-0 shadow-2xs">
                                  DAY {dayNumStr}
                                </span>
                                <input
                                  type="text"
                                  placeholder={`Day ${idx + 1} Title (e.g. Arrival & Sightseeing Excursion)`}
                                  value={dayItem.title || ''}
                                  onChange={(e) => handleUpdateDayCard(idx, 'title', e.target.value)}
                                  className="w-full px-3.5 py-1.5 bg-white rounded-xl border border-slate-200 text-xs font-bold text-slate-900 focus:outline-none focus:border-amber-500"
                                />
                              </div>

                              {/* Day Actions: Up, Down, Copy, Delete */}
                              <div className="flex items-center gap-1 self-end sm:self-auto shrink-0">
                                <button
                                  type="button"
                                  disabled={idx === 0}
                                  onClick={() => handleMoveDayCard(idx, 'up')}
                                  className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg disabled:opacity-30 cursor-pointer"
                                  title="Move Day Up"
                                >
                                  <ChevronUp size={16} />
                                </button>
                                <button
                                  type="button"
                                  disabled={idx === daysList.length - 1}
                                  onClick={() => handleMoveDayCard(idx, 'down')}
                                  className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg disabled:opacity-30 cursor-pointer"
                                  title="Move Day Down"
                                >
                                  <ChevronDown size={16} />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleDuplicateDayCard(idx)}
                                  className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg cursor-pointer"
                                  title="Duplicate Day"
                                >
                                  <Copy size={15} />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleDeleteDayCard(idx)}
                                  className="p-1.5 text-rose-500 hover:text-rose-700 hover:bg-rose-50 rounded-lg cursor-pointer"
                                  title="Delete Day"
                                >
                                  <Trash2 size={15} />
                                </button>
                              </div>
                            </div>

                            {/* 3-Column Inputs: Pickup Time, Drop Time, Night Stay */}
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                              <div>
                                <label className="flex items-center gap-1 text-[9px] font-black text-amber-800 uppercase tracking-wider mb-1">
                                  <Clock size={11} className="text-amber-600" /> PICKUP TIME
                                </label>
                                <input
                                  type="text"
                                  placeholder="09:00 AM"
                                  value={dayItem.pickupTime || '09:00 AM'}
                                  onChange={(e) => handleUpdateDayCard(idx, 'pickupTime', e.target.value)}
                                  className="w-full px-3 py-2 bg-slate-50/70 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:outline-none focus:border-amber-500"
                                />
                              </div>

                              <div>
                                <label className="flex items-center gap-1 text-[9px] font-black text-amber-800 uppercase tracking-wider mb-1">
                                  <Clock size={11} className="text-amber-600" /> DROP / RETURN TIME
                                </label>
                                <input
                                  type="text"
                                  placeholder="08:00 PM"
                                  value={dayItem.dropTime || '08:00 PM'}
                                  onChange={(e) => handleUpdateDayCard(idx, 'dropTime', e.target.value)}
                                  className="w-full px-3 py-2 bg-slate-50/70 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:outline-none focus:border-amber-500"
                                />
                              </div>

                              <div>
                                <label className="flex items-center gap-1 text-[9px] font-black text-indigo-800 uppercase tracking-wider mb-1">
                                  <Building2 size={11} className="text-indigo-600" /> NIGHT STAY / HOTEL HALT
                                </label>
                                <input
                                  type="text"
                                  placeholder="Hotel / Resort Stay"
                                  value={dayItem.stay || ''}
                                  onChange={(e) => handleUpdateDayCard(idx, 'stay', e.target.value)}
                                  className="w-full px-3 py-2 bg-slate-50/70 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:outline-none focus:border-amber-500"
                                />
                              </div>
                            </div>

                            {/* Activities Section */}
                            <div className="space-y-1.5">
                              <div className="flex items-center justify-between">
                                <label className="text-[9px] font-black text-slate-500 uppercase tracking-wider">
                                  DAY {idx + 1} SIGHTSEEING SPOTS &amp; DETAILED ACTIVITIES
                                </label>
                                <div className="flex items-center gap-1">
                                  {['Morning', 'Afternoon', 'Evening'].map((slot) => (
                                    <button
                                      key={slot}
                                      type="button"
                                      onClick={() => handleAppendTimeSlotToDay(idx, slot as any)}
                                      className="text-[9px] font-bold text-slate-600 hover:text-indigo-700 bg-slate-100 hover:bg-indigo-50 border border-slate-200 px-2 py-0.5 rounded-md transition-all cursor-pointer"
                                    >
                                      + {slot}
                                    </button>
                                  ))}
                                </div>
                              </div>
                              <textarea
                                rows={3}
                                placeholder="Enter sightseeing spots, temple visits, boating, local transfer details..."
                                value={dayItem.description || ''}
                                onChange={(e) => handleUpdateDayCard(idx, 'description', e.target.value)}
                                className="w-full p-3 bg-slate-50/60 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 focus:outline-none focus:border-amber-500 resize-y leading-relaxed"
                              />
                            </div>
                          </div>
                        );
                      });
                    })()}
                  </div>
                ) : (
                  /* View 2: Bulk Multi-Day Text (Default & First) */
                  <div className="space-y-3 pt-1">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 bg-slate-50 p-3.5 rounded-2xl border border-slate-200/80">
                      <div className="flex items-center gap-2.5">
                        <span className="w-8 h-8 rounded-xl bg-orange-500/15 text-orange-600 flex items-center justify-center font-bold text-sm">
                          📄
                        </span>
                        <div>
                          <span className="text-xs font-black text-slate-800 block">
                            Bulk Multi-Day Itinerary Text
                          </span>
                          <span className="text-[10px] text-slate-500 font-medium">
                            Type or paste your complete tour plan. Automatically detects days, stays, and meals.
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <span className="px-3 py-1 rounded-xl text-[10.5px] font-black bg-amber-50 text-amber-700 border border-amber-200">
                          {Array.isArray(quotationForm.itinerary) && quotationForm.itinerary.length > 0 ? quotationForm.itinerary.length : 1} Days Detected
                        </span>
                        <button
                          type="button"
                          onClick={() => setItineraryViewMode('day_cards')}
                          className="px-3 py-1 rounded-xl text-[10.5px] font-black bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 transition-all flex items-center gap-1 cursor-pointer shadow-2xs"
                        >
                          <span>📑 View as Day Cards</span>
                        </button>
                      </div>
                    </div>

                    <textarea
                      rows={12}
                      placeholder={`Enter or paste multi-day itinerary here...\n\nExample:\nDay 1: Arrival in Bhubaneswar & Ancient Temple Trail\nChauffeur welcome upon arrival. Transfer to hotel. Post lunch visit Lingaraj Temple, Mukteswar Temple, and Dhauli Peace Pagoda.\nStay: Hotel in Bhubaneswar\nMeals: Dinner\n\nDay 2: Bhubaneswar to Konark Sun Temple & Puri\nAfter breakfast proceed to Konark to visit the Sun Temple & Chandrabhaga beach. Evening Jagannath Temple darshan.\nStay: Hotel / Resort in Puri\nMeals: Breakfast & Dinner\n\nDay 3: Chilika Lake (Satapada Dolphin Cruise) & Puri Departure\nMorning boat cruise to spot rare dolphins. Return transfer to Airport/Station.`}
                      value={
                        quotationForm.itineraryDescription !== undefined && quotationForm.itineraryDescription !== ''
                          ? quotationForm.itineraryDescription
                          : (Array.isArray(quotationForm.itinerary) && quotationForm.itinerary.length > 0
                              ? quotationForm.itinerary.map((d: any, idx: number) => {
                                  const rawTitle = (d.title || '').trim();
                                  const hasHeader = /^day\s*\d+/i.test(rawTitle);
                                  const header = hasHeader ? rawTitle : `Day ${idx + 1}: ${rawTitle || 'Sightseeing Tour'}`;
                                  const descClean = d.description ? `\n${d.description}` : '';
                                  const hasStay = /(?:^|\n)\s*(?:stay|hotel|overnight stay)\s*:/i.test(d.description || '');
                                  const hasMeals = /(?:^|\n)\s*(?:meals?|meal plan)\s*:/i.test(d.description || '');
                                  const stayClean = (d.stay && !hasStay) ? `\nStay: ${d.stay}` : '';
                                  const mealsClean = (d.meals && !hasMeals) ? `\nMeals: ${d.meals}` : '';
                                  return `${header}${descClean}${stayClean}${mealsClean}`;
                                }).join('\n\n')
                              : (quotationForm.itinerary?.[0]?.description || ''))
                      }
                      onChange={e => {
                        const val = e.target.value;
                        const parsedDays = parseTextItineraryToDays(val, pickupDatePart || '');
                        const updatedItinerary = parsedDays.length > 0 ? parsedDays : [{ date: pickupDatePart || '', title: quotationForm.packageTitle || 'Package Tour', description: val }];
                        setQuotationForm({
                          ...quotationForm,
                          itineraryDescription: val,
                          durationDays: parsedDays.length > 0 ? Math.max(quotationForm.durationDays || 1, parsedDays.length) : quotationForm.durationDays,
                          itinerary: updatedItinerary
                        });
                      }}
                      className="w-full px-4 py-3.5 rounded-2xl border border-slate-200 text-xs focus:outline-none focus:border-amber-500 resize-y bg-white text-slate-900 leading-relaxed font-medium shadow-2xs min-h-[260px]"
                    />
                  </div>
                )}

                {/* Bottom Action Bar: Reusable Preset Save */}
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 bg-slate-50 p-4 rounded-2xl border border-slate-200/70">
                  <div className="text-xs space-y-0.5">
                    <span className="font-bold text-slate-700">
                      Full Package Details &amp; Reusable Presets
                    </span>
                    <p className="text-[11px] text-slate-500 font-medium">
                      Save your package title, duration &amp; itinerary description below for future quotations
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={handleSaveItineraryAsPackageTemplate}
                    className="w-full sm:w-auto px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-black transition-all shadow-sm flex items-center justify-center gap-1.5 cursor-pointer"
                    title="Save this package as a reusable template for future quotations"
                  >
                    Save as Reusable Preset
                  </button>
                </div>
              </div>
            </div>

            {/* OPTIONAL VEHICLE DISTANCE LIMIT & RENTAL LOCATION TERMS (AFTER ITINERARY CREATION) */}
            <div className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200/80 shadow-sm space-y-5">
              {/* Section Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 bg-orange-50 text-orange-600 rounded-2xl border border-orange-100">
                    <Navigation size={20} />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <h4 className="font-black text-sm text-slate-900 uppercase tracking-tight">
                        Distance Limit &amp; Rental Location Policy
                      </h4>
                      <span className="px-2.5 py-0.5 bg-amber-50 text-amber-800 border border-amber-200 rounded-full text-[9.5px] font-black uppercase tracking-wider">
                        Optional Policy
                      </span>
                    </div>
                    <p className="text-[11px] font-medium text-slate-500 mt-0.5">
                      Enter trip distance limits &amp; extra per km/hr rates. Displays on PDF preview &amp; document ONLY if entered.
                    </p>
                  </div>
                </div>

                {(quotationForm.kmLimit || quotationForm.extraKmRate || quotationForm.rentalLocationNote) && (
                  <button
                    type="button"
                    onClick={() => setQuotationForm((prev: any) => ({ ...prev, kmLimit: '', extraKmRate: '', rentalLocationNote: '' }))}
                    className="text-[11px] font-extrabold text-rose-600 hover:text-rose-700 underline self-start sm:self-center"
                  >
                    Clear Policy Fields
                  </button>
                )}
              </div>

              {/* Quick Fill Preset Chips */}
              <div className="flex flex-wrap items-center gap-2 pt-0.5">
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider">Quick Fill Presets:</span>
                <button
                  type="button"
                  onClick={() => setQuotationForm((prev: any) => ({ ...prev, kmLimit: '250 km / 12 hrs per day' }))}
                  className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-[10.5px] font-extrabold border border-slate-200 transition-all"
                >
                  ⚡ 250 km / 12 hrs/day
                </button>
                <button
                  type="button"
                  onClick={() => setQuotationForm((prev: any) => ({ ...prev, extraKmRate: '₹15/km & ₹150/hr extra' }))}
                  className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-[10.5px] font-extrabold border border-slate-200 transition-all"
                >
                  ⚡ ₹15/km &amp; ₹150/hr
                </button>
                <button
                  type="button"
                  onClick={() => setQuotationForm((prev: any) => ({ ...prev, rentalLocationNote: 'Kilometres & hours calculation from our rental location (BBSR To BBSR)' }))}
                  className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-[10.5px] font-extrabold border border-slate-200 transition-all"
                >
                  ⚡ BBSR To BBSR Location
                </button>
              </div>

              {/* 3 Interactive Input Fields */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-1">
                  <label className="block text-[9.5px] font-black text-slate-700 uppercase tracking-wider">
                    Trip Distance / Time Limit
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. 250 km / 12 hrs per day"
                    value={quotationForm.kmLimit || ''}
                    onChange={e => setQuotationForm((prev: any) => ({ ...prev, kmLimit: e.target.value }))}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-black text-slate-900 bg-white placeholder:text-slate-400 focus:outline-none focus:border-orange-500 shadow-2xs"
                  />
                  <p className="text-[9.5px] font-bold text-slate-400 mt-1">Format: Limit ______ km/h</p>
                </div>

                <div className="space-y-1">
                  <label className="block text-[9.5px] font-black text-slate-700 uppercase tracking-wider">
                    Extra Charge (Per km / hr)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. ₹15/km, ₹150/hr extra"
                    value={quotationForm.extraKmRate || ''}
                    onChange={e => setQuotationForm((prev: any) => ({ ...prev, extraKmRate: e.target.value }))}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-black text-slate-900 bg-white placeholder:text-slate-400 focus:outline-none focus:border-orange-500 shadow-2xs"
                  />
                  <p className="text-[9.5px] font-bold text-slate-400 mt-1">Format: Extra Per ___ km /h-</p>
                </div>

                <div className="space-y-1">
                  <label className="block text-[9.5px] font-black text-slate-700 uppercase tracking-wider">
                    Rental Location Calculation Note
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Kilometres & hours calculation from our rental location (BBSR To BBSR)"
                    value={quotationForm.rentalLocationNote || ''}
                    onChange={e => setQuotationForm((prev: any) => ({ ...prev, rentalLocationNote: e.target.value }))}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-black text-slate-900 bg-white placeholder:text-slate-400 focus:outline-none focus:border-orange-500 shadow-2xs"
                  />
                  <p className="text-[9.5px] font-bold text-slate-400 mt-1">Calculation location notice</p>
                </div>
              </div>
            </div>

            {/* SECTION 3: Advanced Hotel Accommodations Management */}
            {quotationForm.quotationType !== 'E-Cab' && (
              <div className="bg-white rounded-3xl p-5 sm:p-6 border border-gray-100 shadow-sm space-y-5">

                {/* Section Top Header */}
                <div className="flex items-center gap-2 border-b border-gray-50 pb-4">
                  <div className="p-2 bg-indigo-50 text-indigo-700 rounded-xl">
                    <Building2 size={18} />
                  </div>
                  <div>
                    <h3 className="font-black text-sm text-blue-950">Hotel Accommodations &amp; Stay Options</h3>
                    <p className="text-[10px] text-gray-400">Search and select hotels to allocate to this trip.</p>
                  </div>
                </div>

                {/* Control Row: Search Dropdown + New Hotel + Manage Hotels */}
                <div className="flex flex-col lg:flex-row gap-3">
                  <div className="flex-1 min-w-0">
                    <label className="block text-[8px] font-black text-gray-400 uppercase tracking-widest mb-1.5">
                      SELECT HOTEL TO ALLOCATE
                    </label>
                    <SearchableDropdown
                      placeholder="Search and select a hotel from database..."
                      value=""
                      onChange={(val) => {
                        if (val) {
                          const matched = savedHotelPresets.find((h: any) => h.hotelName.toLowerCase() === val.toLowerCase());
                          if (matched) {
                            addSavedPresetToQuotation(matched);
                          }
                        }
                      }}
                      options={savedHotelPresets.map((h: any) => h.hotelName)}
                      icon={<Building2 size={13} className="text-indigo-600" />}
                    />
                  </div>

                  <div className="flex flex-wrap sm:flex-nowrap items-stretch sm:items-end gap-2 w-full lg:w-auto">
                    <button
                      type="button"
                      onClick={() => setShowCreatePresetModal(true)}
                      className="flex-1 sm:flex-initial px-3 sm:px-4 py-2 bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-705 rounded-xl text-xs font-black transition-all flex items-center justify-center gap-1.5 min-h-[36px] text-center"
                    >
                      <span>➕</span> New Hotel
                    </button>

                    <button
                      type="button"
                      onClick={() => setShowManagedHotelsBar(!showManagedHotelsBar)}
                      className={`flex-1 sm:flex-initial px-3 sm:px-4 py-2 border rounded-xl text-xs font-black transition-all flex items-center justify-center gap-1.5 min-h-[36px] text-center ${
                        showManagedHotelsBar
                          ? 'border-indigo-300 text-indigo-600 bg-indigo-50/20'
                          : 'border-slate-200 text-slate-705 bg-slate-100 hover:bg-slate-250'
                      }`}
                    >
                      🏨 {showManagedHotelsBar ? 'Close Directory' : 'Managed Hotels'}
                    </button>
                  </div>
                </div>

                {/* Inline New Hotel Creation Panel */}
                {showCreatePresetModal && (
                  <div className="bg-slate-900 text-white p-5 rounded-2xl border border-slate-800 space-y-4 shadow-xl animate-fade-in my-3">
                    <div className="flex items-center justify-between border-b border-white/10 pb-3">
                      <div className="flex items-center gap-2.5">
                        <div className="p-2 bg-emerald-500/20 text-emerald-300 rounded-xl">
                          <Building2 size={18} />
                        </div>
                        <div>
                          <h4 className="font-black text-sm text-white">Create New Hotel Master</h4>
                          <p className="text-[10px] text-slate-400">Add hotel details and per-night meal plan prices to your database</p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setShowCreatePresetModal(false)}
                        className="p-1 text-slate-400 hover:text-white hover:bg-white/10 rounded-lg transition-all"
                      >
                        <X size={16} />
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-slate-900">
                      <div className="sm:col-span-2">
                        <label className="text-[10px] font-black text-slate-300 uppercase tracking-wider block mb-1">Hotel Name &amp; Location *</label>
                        <input
                          type="text"
                          placeholder="e.g. Hotel Toshali Sands, Puri Beach"
                          value={newPresetForm.hotelName || ''}
                          onChange={e => setNewPresetForm({ ...newPresetForm, hotelName: e.target.value })}
                          className="w-full px-3.5 py-2 rounded-xl border border-slate-700 text-xs font-bold bg-slate-800 text-white focus:outline-none focus:border-indigo-400 placeholder:text-slate-500"
                        />
                      </div>

                      <div className="sm:col-span-2">
                        <label className="text-[10px] font-black text-slate-300 uppercase tracking-wider block mb-1">Star Category</label>
                        <select
                          value={newPresetForm.category || '3 Star Standard Hotel'}
                          onChange={e => setNewPresetForm({ ...newPresetForm, category: e.target.value })}
                          className="w-full px-3 py-2 rounded-xl border border-slate-700 text-xs font-bold bg-slate-800 text-white focus:outline-none"
                        >
                          <option value="2 Star Budget Hotel">2 Star Budget Hotel</option>
                          <option value="3 Star Standard Hotel">3 Star Standard Hotel</option>
                          <option value="4 Star Deluxe Hotel">4 Star Deluxe Hotel</option>
                          <option value="5 Star Luxury Resort">5 Star Luxury Resort</option>
                          <option value="Boutique / Homestay">Boutique / Homestay</option>
                        </select>
                      </div>
                    </div>

                    {/* Meal Plan Tabs with Room Sharing Rates */}
                    <div className="bg-slate-950/80 p-3.5 rounded-xl border border-slate-800 space-y-3">
                      <div className="flex items-center justify-between">
                        <h5 className="text-xs font-black text-white uppercase tracking-wider">Meal Plan Rates (₹ / Night)</h5>
                        <span className="text-[10px] text-slate-400 font-bold">Set room-sharing price for each plan</span>
                      </div>

                      {/* Plan Tabs */}
                      <div className="flex gap-1.5">
                        {[
                          { code: 'EP', label: 'EP', desc: 'Room Only', color: 'text-slate-300', activeBg: 'bg-slate-700' },
                          { code: 'CP', label: 'CP', desc: '+ Breakfast', color: 'text-indigo-300', activeBg: 'bg-indigo-800' },
                          { code: 'MAP', label: 'MAP', desc: '+ Bkf & Dnr', color: 'text-amber-300', activeBg: 'bg-amber-900' },
                          { code: 'AP', label: 'AP', desc: 'All Meals', color: 'text-emerald-300', activeBg: 'bg-emerald-900' }
                        ].map((plan) => {
                          const isActive = (newPresetForm.activeMealPlanTab || 'CP') === plan.code;
                          return (
                            <button
                              key={plan.code}
                              type="button"
                              onClick={() => setNewPresetForm({ ...newPresetForm, activeMealPlanTab: plan.code })}
                              className={`flex-1 py-1.5 rounded-lg text-[11px] font-black transition-all border text-center ${
                                isActive
                                  ? `${plan.activeBg} ${plan.color} border-transparent`
                                  : 'bg-slate-800 text-slate-500 border-slate-700 hover:bg-slate-750'
                              }`}
                            >
                              <div>{plan.label}</div>
                              <div className={`text-[9px] font-bold ${isActive ? 'opacity-80' : 'opacity-50'}`}>{plan.desc}</div>
                            </button>
                          );
                        })}
                      </div>

                      {/* Room Sharing Prices for Active Plan Tab */}
                      {(() => {
                        const activePlan = newPresetForm.activeMealPlanTab || 'CP';
                        const planRates = newPresetForm.mealPlanSharingRates?.[activePlan] || {};
                        const sharingTypes = [
                          { key: 'singlePrice', label: 'Single', icon: '👤' },
                          { key: 'doublePrice', label: 'Double', icon: '👥' },
                          { key: 'triplePrice', label: 'Triple', icon: '👥+1' },
                          { key: 'quadPrice', label: 'Quad', icon: '👨‍👩‍👧‍👦' },
                          { key: 'extraBedPrice', label: 'Extra Bed', icon: '🛏️' }
                        ];
                        return (
                          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                            {sharingTypes.map(({ key, label, icon }) => (
                              <div key={key}>
                                <label className="text-[9px] font-extrabold text-slate-400 uppercase tracking-wider block mb-1">
                                  {icon} {label}
                                </label>
                                <input
                                  type="number"
                                  min={0}
                                  placeholder="₹"
                                  value={planRates[key] !== undefined ? planRates[key] : ''}
                                  onChange={e => {
                                    const val = Number(e.target.value);
                                    setNewPresetForm({
                                      ...newPresetForm,
                                      mealPlanSharingRates: {
                                        ...newPresetForm.mealPlanSharingRates,
                                        [activePlan]: {
                                          ...(newPresetForm.mealPlanSharingRates?.[activePlan] || {}),
                                          [key]: val
                                        }
                                      }
                                    });
                                  }}
                                  className="w-full px-2.5 py-1.5 rounded-xl border border-slate-700 text-xs font-black bg-slate-900 text-white focus:outline-none focus:border-indigo-400"
                                />
                              </div>
                            ))}
                          </div>
                        );
                      })()}
                    </div>

                    {/* Amenities Selection Chips */}
                    <div>
                      <label className="text-[10px] font-black text-slate-300 uppercase tracking-wider block mb-1.5">Key Amenities</label>
                      <div className="flex flex-wrap gap-1.5">
                        {['🏊 Swimming Pool', '📶 Free WiFi', '☕ Complimentary Breakfast', '🏋️ Fitness Gym', '🅿️ Free Parking', '🍸 Lounge Bar', '🏖️ Beachfront View', '🧖 Spa & Wellness'].map((am) => {
                          const currentArr = Array.isArray(newPresetForm.amenities) ? newPresetForm.amenities : [];
                          const isSelected = currentArr.includes(am);
                          return (
                            <button
                              key={am}
                              type="button"
                              onClick={() => {
                                const updated = isSelected ? currentArr.filter((a: string) => a !== am) : [...currentArr, am];
                                setNewPresetForm({ ...newPresetForm, amenities: updated });
                              }}
                              className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all border ${
                                isSelected
                                  ? 'bg-indigo-600 text-white border-indigo-500 shadow-2xs'
                                  : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-750'
                              }`}
                            >
                              {am}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex flex-wrap items-center justify-end gap-2 pt-2 border-t border-white/10">
                      <button
                        type="button"
                        onClick={() => setShowCreatePresetModal(false)}
                        className="px-3.5 py-2 border border-slate-700 text-slate-300 hover:bg-slate-800 rounded-xl text-xs font-bold transition-all"
                      >
                        Cancel
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          if (!newPresetForm.hotelName || !newPresetForm.hotelName.trim()) {
                            toast.error('Please enter a hotel name & location');
                            return;
                          }
                          saveFullHotelPreset(newPresetForm);
                          setShowCreatePresetModal(false);
                          setNewPresetForm({
                            hotelName: '',
                            category: '3 Star Standard Hotel',
                            amenities: ['🏊 Swimming Pool', '📶 Free WiFi', '☕ Complimentary Breakfast'],
                            details: '',
                            planPrices: { EP: 2500, CP: 3000, MAP: 3800, AP: 4500 },
                            mealPlan: 'CP',
                            pricePerNight: 3000,
                            roomType: 'Double Sharing'
                          });
                        }}
                        className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white border border-slate-700 rounded-xl text-xs font-black transition-all"
                      >
                        Save to Database Only
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          if (!newPresetForm.hotelName || !newPresetForm.hotelName.trim()) {
                            toast.error('Please enter a hotel name & location');
                            return;
                          }
                          saveFullHotelPreset(newPresetForm);
                          addSavedPresetToQuotation(newPresetForm);
                          setShowCreatePresetModal(false);
                          setNewPresetForm({
                            hotelName: '',
                            category: '3 Star Standard Hotel',
                            amenities: ['🏊 Swimming Pool', '📶 Free WiFi', '☕ Complimentary Breakfast'],
                            details: '',
                            planPrices: { EP: 2500, CP: 3000, MAP: 3800, AP: 4500 },
                            mealPlan: 'CP',
                            pricePerNight: 3000,
                            roomType: 'Double Sharing'
                          });
                        }}
                        className="px-4.5 py-2 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white rounded-xl text-xs font-black transition-all shadow-md shadow-emerald-600/20 flex items-center gap-1.5"
                      >
                        <CheckCircle size={14} /> Save &amp; Add to Quotation
                      </button>
                    </div>
                  </div>
                )}

                {/* Collapsible Managed Saved Hotels Database Panel */}
                {showManagedHotelsBar && (
                  <div className="bg-slate-900 text-white p-5 rounded-2xl border border-slate-800 space-y-4 shadow-lg animate-fade-in">
                    {/* Header Bar */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/10 pb-3">
                      <div className="flex items-center gap-2.5">
                        <div className="p-2 bg-indigo-600/30 text-indigo-300 rounded-xl">
                          <Building2 size={18} />
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <h4 className="text-sm font-black text-white uppercase tracking-wider">Managed Hotels Database</h4>
                            <span className="text-[10px] text-indigo-300 font-extrabold bg-white/10 px-2 py-0.5 rounded-full">
                              {savedHotelPresets.length} Saved Hotels
                            </span>
                          </div>
                          <p className="text-[10px] text-slate-400 font-medium">Click "+ Add to Quote" to add stay option or edit details below</p>
                        </div>
                      </div>

                      {savedHotelPresets.length > 0 && (
                        <button
                          type="button"
                          onClick={handleClearCustomHotelsList}
                          className="px-2.5 py-1.5 bg-red-950/80 hover:bg-red-900 text-red-300 rounded-xl text-xs font-bold transition-all border border-red-800/40"
                          title="Clear entire saved hotels database"
                        >
                          Clear Database
                        </button>
                      )}
                    </div>

                    {/* Search & Star Category Filter Pills */}
                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                      <div className="sm:col-span-7 relative">
                        <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                        <input
                          type="text"
                          placeholder="Search saved hotels by name or location..."
                          value={hotelPresetSearch}
                          onChange={e => setHotelPresetSearch(e.target.value)}
                          className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-950 border border-white/20 text-xs font-bold text-white focus:outline-none focus:border-indigo-400"
                        />
                      </div>

                      <div className="sm:col-span-5 flex flex-wrap items-center gap-1.5">
                        {[
                          { key: 'all', label: 'All' },
                          { key: '3 Star', label: '3★' },
                          { key: '4 Star', label: '4★' },
                          { key: '5 Star', label: '5★' },
                          { key: 'Budget', label: 'Budget' }
                        ].map(cat => (
                          <button
                            key={cat.key}
                            type="button"
                            onClick={() => setHotelCategoryFilter(cat.key)}
                            className={`px-2.5 py-1.5 rounded-xl text-[10px] font-black transition-all ${
                              hotelCategoryFilter === cat.key
                                ? 'bg-indigo-600 text-white'
                                : 'bg-white/10 text-slate-300 hover:bg-white/20'
                            }`}
                          >
                            {cat.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Presets List */}
                    {savedHotelPresets.length === 0 ? (
                      <div className="text-center py-6 bg-slate-950/60 rounded-2xl border border-dashed border-slate-800 space-y-2">
                        <p className="text-xs text-slate-300 font-medium max-w-sm mx-auto">
                          No saved hotels in your database yet.
                        </p>
                        <p className="text-[11px] text-slate-400">
                          Click <strong>"➕ New Hotel"</strong> above to create your first hotel preset!
                        </p>
                      </div>
                    ) : (
                      <div className="space-y-3 max-h-96 overflow-y-auto pr-1 scrollbar-thin">
                        {savedHotelPresets.filter((preset: any) => {
                          const s = (hotelPresetSearch || '').toLowerCase();
                          const matchesSearch = !s || (preset.hotelName || '').toLowerCase().includes(s) || (preset.category || '').toLowerCase().includes(s);
                          const matchesCategory = hotelCategoryFilter === 'all' || (preset.category || '').toLowerCase().includes(hotelCategoryFilter.toLowerCase());
                          return matchesSearch && matchesCategory;
                        }).map((preset: any, idx: number) => {
                          const activeAmenityList: string[] = Array.isArray(preset.amenities)
                            ? preset.amenities
                            : (typeof preset.amenities === 'string' && preset.amenities ? preset.amenities.split(', ') : []);

                          const isEditing = editingPresetIdx === idx;
                          const editForm = isEditing ? editPresetForm : null;

                          return (
                            <div key={idx} className="rounded-2xl border border-white/10 overflow-hidden">
                              {/* Card Header Row */}
                              <div className="bg-white/5 hover:bg-white/8 p-3.5 transition-all flex flex-col md:flex-row md:items-center justify-between gap-3">
                                <div className="space-y-1 flex-1">
                                  <div className="flex flex-wrap items-center gap-2">
                                    <span className="font-extrabold text-sm text-white">{preset.hotelName}</span>
                                    {preset.category && (
                                      <span className="text-[9px] font-extrabold text-amber-300 bg-amber-950/60 px-2 py-0.5 rounded border border-amber-800/40">
                                        ⭐ {preset.category}
                                      </span>
                                    )}
                                    <span className="text-xs font-black text-emerald-400 bg-emerald-950/60 px-2.5 py-0.5 rounded border border-emerald-800/40">
                                      Base: ₹{Number(preset.pricePerNight || 0).toLocaleString('en-IN')}/night
                                    </span>
                                  </div>

                                  {/* Meal plan rate summary badges */}
                                  {preset.mealPlanSharingRates ? (
                                    <div className="flex flex-wrap gap-1.5 pt-0.5">
                                      {['EP','CP','MAP','AP'].map(p => {
                                        const r = getRateForPlanAndSharing(preset, p, preset.roomType || 'Double Sharing');
                                        return (
                                          <span key={p} className="text-[9px] font-extrabold px-2 py-0.5 rounded border bg-slate-800 border-slate-700 text-slate-300">
                                            {p}: ₹{r.toLocaleString('en-IN')}
                                          </span>
                                        );
                                      })}
                                    </div>
                                  ) : (
                                    <div className="text-[10px] text-indigo-300 font-semibold pt-0.5">
                                      🍱 Plan: <strong>{preset.mealPlan || 'EP'}</strong>
                                    </div>
                                  )}

                                  {activeAmenityList.length > 0 && (
                                    <div className="flex flex-wrap gap-1 pt-1">
                                      {activeAmenityList.map((am: string, aIdx: number) => (
                                        <span key={aIdx} className="text-[9px] font-medium text-slate-300 bg-white/10 px-2 py-0.5 rounded">
                                          {am}
                                        </span>
                                      ))}
                                    </div>
                                  )}
                                </div>

                                <div className="flex items-center gap-1.5 self-end md:self-center shrink-0">
                                  <button
                                    type="button"
                                    onClick={() => addSavedPresetToQuotation(preset)}
                                    className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-black transition-all shadow-xs flex items-center gap-1"
                                  >
                                    <PlusCircle size={12} /> + Add to Quote
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      if (isEditing) {
                                        setEditingPresetIdx(null);
                                        setEditPresetForm(null);
                                      } else {
                                        setEditingPresetIdx(idx);
                                        setEditPresetForm({ ...preset, activeMealPlanTab: preset.activeMealPlanTab || 'CP' });
                                      }
                                    }}
                                    className={`p-1.5 rounded-xl text-xs transition-colors ${
                                      isEditing
                                        ? 'bg-indigo-600 text-white'
                                        : 'text-indigo-300 bg-indigo-950/40 hover:bg-indigo-900/60'
                                    }`}
                                    title="Edit hotel preset"
                                  >
                                    <Pencil size={13} />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => deleteSavedHotelPreset(idx)}
                                    className="p-1.5 text-red-400 hover:text-red-300 bg-red-950/40 hover:bg-red-900/60 rounded-xl text-xs transition-colors"
                                    title="Delete preset from database"
                                  >
                                    <Trash2 size={13} />
                                  </button>
                                </div>
                              </div>

                              {/* Inline Edit Panel */}
                              {isEditing && editForm && (
                                <div className="bg-slate-950 border-t border-slate-800 p-4 space-y-4 animate-fade-in">
                                  <div className="flex items-center gap-2 mb-1">
                                    <Pencil size={13} className="text-indigo-400" />
                                    <span className="text-xs font-black text-indigo-300 uppercase tracking-wider">Edit Hotel Preset</span>
                                  </div>

                                  {/* Hotel Name & Category */}
                                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                    <div>
                                      <label className="text-[9px] font-extrabold text-slate-400 uppercase tracking-wider block mb-1">Hotel Name</label>
                                      <input
                                        type="text"
                                        value={editForm.hotelName || ''}
                                        onChange={e => setEditPresetForm({ ...editForm, hotelName: e.target.value })}
                                        className="w-full px-3 py-2 rounded-xl border border-slate-700 text-xs font-bold bg-slate-900 text-white focus:outline-none focus:border-indigo-400"
                                        placeholder="Hotel name"
                                      />
                                    </div>
                                    <div>
                                      <label className="text-[9px] font-extrabold text-slate-400 uppercase tracking-wider block mb-1">Star / Property Type</label>
                                      <select
                                        value={editForm.category || '3 Star Standard Hotel'}
                                        onChange={e => setEditPresetForm({ ...editForm, category: e.target.value })}
                                        className="w-full px-3 py-2 rounded-xl border border-slate-700 text-xs font-bold bg-slate-900 text-white focus:outline-none focus:border-indigo-400"
                                      >
                                        {['Budget Hotel','2 Star Hotel','3 Star Standard Hotel','3 Star Deluxe Hotel','4 Star Hotel','4 Star Deluxe Hotel','5 Star Hotel','5 Star Luxury Resort','Heritage Property','Boutique Hotel','Jungle Resort / Camp'].map(c => (
                                          <option key={c} value={c}>{c}</option>
                                        ))}
                                      </select>
                                    </div>
                                    <div>
                                      <label className="text-[9px] font-extrabold text-amber-300 uppercase tracking-wider block mb-1">Default Room Category</label>
                                      <select
                                        value={editForm.roomCategory || 'Deluxe Room'}
                                        onChange={e => setEditPresetForm({ ...editForm, roomCategory: e.target.value })}
                                        className="w-full px-3 py-2 rounded-xl border border-amber-500/40 text-xs font-bold bg-slate-900 text-white focus:outline-none focus:border-amber-400"
                                      >
                                        {['Standard Room','Deluxe Room','Super Deluxe Room','Premium Room','Executive Room','Luxury Room','Suite Room','Royal Suite','Family Suite','Presidential Suite','Sea View Deluxe Room','Lake View Room','Heritage Room','Villa / Cottage','Deluxe AC Room','Standard AC Room','Standard Non-AC Room','Club Room'].map(rc => (
                                          <option key={rc} value={rc}>{rc}</option>
                                        ))}
                                      </select>
                                    </div>
                                  </div>

                                  {/* Meal Plan Rates with Tabs */}
                                  <div className="bg-slate-900 p-3.5 rounded-xl border border-slate-700 space-y-3">
                                    <div className="flex items-center justify-between">
                                      <span className="text-xs font-black text-white uppercase tracking-wider">Meal Plan Rates (₹ / Night)</span>
                                      <span className="text-[10px] text-slate-400 font-bold">Per room-sharing type</span>
                                    </div>

                                    {/* Plan Tabs */}
                                    <div className="flex gap-1.5">
                                      {[
                                        { code: 'EP', desc: 'Room Only', activeBg: 'bg-slate-700', color: 'text-slate-200' },
                                        { code: 'CP', desc: '+ Breakfast', activeBg: 'bg-indigo-800', color: 'text-indigo-200' },
                                        { code: 'MAP', desc: '+ Bkf & Dnr', activeBg: 'bg-amber-900', color: 'text-amber-200' },
                                        { code: 'AP', desc: 'All Meals', activeBg: 'bg-emerald-900', color: 'text-emerald-200' }
                                      ].map(plan => {
                                        const isActive = (editForm.activeMealPlanTab || 'CP') === plan.code;
                                        return (
                                          <button
                                            key={plan.code}
                                            type="button"
                                            onClick={() => setEditPresetForm({ ...editForm, activeMealPlanTab: plan.code })}
                                            className={`flex-1 py-1.5 rounded-lg text-[11px] font-black transition-all border text-center ${
                                              isActive
                                                ? `${plan.activeBg} ${plan.color} border-transparent`
                                                : 'bg-slate-800 text-slate-500 border-slate-700 hover:bg-slate-750'
                                            }`}
                                          >
                                            <div>{plan.code}</div>
                                            <div className={`text-[9px] ${isActive ? 'opacity-80' : 'opacity-50'}`}>{plan.desc}</div>
                                          </button>
                                        );
                                      })}
                                    </div>

                                    {/* Room Sharing Price Inputs */}
                                    {(() => {
                                      const activePlan = editForm.activeMealPlanTab || 'CP';
                                      const planRates = editForm.mealPlanSharingRates?.[activePlan] || {};
                                      const sharingTypes = [
                                        { key: 'singlePrice', label: 'Single', icon: '👤' },
                                        { key: 'doublePrice', label: 'Double', icon: '👥' },
                                        { key: 'triplePrice', label: 'Triple', icon: '👥+1' },
                                        { key: 'quadPrice', label: 'Quad', icon: '👨‍👩‍👧‍👦' },
                                        { key: 'extraBedPrice', label: 'Extra Bed', icon: '🛏️' }
                                      ];
                                      return (
                                        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                                          {sharingTypes.map(({ key, label, icon }) => (
                                            <div key={key}>
                                              <label className="text-[9px] font-extrabold text-slate-400 uppercase tracking-wider block mb-1">{icon} {label}</label>
                                              <input
                                                type="number"
                                                min={0}
                                                placeholder="₹"
                                                value={planRates[key] !== undefined ? planRates[key] : ''}
                                                onChange={e => {
                                                  const val = Number(e.target.value);
                                                  setEditPresetForm({
                                                    ...editForm,
                                                    mealPlanSharingRates: {
                                                      ...editForm.mealPlanSharingRates,
                                                      [activePlan]: {
                                                        ...(editForm.mealPlanSharingRates?.[activePlan] || {}),
                                                        [key]: val
                                                      }
                                                    }
                                                  });
                                                }}
                                                className="w-full px-2.5 py-1.5 rounded-xl border border-slate-700 text-xs font-black bg-slate-800 text-white focus:outline-none focus:border-indigo-400"
                                              />
                                            </div>
                                          ))}
                                        </div>
                                      );
                                    })()}
                                  </div>

                                  {/* Amenities Chips */}
                                  <div>
                                    <label className="text-[9px] font-extrabold text-slate-400 uppercase tracking-wider block mb-1.5">Amenities</label>
                                    <div className="flex flex-wrap gap-1.5">
                                      {['🏊 Swimming Pool','📶 Free WiFi','☕ Complimentary Breakfast','🍽️ Restaurant','🧖 Spa & Wellness','🅿️ Free Parking','🏋️ Fitness Center','🛏️ Room Service','❄️ Air Conditioning','🌅 Sea / Mountain View','🎰 Casino','🏌️ Golf Course'].map(am => {
                                        const editAmenities: string[] = Array.isArray(editForm.amenities) ? editForm.amenities : [];
                                        const isOn = editAmenities.includes(am);
                                        return (
                                          <button
                                            key={am}
                                            type="button"
                                            onClick={() => {
                                              const next = isOn
                                                ? editAmenities.filter((x: string) => x !== am)
                                                : [...editAmenities, am];
                                              setEditPresetForm({ ...editForm, amenities: next });
                                            }}
                                            className={`px-2 py-1 rounded-full text-[10px] font-bold transition-all border ${
                                              isOn
                                                ? 'bg-indigo-600 text-white border-indigo-500'
                                                : 'bg-slate-800 text-slate-400 border-slate-700 hover:border-slate-500'
                                            }`}
                                          >
                                            {am}
                                          </button>
                                        );
                                      })}
                                    </div>
                                  </div>

                                  {/* Save / Cancel */}
                                  <div className="flex items-center gap-2 pt-1">
                                    <button
                                      type="button"
                                      onClick={() => updateSavedHotelPreset(idx, editForm)}
                                      className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-black transition-all flex items-center gap-1.5"
                                    >
                                      <Check size={13} /> Save Changes
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => { setEditingPresetIdx(null); setEditPresetForm(null); }}
                                      className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-bold transition-all"
                                    >
                                      Cancel
                                    </button>
                                  </div>
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}

                {/* Timeline Matrix Banner & Active Hotel Cards Section */}
                <div className="space-y-4">

                  {/* Timeline Matrix Banner */}
                  {(() => {
                    const totalPkgDays = Number(quotationForm.durationDays) || 1;
                    const totalPkgNights = Math.max(1, totalPkgDays - 1);
                    let allocatedSum = 0;
                    const hotelAllocations = (quotationForm.hotelDetails || []).map((h: any, hIdx: number) => {
                      const hNights = Number(h.nights) || 1;
                      const startNight = allocatedSum + 1;
                      const endNight = allocatedSum + hNights;
                      allocatedSum += hNights;
                      return {
                        index: hIdx,
                        name: h.hotelName || `Hotel Option ${hIdx + 1}`,
                        nights: hNights,
                        startNight,
                        endNight
                      };
                    });

                    const isFullyCovered = allocatedSum >= totalPkgNights;
                    const unallocatedNights = Math.max(0, totalPkgNights - allocatedSum);

                    return (
                      <div className="bg-slate-50 border border-slate-200 p-4 rounded-2xl space-y-3">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200/80 pb-2.5">
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <h4 className="text-xs font-black uppercase tracking-wider text-slate-900">Multi-Hotel Stay Allocation Matrix</h4>
                              <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${isFullyCovered ? 'bg-emerald-50 text-emerald-800 border-emerald-200' : 'bg-amber-50 text-amber-800 border-amber-200'}`}>
                                {isFullyCovered ? '100% Stay Covered' : `${unallocatedNights} Nights Unallocated`}
                              </span>
                            </div>
                            <p className="text-[10px] text-slate-500 font-bold mt-0.5">Package Duration: {totalPkgDays} Days / {totalPkgNights} Nights</p>
                          </div>

                          {unallocatedNights > 0 && (
                            <button
                              type="button"
                              onClick={allocateRemainingStayToNewHotel}
                              className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-all inline-flex items-center gap-1.5 shrink-0"
                            >
                              <PlusCircle size={13} />
                              <span>Allocate Remaining {unallocatedNights} Nights</span>
                            </button>
                          )}
                        </div>

                        {/* Timeline Badges Grid */}
                        <div className="flex flex-wrap items-center gap-2 pt-0.5">
                          {hotelAllocations.map((alloc: any) => (
                            <div key={alloc.index} className="bg-white border border-slate-200 shadow-2xs px-3 py-1.5 rounded-xl flex items-center gap-2 text-xs">
                              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                              <span className="font-extrabold text-slate-900">{alloc.name}:</span>
                              <span className="font-bold text-slate-600">Night {alloc.startNight} – {alloc.endNight} ({alloc.nights} {alloc.nights === 1 ? 'Night' : 'Nights'})</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })()}

                  {/* Empty State when no hotels added yet */}
                  {!quotationForm.hotelDetails || quotationForm.hotelDetails.length === 0 ? (
                    <div className="p-8 border-2 border-dashed border-slate-200 rounded-3xl text-center space-y-3 bg-slate-50/50">
                      <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto text-xl font-black">
                        🏨
                      </div>
                      <div>
                        <h4 className="text-xs font-black text-slate-800 uppercase tracking-wider">No Hotel Stay Option Added Yet</h4>
                        <p className="text-[11px] text-slate-500 font-medium max-w-md mx-auto mt-0.5">
                          Select any hotel from the dropdown above or tap "Add Blank Stay Option" below to create a custom hotel stay.
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
                        <button
                          type="button"
                          onClick={() => setShowCreatePresetModal(true)}
                          className="px-5 py-2.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white rounded-xl text-xs font-black transition-all shadow-md shadow-emerald-600/20 inline-flex items-center gap-1.5"
                        >
                          <PlusCircle size={14} /> Create &amp; Add New Hotel
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            const totalDays = Number(quotationForm.durationDays) || 1;
                            const totalNights = Math.max(1, totalDays - 1);
                            const usedNights = (quotationForm.hotelDetails || []).reduce(
                              (sum: number, h: any) => sum + (Number(h.nights) || 1), 0
                            );
                            const remainingNights = Math.max(1, totalNights - usedNights);
                            const baseDate = quotationForm.pickupDate ? quotationForm.pickupDate.split('T')[0] : '';
                            const blankCheckIn = baseDate
                              ? (usedNights === 0 ? baseDate : addDaysToDate(baseDate, usedNights))
                              : '';
                            const blankCheckOut = blankCheckIn ? addDaysToDate(blankCheckIn, remainingNights) : '';
                            setQuotationForm({
                              ...quotationForm,
                              hotelDetails: [
                                ...(quotationForm.hotelDetails || []),
                                {
                                  hotelName: '',
                                  category: '3 Star Standard Hotel',
                                  amenities: ['🏊 Swimming Pool', '📶 Free WiFi', '☕ Complimentary Breakfast'],
                                  details: '',
                                  checkIn: blankCheckIn,
                                  checkOut: blankCheckOut,
                                  nights: remainingNights,
                                  mealPlan: 'CP',
                                  planPrices: { EP: 2500, CP: 3000, MAP: 3800, AP: 4500 },
                                  pricePerNight: 3000,
                                  roomType: 'Double Sharing',
                                  roomsCount: 1
                                }
                              ]
                            });
                          }}
                          className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-black transition-all shadow-xs inline-flex items-center gap-1.5"
                        >
                          <Plus size={14} /> Add Custom Blank Stay
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {quotationForm.hotelDetails.map((h: any, i: number) => {
                        const nightRate = Number(h.pricePerNight) || 0;
                        const roomExtra = Number(h.roomExtraPrice) || 0;
                        const effectiveNightRate = nightRate + roomExtra;
                        const nightlyTotal = calcHotelItemNightlyPrice(h);
                        const totalHotelEst = (Number(h.nights) || 1) * nightlyTotal;
                        const roomSummary = getRoomBreakdownSummary(h);
                        const hasGranularRooms = (Number(h.singleRoomsCount) || 0) + (Number(h.doubleRoomsCount) || 0) + (Number(h.tripleRoomsCount) || 0) + (Number(h.quadRoomsCount) || 0) + (Number(h.extraBedsCount) || 0) > 0;

                        return (
                          <div key={i} className="border border-gray-200 bg-white rounded-2xl p-4 space-y-3.5 shadow-2xs w-full">
                            {/* Card Top Action Header */}
                            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-100 pb-2.5">
                              <div className="flex items-center gap-2">
                                <span className="font-black text-xs text-white bg-slate-900 px-2.5 py-1 rounded-lg">
                                  Hotel Option {i + 1}
                                </span>
                                {h.roomCategory && (
                                  <span className="text-[10px] font-black text-indigo-900 bg-indigo-50 px-2 py-0.5 rounded border border-indigo-200">
                                    🛏️ {h.roomCategory}
                                  </span>
                                )}
                                {h.category && (
                                  <span className="text-[10px] font-bold text-amber-800 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                                    ⭐ {h.category}
                                  </span>
                                )}
                              </div>

                              <div className="flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => saveAndAllocateHotel(i)}
                                  className="text-[10px] font-extrabold text-white bg-emerald-600 hover:bg-emerald-700 px-2.5 py-1 rounded-lg transition-all"
                                  title="Save & Allocate Stay"
                                >
                                  Save &amp; Allocate
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    const targetOption = quotationForm.hotelDetails[i];
                                    if (!targetOption) return;
                                    const dup = JSON.parse(JSON.stringify(targetOption));
                                    setQuotationForm({
                                      ...quotationForm,
                                      hotelDetails: [
                                        ...quotationForm.hotelDetails.slice(0, i + 1),
                                        dup,
                                        ...quotationForm.hotelDetails.slice(i + 1)
                                      ]
                                    });
                                  }}
                                  className="px-2 py-1 text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg text-[10px] font-bold transition-all border border-slate-200"
                                >
                                  Duplicate
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setQuotationForm({ ...quotationForm, hotelDetails: quotationForm.hotelDetails.filter((_: any, j: number) => j !== i) })}
                                  className="p-1 text-red-500 hover:bg-red-50 rounded-lg transition-colors text-[10px] font-bold"
                                >
                                  Delete
                                </button>
                              </div>
                            </div>

                            {/* Row 1: Hotel Name & Location, Star Category, Room Category */}
                            <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
                              <div className="sm:col-span-6">
                                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">
                                  Hotel Name &amp; Location
                                </label>
                                <input
                                  type="text"
                                  placeholder="e.g. Hotel Prabhupada, Puri Beach"
                                  value={h.hotelName || ''}
                                  onChange={e => setQuotationForm({
                                    ...quotationForm,
                                    hotelDetails: quotationForm.hotelDetails.map((d: any, j: number) =>
                                      j === i ? { ...d, hotelName: e.target.value } : d
                                    )
                                  })}
                                  className="w-full px-3 py-2 rounded-xl border border-gray-200 text-xs font-bold bg-white text-slate-900 focus:outline-none focus:border-slate-400"
                                />
                              </div>

                              <div className="sm:col-span-3">
                                <label className="text-[9px] font-bold text-slate-500 uppercase tracking-wider block mb-1">Star / Property Type</label>
                                <select
                                  value={h.category || '3 Star Standard Hotel'}
                                  onChange={e => setQuotationForm({
                                    ...quotationForm,
                                    hotelDetails: quotationForm.hotelDetails.map((d: any, j: number) =>
                                      j === i ? { ...d, category: e.target.value } : d
                                    )
                                  })}
                                  className="w-full px-2.5 py-2 rounded-xl border border-gray-200 text-xs font-bold bg-white text-slate-900 focus:outline-none"
                                >
                                  <option value="2 Star Budget Hotel">2 Star Budget Hotel</option>
                                  <option value="3 Star Standard Hotel">3 Star Standard Hotel</option>
                                  <option value="3 Star Deluxe Hotel">3 Star Deluxe Hotel</option>
                                  <option value="4 Star Deluxe Hotel">4 Star Deluxe Hotel</option>
                                  <option value="5 Star Luxury Resort">5 Star Luxury Resort</option>
                                  <option value="5 Star Luxury Hotel">5 Star Luxury Hotel</option>
                                  <option value="Heritage Palace / Resort">Heritage Palace / Resort</option>
                                  <option value="Boutique / Homestay">Boutique / Homestay</option>
                                  <option value="Eco Resort / Camp / Cottage">Eco Resort / Camp / Cottage</option>
                                  <option value="Luxury Beach Resort">Luxury Beach Resort</option>
                                </select>
                              </div>

                              <div className="sm:col-span-3">
                                <label className="text-[9px] font-bold text-amber-700 uppercase tracking-wider block mb-1">Room Category (Option)</label>
                                <select
                                  value={h.roomCategory || 'Deluxe Room'}
                                  onChange={e => setQuotationForm({
                                    ...quotationForm,
                                    hotelDetails: quotationForm.hotelDetails.map((d: any, j: number) =>
                                      j === i ? { ...d, roomCategory: e.target.value } : d
                                    )
                                  })}
                                  className="w-full px-2.5 py-2 rounded-xl border border-amber-300 text-xs font-bold bg-white text-amber-950 focus:outline-none focus:border-amber-500"
                                >
                                  <option value="Standard Room">Standard Room</option>
                                  <option value="Deluxe Room">Deluxe Room</option>
                                  <option value="Super Deluxe Room">Super Deluxe Room</option>
                                  <option value="Premium Room">Premium Room</option>
                                  <option value="Executive Room">Executive Room</option>
                                  <option value="Luxury Room">Luxury Room</option>
                                  <option value="Suite Room">Suite Room</option>
                                  <option value="Royal Suite">Royal Suite</option>
                                  <option value="Family Suite">Family Suite</option>
                                  <option value="Presidential Suite">Presidential Suite</option>
                                  <option value="Sea View Deluxe Room">Sea View Deluxe Room</option>
                                  <option value="Lake View Room">Lake View Room</option>
                                  <option value="Heritage Room">Heritage Room</option>
                                  <option value="Villa / Cottage">Villa / Cottage</option>
                                  <option value="Deluxe AC Room">Deluxe AC Room</option>
                                  <option value="Standard AC Room">Standard AC Room</option>
                                  <option value="Standard Non-AC Room">Standard Non-AC Room</option>
                                  <option value="Club Room">Club Room</option>
                                  <option value="Studio Apartment">Studio Apartment</option>
                                </select>
                              </div>
                            </div>

                            {/* Row 2: Check In, Check Out, Nights, Rooms Qty */}
                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                              <div>
                                <label className="text-[9px] font-bold text-slate-500 uppercase tracking-wider block mb-1">Check In</label>
                                <input
                                  type="date"
                                  value={formatDateForInput(h.checkIn || pickupDatePart)}
                                  onChange={e => handleHotelCheckInChange(i, e.target.value)}
                                  className="w-full px-2.5 py-2 rounded-xl border border-gray-200 text-xs font-bold bg-white text-slate-900 focus:outline-none"
                                />
                              </div>

                              <div>
                                <label className="text-[9px] font-bold text-slate-500 uppercase tracking-wider block mb-1">Check Out</label>
                                <input
                                  type="date"
                                  value={formatDateForInput(h.checkOut || (pickupDatePart ? addDaysToDate(pickupDatePart, Number(h.nights || 1)) : ''))}
                                  onChange={e => handleHotelCheckOutChange(i, e.target.value)}
                                  className="w-full px-2.5 py-2 rounded-xl border border-gray-200 text-xs font-bold bg-white text-slate-900 focus:outline-none"
                                />
                              </div>

                              <div>
                                <label className="text-[9px] font-bold text-slate-500 uppercase tracking-wider block mb-1">Nights</label>
                                <input
                                  type="number"
                                  min={1}
                                  value={h.nights || 1}
                                  onChange={e => handleHotelNightsChange(i, Number(e.target.value))}
                                  className="w-full px-2.5 py-2 rounded-xl border border-gray-200 text-xs font-bold bg-white text-slate-900 focus:outline-none"
                                />
                              </div>

                              <div>
                                <label className="text-[9px] font-bold text-slate-500 uppercase tracking-wider block mb-1">Rooms Qty</label>
                                <input
                                  type="number"
                                  min={1}
                                  value={h.roomsCount || 1}
                                  onChange={e => setQuotationForm({
                                    ...quotationForm,
                                    hotelDetails: quotationForm.hotelDetails.map((d: any, j: number) =>
                                      j === i ? { ...d, roomsCount: Math.max(Number(e.target.value), 1) } : d
                                    )
                                  })}
                                  className="w-full px-2.5 py-2 rounded-xl border border-gray-200 text-xs font-bold bg-white text-slate-900 focus:outline-none"
                                />
                              </div>
                            </div>

                            {/* Row 3: Meal Plan Tabs + Room Sharing (auto-rate lookup) */}
                            <div className="space-y-3 pt-2 border-t border-gray-100">
                              <div>
                                <label className="text-[10px] font-bold text-slate-700 uppercase tracking-wider block mb-1.5">
                                  Select Meal Plan:
                                </label>
                                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                                  {[
                                    { code: 'EP', label: 'EP', sub: 'Room Only' },
                                    { code: 'CP', label: 'CP', sub: '+ Breakfast' },
                                    { code: 'MAP', label: 'MAP', sub: '+ Bkf & Dnr' },
                                    { code: 'AP', label: 'AP', sub: 'All Meals' }
                                  ].map((plan) => {
                                    const isSelected = (h.mealPlan || 'EP') === plan.code;
                                    const rate = getRateForPlanAndSharing(h, plan.code, h.roomType || 'Double Sharing');

                                    return (
                                      <button
                                        key={plan.code}
                                        type="button"
                                        onClick={() => {
                                          const newRate = getRateForPlanAndSharing(h, plan.code, h.roomType || 'Double Sharing');
                                          setQuotationForm({
                                            ...quotationForm,
                                            hotelDetails: quotationForm.hotelDetails.map((d: any, j: number) =>
                                              j === i ? { ...d, mealPlan: plan.code, pricePerNight: newRate } : d
                                            )
                                          });
                                        }}
                                        className={`py-2 px-3 rounded-xl border text-xs font-black transition-all text-center flex flex-col items-center justify-center gap-0.5 ${
                                          isSelected
                                            ? 'bg-slate-900 text-white border-slate-900 shadow-xs ring-2 ring-slate-900/20'
                                            : 'bg-white text-slate-700 border-gray-200 hover:border-slate-400'
                                        }`}
                                      >
                                        <span>{plan.label} — {plan.sub}</span>
                                        <span className={`text-[10px] font-extrabold ${isSelected ? 'text-amber-300' : 'text-indigo-600'}`}>
                                          ₹{rate.toLocaleString('en-IN')}/night
                                        </span>
                                      </button>
                                    );
                                  })}
                                </div>
                              </div>

                              {/* Room Sharing Dropdown + Live Rate Display */}
                              <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 space-y-2.5">
                                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/80 pb-2">
                                  <span className="text-[10.5px] font-black text-slate-800 uppercase tracking-wider">
                                    {h.mealPlan || 'EP'} Plan — Room Sharing &amp; Rate Details
                                  </span>
                                  <span className="text-[10px] font-bold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded border border-indigo-200">
                                    Active Rate: ₹{Number(h.pricePerNight || 0).toLocaleString('en-IN')}/night
                                  </span>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                                  <div>
                                    <label className="text-[9px] font-bold text-slate-500 uppercase tracking-wider block mb-1">
                                      Room Sharing Type
                                    </label>
                                    <select
                                      value={h.roomType || 'Double Sharing'}
                                      onChange={e => {
                                        const selectedType = e.target.value;
                                        const newRate = getRateForPlanAndSharing(h, h.mealPlan || 'EP', selectedType);
                                        setQuotationForm({
                                          ...quotationForm,
                                          hotelDetails: quotationForm.hotelDetails.map((d: any, j: number) =>
                                            j === i ? { ...d, roomType: selectedType, pricePerNight: newRate } : d
                                          )
                                        });
                                      }}
                                      className="w-full px-2.5 py-2 rounded-xl border border-gray-200 text-xs font-bold bg-white text-slate-900 focus:outline-none"
                                    >
                                      <option value="Single Sharing">👤 Single Sharing Room</option>
                                      <option value="Double Sharing">👥 Double Sharing Room</option>
                                      <option value="Triple Sharing">👥 Triple Sharing Room</option>
                                      <option value="Quadruple Sharing">👨‍👩‍👧‍👦 Quadruple / Family Room</option>
                                      <option value="Extra Bed">🛏️ Extra Bed / Adult</option>
                                      <option value="Executive Suite">🏆 Executive Suite</option>
                                    </select>
                                  </div>

                                  <div>
                                    <label className="text-[9px] font-bold text-indigo-700 uppercase tracking-wider block mb-1">
                                      Price per Night (₹) — {h.mealPlan || 'EP'} / {h.roomType || 'Double Sharing'}
                                    </label>
                                    <input
                                      type="number"
                                      min={0}
                                      placeholder="Enter price ₹"
                                      value={h.pricePerNight !== undefined ? h.pricePerNight : ''}
                                      onChange={e => {
                                        const val = Number(e.target.value);
                                        setQuotationForm({
                                          ...quotationForm,
                                          hotelDetails: quotationForm.hotelDetails.map((d: any, j: number) => {
                                            if (j !== i) return d;
                                            const updatedSharingRates = {
                                              ...(d.mealPlanSharingRates || {}),
                                              [d.mealPlan || 'EP']: {
                                                ...(d.mealPlanSharingRates?.[d.mealPlan || 'EP'] || {}),
                                                [({ 'Single Sharing': 'singlePrice', 'Double Sharing': 'doublePrice', 'Triple Sharing': 'triplePrice', 'Quadruple Sharing': 'quadPrice', 'Extra Bed': 'extraBedPrice' } as any)[d.roomType] || 'doublePrice']: val
                                              }
                                            };
                                            return { ...d, pricePerNight: val, mealPlanSharingRates: updatedSharingRates };
                                          })
                                        });
                                      }}
                                      className="w-full px-2.5 py-2 rounded-xl border border-indigo-300 text-xs font-black bg-white text-indigo-950 focus:outline-none focus:border-indigo-600"
                                    />
                                  </div>
                                </div>

                                {/* Rate Preview Grid - all plan rates for selected sharing */}
                                {h.mealPlanSharingRates && (
                                  <div className="grid grid-cols-4 gap-1.5 pt-1 border-t border-slate-200">
                                    {['EP', 'CP', 'MAP', 'AP'].map(planCode => {
                                      const planRate = getRateForPlanAndSharing(h, planCode, h.roomType || 'Double Sharing');
                                      const isActiveP = (h.mealPlan || 'EP') === planCode;
                                      return (
                                        <div key={planCode} className={`text-center p-1.5 rounded-lg border ${isActiveP ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
                                          <div className={`text-[9px] font-extrabold ${isActiveP ? 'text-amber-300' : 'text-slate-500'}`}>{planCode}</div>
                                          <div className={`text-xs font-black ${isActiveP ? 'text-white' : 'text-slate-800'}`}>
                                            ₹{planRate.toLocaleString('en-IN')}
                                          </div>
                                        </div>
                                      );
                                    })}
                                  </div>
                                )}
                              </div>

                              {/* ── Granular Room Allocation Panel ── */}
                              <div className="bg-indigo-50/60 p-3 rounded-xl border border-indigo-200/60 space-y-2.5 mt-1">
                                <div className="flex items-center justify-between">
                                  <span className="text-[10px] font-black text-indigo-900 uppercase tracking-wider flex items-center gap-1.5">
                                    🛏️ Room Allocation — Specify Room Types & Quantities
                                  </span>
                                  {hasGranularRooms && (
                                    <span className="text-[9px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                                      {roomSummary}
                                    </span>
                                  )}
                                </div>

                                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                                  {[
                                    { key: 'singleRoomsCount', label: '👤 Single Rooms', sharingType: 'Single Sharing' },
                                    { key: 'doubleRoomsCount', label: '👥 Double Rooms', sharingType: 'Double Sharing' },
                                    { key: 'tripleRoomsCount', label: '👥+1 Triple Rooms', sharingType: 'Triple Sharing' },
                                    { key: 'quadRoomsCount', label: '👨‍👩‍👧‍👦 Quad Rooms', sharingType: 'Quadruple Sharing' },
                                    { key: 'extraBedsCount', label: '🛏️ Extra Beds', sharingType: 'Extra Bed' }
                                  ].map(({ key, label, sharingType }) => {
                                    const qty = Number(h[key]) || 0;
                                    const rate = getRateForPlanAndSharing(h, h.mealPlan || 'CP', sharingType);
                                    return (
                                      <div key={key}>
                                        <label className="text-[8px] font-extrabold text-slate-500 uppercase tracking-wider block mb-0.5">
                                          {label}
                                        </label>
                                        <input
                                          type="number"
                                          min={0}
                                          placeholder="0"
                                          value={qty || ''}
                                          onChange={e => {
                                            const val = Math.max(0, Number(e.target.value) || 0);
                                            setQuotationForm({
                                              ...quotationForm,
                                              hotelDetails: quotationForm.hotelDetails.map((d: any, j: number) =>
                                                j === i ? { ...d, [key]: val } : d
                                              )
                                            });
                                          }}
                                          className="w-full px-2 py-1.5 rounded-lg border border-indigo-200 text-xs font-black bg-white text-slate-900 focus:outline-none focus:border-indigo-500"
                                        />
                                        {qty > 0 && (
                                          <p className="text-[8px] font-bold text-indigo-600 mt-0.5">
                                            ₹{rate.toLocaleString('en-IN')}/night × {qty}
                                          </p>
                                        )}
                                      </div>
                                    );
                                  })}
                                </div>

                                {hasGranularRooms && (
                                  <div className="flex items-center justify-between pt-1 border-t border-indigo-200/60 text-[10px]">
                                    <span className="font-bold text-slate-600">Per Night Total (all rooms):</span>
                                    <span className="font-black text-indigo-900">₹{nightlyTotal.toLocaleString('en-IN')}/night</span>
                                  </div>
                                )}
                              </div>
                            </div>

                            {/* Row 4: Total Cost & Calculation Banner */}
                            <div className="bg-slate-50 p-3 rounded-xl border border-gray-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs">
                              <div>
                                <span className="font-extrabold text-slate-800">Per Night Cost: </span>
                                <span className="font-black text-indigo-950">₹{nightlyTotal.toLocaleString('en-IN')}/night</span>
                                <span className="text-[10px] text-slate-500 ml-1">({h.mealPlan || 'EP'} Plan)</span>
                              </div>

                              <div className="text-right w-full sm:w-auto">
                                <span className="font-bold text-slate-600 mr-2">Total Stay Price:</span>
                                <span className="font-black text-emerald-700 text-base">
                                  ₹{totalHotelEst.toLocaleString('en-IN')}
                                </span>
                                <span className="text-[10px] font-medium text-slate-500 block">
                                  {hasGranularRooms
                                    ? `(${roomSummary}) × ${h.nights || 1} Nights`
                                    : `(${h.roomsCount || 1} Room × ${h.nights || 1} Nights @ ₹${effectiveNightRate.toLocaleString('en-IN')}/night)`
                                  }
                                </span>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}

                </div>

              </div>
            )}

            {/* SECTION 4: Inclusions & Exclusions */}
            <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm space-y-4">
              <div className="flex items-center justify-between border-b border-gray-50 pb-4">
                <div className="flex items-center gap-2">
                  <div className="p-2 bg-emerald-50 text-emerald-700 rounded-xl">
                    <Shield size={18} />
                  </div>
                  <div>
                    <h3 className="font-black text-sm text-blue-950">Inclusions & Exclusions</h3>
                    <p className="text-[10px] text-gray-400">Establish package scopes clearly to build customer trust</p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

                {/* Package Inclusions */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-black text-green-800 uppercase text-[10px] tracking-wider">Package Inclusions</span>
                    <button
                      type="button"
                      onClick={() => setQuotationForm({ ...quotationForm, inclusions: [...quotationForm.inclusions, ''] })}
                      className="text-[10px] font-black text-green-600 hover:text-green-700 flex items-center gap-0.5"
                    >
                      <Plus size={11} /> Add
                    </button>
                  </div>
                  <div className="space-y-2">
                    {quotationForm.inclusions.map((inc: string, i: number) => (
                      <div key={i} className="flex gap-2">
                        <div className="relative flex-1">
                          <input
                            value={inc}
                            placeholder="e.g. Toll & Parking fees"
                            onChange={e => setQuotationForm({ ...quotationForm, inclusions: quotationForm.inclusions.map((x: string, j: number) => j === i ? e.target.value : x) })}
                            className="w-full pl-3 pr-8 py-2 rounded-xl border border-gray-200 text-sm sm:text-xs focus:outline-none focus:border-green-500 bg-white text-slate-800"
                          />
                          <button
                            type="button"
                            onClick={() => setFullscreenTextEdit({
                              isOpen: true,
                              title: `Edit Inclusion #${i + 1}`,
                              value: inc,
                              onSave: (val) => setQuotationForm({
                                ...quotationForm,
                                inclusions: quotationForm.inclusions.map((x: string, j: number) => j === i ? val : x)
                              })
                            })}
                            className="absolute right-2.5 top-1/2 -translate-y-1/2 p-0.5 text-gray-400 hover:text-green-600 rounded transition-all"
                            title="Expand Editor"
                          >
                            <Maximize2 size={11} />
                          </button>
                        </div>
                        <button
                          type="button"
                          onClick={() => setQuotationForm({ ...quotationForm, inclusions: quotationForm.inclusions.filter((_: any, j: number) => j !== i) })}
                          className="p-2 text-gray-400 hover:text-red-500 rounded-xl hover:bg-gray-50"
                        >
                          <X size={11} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Package Exclusions */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-black text-red-700 uppercase text-[10px] tracking-wider">Package Exclusions</span>
                    <button
                      type="button"
                      onClick={() => setQuotationForm({ ...quotationForm, exclusions: [...quotationForm.exclusions, ''] })}
                      className="text-[10px] font-black text-red-600 hover:text-red-700 flex items-center gap-0.5"
                    >
                      <Plus size={11} /> Add
                    </button>
                  </div>
                  <div className="space-y-2">
                    {quotationForm.exclusions.map((exc: string, i: number) => (
                      <div key={i} className="flex gap-2">
                        <div className="relative flex-1">
                          <input
                            value={exc}
                            placeholder="e.g. Any entrance tickets"
                            onChange={e => setQuotationForm({ ...quotationForm, exclusions: quotationForm.exclusions.map((x: string, j: number) => j === i ? e.target.value : x) })}
                            className="w-full pl-3 pr-8 py-2 rounded-xl border border-gray-200 text-sm sm:text-xs focus:outline-none focus:border-red-400 bg-white text-slate-800"
                          />
                          <button
                            type="button"
                            onClick={() => setFullscreenTextEdit({
                              isOpen: true,
                              title: `Edit Exclusion #${i + 1}`,
                              value: exc,
                              onSave: (val) => setQuotationForm({
                                ...quotationForm,
                                exclusions: quotationForm.exclusions.map((x: string, j: number) => j === i ? val : x)
                              })
                            })}
                            className="absolute right-2.5 top-1/2 -translate-y-1/2 p-0.5 text-gray-400 hover:text-red-500 rounded transition-all"
                            title="Expand Editor"
                          >
                            <Maximize2 size={11} />
                          </button>
                        </div>
                        <button
                          type="button"
                          onClick={() => setQuotationForm({ ...quotationForm, exclusions: quotationForm.exclusions.filter((_: any, j: number) => j !== i) })}
                          className="p-2 text-gray-400 hover:text-red-500 rounded-xl hover:bg-gray-50"
                        >
                          <X size={11} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

              </div>
            </div>

            {/* SECTION 5: Line Items & Vehicle Transport Management */}
            <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm space-y-5">

              {/* Section Header with 2 Main Actions: "Add Line Item" & "Managed Fleet Database" */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-gray-100 pb-4">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 bg-amber-50 text-amber-700 rounded-2xl">
                    <CircleDollarSign size={20} />
                  </div>
                  <div>
                    <h3 className="font-black text-base text-blue-950 flex items-center gap-2">
                      Vehicle &amp; Line Item Rates
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-amber-100 text-amber-800">
                        {quotationForm.rates?.length || 0} Items
                      </span>
                    </h3>
                    <p className="text-[11px] text-gray-400 font-medium">Review selected vehicles, adjust rates, or load &amp; manage your saved fleet database</p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
                  <button
                    type="button"
                    onClick={autoGenerateRates}
                    className="flex items-center gap-1 px-3 py-2 bg-blue-50 hover:bg-blue-100 text-blue-600 rounded-xl text-xs font-black uppercase tracking-wider transition-all"
                  >
                    ⚡ Auto-Calculate
                  </button>

                  {/* Mode 2: Managed Fleet Database Toggle */}
                  <button
                    type="button"
                    onClick={() => setShowManagedFleetBar(!showManagedFleetBar)}
                    className={`px-3.5 py-2 rounded-xl text-xs font-black transition-all border flex items-center gap-1.5 ${showManagedFleetBar
                        ? 'bg-slate-950 text-white border-slate-950 shadow-md'
                        : 'bg-amber-50 hover:bg-amber-100 text-amber-900 border-amber-200'
                      }`}
                  >
                    <span>🚖</span>
                    <span>Managed Fleet DB ({savedVehiclePresets.length})</span>
                    <ChevronDown size={14} className={`transform transition-transform ${showManagedFleetBar ? 'rotate-180' : ''}`} />
                  </button>

                  {/* Mode 1: Add Line Item */}
                  <button
                    type="button"
                    onClick={() => setQuotationForm({ ...quotationForm, rates: [...quotationForm.rates, { cabName: '', qty: 1, rate: 0 }] })}
                    className="flex items-center gap-1 px-3.5 py-2 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white rounded-xl transition-all text-xs font-black shadow-md shadow-orange-500/20"
                  >
                    <PlusCircle size={14} /> Add Line Item
                  </button>
                </div>
              </div>

              {/* Managed Fleet Database Bar (Collapsible & Full CRUD) */}
              {showManagedFleetBar && (
                <div className="bg-slate-900 text-white p-5 rounded-3xl border border-slate-800 space-y-4 shadow-2xl animate-fade-in">

                  {/* Drawer Header */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/10 pb-3">
                    <div className="flex items-center gap-2.5">
                      <div className="p-2 bg-amber-600/30 text-amber-300 rounded-xl">
                        <Car size={18} />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="text-sm font-black text-white uppercase tracking-wider">Managed Fleet Database</h4>
                          <span className="text-[10px] text-amber-300 font-extrabold bg-white/10 px-2 py-0.5 rounded-full">
                            {savedVehiclePresets.length} Vehicles Available
                          </span>
                        </div>
                        <p className="text-[10px] text-slate-400 font-medium">Create, edit, and load vehicle templates with daily rates &amp; capacity</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setShowCreateVehiclePresetModal(!showCreateVehiclePresetModal)}
                        className="px-3 py-1.5 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white rounded-xl text-xs font-black transition-all shadow-md flex items-center gap-1"
                      >
                        <PlusCircle size={13} />
                        <span>{showCreateVehiclePresetModal ? 'Close Form' : '+ Add New Vehicle to DB'}</span>
                      </button>

                      {savedVehiclePresets.length > 0 && (
                        <button
                          type="button"
                          onClick={handleClearVehiclePresetsList}
                          className="px-2.5 py-1.5 bg-red-950/80 hover:bg-red-900 text-red-300 rounded-xl text-xs font-bold transition-all border border-red-800/40"
                          title="Clear entire saved fleet database"
                        >
                          Clear DB
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Inline Form: Create New Vehicle Preset */}
                  {showCreateVehiclePresetModal && (
                    <div className="bg-slate-950 p-4 rounded-2xl border border-amber-500/30 space-y-3 text-xs text-white animate-fade-in shadow-inner">
                      <div className="flex items-center justify-between border-b border-white/10 pb-2">
                        <span className="font-black text-amber-300 uppercase tracking-widest text-[11px] flex items-center gap-1.5">
                          <span>✨</span> Add New Vehicle to Managed Fleet DB
                        </span>
                        <button
                          type="button"
                          onClick={() => setShowCreateVehiclePresetModal(false)}
                          className="text-slate-400 hover:text-white text-xs font-bold"
                        >
                          ✕ Close
                        </button>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div className="sm:col-span-2">
                          <label className="text-[9px] font-black text-slate-400 uppercase tracking-wider block mb-1">Vehicle Name / Model</label>
                          <input
                            type="text"
                            placeholder="e.g. AC Toyota Innova Crysta"
                            value={newVehiclePresetForm.name}
                            onChange={e => setNewVehiclePresetForm({ ...newVehiclePresetForm, name: e.target.value })}
                            className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-white/20 text-xs font-bold text-white focus:outline-none focus:border-amber-400"
                          />
                        </div>

                        <div>
                          <label className="text-[9px] font-black text-slate-400 uppercase tracking-wider block mb-1">Seating Capacity (Pax)</label>
                          <input
                            type="number"
                            min={1}
                            placeholder="e.g. 7"
                            value={newVehiclePresetForm.capacity}
                            onChange={e => setNewVehiclePresetForm({ ...newVehiclePresetForm, capacity: Number(e.target.value) })}
                            className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-white/20 text-xs font-bold text-white focus:outline-none focus:border-amber-400"
                          />
                        </div>

                        <div>
                          <label className="text-[9px] font-black text-slate-400 uppercase tracking-wider block mb-1">Standard Daily Rate (₹/Day)</label>
                          <input
                            type="number"
                            min={0}
                            placeholder="e.g. 4500"
                            value={newVehiclePresetForm.ratePerDay}
                            onChange={e => setNewVehiclePresetForm({ ...newVehiclePresetForm, ratePerDay: Number(e.target.value) })}
                            className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-amber-400/40 text-xs font-black text-emerald-400 focus:outline-none focus:border-emerald-400"
                          />
                        </div>

                        <div className="sm:col-span-2">
                          <label className="text-[9px] font-black text-slate-400 uppercase tracking-wider block mb-1">Vehicle Description &amp; Features</label>
                          <input
                            type="text"
                            placeholder="e.g. Premium luxury 7-seater MPV with supreme ride comfort..."
                            value={newVehiclePresetForm.description}
                            onChange={e => setNewVehiclePresetForm({ ...newVehiclePresetForm, description: e.target.value })}
                            className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-white/20 text-xs font-medium text-slate-200"
                          />
                        </div>
                      </div>

                      <div className="flex justify-end gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => {
                            saveVehiclePreset(newVehiclePresetForm);
                            setShowCreateVehiclePresetModal(false);
                            setNewVehiclePresetForm({ name: '', capacity: 4, ratePerDay: 2500, description: '' });
                          }}
                          className="px-5 py-2 bg-amber-600 hover:bg-amber-500 text-white rounded-xl text-xs font-black transition-all shadow-md flex items-center gap-1.5"
                        >
                          <CheckCircle size={14} /> Save to Fleet DB
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Vehicles List / Grid */}
                  {savedVehiclePresets.length === 0 ? (
                    <div className="text-center py-6 bg-slate-950/60 rounded-2xl border border-dashed border-slate-800 space-y-2">
                      <span className="text-2xl">🚖</span>
                      <p className="text-xs text-slate-300 font-medium max-w-sm mx-auto">
                        No saved vehicles in your Managed Fleet Database yet.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-2.5 max-h-80 overflow-y-auto pr-1 scrollbar-thin">
                      {savedVehiclePresets.map((vPreset: any, vIdx: number) => {
                        const isEditing = editingVehiclePresetIdx === vIdx;

                        if (isEditing && editVehiclePresetForm) {
                          return (
                            <div key={vIdx} className="bg-slate-950 p-4 rounded-2xl border-2 border-amber-500 space-y-3 animate-fade-in">
                              <div className="flex items-center justify-between border-b border-white/10 pb-2">
                                <span className="font-black text-amber-300 text-xs flex items-center gap-1.5">
                                  <span>✏️</span> Editing Vehicle #{vIdx + 1}: {vPreset.name}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setEditingVehiclePresetIdx(null);
                                    setEditVehiclePresetForm(null);
                                  }}
                                  className="text-slate-400 hover:text-white text-xs"
                                >
                                  Cancel
                                </button>
                              </div>

                              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                <div className="sm:col-span-2">
                                  <label className="text-[9px] font-black text-slate-400 uppercase tracking-wider block mb-1">Vehicle Name</label>
                                  <input
                                    type="text"
                                    value={editVehiclePresetForm.name || ''}
                                    onChange={e => setEditVehiclePresetForm({ ...editVehiclePresetForm, name: e.target.value })}
                                    className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-white/20 text-xs font-bold text-white"
                                  />
                                </div>

                                <div>
                                  <label className="text-[9px] font-black text-slate-400 uppercase tracking-wider block mb-1">Capacity (Pax)</label>
                                  <input
                                    type="number"
                                    min={1}
                                    value={editVehiclePresetForm.capacity || 4}
                                    onChange={e => setEditVehiclePresetForm({ ...editVehiclePresetForm, capacity: Number(e.target.value) })}
                                    className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-white/20 text-xs font-bold text-white"
                                  />
                                </div>

                                <div>
                                  <label className="text-[9px] font-black text-slate-400 uppercase tracking-wider block mb-1">Daily Rate (₹/Day)</label>
                                  <input
                                    type="number"
                                    min={0}
                                    value={editVehiclePresetForm.ratePerDay !== undefined ? editVehiclePresetForm.ratePerDay : ''}
                                    onChange={e => setEditVehiclePresetForm({ ...editVehiclePresetForm, ratePerDay: Number(e.target.value) })}
                                    className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-amber-400/40 text-xs font-black text-emerald-400"
                                  />
                                </div>

                                <div className="sm:col-span-2">
                                  <label className="text-[9px] font-black text-slate-400 uppercase tracking-wider block mb-1">Description</label>
                                  <input
                                    type="text"
                                    value={editVehiclePresetForm.description || ''}
                                    onChange={e => setEditVehiclePresetForm({ ...editVehiclePresetForm, description: e.target.value })}
                                    className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-white/20 text-xs font-medium text-slate-200"
                                  />
                                </div>
                              </div>

                              <div className="flex justify-end gap-2 pt-1">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setEditingVehiclePresetIdx(null);
                                    setEditVehiclePresetForm(null);
                                  }}
                                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-bold"
                                >
                                  Cancel
                                </button>
                                <button
                                  type="button"
                                  onClick={() => updateVehiclePreset(vIdx, editVehiclePresetForm)}
                                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-black shadow-md flex items-center gap-1.5"
                                >
                                  <CheckCircle size={14} /> Save Changes
                                </button>
                              </div>
                            </div>
                          );
                        }

                        return (
                          <div key={vIdx} className="bg-white/5 hover:bg-white/10 p-3.5 rounded-2xl border border-white/10 transition-all flex flex-col md:flex-row md:items-center justify-between gap-3">
                            <div className="space-y-1 flex-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="font-extrabold text-xs text-white">{vPreset.name}</span>
                                <span className="text-[9px] font-extrabold text-amber-300 bg-amber-950/60 px-2 py-0.5 rounded border border-amber-800/40">
                                  👥 {vPreset.capacity || 4} Seater
                                </span>
                                <span className="text-xs font-black text-emerald-400 bg-emerald-950/60 px-2.5 py-0.5 rounded border border-emerald-800/40">
                                  ₹{Number(vPreset.ratePerDay || 0).toLocaleString('en-IN')}/day
                                </span>
                              </div>
                              {vPreset.description && (
                                <p className="text-[10px] text-slate-400 font-medium">{vPreset.description}</p>
                              )}
                            </div>

                            <div className="flex items-center gap-1.5 self-end md:self-center shrink-0">
                              {quotationForm.rates && quotationForm.rates.length > 0 && (
                                <button
                                  type="button"
                                  onClick={() => applyVehiclePresetToRow(quotationForm.rates.length - 1, vPreset)}
                                  className="px-2.5 py-1.5 bg-amber-600 hover:bg-amber-500 text-white rounded-xl text-[10px] font-black transition-all shadow-xs"
                                  title="Load into active vehicle row"
                                >
                                  ⚡ Load to Row #{quotationForm.rates.length}
                                </button>
                              )}

                              <button
                                type="button"
                                onClick={() => addVehiclePresetToQuotation(vPreset)}
                                className="px-2.5 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-[10px] font-black transition-all shadow-xs flex items-center gap-1"
                                title="Add to quotation vehicle rates"
                              >
                                <PlusCircle size={11} /> Add to Quote
                              </button>

                              <button
                                type="button"
                                onClick={() => {
                                  setEditingVehiclePresetIdx(vIdx);
                                  setEditVehiclePresetForm({ ...vPreset });
                                }}
                                className="p-1.5 text-slate-300 hover:text-white bg-white/10 hover:bg-white/20 rounded-xl text-xs transition-colors"
                                title="Edit vehicle details"
                              >
                                ✏️
                              </button>

                              <button
                                type="button"
                                onClick={() => deleteVehiclePreset(vIdx)}
                                className="p-1.5 text-red-400 hover:text-red-300 bg-red-950/40 hover:bg-red-900/60 rounded-xl text-xs transition-colors"
                                title="Delete vehicle from database"
                              >
                                <Trash2 size={13} />
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {quotationForm.rates.length === 0 ? (
                <div className="p-8 border border-dashed border-gray-200 rounded-2xl text-center text-gray-400 text-xs font-semibold">
                  No rate line items added yet. Click "Add Line Item" or load from Managed Fleet DB above.
                </div>
              ) : (
                <div className="space-y-3">
                  {quotationForm.rates.map((r: any, i: number) => (
                    <div key={i} className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center bg-gray-50/20 p-3 rounded-2xl border border-gray-50 hover:bg-white hover:border-orange-150 transition-colors">
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-1">
                          <label className="text-[8px] font-black text-gray-400 uppercase tracking-widest">Service / Vehicle Description</label>
                          {r.cabName && (
                            <button
                              type="button"
                              onClick={() => {
                                const duration = Number(quotationForm.durationDays) || 1;
                                const ratePerDay = duration > 0 ? Math.round(Number(r.rate) / duration) : Number(r.rate);
                                saveVehiclePreset({
                                  name: r.cabName,
                                  capacity: 4,
                                  ratePerDay: ratePerDay,
                                  description: `Saved from quotation rate line #${i + 1}`
                                });
                              }}
                              className="text-[8px] font-bold text-amber-600 hover:text-amber-700 underline"
                              title="Save this vehicle rate to Managed Fleet Database"
                            >
                              💾 Save to Fleet DB
                            </button>
                          )}
                        </div>
                        <SearchableDropdown
                          placeholder="e.g. AC Sedan Car (Dezire / Etios)"
                          value={r.cabName || ''}
                          onChange={val => {
                            const ratePerDay = getVehicleRatePerDay(val);
                            const duration = Number(quotationForm.durationDays) || 1;
                            const initialRate = ratePerDay * duration;
                            setQuotationForm({
                              ...quotationForm,
                              rates: quotationForm.rates.map((x: any, j: number) =>
                                j === i ? { ...x, cabName: val, rate: initialRate } : x
                              )
                            });
                          }}
                          options={combinedVehicles}
                        />
                      </div>
                      <div className="w-full sm:w-20">
                        <label className="text-[8px] font-black text-gray-400 uppercase tracking-widest block mb-1">Quantity</label>
                        <input
                          type="number"
                          min={1}
                          placeholder="Qty"
                          value={r.qty}
                          onChange={e => setQuotationForm({ ...quotationForm, rates: quotationForm.rates.map((x: any, j: number) => j === i ? { ...x, qty: Number(e.target.value) } : x) })}
                          className="w-full px-3 py-2 rounded-xl border border-gray-200 text-xs focus:outline-none focus:border-orange-500 font-bold"
                        />
                      </div>
                      <div className="w-full sm:w-32">
                        <label className="text-[8px] font-black text-gray-400 uppercase tracking-widest block mb-1">Rate (₹)</label>
                        <input
                          type="number"
                          min={0}
                          placeholder="Rate ₹"
                          value={r.rate}
                          onChange={e => setQuotationForm({ ...quotationForm, rates: quotationForm.rates.map((x: any, j: number) => j === i ? { ...x, rate: Number(e.target.value) } : x) })}
                          className="w-full px-3 py-2 rounded-xl border border-gray-200 text-xs focus:outline-none focus:border-orange-500 font-bold"
                        />
                      </div>
                      <div className="w-full sm:w-24 text-right flex sm:flex-col items-center sm:items-end justify-between sm:justify-center pr-2">
                        <span className="text-[8px] font-black text-gray-400 uppercase tracking-widest block sm:mb-1">Amount</span>
                        <span className="text-xs font-black text-slate-800">
                          ₹{((Number(r.qty) || 1) * (Number(r.rate) || 0)).toLocaleString('en-IN')}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setQuotationForm({ ...quotationForm, rates: quotationForm.rates.filter((_: any, j: number) => j !== i) })}
                        className="p-2 text-gray-400 hover:text-red-500 rounded-xl hover:bg-red-50 flex items-center justify-center"
                      >
                        <X size={13} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

          </div>

          {/* Right Column: Sticky Summary & Calculation Panel */}
          <div className="space-y-6 lg:sticky lg:top-6">

            {/* ADVANCED INTERACTIVE QUOTATION CALCULATION & MANUAL OVERRIDE CONTROL HUB */}
            <div className="bg-slate-950 text-white rounded-3xl p-6 shadow-2xl border border-white/10 space-y-6">

              {/* Card Header & Mode Badge */}
              <div className="flex items-start justify-between border-b border-white/10 pb-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-0.5 bg-gradient-to-r from-orange-500 to-amber-500 text-white text-[8.5px] font-black uppercase tracking-widest rounded-full shadow-sm">
                      Live Calculation Suite
                    </span>
                    {(quotationForm.manualSubtotalOverride || quotationForm.manualDiscountOverride || quotationForm.manualTaxOverride) && (
                      <span className="px-2 py-0.5 bg-amber-400/20 text-amber-300 border border-amber-400/40 text-[8px] font-black uppercase tracking-wider rounded-md">
                        ✏️ Manual Overrides Active
                      </span>
                    )}
                  </div>
                  <h3 className="text-base font-black mt-1.5 text-white flex items-center gap-1.5">
                    Quotation Calculation
                  </h3>
                  <p className="text-[10px] text-blue-200 mt-0.5">Real-time calculations, discount engine, GST &amp; manual overrides</p>
                </div>

                {(quotationForm.manualSubtotalOverride || quotationForm.manualDiscountOverride || quotationForm.manualTaxOverride) && (
                  <button
                    type="button"
                    onClick={() => {
                      setQuotationForm((prev: any) => ({
                        ...prev,
                        manualSubtotalOverride: '',
                        manualDiscountOverride: '',
                        manualTaxOverride: ''
                      }));
                      toast.success('All manual overrides reset to auto-calculated totals');
                    }}
                    className="text-[9px] font-bold text-amber-400 hover:text-amber-300 underline shrink-0"
                    title="Reset all subtotal, discount, and tax overrides"
                  >
                    Reset Overrides
                  </button>
                )}
              </div>

              {/* Guest Overview Summary */}
              <div className="bg-white/5 border border-white/10 rounded-2xl p-3.5 space-y-1.5 text-xs">
                <div className="flex justify-between">
                  <span className="text-blue-300">Guest Profile:</span>
                  <span className="font-bold text-white truncate max-w-[140px]">{quotationForm.guestName || '(Not specified)'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-blue-300">Duration &amp; Pax:</span>
                  <span className="font-bold text-white">{quotationForm.durationDays || 1} Days • {quotationForm.paxCount || 1} Pax</span>
                </div>
                {quotationForm.paxCount > 0 && currentTotal > 0 && (
                  <div className="flex justify-between pt-1 border-t border-white/10 text-emerald-400">
                    <span className="font-semibold">Per-Person Rate:</span>
                    <span className="font-black">₹{Math.round(currentTotal / quotationForm.paxCount).toLocaleString('en-IN')} / Pax</span>
                  </div>
                )}
              </div>

              {/* ── SECTION A: SUB-TOTAL & OVERRIDE ── */}
              <div className="space-y-2.5 bg-white/5 p-3.5 rounded-2xl border border-white/10">
                <div className="flex justify-between items-center">
                  <label className="text-[9px] font-black uppercase tracking-wider text-blue-200 flex items-center gap-1">
                    <span>💵 Subtotal Base (Vehicle + Hotel)</span>
                  </label>
                  <span className="text-[10px] text-amber-300 font-black">Auto: ₹{autoSub.toLocaleString('en-IN')}</span>
                </div>

                {/* Sub-breakdown pills for Vehicle & Hotel */}
                <div className="grid grid-cols-2 gap-2 text-[10px]">
                  <div className="bg-slate-900/80 px-2.5 py-1.5 rounded-xl border border-white/10 flex items-center justify-between">
                    <span className="text-blue-300 font-medium">🚗 Vehicles:</span>
                    <span className="font-extrabold text-white">₹{vehicleSub.toLocaleString('en-IN')}</span>
                  </div>
                  <div className="bg-slate-900/80 px-2.5 py-1.5 rounded-xl border border-white/10 flex items-center justify-between">
                    <span className="text-indigo-300 font-medium">🏨 Hotels:</span>
                    <span className="font-extrabold text-white">₹{hotelSub.toLocaleString('en-IN')}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    min={0}
                    placeholder={`Override Subtotal (Auto: ₹${autoSub})`}
                    value={quotationForm.manualSubtotalOverride ?? ''}
                    onChange={(e) => setQuotationForm((prev: any) => ({ ...prev, manualSubtotalOverride: e.target.value }))}
                    className="flex-1 px-3 py-1.5 bg-slate-900 border border-white/15 rounded-xl text-xs font-bold text-white placeholder-blue-300/40 focus:outline-none focus:border-orange-500"
                  />
                  {quotationForm.manualSubtotalOverride !== '' && (
                    <button
                      type="button"
                      onClick={() => setQuotationForm((prev: any) => ({ ...prev, manualSubtotalOverride: '' }))}
                      className="px-2 py-1.5 bg-white/10 text-xs text-blue-300 hover:text-white rounded-xl font-bold"
                      title="Reset Subtotal to auto-calculated line items sum"
                    >
                      Clear
                    </button>
                  )}
                </div>
                {quotationForm.manualSubtotalOverride !== '' && (
                  <p className="text-[9px] text-amber-300 font-semibold italic">Subtotal overridden to ₹{currentSub.toLocaleString('en-IN')}</p>
                )}
              </div>

              {/* ── SECTION B: DISCOUNT ENGINE ── */}
              <div className="space-y-2.5 bg-white/5 p-3.5 rounded-2xl border border-white/10">
                <div className="flex justify-between items-center">
                  <label className="text-[9px] font-black uppercase tracking-wider text-blue-200">
                    🏷️ Discount &amp; Special Offers
                  </label>
                  {finalDiscountAmount > 0 && (
                    <span className="text-[10px] font-black text-emerald-400">-₹{finalDiscountAmount.toLocaleString('en-IN')} OFF</span>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-[8px] font-bold text-blue-300 uppercase block mb-1">Discount Type</label>
                    <select
                      value={quotationForm.discountType || 'none'}
                      onChange={(e) => setQuotationForm((prev: any) => ({ ...prev, discountType: e.target.value }))}
                      className="w-full px-2.5 py-1.5 bg-slate-900 border border-white/15 rounded-xl text-xs font-bold text-white focus:outline-none focus:border-orange-500"
                    >
                      <option value="none">No Discount</option>
                      <option value="percentage">Percentage (%)</option>
                      <option value="fixed">Fixed Amount (₹)</option>
                      <option value="coupon">Coupon Code</option>
                    </select>
                  </div>

                  {quotationForm.discountType !== 'none' && (
                    <div>
                      <label className="text-[8px] font-bold text-blue-300 uppercase block mb-1">
                        {quotationForm.discountType === 'percentage' ? 'Percentage (%)' : 'Discount Value (₹)'}
                      </label>
                      <input
                        type="number"
                        min={0}
                        placeholder={quotationForm.discountType === 'percentage' ? 'e.g. 10' : 'e.g. 1500'}
                        value={quotationForm.discountValue || ''}
                        onChange={(e) => setQuotationForm((prev: any) => ({ ...prev, discountValue: Number(e.target.value) }))}
                        className="w-full px-2.5 py-1.5 bg-slate-900 border border-white/15 rounded-xl text-xs font-bold text-white focus:outline-none focus:border-orange-500"
                      />
                    </div>
                  )}
                </div>

                {quotationForm.discountType !== 'none' && (
                  <div>
                    <input
                      type="text"
                      placeholder="Discount Reason / Offer Note (e.g. Early Bird Promo)"
                      value={quotationForm.discountReason || ''}
                      onChange={(e) => setQuotationForm((prev: any) => ({ ...prev, discountReason: e.target.value }))}
                      className="w-full px-2.5 py-1.5 bg-slate-900 border border-white/15 rounded-xl text-xs text-white placeholder-blue-300/40 focus:outline-none focus:border-orange-500"
                    />
                  </div>
                )}

                {/* Direct Manual Discount Override */}
                <div className="pt-1 border-t border-white/10">
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      min={0}
                      placeholder="Direct Manual Discount Override (₹)"
                      value={quotationForm.manualDiscountOverride ?? ''}
                      onChange={(e) => setQuotationForm((prev: any) => ({ ...prev, manualDiscountOverride: e.target.value }))}
                      className="flex-1 px-2.5 py-1.5 bg-slate-900 border border-white/15 rounded-xl text-xs font-bold text-white placeholder-blue-300/40 focus:outline-none focus:border-orange-500"
                    />
                    {quotationForm.manualDiscountOverride !== '' && (
                      <button
                        type="button"
                        onClick={() => setQuotationForm((prev: any) => ({ ...prev, manualDiscountOverride: '' }))}
                        className="px-2 py-1 bg-white/10 text-[10px] text-blue-300 hover:text-white rounded-lg font-bold"
                      >
                        Clear
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* ── SECTION C: TAX & GST SUITE ── */}
              <div className="space-y-2.5 bg-white/5 p-3.5 rounded-2xl border border-white/10">
                <div className="flex justify-between items-center">
                  <label className="text-[9px] font-black uppercase tracking-wider text-blue-200">
                    🏛️ GST &amp; Tax Configuration
                  </label>
                  <span className="text-[10px] text-blue-300 font-bold">Tax Total: ₹{currentTaxTotal.toLocaleString('en-IN')}</span>
                </div>

                <div>
                  <label className="text-[8px] font-bold text-blue-300 uppercase block mb-1">Select GST Rate</label>
                  <div className="flex flex-wrap gap-1.5">
                    {[0, 5, 12, 18, 28].map(rate => (
                      <button
                        key={rate}
                        type="button"
                        onClick={() => setQuotationForm((prev: any) => ({ ...prev, gstRate: rate, manualTaxOverride: '' }))}
                        className={`px-2.5 py-1 rounded-lg text-xs font-black transition-all ${liveGstRate === rate
                            ? 'bg-orange-500 text-white shadow-sm'
                            : 'bg-slate-900 text-blue-200 border border-white/10 hover:bg-white/10'
                          }`}
                      >
                        {rate}%
                      </button>
                    ))}
                  </div>
                </div>

                {/* Direct Manual Tax Override */}
                <div className="pt-1">
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      min={0}
                      placeholder="Manual Tax Override (Total Tax ₹)"
                      value={quotationForm.manualTaxOverride ?? ''}
                      onChange={(e) => setQuotationForm((prev: any) => ({ ...prev, manualTaxOverride: e.target.value }))}
                      className="flex-1 px-2.5 py-1.5 bg-slate-900 border border-white/15 rounded-xl text-xs font-bold text-white placeholder-blue-300/40 focus:outline-none focus:border-orange-500"
                    />
                    {quotationForm.manualTaxOverride !== '' && (
                      <button
                        type="button"
                        onClick={() => setQuotationForm((prev: any) => ({ ...prev, manualTaxOverride: '' }))}
                        className="px-2 py-1 bg-white/10 text-[10px] text-blue-300 hover:text-white rounded-lg font-bold"
                      >
                        Clear
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* ── SECTION D: ADVANCE DEPOSIT CONTROL ── */}
              <div className="space-y-2.5 bg-white/5 p-3.5 rounded-2xl border border-white/10">
                <div className="flex justify-between items-center">
                  <div>
                    <label className="text-[9px] font-black uppercase tracking-wider text-blue-200 block">
                      💳 Advance Deposit Policy Terms
                    </label>
                    <span className="text-[8.5px] text-slate-400">Set required deposit to include in proposal</span>
                  </div>
                  <span className="text-[10px] text-emerald-400 font-extrabold">₹{currentAdvance.toLocaleString('en-IN')} ({effectiveAdvPercent}%) {quotationForm.status === 'advance_paid' || quotationForm.status === 'confirmed' ? 'Paid' : 'Required'}</span>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {[10, 20, 25, 30, 50, 100].map(pct => (
                    <button
                      key={pct}
                      type="button"
                      onClick={() => setQuotationForm((prev: any) => ({ ...prev, advancePercent: pct, manualAdvanceOverride: '' }))}
                      className={`px-2 py-1 rounded-lg text-xs font-extrabold transition-all ${advPercent === pct && !quotationForm.manualAdvanceOverride
                          ? 'bg-emerald-500 text-white shadow-sm'
                          : 'bg-slate-900 text-blue-200 border border-white/10 hover:bg-white/10'
                        }`}
                    >
                      {pct}%
                    </button>
                  ))}
                </div>

                {/* Manual Advance Amount Input Field */}
                <div className="pt-1 border-t border-white/10">
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      min={0}
                      placeholder="Custom Required Advance (₹)"
                      value={quotationForm.manualAdvanceOverride ?? ''}
                      onChange={(e) => setQuotationForm((prev: any) => ({ ...prev, manualAdvanceOverride: e.target.value }))}
                      className="flex-1 px-2.5 py-1.5 bg-slate-900 border border-white/15 rounded-xl text-xs font-bold text-white placeholder-blue-300/40 focus:outline-none focus:border-emerald-500"
                    />
                    {quotationForm.manualAdvanceOverride !== '' && quotationForm.manualAdvanceOverride !== undefined && (
                      <button
                        type="button"
                        onClick={() => setQuotationForm((prev: any) => ({ ...prev, manualAdvanceOverride: '' }))}
                        className="px-2 py-1 bg-white/10 text-[10px] text-blue-300 hover:text-white rounded-lg font-bold"
                      >
                        Clear
                      </button>
                    )}
                  </div>
                  {quotationForm.manualAdvanceOverride !== '' && quotationForm.manualAdvanceOverride !== undefined && (
                    <p className="text-[9px] text-emerald-400 font-semibold italic mt-1">Custom required deposit set to ₹{Number(quotationForm.manualAdvanceOverride || 0).toLocaleString('en-IN')} ({effectiveAdvPercent}%)</p>
                  )}
                </div>

                {/* Quick Payment Status Toggle Button */}
                {quotationForm.status !== 'advance_paid' && quotationForm.status !== 'confirmed' && quotationForm.status !== 'paid' && (
                  <button
                    type="button"
                    onClick={() => setQuotationForm((prev: any) => ({
                      ...prev,
                      status: 'advance_paid',
                      paymentMode: prev.paymentMode || 'Google Pay (GPay)',
                      advancePaid: prev.advancePaid !== undefined && prev.advancePaid > 0 ? prev.advancePaid : currentAdvance
                    }))}
                    className="w-full mt-1 py-1.5 px-3 bg-emerald-600/30 hover:bg-emerald-600/50 border border-emerald-500/40 text-emerald-300 rounded-xl text-[10px] font-black uppercase tracking-wider transition-all flex items-center justify-center gap-1.5"
                  >
                    <span>💳 Advance Payment Received? Click to Record Txn</span>
                  </button>
                )}
              </div>

              {/* ── SECTION D2: QUOTATION / BOOKING STATUS ── */}
              <div className="space-y-3 bg-white/5 p-3.5 rounded-2xl border border-white/10">
                <label className="text-[9px] font-black uppercase tracking-wider text-blue-200 block">
                  📌 Quotation Status
                </label>
                <select
                  value={quotationForm.status || 'draft'}
                  onChange={(e) => {
                    const st = e.target.value;
                    setQuotationForm((prev: any) => ({
                      ...prev,
                      status: st,
                      paymentMode: prev.paymentMode || 'Google Pay (GPay)',
                      advancePaid: prev.advancePaid !== undefined && prev.advancePaid > 0 ? prev.advancePaid : currentAdvance
                    }));
                  }}
                  className="w-full px-3 py-2 bg-slate-900 border border-white/15 rounded-xl text-xs font-bold text-white focus:outline-none focus:border-orange-500 cursor-pointer"
                >
                  <option value="draft">📝 Enquiry</option>
                  <option value="pending">📞 Follow Up</option>
                  <option value="enquiry">📥 Enquiry</option>
                  <option value="advance_paid">💳 Confirmed Booking</option>
                  <option value="sent">🚘 Confirmed Chauffeur Allocation</option>
                  <option value="confirmed">✅ Confirmed (Booking Confirmed PDF &amp; Green Theme)</option>
                  <option value="completed">🏆 Completed Tour</option>
                </select>

                {(quotationForm.status === 'confirmed' || quotationForm.status === 'paid' || quotationForm.status === 'advance_paid' || quotationForm.status === 'advance_received') && (
                  <div className="space-y-2.5 pt-2 border-t border-white/10">
                    <p className="text-[9px] font-black uppercase tracking-wider text-emerald-400 flex items-center gap-1">
                      💳 Advance Payment Receipt Details
                    </p>

                    <div className="space-y-1">
                      <label className="text-[9px] font-bold text-slate-300">Payment Method / Gateway:</label>
                      <select
                        value={quotationForm.paymentMode || 'Google Pay (GPay)'}
                        onChange={(e) => setQuotationForm((prev: any) => ({ ...prev, paymentMode: e.target.value }))}
                        className="w-full px-2.5 py-1.5 bg-slate-900 border border-white/15 rounded-lg text-xs font-bold text-white focus:outline-none focus:border-emerald-500"
                      >
                        <option value="Google Pay (GPay)">📱 Google Pay (GPay)</option>
                        <option value="PhonePe">📱 PhonePe</option>
                        <option value="Paytm">📱 Paytm</option>
                        <option value="UCO Bank Account">🏦 UCO Bank Account</option>
                        <option value="State Bank of India Account">🏦 State Bank of India Account</option>
                        <option value="Bank Transfer (NEFT/IMPS/RTGS)">🏦 Bank Transfer (NEFT/IMPS/RTGS)</option>
                        <option value="UPI / QR Code">📲 UPI / QR Code</option>
                        <option value="Cash">💵 Cash</option>
                        <option value="Other">💳 Other Mode</option>
                      </select>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div className="space-y-1">
                        <label className="text-[9px] font-bold text-slate-300">Advance Received (₹):</label>
                        <input
                          type="number"
                          value={quotationForm.advancePaid !== undefined && quotationForm.advancePaid !== null ? quotationForm.advancePaid : currentAdvance}
                          onChange={(e) => setQuotationForm((prev: any) => ({ ...prev, advancePaid: Number(e.target.value) }))}
                          placeholder="e.g. 9450"
                          className="w-full px-2.5 py-1.5 bg-slate-900 border border-white/15 rounded-lg text-xs font-bold text-emerald-400 focus:outline-none focus:border-emerald-500"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[9px] font-bold text-slate-300">Txn / UTR Ref No.:</label>
                        <input
                          type="text"
                          value={quotationForm.paymentRef || ''}
                          onChange={(e) => setQuotationForm((prev: any) => ({ ...prev, paymentRef: e.target.value }))}
                          placeholder="e.g. UTR3294829"
                          className="w-full px-2.5 py-1.5 bg-slate-900 border border-white/15 rounded-lg text-xs font-medium text-white focus:outline-none focus:border-emerald-500"
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* ── SECTION E: LIVE CALCULATIONS BREAKDOWN ── */}
              <div className="space-y-2.5 pt-2 border-t border-white/10">
                <div className="flex justify-between text-xs text-blue-200">
                  <span>Subtotal Amount:</span>
                  <span className="font-bold text-white">₹{currentSub.toLocaleString('en-IN')}</span>
                </div>

                {finalDiscountAmount > 0 && (
                  <div className="flex justify-between text-xs text-emerald-400">
                    <span>Discount Applied:</span>
                    <span className="font-bold">-₹{finalDiscountAmount.toLocaleString('en-IN')}</span>
                  </div>
                )}

                <div className="flex justify-between text-xs text-blue-300">
                  <span>CGST ({(liveGstRate / 2)}%):</span>
                  <span>₹{currentCgst.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between text-xs text-blue-300">
                  <span>SGST ({(liveGstRate / 2)}%):</span>
                  <span>₹{currentSgst.toLocaleString('en-IN')}</span>
                </div>

                {/* Quick Price Rounding Helper Buttons */}
                <div className="flex items-center justify-between pt-1 text-[9px] text-blue-300">
                  <span>Round Total:</span>
                  <div className="flex gap-1">
                    <button
                      type="button"
                      onClick={() => {
                        const rounded = Math.round(currentTotal / 10) * 10;
                        setQuotationForm((prev: any) => ({ ...prev, manualSubtotalOverride: String(rounded - currentTaxTotal + finalDiscountAmount) }));
                      }}
                      className="px-1.5 py-0.5 bg-white/10 hover:bg-white/20 text-white rounded text-[8.5px] font-bold"
                    >
                      Nearest 10
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const rounded = Math.round(currentTotal / 100) * 100;
                        setQuotationForm((prev: any) => ({ ...prev, manualSubtotalOverride: String(rounded - currentTaxTotal + finalDiscountAmount) }));
                      }}
                      className="px-1.5 py-0.5 bg-white/10 hover:bg-white/20 text-white rounded text-[8.5px] font-bold"
                    >
                      Nearest 100
                    </button>
                  </div>
                </div>

                <div className="h-px bg-white/10 my-2"></div>

                <div className="flex justify-between items-baseline">
                  <span className="text-xs font-black text-orange-400 uppercase tracking-wider">Grand Total:</span>
                  <span className="text-xl font-black text-white">₹{currentTotal.toLocaleString('en-IN')}</span>
                </div>

                {(() => {
                  const isPaymentVerified = quotationForm.status === 'confirmed' || quotationForm.status === 'paid' || quotationForm.status === 'advance_paid' || quotationForm.status === 'advance_received' || quotationForm.status === 'sent';
                  return (
                    <div className={`space-y-2.5 rounded-2xl p-3.5 shadow-md border-2 transition-all ${
                      isPaymentVerified
                        ? 'bg-gradient-to-r from-emerald-950/90 via-teal-950/90 to-slate-900 border-emerald-400/60'
                        : 'bg-gradient-to-r from-slate-900/90 via-indigo-950/90 to-slate-950 border-blue-400/30'
                    }`}>
                      <div className="flex justify-between items-center border-b border-white/10 pb-2">
                        <div>
                          <span className={`text-[10px] font-black uppercase tracking-wider block ${
                            isPaymentVerified ? 'text-emerald-300' : 'text-amber-300'
                          }`}>
                            {isPaymentVerified
                              ? '✅ Verified Advance Received:'
                              : (quotationForm.manualAdvanceOverride ? '📋 Minimum Advance Required to Book:' : `📋 Minimum ${advPercent}% Advance Deposit Terms:`)}
                          </span>
                          <span className="text-[8.5px] text-slate-400 font-medium">
                            {isPaymentVerified
                              ? (quotationForm.paymentMode ? `Received via ${quotationForm.paymentMode}${quotationForm.paymentRef ? ` (${quotationForm.paymentRef})` : ''}` : 'Payment Recorded')
                              : 'Deposit required from guest to confirm booking'}
                          </span>
                        </div>
                        <div className="text-right">
                          <span className={`text-base font-black ${isPaymentVerified ? 'text-emerald-300' : 'text-amber-200'}`}>
                            ₹{(isPaymentVerified && quotationForm.advancePaid ? quotationForm.advancePaid : currentAdvance).toLocaleString('en-IN')}
                          </span>
                          <span className={`text-[8px] font-black uppercase tracking-wider px-1.5 py-0.2 rounded block mt-0.5 ${
                            isPaymentVerified ? 'bg-emerald-500/30 text-emerald-200 border border-emerald-400/40' : 'bg-amber-500/20 text-amber-300 border border-amber-400/30'
                          }`}>
                            {isPaymentVerified ? '✓ Payment Received' : 'Proposal Terms'}
                          </span>
                        </div>
                      </div>

                      <div className="flex justify-between items-center text-xs pt-0.5">
                        <div className="flex items-center gap-1.5">
                          <span className="text-[10px] font-black text-blue-200 uppercase tracking-wider">
                            {isPaymentVerified ? '⚡ Net Remaining Balance Due at Pickup:' : '⚡ Estimated Balance Payable at Pickup:'}
                          </span>
                        </div>
                        <span className="font-mono font-black text-white text-base">
                          ₹{Math.max(0, currentTotal - (isPaymentVerified && quotationForm.advancePaid ? quotationForm.advancePaid : currentAdvance)).toLocaleString('en-IN')}
                        </span>
                      </div>
                    </div>
                  );
                })()}
              </div>

              {/* Action Buttons */}
              <div className="space-y-2 pt-2 border-t border-white/10">
                <button
                  type="button"
                  onClick={saveQuotation}
                  className="w-full py-3 bg-orange-500 text-white rounded-xl text-xs font-black uppercase tracking-wider hover:bg-orange-600 transition-all shadow-lg shadow-orange-500/20 flex items-center justify-center gap-1.5"
                >
                  <Check size={14} /> Save Quotation
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    setQuotationForm({ ...quotationForm, status: 'draft' });
                    setTimeout(saveQuotation, 100);
                  }}
                  className="w-full py-2.5 bg-white/10 text-white rounded-xl text-xs font-black uppercase tracking-wider hover:bg-white/20 border border-white/15 transition-all"
                >
                  Save as Draft
                </button>
                <button
                  type="button"
                  onClick={() => setShowQuotationWizard(false)}
                  className="w-full py-2 text-center text-xs text-blue-300 hover:text-white transition-colors"
                >
                  Discard &amp; Exit
                </button>
              </div>
            </div>

            {/* Quick Tips */}
            <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100 flex gap-2.5 items-start">
              <Info className="w-5 h-5 text-blue-950 shrink-0 mt-0.5" />
              <div className="text-[10px] text-gray-500 leading-relaxed">
                <p className="font-bold text-blue-950 uppercase tracking-wide mb-0.5">Quick Tip</p>
                Ensure itinerary counts align with the duration days. Setting correct GSTIN labels will format corporate tax credits in the final client invoice preview.
              </div>
            </div>
          </div>
        </div>

        {/* Fullscreen/Expanded Text Editor Modal for Mobile & Desk Comfort */}
        {fullscreenTextEdit.isOpen && (
          <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-[9999] flex items-center justify-center sm:p-4 p-0">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="bg-white w-full h-full sm:h-auto sm:max-h-[90vh] sm:rounded-3xl rounded-none overflow-hidden shadow-2xl border border-gray-150 flex flex-col sm:max-w-2xl"
            >
              {/* Header */}
              <div className="bg-slate-900 text-white p-5 flex items-center justify-between">
                <div>
                  <h4 className="font-black text-sm text-white">{fullscreenTextEdit.title}</h4>
                  <p className="text-[10px] text-blue-200 mt-0.5">Easy full-screen writing view for mobile convenience</p>
                </div>
                <button
                  type="button"
                  onClick={() => setFullscreenTextEdit(prev => ({ ...prev, isOpen: false }))}
                  className="p-1.5 hover:bg-white/10 text-white/70 hover:text-white rounded-lg transition-all"
                >
                  <X size={16} />
                </button>
              </div>

              {/* Textarea Area */}
              <div className="p-6 flex-1 flex flex-col space-y-4">
                <textarea
                  value={fullscreenTextEdit.value}
                  onChange={e => setFullscreenTextEdit(prev => ({ ...prev, value: e.target.value }))}
                  rows={8}
                  placeholder="Type here..."
                  className="w-full flex-1 p-4 rounded-2xl border border-gray-200 focus:outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20 text-sm font-semibold text-slate-805 shadow-inner resize-none bg-slate-50/50 leading-relaxed"
                />

                <div className="flex justify-between items-center text-[10px] text-gray-400 font-bold uppercase tracking-wider">
                  <span>Character count: {fullscreenTextEdit.value.length}</span>
                  <span>Use clear, concise travel terms</span>
                </div>
              </div>

              {/* Actions Footer */}
              <div className="bg-slate-50 p-4 border-t border-gray-100 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setFullscreenTextEdit(prev => ({ ...prev, isOpen: false }))}
                  className="px-4 py-2 border border-gray-250 text-gray-600 rounded-xl text-xs font-bold hover:bg-gray-100 transition-all"
                >
                  Discard
                </button>
                <button
                  type="button"
                  onClick={() => {
                    fullscreenTextEdit.onSave(fullscreenTextEdit.value);
                    setFullscreenTextEdit(prev => ({ ...prev, isOpen: false }));
                  }}
                  className="px-5 py-2 bg-orange-500 hover:bg-orange-600 text-white rounded-xl text-xs font-black transition-all shadow-md shadow-orange-500/20"
                >
                  Save &amp; Apply
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </div>
    );
  }

  {/* Day-Wise Data Popup Modal for Package Creation */ }
  {
    activePackageDayModal !== null && newPackageDays[activePackageDayModal] && (
      <div className="fixed inset-0 bg-slate-955/80 backdrop-blur-md z-[99999] flex items-center justify-center p-4 animate-fade-in">
        <motion.div
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="bg-slate-900 border border-white/20 rounded-3xl max-w-xl w-full p-6 shadow-2xl space-y-4 text-white max-h-[90vh] overflow-y-auto"
        >
          {/* Modal Header */}
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <div className="flex items-center gap-2.5">
              <span className="px-2.5 py-1 bg-gradient-to-r from-orange-500 to-amber-500 text-white font-black text-xs rounded-lg uppercase tracking-wider shadow-sm">
                DAY {newPackageDays[activePackageDayModal].day} POPUP
              </span>
              <div>
                <h3 className="text-sm font-extrabold text-white">Day {newPackageDays[activePackageDayModal].day} Itinerary & Details</h3>
                <p className="text-[10px] text-blue-200">Specify target location, timings, activities, hotel stay, and meals</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setActivePackageDayModal(null)}
              className="p-1.5 hover:bg-white/10 rounded-xl text-slate-400 hover:text-white transition-all text-xs font-bold"
            >
              ✕
            </button>
          </div>

          {/* Modal Inputs */}
          <div className="space-y-3.5 text-xs">
            <div>
              <label className="block text-[9px] font-black text-blue-200 uppercase tracking-widest mb-1">
                📍 Location for Day {newPackageDays[activePackageDayModal].day} <span className="text-orange-400">*</span>
              </label>
              <div className="space-y-1.5">
                <select
                  value={newPackageDays[activePackageDayModal].location}
                  onChange={(e) => {
                    const val = e.target.value;
                    setNewPackageDays(prev => {
                      const copy = [...prev];
                      copy[activePackageDayModal] = { ...copy[activePackageDayModal], location: val };
                      return copy;
                    });
                  }}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-white/15 text-xs font-bold bg-slate-950 text-white focus:outline-none focus:ring-2 focus:ring-orange-500/40 cursor-pointer"
                >
                  <option value="">-- Select Location / Circuit --</option>
                  {combinedLocations.map((loc) => (
                    <option key={loc} value={loc} className="bg-slate-950 text-white font-bold">{loc}</option>
                  ))}
                </select>
                <input
                  type="text"
                  placeholder="Or type custom location (e.g. Bhubaneswar to Puri via Dhauli & Konark)"
                  value={newPackageDays[activePackageDayModal].location}
                  onChange={(e) => {
                    const val = e.target.value;
                    setNewPackageDays(prev => {
                      const copy = [...prev];
                      copy[activePackageDayModal] = { ...copy[activePackageDayModal], location: val };
                      return copy;
                    });
                  }}
                  className="w-full px-3.5 py-2 rounded-xl border border-white/10 text-xs font-bold bg-white/5 text-white placeholder-white/30 focus:outline-none focus:ring-2 focus:ring-orange-500/30"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[9px] font-black text-blue-200 uppercase tracking-widest mb-1">
                  🕒 Pickup / Start Time
                </label>
                <input
                  type="text"
                  placeholder="e.g. 09:00 AM"
                  value={newPackageDays[activePackageDayModal].pickupTime}
                  onChange={(e) => {
                    const val = e.target.value;
                    setNewPackageDays(prev => {
                      const copy = [...prev];
                      copy[activePackageDayModal] = { ...copy[activePackageDayModal], pickupTime: val };
                      return copy;
                    });
                  }}
                  className="w-full px-3 py-2 rounded-xl border border-white/10 text-xs font-bold bg-white/5 text-white placeholder-white/30 focus:outline-none focus:ring-2 focus:ring-orange-500/30"
                />
              </div>
              <div>
                <label className="block text-[9px] font-black text-blue-200 uppercase tracking-widest mb-1">
                  🕒 Drop / Return Time
                </label>
                <input
                  type="text"
                  placeholder="e.g. 07:00 PM"
                  value={newPackageDays[activePackageDayModal].dropTime}
                  onChange={(e) => {
                    const val = e.target.value;
                    setNewPackageDays(prev => {
                      const copy = [...prev];
                      copy[activePackageDayModal] = { ...copy[activePackageDayModal], dropTime: val };
                      return copy;
                    });
                  }}
                  className="w-full px-3 py-2 rounded-xl border border-white/10 text-xs font-bold bg-white/5 text-white placeholder-white/30 focus:outline-none focus:ring-2 focus:ring-orange-500/30"
                />
              </div>
            </div>

            <div>
              <label className="block text-[9px] font-black text-blue-200 uppercase tracking-widest mb-1">
                Day Title / Summary
              </label>
              <input
                type="text"
                placeholder={`Day ${newPackageDays[activePackageDayModal].day}: Sightseeing & Tour`}
                value={newPackageDays[activePackageDayModal].title}
                onChange={(e) => {
                  const val = e.target.value;
                  setNewPackageDays(prev => {
                    const copy = [...prev];
                    copy[activePackageDayModal] = { ...copy[activePackageDayModal], title: val };
                    return copy;
                  });
                }}
                className="w-full px-3.5 py-2.5 rounded-xl border border-white/10 text-xs font-bold bg-white/5 text-white placeholder-white/30 focus:outline-none focus:ring-2 focus:ring-orange-500/30"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-[9px] font-black text-blue-200 uppercase tracking-widest">
                  Day Activity Details & Tour Itinerary
                </label>
                <button
                  type="button"
                  onClick={() => setFullscreenTextEdit({
                    isOpen: true,
                    title: `Edit Day ${newPackageDays[activePackageDayModal!].day} Details`,
                    value: newPackageDays[activePackageDayModal!].details,
                    onSave: (val) => setNewPackageDays(prev => {
                      const copy = [...prev];
                      copy[activePackageDayModal!] = { ...copy[activePackageDayModal!], details: val };
                      return copy;
                    })
                  })}
                  className="text-[9px] text-orange-400 hover:underline flex items-center gap-1 font-bold"
                >
                  <Maximize2 size={10} /> Fullscreen Editor
                </button>
              </div>
              <textarea
                rows={3}
                placeholder="Enter detailed day itinerary, attractions visited, boating, timing notes, etc..."
                value={newPackageDays[activePackageDayModal].details}
                onChange={(e) => {
                  const val = e.target.value;
                  setNewPackageDays(prev => {
                    const copy = [...prev];
                    copy[activePackageDayModal] = { ...copy[activePackageDayModal], details: val };
                    return copy;
                  });
                }}
                className="w-full px-3.5 py-2.5 rounded-xl border border-white/10 text-xs bg-white/5 text-white placeholder-white/30 focus:outline-none focus:ring-2 focus:ring-orange-500/30"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[9px] font-black text-blue-200 uppercase tracking-widest mb-1">
                  🏨 Stay / Hotel Info
                </label>
                <input
                  type="text"
                  placeholder="e.g. Standard Hotel / Puri Resort"
                  value={newPackageDays[activePackageDayModal].stay}
                  onChange={(e) => {
                    const val = e.target.value;
                    setNewPackageDays(prev => {
                      const copy = [...prev];
                      copy[activePackageDayModal] = { ...copy[activePackageDayModal], stay: val };
                      return copy;
                    });
                  }}
                  className="w-full px-3 py-2 rounded-xl border border-white/10 text-xs font-bold bg-white/5 text-white placeholder-white/30 focus:outline-none focus:ring-2 focus:ring-orange-500/30"
                />
              </div>
              <div>
                <label className="block text-[9px] font-black text-blue-200 uppercase tracking-widest mb-1">
                  🍽️ Meals Provided
                </label>
                <input
                  type="text"
                  placeholder="e.g. Breakfast & Dinner"
                  value={newPackageDays[activePackageDayModal].meals}
                  onChange={(e) => {
                    const val = e.target.value;
                    setNewPackageDays(prev => {
                      const copy = [...prev];
                      copy[activePackageDayModal] = { ...copy[activePackageDayModal], meals: val };
                      return copy;
                    });
                  }}
                  className="w-full px-3 py-2 rounded-xl border border-white/10 text-xs font-bold bg-white/5 text-white placeholder-white/30 focus:outline-none focus:ring-2 focus:ring-orange-500/30"
                />
              </div>
            </div>
          </div>

          {/* Modal Footer */}
          <div className="flex items-center justify-between border-t border-white/10 pt-3">
            <div className="flex items-center gap-2">
              {activePackageDayModal > 0 && (
                <button
                  type="button"
                  onClick={() => setActivePackageDayModal(activePackageDayModal - 1)}
                  className="px-3 py-1.5 bg-white/10 hover:bg-white/20 text-white rounded-xl text-[10px] font-bold transition-all"
                >
                  ← Day {activePackageDayModal}
                </button>
              )}
              {activePackageDayModal < newPackageDays.length - 1 && (
                <button
                  type="button"
                  onClick={() => setActivePackageDayModal(activePackageDayModal + 1)}
                  className="px-3 py-1.5 bg-white/10 hover:bg-white/20 text-white rounded-xl text-[10px] font-bold transition-all"
                >
                  Day {activePackageDayModal + 2} →
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={() => setActivePackageDayModal(null)}
              className="px-5 py-2 bg-orange-500 hover:bg-orange-600 text-white rounded-xl text-xs font-black transition-all shadow-md"
            >
              Save & Close Popup
            </button>
          </div>
        </motion.div>
      </div>
    )
  }

  // --- Role-Scoped & Representative-Scoped Dataset for Stats, Pills & Analytics ---
  const roleScopedQuotations = quotations.filter(q => {
    const rep = (q.representative || '').toLowerCase();
    const created = ((q as any).createdBy || '').toLowerCase();
    const userEmailLower = (user?.email || '').toLowerCase().trim();
    const userNameLower = (user?.name || '').toLowerCase().trim();
    if (isBalaram) {
      return rep.includes('balaram') || rep.includes('sidyanta') || rep.includes('panda') || rep.includes('sid') || created.includes('balaram');
    }
    if (isBandana) {
      return rep.includes('bandana') || rep.includes('sahoo') || created.includes('bandana');
    }
    if (isBijaylaxmi) {
      return rep.includes('bijaylaxmi') || created.includes('bijaylaxmi');
    }
    if (isSubAdmin) {
      return Boolean(
        (userEmailLower && (created === userEmailLower || created.includes(userEmailLower) || rep.includes(userEmailLower))) ||
        (userNameLower && (rep.includes(userNameLower) || created.includes(userNameLower)))
      );
    }
    return true;
  });

  const repScopedQuotations = roleScopedQuotations.filter(q => {
    if (typeFilter !== 'all' && q.quotationType !== typeFilter) return false;
    if (clientFilter !== 'all') {
      const cat = (q as any).clientCategory || 'Normal Customer';
      if (cat !== clientFilter) return false;
    }
    if (!isSubAdmin && repFilter !== 'all') {
      const rep = (q.representative || '').toLowerCase();
      const created = ((q as any).createdBy || '').toLowerCase();
      if (repFilter === 'balaram') {
        return rep.includes('balaram') || rep.includes('sidyanta') || rep.includes('panda') || rep.includes('sid') || created.includes('balaram');
      } else if (repFilter === 'bandana') {
        return rep.includes('bandana') || rep.includes('sahoo') || created.includes('bandana');
      } else if (repFilter === 'bijaylaxmi') {
        return rep.includes('bijaylaxmi') || created.includes('bijaylaxmi');
      } else if (repFilter === 'admin') {
        const isSub = rep.includes('balaram') || rep.includes('bandana') || rep.includes('bijaylaxmi') || rep.includes('sidyanta') || rep.includes('sahoo') || created.includes('balaram') || created.includes('bandana') || created.includes('bijaylaxmi');
        return !isSub;
      } else {
        const target = repFilter.toLowerCase();
        return rep.includes(target) || created.includes(target);
      }
    }
    return true;
  });

  // Dynamic extra representatives discovered from quotations
  const extraRepNames = Array.from(new Set(
    roleScopedQuotations
      .map(q => (q.representative || '').trim())
      .filter(name => {
        if (!name) return false;
        const l = name.toLowerCase();
        return !l.includes('balaram') && !l.includes('sidyanta') && !l.includes('bandana') && !l.includes('sahoo') && !l.includes('bijaylaxmi') && !l.includes('main admin') && !l.includes('admin');
      })
  ));

  // --- Revenue & Financial Breakdown Metrics (Live Scoped) ---
  const totalRevenuePipeline = repScopedQuotations.reduce((acc, q) => acc + calcQuotationRates(q).total, 0);

  const confirmedQuotations = repScopedQuotations.filter(q => 
    q.status === 'confirmed' || q.status === 'paid' || q.status === 'advance_paid' || q.status === 'advance_received' || q.status === 'sent' || q.status === 'completed'
  );
  const confirmedTotalValuation = confirmedQuotations.reduce((acc, q) => acc + calcQuotationRates(q).total, 0);

  const totalAdvanceCollected = repScopedQuotations.reduce((acc, q) => {
    const { total } = calcQuotationRates(q);
    const isPaid = q.status === 'confirmed' || q.status === 'paid' || q.status === 'advance_paid' || q.status === 'advance_received' || q.status === 'sent' || q.status === 'completed' || (q.advancePaid && q.advancePaid > 0);
    if (!isPaid) return acc;
    const calcAdv = q.manualAdvanceOverride !== undefined && q.manualAdvanceOverride !== null && q.manualAdvanceOverride !== '' ? Number(q.manualAdvanceOverride) : Math.round(total * ((q.advancePercent !== undefined ? q.advancePercent : 50) / 100));
    return acc + (q.advancePaid || calcAdv || 0);
  }, 0);

  const pendingQuotations = repScopedQuotations.filter(q => 
    q.status === 'draft' || q.status === 'enquiry' || q.status === 'pending' || q.status === 'pending_approval' || q.status === 'followup' || q.status === 'follow_up'
  );
  const pendingTotalValuation = pendingQuotations.reduce((acc, q) => acc + calcQuotationRates(q).total, 0);

  const netBalanceDue = Math.max(0, confirmedTotalValuation - totalAdvanceCollected);

  // Revenue percentages for analytics bar
  const advPct = totalRevenuePipeline > 0 ? Math.min(100, Math.round((totalAdvanceCollected / totalRevenuePipeline) * 100)) : 0;
  const confPct = totalRevenuePipeline > 0 ? Math.min(100, Math.round((confirmedTotalValuation / totalRevenuePipeline) * 100)) : 0;
  const pendPct = totalRevenuePipeline > 0 ? Math.min(100, Math.round((pendingTotalValuation / totalRevenuePipeline) * 100)) : 0;

  return (
    <div className="space-y-6">
      {/* Clean 4-Stat Cards Row (Exact Image 2 Style) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Blue - TOTAL QUOTES */}
        <div className="bg-[#f0f6ff] border border-blue-100/90 rounded-[1.75rem] p-6 shadow-2xs flex flex-col justify-center">
          <p className="text-3xl sm:text-4xl font-black text-[#1d50df] tracking-tight mb-2">
            {repScopedQuotations.length}
          </p>
          <p className="text-xs font-mono font-black uppercase tracking-wider text-[#4774e6]">
            TOTAL QUOTES
          </p>
        </div>

        {/* Card 2: Amber - ENQUIRY */}
        <div className="bg-[#fffdf0] border border-amber-100/90 rounded-[1.75rem] p-6 shadow-2xs flex flex-col justify-center">
          <p className="text-3xl sm:text-4xl font-black text-[#c45e00] tracking-tight mb-2">
            {pendingQuotations.length}
          </p>
          <p className="text-xs font-mono font-black uppercase tracking-wider text-[#b8731d]">
            ENQUIRY
          </p>
        </div>

        {/* Card 3: Green - CONFIRMED */}
        <div className="bg-[#f0fff7] border border-emerald-100/90 rounded-[1.75rem] p-6 shadow-2xs flex flex-col justify-center">
          <p className="text-3xl sm:text-4xl font-black text-[#059669] tracking-tight mb-2">
            {confirmedQuotations.length}
          </p>
          <p className="text-xs font-mono font-black uppercase tracking-wider text-[#059669]">
            CONFIRMED
          </p>
        </div>

        {/* Card 4: Peach/Orange - REVENUE */}
        <div className="bg-[#fff8f0] border border-orange-100/90 rounded-[1.75rem] p-6 shadow-2xs flex flex-col justify-center">
          <p className="text-3xl sm:text-4xl font-black text-[#e04500] tracking-tight mb-2">
            ₹{totalRevenuePipeline.toLocaleString('en-IN')}
          </p>
          <p className="text-xs font-mono font-black uppercase tracking-wider text-[#d95b28]">
            REVENUE
          </p>
        </div>
      </div>

      {/* Advanced Filter & Search Suite (100% Mobile Responsive & Advanced) */}
      <div className="bg-white rounded-3xl p-4 sm:p-5 shadow-sm border border-slate-200/80 space-y-4">
        {/* Row 1: Full-Width Search Input */}
        <div className="relative w-full">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" size={18} />
          <input
            type="text"
            placeholder="Search by Guest Name, Phone, Email, Agency Name, or Quotation ID (EN / CM)..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full pl-11 pr-10 py-3 rounded-2xl border border-slate-200 text-xs sm:text-sm font-semibold focus:outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20 bg-slate-50/50 hover:bg-white text-slate-900 shadow-2xs transition-all placeholder:text-slate-400"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch('')}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 bg-slate-200/60 hover:bg-slate-200 w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold transition-all"
            >
              ✕
            </button>
          )}
        </div>

        {/* Row 2: Responsive Filter Dropdowns & Action Buttons */}
        <div className="flex flex-col xl:flex-row items-stretch xl:items-center justify-between gap-3">
          {/* Select Dropdowns Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 flex-1">
            {/* Category / Type Selector */}
            <div className="relative">
              <select
                value={typeFilter}
                onChange={e => setTypeFilter(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-xs font-black text-slate-800 bg-slate-50 hover:bg-slate-100 focus:outline-none focus:border-orange-500 cursor-pointer appearance-none pr-8 transition-all"
              >
                <option value="all">🌐 All Categories</option>
                <option value="E-Tour">🌴 E-Tour (Packages)</option>
                <option value="E-Cab">🚗 E-Cab (Cab Only)</option>
              </select>
              <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" size={14} />
            </div>

            {/* Client Category Selector */}
            <div className="relative">
              <select
                value={clientFilter}
                onChange={e => setClientFilter(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-xs font-black text-slate-800 bg-slate-50 hover:bg-slate-100 focus:outline-none focus:border-orange-500 cursor-pointer appearance-none pr-8 transition-all"
              >
                <option value="all">👥 All Clients</option>
                <option value="Normal Customer">👤 Normal Customers</option>
                <option value="Travel Agency">🏢 Travel Agencies</option>
                <option value="Odisha Tour Travels">🌿 Odisha Tour Travels</option>
              </select>
              <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" size={14} />
            </div>

            {/* Representative Selector (Main Admin Filter Control) / Scoped Badge for Rep */}
            {!isSubAdmin ? (
              <div className="relative">
                <select
                  value={repFilter}
                  onChange={e => setRepFilter(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-amber-300 text-xs font-black text-slate-800 bg-amber-50 hover:bg-amber-100 focus:outline-none focus:border-orange-500 cursor-pointer appearance-none pr-8 transition-all shadow-2xs"
                >
                  <option value="all">👔 All Representatives ({roleScopedQuotations.length})</option>
                  <option value="balaram">🧑‍💼 Mr. Balaram Samantara</option>
                  <option value="bandana">👩‍💼 Ms. Bandana Sahoo</option>
                  <option value="bijaylaxmi">👩‍💼 Ms. Bijaylaxmi</option>
                  <option value="admin">👑 Main Admin</option>
                  {extraRepNames.map(repName => (
                    <option key={repName} value={repName}>👤 {repName}</option>
                  ))}
                </select>
                <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 text-amber-600 pointer-events-none" size={14} />
              </div>
            ) : (
              <div className="px-3 py-2.5 rounded-xl border border-indigo-200 bg-indigo-50 text-indigo-800 text-xs font-black flex items-center gap-1.5 truncate">
                <UserCheck size={14} className="shrink-0 text-indigo-600" />
                <span className="truncate">My Quotes: {user?.name || 'Representative'}</span>
              </div>
            )}

            {/* Sorting Selector */}
            <div className="relative">
              <select
                value={sortBy}
                onChange={e => setSortBy(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-xs font-black text-slate-800 bg-slate-50 hover:bg-slate-100 focus:outline-none focus:border-orange-500 cursor-pointer appearance-none pr-8 transition-all"
              >
                <option value="newest">🕒 Newest First</option>
                <option value="oldest">⌛ Oldest First</option>
                <option value="highest_amount">💎 Highest Amount</option>
                <option value="lowest_amount">🏷️ Lowest Amount</option>
              </select>
              <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" size={14} />
            </div>
          </div>

          {/* Action Buttons: Export CSV & Recycle Bin */}
          <div className="flex items-center gap-2 shrink-0">
            {/* Export CSV */}
            <button
              onClick={exportQuotationsCSV}
              className="flex-1 sm:flex-initial px-4 py-2.5 bg-slate-900 text-white rounded-xl text-xs font-black uppercase tracking-wider hover:bg-slate-800 transition-all shadow-xs flex items-center justify-center gap-1.5 shrink-0 active:scale-95 cursor-pointer"
              title="Export all quotations to CSV file"
            >
              <FileSpreadsheet size={15} /> Export CSV
            </button>

            {/* Recycle Bin / Soft Delete Trash Button */}
            <button
              type="button"
              onClick={() => setShowTrashModal(true)}
              className="flex-1 sm:flex-initial px-4 py-2.5 bg-gradient-to-r from-rose-600 to-red-600 hover:from-rose-700 hover:to-red-700 text-white rounded-xl text-xs font-black uppercase tracking-wider transition-all shadow-xs flex items-center justify-center gap-1.5 shrink-0 border border-rose-500/20 active:scale-95 cursor-pointer"
              title="View soft-deleted quotations in 7-day Recycle Bin"
            >
              <Trash2 size={15} />
              <span>Recycle Bin</span>
              {trashQuotations.length > 0 && (
                <span className="px-1.5 py-0.2 rounded-md text-[10px] font-extrabold bg-white text-rose-700 shadow-2xs">
                  {trashQuotations.length}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Row 3: Status Filter Pills (Touch Scroll Bar on Mobile) */}
        <div className="pt-3 border-t border-slate-100/80">
          <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none max-w-full">
            {[
              { id: 'all', label: 'All Quotations', count: repScopedQuotations.length, color: 'slate' },
              { id: 'draft', label: '📋 Enquiry', count: repScopedQuotations.filter(q => q.status === 'draft' || q.status === 'enquiry').length, color: 'amber' },
              { id: 'pending', label: '📞 Follow Up', count: repScopedQuotations.filter(q => q.status === 'pending' || q.status === 'pending_approval' || q.status === 'followup' || q.status === 'follow_up').length, color: 'orange' },
              { id: 'advance_paid', label: '💳 Confirmed Booking', count: repScopedQuotations.filter(q => q.status !== 'completed' && q.status !== 'cancelled' && q.status !== 'sent' && q.status !== 'chauffeur_allocated' && (q.status === 'advance_paid' || q.status === 'advance_received' || q.status === 'confirmed' || q.status === 'paid' || (q.advancePaid && q.advancePaid > 0))).length, color: 'teal' },
              { id: 'sent', label: '🚘 Confirmed & Chauffeur Allocated', count: repScopedQuotations.filter(q => q.status === 'sent' || q.status === 'chauffeur_allocated').length, color: 'indigo' },
              { id: 'completed', label: '✅ Completed', count: repScopedQuotations.filter(q => q.status === 'completed').length, color: 'emerald' },
              { id: 'cancelled', label: '❌ Cancelled', count: repScopedQuotations.filter(q => q.status === 'cancelled').length, color: 'rose' }
            ].map(tab => {
              const isActive = statusFilter === tab.id;
              let activeBg = 'bg-slate-900 text-white border-slate-900';
              if (tab.color === 'emerald') activeBg = 'bg-emerald-600 text-white border-emerald-600 shadow-xs';
              if (tab.color === 'indigo') activeBg = 'bg-indigo-600 text-white border-indigo-600 shadow-xs';
              if (tab.color === 'orange') activeBg = 'bg-orange-600 text-white border-orange-600 shadow-xs';
              if (tab.color === 'amber') activeBg = 'bg-amber-600 text-white border-amber-600 shadow-xs';
              if (tab.color === 'blue') activeBg = 'bg-blue-600 text-white border-blue-600 shadow-xs';
              if (tab.color === 'purple') activeBg = 'bg-purple-600 text-white border-purple-600 shadow-xs';
              if (tab.color === 'teal') activeBg = 'bg-teal-600 text-white border-teal-600 shadow-xs';
              if (tab.color === 'rose') activeBg = 'bg-rose-600 text-white border-rose-600 shadow-xs';

              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setStatusFilter(tab.id)}
                  className={`shrink-0 px-3.5 py-2 rounded-xl text-xs font-black transition-all border flex items-center gap-2 cursor-pointer ${
                    isActive
                      ? `${activeBg} ring-2 ring-slate-900/10 scale-102`
                      : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  <span>{tab.label}</span>
                  <span className={`px-1.5 py-0.2 rounded-md text-[10px] font-extrabold ${
                    isActive ? 'bg-white/20 text-white' : 'bg-slate-200/80 text-slate-700'
                  }`}>
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </div>

          {(statusFilter !== 'all' || typeFilter !== 'all' || clientFilter !== 'all' || (!isSubAdmin && repFilter !== 'all') || search || sortBy !== 'newest') && (
            <button
              type="button"
              onClick={() => {
                setStatusFilter('all');
                setTypeFilter('all');
                setClientFilter('all');
                setRepFilter('all');
                setSortBy('newest');
                setSearch('');
              }}
              className="text-[11px] font-extrabold text-orange-600 hover:text-orange-700 underline px-1"
            >
              Reset Filters
            </button>
          )}
        </div>
      </div>

      {/* Cards */}
      {filtered.length === 0 ? (
        <div className="bg-white rounded-3xl p-16 text-center shadow-lg border border-gray-100">
          <FileSpreadsheet className="w-14 h-14 text-gray-200 mx-auto mb-4" />
          <p className="text-lg font-bold text-gray-400">
            {search || statusFilter !== 'all' ? 'No quotations match your filter.' : 'No quotations yet'}
          </p>
          <p className="text-sm text-gray-400 mt-1">Click "New Quotation" to create one, or generate from any booking.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map(q => {
            const { sub, cgst, sgst, total, advance } = calcQuotationRates(q);
            const isConfirmed = q.status === 'confirmed' || q.status === 'paid';
            const displayId = (q.id || '').replace(/^EN-/i, isConfirmed ? 'CM-' : 'EN-');
            return (
              <div key={q.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 hover:shadow-md hover:border-orange-200 transition-all overflow-hidden animate-fade-in">
                <div className="flex flex-col lg:flex-row">
                  <div className={`w-full lg:w-1 shrink-0 ${
                    q.status === 'paid' ? 'bg-indigo-600' :
                    q.status === 'completed' ? 'bg-indigo-600' :
                    q.status === 'confirmed' ? 'bg-emerald-600' :
                    q.status === 'sent' ? 'bg-blue-500' :
                    q.status === 'draft' ? 'bg-amber-400' :
                    q.status === 'enquiry' ? 'bg-purple-500' :
                    q.status === 'pending' || q.status === 'pending_approval' ? 'bg-orange-500' :
                    q.status === 'cancelled' ? 'bg-rose-500' :
                    'bg-slate-400'
                  }`} />
                  <div className="p-5 flex-1 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap mb-1">
                        <span className="font-black text-blue-950 text-sm font-mono">{displayId}</span>
                        <span className={`px-2.5 py-0.5 rounded-full text-[9px] font-black uppercase border font-sans tracking-wide flex items-center gap-1 ${q.quotationType === 'E-Cab'
                            ? 'bg-slate-100 text-slate-800 border-slate-200'
                            : 'bg-orange-50 text-orange-700 border-orange-200'
                          }`}>
                          {q.quotationType === 'E-Cab' ? '🚗 E-Cab' : '🌴 E-Tour'}
                        </span>
                        {(() => {
                          const rep = (q.representative || '').toLowerCase();
                          const created = ((q as any).createdBy || '').toLowerCase();
                          const isBandanaRep = rep.includes('bandana') || rep.includes('sahoo') || created.includes('bandana');
                          const isBijaylaxmiRep = rep.includes('bijaylaxmi') || created.includes('bijaylaxmi');
                          const isBalaramRep = rep.includes('balaram') || rep.includes('sidyanta') || rep.includes('panda') || rep.includes('sid') || created.includes('balaram');
                          const repPhoto = isBandanaRep ? '/team/bandana.jpg' : isBijaylaxmiRep ? '/team/bijaylaxmi.jpg' : isBalaramRep ? '/team/balaram.png' : '/logo1.jpeg';
                          return (
                            <span className={`px-2.5 py-0.5 rounded-full text-[9px] font-black uppercase border font-sans tracking-wide flex items-center gap-1.5 shadow-2xs ${
                              isBandanaRep
                                ? 'bg-purple-50 text-purple-800 border-purple-200'
                                : isBijaylaxmiRep
                                ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                                : isBalaramRep
                                ? 'bg-blue-50 text-blue-800 border-blue-200'
                                : 'bg-amber-50 text-amber-800 border-amber-200'
                            }`}>
                              <img 
                                src={repPhoto} 
                                alt="" 
                                className="w-4 h-4 rounded-full object-cover ring-1 ring-black/10 shrink-0" 
                              />
                              {isBandanaRep ? '👩‍💼 Ms. Bandana Sahoo' : isBijaylaxmiRep ? '👩‍💼 Ms. Bijaylaxmi' : isBalaramRep ? '🧑‍💼 Mr. Balaram Samantara' : '👑 Main Admin'}
                            </span>
                          );
                        })()}
                        <select
                          value={q.status}
                          onChange={async (e) => {
                            const newStatus = e.target.value;
                            if (newStatus === 'confirmed' || newStatus === 'paid' || newStatus === 'advance_paid' || newStatus === 'advance_received' || newStatus === 'sent') {
                              openPaymentModal(q, total, newStatus);
                              return;
                            }
                            try {
                              const res = await fetch(`/api/admin/quotations/${q.id}`, {
                                method: 'PUT',
                                headers: {
                                  'Content-Type': 'application/json',
                                  'Authorization': `Bearer ${token}`
                                },
                                body: JSON.stringify({ status: newStatus })
                              });
                              if (res.ok) {
                                toast.success(`Quotation status updated to ${newStatus}`);
                                const nowIso = new Date().toISOString();
                                setQuotations(prev => prev.map(item => item.id === q.id ? { ...item, status: newStatus, updatedAt: nowIso } : item));
                              } else {
                                toast.error('Failed to update status');
                              }
                            } catch (err) {
                              console.error(err);
                              toast.error('Network error');
                            }
                          }}
                          className={`px-2 py-0.5 rounded-full text-[9px] font-black uppercase border cursor-pointer focus:outline-none ${
                            q.status === 'sent' || q.status === 'confirmed' || q.status === 'paid' ? 'bg-indigo-50 text-indigo-700 border-indigo-200' :
                            q.status === 'advance_paid' || q.status === 'advance_received' ? 'bg-teal-50 text-teal-700 border-teal-200 font-extrabold' :
                            q.status === 'completed' ? 'bg-indigo-50 text-indigo-700 border-indigo-200' :
                            q.status === 'pending' || q.status === 'pending_approval' ? 'bg-orange-50 text-orange-700 border-orange-200' :
                            q.status === 'draft' ? 'bg-amber-50 text-amber-700 border-amber-200' :
                            q.status === 'enquiry' ? 'bg-purple-50 text-purple-700 border-purple-200' :
                            q.status === 'cancelled' ? 'bg-rose-50 text-rose-700 border-rose-200' :
                            'bg-slate-50 text-slate-700 border-slate-200'
                          }`}
                        >
                          <option value="draft">📋 Enquiry</option>
                          <option value="pending">📞 Follow Up</option>
                          <option value="advance_paid">💳 Confirmed Booking</option>
                          <option value="sent">🚘 Confirmed &amp; Chauffeur Allocated</option>
                          <option value="completed">✅ Completed</option>
                          <option value="cancelled">❌ Cancelled</option>
                        </select>
                        {(() => {
                          const activeDriver = driversList.find((d: any) => d.id === q.driverId);
                          const driverName = q.driverName || activeDriver?.name;
                          const driverPhone = q.driverPhone || activeDriver?.phone;
                          const cabNo = (q as any).driverCabNo || activeDriver?.cabNo || activeDriver?.license || q.driverLicense;
                          const vehicleName = getQuotationVehicleNames(q.rates);

                          if (driverName || activeDriver) {
                            return (
                              <button
                                type="button"
                                onClick={() => {
                                  const isCustom = q.driverId === 'custom' || Boolean((q as any).customDriverName);
                                  setAssignDriverSelectedId(q.driverId && q.driverId !== 'custom' ? q.driverId : '');
                                  setDriverAllocationMode(isCustom ? 'custom' : 'fleet');
                                  setCustomDriverData({
                                    name: (q as any).customDriverName || q.driverName || '',
                                    phone: (q as any).customDriverPhone || q.driverPhone || '',
                                    vehicleModel: (q as any).customVehicleModel || (q as any).driverCabType || getQuotationVehicleNames(q.rates),
                                    vehicleNumber: (q as any).customVehicleNumber || (q as any).driverCabNo || '',
                                    saveToFleet: false
                                  });
                                  setAssignDriverModal({ isOpen: true, quotation: q });
                                }}
                                title="Click to view or update Chauffeur & Vehicle details"
                                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black bg-gradient-to-r from-emerald-50 to-teal-50 hover:from-emerald-100 hover:to-teal-100 text-emerald-900 border border-emerald-300 transition-all cursor-pointer shadow-2xs"
                              >
                                <span className="flex items-center gap-1 text-emerald-700">
                                  <UserCheck size={12} />
                                  <span>Chauffeur: <strong className="font-extrabold text-emerald-950">{driverName}</strong>{driverPhone ? ` (${driverPhone})` : ''}</span>
                                </span>
                                <span className="text-emerald-300 font-bold">•</span>
                                <span className="flex items-center gap-1 text-teal-800">
                                  <Car size={12} className="text-teal-600" />
                                  <span>Vehicle: <strong className="font-extrabold text-teal-950">{vehicleName}</strong>{cabNo ? ` [${cabNo}]` : ''}</span>
                                </span>
                              </button>
                            );
                          }

                          const isAllocationPending = q.status === 'sent' || q.status === 'confirmed';

                          return (
                            <button
                              type="button"
                              onClick={() => {
                                const isCustom = q.driverId === 'custom' || Boolean((q as any).customDriverName);
                                setAssignDriverSelectedId(q.driverId && q.driverId !== 'custom' ? q.driverId : '');
                                setDriverAllocationMode(isCustom ? 'custom' : 'fleet');
                                setCustomDriverData({
                                  name: (q as any).customDriverName || q.driverName || '',
                                  phone: (q as any).customDriverPhone || q.driverPhone || '',
                                  vehicleModel: (q as any).customVehicleModel || (q as any).driverCabType || getQuotationVehicleNames(q.rates),
                                  vehicleNumber: (q as any).customVehicleNumber || (q as any).driverCabNo || '',
                                  saveToFleet: false
                                });
                                setAssignDriverModal({ isOpen: true, quotation: q });
                              }}
                              title="Click to assign Chauffeur & Vehicle details"
                              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black transition-all cursor-pointer border shadow-2xs ${
                                isAllocationPending
                                  ? 'bg-amber-50 hover:bg-amber-100 text-amber-900 border-amber-300 ring-2 ring-amber-400/20'
                                  : 'bg-slate-50 hover:bg-slate-100 text-slate-600 border-slate-200'
                              }`}
                            >
                              <Car size={12} className={isAllocationPending ? 'text-amber-600' : 'text-slate-400'} />
                              <span>{isAllocationPending ? '⚠️ Pending Chauffeur & Vehicle Allocation (Click to Assign)' : 'No Chauffeur Assigned'}</span>
                            </button>
                          );
                        })()}
                        <span className="text-[9px] text-gray-400 ml-auto">
                          {new Date(q.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                        </span>
                      </div>
                      <div className="space-y-1.5 mt-2">
                        {/* Guest & Contact Info */}
                        <div className="flex items-center gap-2 flex-wrap text-xs">
                          <span className="font-black text-slate-900">{q.guestName}</span>
                          <span className="text-slate-300 font-bold">&mdash;</span>
                          <span className="font-mono text-slate-700 font-bold">{q.guestPhone}</span>
                          {q.guestEmail && (
                            <>
                              <span className="text-slate-300 font-bold">&bull;</span>
                              <span className="text-slate-400 text-[11px] truncate max-w-[220px]">{q.guestEmail}</span>
                            </>
                          )}
                          <span className="text-slate-300 font-bold">&bull;</span>
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-amber-50 border border-amber-200/90 text-[10px] font-bold text-amber-900 shadow-2xs" title="Official GST Billing & Accounts Email">
                            <Mail size={10} className="text-amber-600" />
                            <span className="text-amber-700 font-extrabold uppercase text-[9px]">GST Email:</span>
                            <span className="font-mono font-bold text-amber-950">acctheroyaljourney@gmail.com</span>
                          </span>
                        </div>

                        {/* Full Date Range (Pickup to Return) + Selected Vehicle + Pax Badges */}
                        <div className="flex items-center gap-2 flex-wrap pt-0.5">
                          {/* Full Date Range */}
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-orange-50 text-orange-900 border border-orange-200/80 font-mono text-[11px] font-black shadow-2xs">
                            <Calendar size={12} className="text-orange-600" />
                            <span>{formatQuotationDateRange(q.pickupDate, q.returnDate, q.durationDays)}</span>
                          </span>

                          {/* Selected Vehicle */}
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-blue-50 text-blue-900 border border-blue-200/80 text-[11px] font-black shadow-2xs">
                            <Car size={12} className="text-blue-600" />
                            <span>{getQuotationVehicleNames(q.rates)}</span>
                          </span>

                          {/* Pax Count & Duration */}
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-slate-100 text-slate-800 border border-slate-200 text-[11px] font-black">
                            <User size={12} className="text-slate-600" />
                            <span>
                              {q.durationDays}D &bull; {q.paxCount} Pax
                              {(q as any).childCount && (q as any).childCount > 0 ? ` (${(q as any).adultCount || (q.paxCount - (q as any).childCount)}A + ${(q as any).childCount}K)` : ''}
                            </span>
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center gap-3 mt-2 flex-wrap justify-between border-t border-slate-100 pt-2.5">
                        <div className="flex items-baseline gap-2 flex-wrap">
                          <span className="text-orange-700 font-black text-base">₹{total.toLocaleString('en-IN')}</span>
                          <span className="text-[10px] text-gray-400 font-bold hidden sm:inline">Sub ₹{sub.toLocaleString('en-IN')} + CGST ₹{cgst.toLocaleString('en-IN')} + SGST ₹{sgst.toLocaleString('en-IN')}</span>
                          <span className="text-[9px] font-black text-amber-900 bg-amber-100/80 border border-amber-300/80 px-2 py-0.5 rounded-md uppercase tracking-wider shadow-2xs" title="Official Accounts Email for GST Addition">
                            🏛️ GST Email: acctheroyaljourney@gmail.com
                          </span>
                        </div>

                        {(() => {
                          const isVerified = q.status === 'confirmed' || q.status === 'paid' || q.status === 'advance_paid' || q.status === 'advance_received' || q.status === 'sent';
                          const effectiveAdv = isVerified && q.advancePaid !== undefined && q.advancePaid > 0 ? q.advancePaid : advance;
                          const netBalance = Math.max(0, total - effectiveAdv);
                          return (
                            <div className="flex items-center gap-2 flex-wrap">
                              <button
                                type="button"
                                onClick={() => openPaymentModal(q, total)}
                                title={isVerified ? "Payment verified - Click to view/add installments or edit payment details" : "Click to record advance payment & verify"}
                                className={`font-bold text-xs flex items-center gap-1.5 px-2.5 py-1 rounded-xl border transition-all cursor-pointer shadow-2xs ${
                                  isVerified
                                    ? 'bg-emerald-50 hover:bg-emerald-100 text-emerald-900 border-emerald-300 ring-2 ring-emerald-500/10'
                                    : 'bg-amber-50/80 hover:bg-amber-100 text-amber-900 border-amber-300'
                                }`}
                              >
                                <span>{isVerified ? '✅ Adv Paid:' : '📋 Deposit Req:'}</span>
                                <span className="font-mono font-black text-slate-900">₹{effectiveAdv.toLocaleString('en-IN')}</span>
                                {(() => {
                                  let histCount = 0;
                                  try {
                                    if (q.paymentHistory) {
                                      const p = typeof q.paymentHistory === 'string' ? JSON.parse(q.paymentHistory) : q.paymentHistory;
                                      if (Array.isArray(p)) histCount = p.length;
                                    }
                                  } catch (e) {}
                                  return histCount > 1 ? (
                                    <span className="text-[8.5px] font-black text-emerald-900 bg-emerald-200/90 px-1.5 py-0.2 rounded-full border border-emerald-300">
                                      {histCount} Installments
                                    </span>
                                  ) : null;
                                })()}
                                {isVerified && q.paymentMode && (
                                  <span className="text-[8.5px] font-black text-slate-900 bg-amber-300 px-1.5 py-0.2 rounded border border-amber-400">
                                    via {q.paymentMode}
                                  </span>
                                )}
                                {!isVerified && (
                                  <span className="text-[8px] font-black text-amber-800 bg-amber-200/80 px-1.5 py-0.2 rounded uppercase">
                                    Terms
                                  </span>
                                )}
                              </button>

                              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-blue-50 text-blue-900 border border-blue-200 text-xs font-black shadow-2xs" title="Net balance due on pickup">
                                <span className="text-blue-800">{isVerified ? 'Net Balance Due:' : 'Est. Balance at Pickup:'}</span>
                                <span className="font-mono font-black text-blue-950">₹{netBalance.toLocaleString('en-IN')}</span>
                              </span>
                            </div>
                          );
                        })()}
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      {(q.status === 'confirmed' || q.status === 'paid' || q.status === 'sent' || q.status === 'completed') && (
                        <button
                          onClick={() => {
                            setAssignDriverSelectedId(q.driverId || '');
                            setAssignDriverModal({ isOpen: true, quotation: q });
                          }}
                          className="flex items-center gap-1 px-3 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-[10px] font-black uppercase transition-all font-sans shadow-md shadow-indigo-600/10"
                        >
                          <Car size={12} /> {q.driverId ? 'Chauffeur Dispatch' : 'Assign Chauffeur'}
                        </button>
                      )}
                      <button
                        onClick={() => openEditQuotation(q)}
                        className="flex items-center gap-1 px-3 py-2 border border-gray-200 rounded-xl text-[10px] font-black uppercase text-gray-600 hover:bg-gray-50 transition-all font-sans"
                      >
                        <Edit2 size={12} /> Edit
                      </button>
                      <button
                        onClick={() => cloneQuotation(q)}
                        className="flex items-center gap-1 px-3 py-2 border border-purple-200 rounded-xl text-[10px] font-black uppercase text-purple-700 hover:bg-purple-50 transition-all font-sans"
                      >
                        <Plus size={12} /> Clone
                      </button>
                      <a
                        href={`/admin/quotation-preview/${q.id}`}
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-center gap-1 px-3 py-2 border border-blue-200 rounded-xl text-[10px] font-black uppercase text-blue-700 hover:bg-blue-50 transition-all font-sans"
                      >
                        <Eye size={12} /> Preview
                      </a>
                      <button
                        onClick={() => sendGstQuotation(q.id)}
                        disabled={sendingGstQuotationId === q.id}
                        className={`flex items-center gap-1 px-3 py-2 rounded-xl text-[10px] font-black uppercase transition-all shadow-md active:scale-95 cursor-pointer font-sans disabled:opacity-60 ${
                          q.gstSent
                            ? 'bg-emerald-700 hover:bg-emerald-600 text-white border border-emerald-500 shadow-emerald-700/20'
                            : 'bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-700 hover:to-amber-800 text-white shadow-amber-600/20'
                        }`}
                        title={q.gstSent ? `Official GST email already dispatched to acctheroyaljourney@gmail.com! Click if you wish to resend.` : "Send Quotation directly to GST Accounts (acctheroyaljourney@gmail.com) for GST addition & invoice"}
                      >
                        {sendingGstQuotationId === q.id ? (
                          <div className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        ) : q.gstSent ? (
                          <CheckCircle size={12} className="text-emerald-200" />
                        ) : (
                          <Send size={12} className="text-amber-200" />
                        )}
                        {sendingGstQuotationId === q.id ? 'GST Sending…' : q.gstSent ? '✅ GST Sent' : 'GST Send'}
                      </button>
                      <button
                        onClick={() => sendQuotation(q.id)}
                        disabled={sendingQuotationId === q.id}
                        className="flex items-center gap-1 px-3 py-2 bg-green-600 text-white rounded-xl text-[10px] font-black uppercase hover:bg-green-700 transition-all disabled:opacity-60 font-sans"
                      >
                        {sendingQuotationId === q.id ? (
                          <div className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        ) : (
                          <Send size={12} />
                        )}
                        {sendingQuotationId === q.id ? 'Sending…' : 'Send'}
                      </button>
                      <button
                        onClick={() => deleteQuotation(q.id)}
                        className="p-2 hover:bg-red-50 text-red-400 rounded-xl transition-all"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Assign Driver / Chauffeur & Dispatch Modal */}
      {assignDriverModal.isOpen && assignDriverModal.quotation && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-[9999] flex items-center justify-center p-4">
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white rounded-3xl w-full max-w-xl overflow-hidden shadow-2xl border border-gray-150 flex flex-col max-h-[90vh]"
          >
            {/* Header */}
            <div className="bg-slate-900 text-white p-5 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-indigo-500/10 text-indigo-400 rounded-xl">
                  <Car size={18} />
                </div>
                <div>
                  <h4 className="font-black text-sm text-white">Chauffeur Allocation & Dispatch</h4>
                  <p className="text-[10px] text-blue-200 mt-0.5">Assign driver and share detailed itinerary via WhatsApp</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setAssignDriverModal({ isOpen: false, quotation: null })}
                className="p-1.5 hover:bg-white/10 text-white/70 hover:text-white rounded-lg transition-all"
              >
                <X size={16} />
              </button>
            </div>

            {/* Body */}
            <div className="p-6 overflow-y-auto space-y-5">

              {/* Quotation Info Summary */}
              <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100 space-y-1.5 text-xs">
                <div className="flex justify-between">
                  <span className="text-gray-400 font-bold uppercase tracking-wider text-[9px]">Quotation ID</span>
                  <span className="font-mono font-black text-blue-950">{assignDriverModal.quotation.id}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400 font-bold uppercase tracking-wider text-[9px]">Guest Details</span>
                  <span className="font-bold text-slate-800">{assignDriverModal.quotation.guestName} ({assignDriverModal.quotation.guestPhone})</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400 font-bold uppercase tracking-wider text-[9px]">Allocated Vehicle</span>
                  <span className="font-bold text-indigo-700">{getQuotationVehicleNames(assignDriverModal.quotation.rates)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400 font-bold uppercase tracking-wider text-[9px]">Pickup Location</span>
                  <span className="font-bold text-slate-800 truncate max-w-[250px]">{assignDriverModal.quotation.pickupAddress}</span>
                </div>
              </div>

              {/* Allocation Mode Tabs */}
              <div className="flex items-center gap-1.5 p-1 bg-slate-100 rounded-2xl border border-slate-200/80">
                <button
                  type="button"
                  onClick={() => setDriverAllocationMode('fleet')}
                  className={`flex-1 py-2 px-3 rounded-xl text-xs font-black transition-all flex items-center justify-center gap-1.5 ${
                    driverAllocationMode === 'fleet'
                      ? 'bg-slate-900 text-white shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Car size={13} />
                  <span>🚘 Fleet Directory</span>
                </button>

                <button
                  type="button"
                  onClick={() => setDriverAllocationMode('custom')}
                  className={`flex-1 py-2 px-3 rounded-xl text-xs font-black transition-all flex items-center justify-center gap-1.5 ${
                    driverAllocationMode === 'custom'
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <PlusCircle size={13} />
                  <span>➕ External Chauffeur</span>
                </button>
              </div>

              {/* Mode 1: Fleet Directory Select */}
              {driverAllocationMode === 'fleet' ? (
                <div className="space-y-1.5">
                  <div className="flex justify-between items-center">
                    <label className="block text-[10px] font-black text-gray-500 uppercase tracking-widest">Select Registered Fleet Chauffeur</label>
                    <span className="text-[10px] text-indigo-600 font-bold">{driversList.length} Drivers in Fleet</span>
                  </div>
                  <div className="relative">
                    <Car className="absolute left-3.5 top-1/2 -translate-y-1/2 text-indigo-500" size={14} />
                    <select
                      value={assignDriverSelectedId}
                      onChange={e => {
                        if (e.target.value === 'custom') {
                          setDriverAllocationMode('custom');
                        } else {
                          setAssignDriverSelectedId(e.target.value);
                        }
                      }}
                      className="w-full pl-10 pr-10 py-3 rounded-2xl border border-gray-200 text-xs focus:outline-none focus:border-indigo-500 font-bold bg-white text-slate-800 appearance-none cursor-pointer"
                    >
                      <option value="">-- Choose Chauffeur from Registered Fleet --</option>
                      {driversList.map((d: any) => (
                        <option key={d.id} value={d.id}>
                          {d.name} ({d.experience || 'Fleet'}) &bull; {d.phone} {d.cabNo ? `[${d.cabNo}]` : ''}
                        </option>
                      ))}
                      <option value="custom">➕ Assign External / Custom Chauffeur...</option>
                    </select>
                    <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-gray-500 text-xs">
                      ▼
                    </div>
                  </div>
                </div>
              ) : (
                /* Mode 2: External / Temporary Custom Chauffeur Form */
                <div className="space-y-3.5 bg-indigo-50/40 p-4 rounded-2xl border border-indigo-100">
                  <div className="flex items-center justify-between border-b border-indigo-100 pb-2">
                    <div>
                      <h5 className="font-black text-xs text-indigo-950 flex items-center gap-1.5">
                        <span>➕ External / Vendor Chauffeur</span>
                        <span className="text-[9px] bg-indigo-100 text-indigo-700 px-1.5 py-0.2 rounded font-black uppercase">Temporary</span>
                      </h5>
                      <p className="text-[9.5px] text-slate-500">Allocated directly to this trip without clogging main fleet database</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-[9.5px] font-black uppercase tracking-wider text-slate-600 block">Chauffeur Full Name *</label>
                      <input
                        type="text"
                        placeholder="e.g. Rajesh Kumar"
                        value={customDriverData.name}
                        onChange={e => setCustomDriverData(prev => ({ ...prev, name: e.target.value }))}
                        className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:border-indigo-500"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[9.5px] font-black uppercase tracking-wider text-slate-600 block">Contact Phone Number *</label>
                      <input
                        type="text"
                        placeholder="e.g. 9876543210"
                        value={customDriverData.phone}
                        onChange={e => setCustomDriverData(prev => ({ ...prev, phone: e.target.value }))}
                        className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:border-indigo-500 font-mono"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[9.5px] font-black uppercase tracking-wider text-slate-600 block">Assigned Vehicle Model</label>
                      <input
                        type="text"
                        placeholder="e.g. Toyota Innova Crysta"
                        value={customDriverData.vehicleModel}
                        onChange={e => setCustomDriverData(prev => ({ ...prev, vehicleModel: e.target.value }))}
                        className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:border-indigo-500"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[9.5px] font-black uppercase tracking-wider text-slate-600 block">Vehicle Plate / Registration No.</label>
                      <input
                        type="text"
                        placeholder="e.g. OD 02 AX 1234"
                        value={customDriverData.vehicleNumber}
                        onChange={e => setCustomDriverData(prev => ({ ...prev, vehicleNumber: e.target.value }))}
                        className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-bold text-emerald-700 font-mono uppercase focus:outline-none focus:border-indigo-500"
                      />
                    </div>
                  </div>

                  <div className="pt-1 flex items-center gap-2 border-t border-indigo-100/60">
                    <input
                      type="checkbox"
                      id="saveToFleet"
                      checked={customDriverData.saveToFleet}
                      onChange={e => setCustomDriverData(prev => ({ ...prev, saveToFleet: e.target.checked }))}
                      className="w-4 h-4 text-indigo-600 rounded border-gray-300 focus:ring-indigo-500 cursor-pointer"
                    />
                    <label htmlFor="saveToFleet" className="text-[10.5px] font-bold text-indigo-950 cursor-pointer">
                      Also save this chauffeur to Registered Fleet Directory for future bookings
                    </label>
                  </div>
                </div>
              )}

              {/* Show Assigned Driver Details & WhatsApp Dispatch Options */}
              {(() => {
                const registeredDriver = driversList.find((d: any) => d.id === assignDriverModal.quotation?.driverId);
                const isCustomAllocated = assignDriverModal.quotation?.driverId === 'custom' || Boolean(assignDriverModal.quotation?.customDriverName);
                const activeDriverName = assignDriverModal.quotation?.customDriverName || registeredDriver?.name;
                const activeDriverPhone = assignDriverModal.quotation?.customDriverPhone || registeredDriver?.phone;
                const activeCabNo = assignDriverModal.quotation?.customVehicleNumber || registeredDriver?.cabNo || registeredDriver?.license || 'N/A';
                const activeCabType = assignDriverModal.quotation?.customVehicleModel || registeredDriver?.cabType || getQuotationVehicleNames(assignDriverModal.quotation?.rates);

                return activeDriverName ? (
                  <div className="space-y-4 pt-3 border-t border-dashed border-gray-100">
                    <div className="flex items-center justify-between">
                      <h5 className="font-black text-blue-950 text-[10px] uppercase tracking-wider">Allocated Chauffeur &amp; Vehicle Summary</h5>
                      {isCustomAllocated && (
                        <span className="text-[9px] bg-amber-100 text-amber-800 border border-amber-300 px-2 py-0.5 rounded-full font-black uppercase">
                          External Chauffeur
                        </span>
                      )}
                    </div>
                    <div className="grid grid-cols-2 gap-3 bg-indigo-50/30 rounded-2xl p-4 border border-indigo-50 text-xs">
                      <div>
                        <span className="text-gray-400 block text-[9px] uppercase font-bold">Chauffeur Name</span>
                        <span className="font-extrabold text-slate-900">{activeDriverName}</span>
                      </div>
                      <div>
                        <span className="text-gray-400 block text-[9px] uppercase font-bold">Phone Number</span>
                        <span className="font-mono font-bold text-slate-800">{activeDriverPhone}</span>
                      </div>
                      <div>
                        <span className="text-gray-400 block text-[9px] uppercase font-bold">Vehicle Registration No</span>
                        <span className="font-mono font-black text-emerald-700 uppercase">{activeCabNo}</span>
                      </div>
                      <div>
                        <span className="text-gray-400 block text-[9px] uppercase font-bold">Vehicle Model / Type</span>
                        <span className="font-bold text-slate-800">{activeCabType}</span>
                      </div>
                    </div>

                    {/* WhatsApp Actions Section */}
                    <div className="space-y-3 pt-2">
                      <h5 className="font-black text-blue-950 text-[10px] uppercase tracking-wider">WhatsApp Dispatch Share</h5>
                      <div className="flex flex-col sm:flex-row gap-2.5">
                        <button
                          type="button"
                          onClick={() => sendDispatchWhatsApp('driver')}
                          className="flex-1 py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-black uppercase tracking-wider transition-all flex items-center justify-center gap-1.5 shadow-md shadow-emerald-600/10 active:scale-95"
                        >
                          💬 Send via WhatsApp
                        </button>
                        <button
                          type="button"
                          onClick={copyDispatchTextToClipboard}
                          className="py-3 px-4 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-black uppercase tracking-wider transition-all flex items-center justify-center gap-1.5 shadow-sm active:scale-95"
                          title="Copy full dispatch details to clipboard without opening WhatsApp"
                        >
                          📋 Copy Order Text
                        </button>
                      </div>

                      {/* Admin Share Block */}
                      <div className="space-y-1.5 pt-2">
                        <label className="block text-[9px] font-black text-gray-400 uppercase tracking-widest">Admin / Agency WhatsApp Number</label>
                        <div className="flex gap-2">
                          <input
                            type="text"
                            placeholder="e.g. 919876543210"
                            value={adminPhoneForShare}
                            onChange={e => setAdminPhoneForShare(e.target.value)}
                            className="flex-1 px-3.5 py-2.5 rounded-xl border border-gray-200 text-xs focus:outline-none focus:border-indigo-500 font-bold bg-white text-slate-800"
                          />
                          <button
                            type="button"
                            onClick={() => sendDispatchWhatsApp('admin')}
                            className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-black uppercase tracking-wider transition-all flex items-center gap-1.5 shrink-0"
                          >
                            💬 Send Copy
                          </button>
                        </div>
                        <p className="text-[9px] text-gray-400 font-semibold">Enter phone number with country code (e.g., 91 followed by 10 digits)</p>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="p-6 bg-slate-50 rounded-2xl border border-slate-100 text-center text-gray-400 text-xs font-bold">
                    No chauffeur has been saved to this quotation yet. Please select or enter a chauffeur and click "Save Allocation" below.
                  </div>
                );
              })()}

            </div>

            {/* Actions Footer */}
            <div className="bg-slate-50 p-4 border-t border-gray-100 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setAssignDriverModal({ isOpen: false, quotation: null })}
                className="px-4 py-2.5 border border-gray-250 text-gray-600 rounded-xl text-xs font-bold hover:bg-gray-100 transition-all"
              >
                Close
              </button>
              <button
                type="button"
                onClick={handleAssignDriver}
                className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-black transition-all shadow-md shadow-indigo-600/20"
              >
                Save Allocation
              </button>
            </div>
          </motion.div>
        </div>
      )}

      {/* Record Advance Payment & Multi-Installments Ledger Modal */}
      {confirmPaymentModal.isOpen && confirmPaymentModal.quotation && (() => {
        const q = confirmPaymentModal.quotation;
        const totalVal = confirmPaymentModal.totalVal || 0;
        const existingPaid = confirmPaymentModal.installments.reduce((acc, inst) => acc + (Number(inst.amount) || 0), 0);
        const currentBalance = Math.max(0, totalVal - existingPaid);
        const enteredNewAmt = Number(confirmPaymentModal.newAmount) || 0;
        const projectedTotalAdvance = existingPaid + enteredNewAmt;
        const projectedBalance = Math.max(0, totalVal - projectedTotalAdvance);

        const handleRemoveInstallment = (id: string) => {
          setConfirmPaymentModal(prev => ({
            ...prev,
            installments: prev.installments.filter(inst => inst.id !== id)
          }));
        };

        const handleAddInstallmentToList = () => {
          if (!confirmPaymentModal.newAmount || Number(confirmPaymentModal.newAmount) <= 0) {
            toast.error('Please enter a valid installment amount');
            return;
          }
          const newInst: PaymentInstallment = {
            id: `inst_${Date.now()}`,
            amount: Number(confirmPaymentModal.newAmount),
            mode: confirmPaymentModal.newMode,
            ref: confirmPaymentModal.newRef || 'Direct Transfer',
            date: confirmPaymentModal.newDate || new Date().toISOString().split('T')[0],
            note: confirmPaymentModal.newNote || `Installment #${confirmPaymentModal.installments.length + 1}`
          };
          setConfirmPaymentModal(prev => ({
            ...prev,
            installments: [...prev.installments, newInst],
            newAmount: '',
            newRef: '',
            newNote: `Installment #${prev.installments.length + 2}`
          }));
          toast.success(`Installment of ₹${newInst.amount.toLocaleString('en-IN')} added to list!`);
        };

        return (
          <div className="fixed inset-0 bg-slate-950/75 backdrop-blur-md z-[9999] flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="bg-white rounded-3xl w-full max-w-xl overflow-hidden shadow-2xl border border-gray-100 flex flex-col max-h-[92vh]"
            >
              {/* Modal Header */}
              <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white p-5 flex items-center justify-between border-b border-white/10 shrink-0">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 bg-emerald-500/20 text-emerald-400 rounded-2xl border border-emerald-500/30">
                    <CheckCircle size={22} />
                  </div>
                  <div>
                    <h4 className="font-black text-sm text-white">Record &amp; Manage Advance Payments</h4>
                    <p className="text-[11px] text-blue-200 mt-0.5 font-mono">
                      Quotation #{q.id} &bull; {q.guestName} ({q.guestPhone})
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setConfirmPaymentModal({
                    isOpen: false,
                    quotation: null,
                    totalVal: 0,
                    status: 'advance_paid',
                    installments: [],
                    newAmount: '',
                    newMode: 'Google Pay (GPay)',
                    newRef: '',
                    newDate: '',
                    newNote: ''
                  })}
                  className="p-2 hover:bg-white/10 text-white/70 hover:text-white rounded-xl transition-all"
                >
                  <X size={18} />
                </button>
              </div>

              {/* Modal Scrollable Body */}
              <div className="p-5 overflow-y-auto space-y-4">
                {/* 3 Metric Cards: Total Value, Advance Received, Outstanding Balance */}
                <div className="grid grid-cols-3 gap-2.5">
                  <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3 text-center">
                    <span className="text-[9px] font-black uppercase text-slate-500 tracking-wider block">Package Value</span>
                    <span className="text-sm font-black font-mono text-slate-900 mt-0.5 block">₹{totalVal.toLocaleString('en-IN')}</span>
                  </div>
                  <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-3 text-center">
                    <span className="text-[9px] font-black uppercase text-emerald-700 tracking-wider block">Advance Received</span>
                    <span className="text-sm font-black font-mono text-emerald-800 mt-0.5 block">₹{existingPaid.toLocaleString('en-IN')}</span>
                  </div>
                  <div className="bg-blue-50 border border-blue-200 rounded-2xl p-3 text-center">
                    <span className="text-[9px] font-black uppercase text-blue-700 tracking-wider block">Balance Due</span>
                    <span className="text-sm font-black font-mono text-blue-900 mt-0.5 block">₹{currentBalance.toLocaleString('en-IN')}</span>
                  </div>
                </div>

                {/* Existing Payment Installments History Ledger */}
                <div className="bg-slate-50 border border-slate-200/90 rounded-2xl p-3.5 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10.5px] font-black uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                      <span>📑</span> Recorded Advance Installments ({confirmPaymentModal.installments.length})
                    </span>
                    <span className="text-[10px] font-mono font-extrabold text-emerald-700">
                      Total: ₹{existingPaid.toLocaleString('en-IN')}
                    </span>
                  </div>

                  {confirmPaymentModal.installments.length === 0 ? (
                    <div className="py-3 text-center text-xs text-slate-400 font-medium">
                      No payments recorded yet. Enter the customer's first advance below.
                    </div>
                  ) : (
                    <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
                      {confirmPaymentModal.installments.map((inst, idx) => (
                        <div key={inst.id || idx} className="flex items-center justify-between bg-white border border-slate-200 rounded-xl p-2.5 text-xs shadow-2xs">
                          <div className="flex items-center gap-2 min-w-0">
                            <span className="w-5 h-5 rounded-full bg-emerald-600 text-white flex items-center justify-center text-[9px] font-black shrink-0">
                              #{idx + 1}
                            </span>
                            <div className="min-w-0">
                              <div className="flex items-center gap-1.5">
                                <span className="font-black text-slate-900 font-mono">₹{inst.amount.toLocaleString('en-IN')}</span>
                                <span className="text-[9px] font-extrabold px-1.5 py-0.5 rounded bg-amber-100 text-amber-900 uppercase">
                                  {inst.mode}
                                </span>
                              </div>
                              <p className="text-[10px] text-slate-500 truncate mt-0.5">
                                {inst.date} &bull; {inst.ref ? `Ref: ${inst.ref}` : 'No ref'} {inst.note ? `(${inst.note})` : ''}
                              </p>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleRemoveInstallment(inst.id)}
                            title="Remove this installment"
                            className="p-1.5 text-rose-500 hover:text-rose-700 hover:bg-rose-50 rounded-lg transition-all shrink-0 ml-2"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Form to Add New Installment */}
                <div className="border border-emerald-200 bg-emerald-50/40 rounded-2xl p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-black uppercase tracking-wider text-emerald-900 flex items-center gap-1.5">
                      <span>➕</span> Record New Payment / Installment
                    </span>
                    <span className="text-[9.5px] font-bold text-emerald-700">
                      e.g. ₹5,000 first, then ₹2,000 next
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-[10px] font-black uppercase text-gray-600 tracking-wider">Installment Amount (₹) *</label>
                      <input
                        type="number"
                        value={confirmPaymentModal.newAmount}
                        onChange={(e) => setConfirmPaymentModal(prev => ({ ...prev, newAmount: e.target.value === '' ? '' : Number(e.target.value) }))}
                        placeholder="e.g. 5000 or 2000"
                        className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs font-black text-emerald-700 font-mono focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-black uppercase text-gray-600 tracking-wider">Payment Method</label>
                      <select
                        value={confirmPaymentModal.newMode}
                        onChange={(e) => setConfirmPaymentModal(prev => ({ ...prev, newMode: e.target.value }))}
                        className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500 cursor-pointer"
                      >
                        <option value="Google Pay (GPay)">📱 Google Pay (GPay)</option>
                        <option value="PhonePe">📱 PhonePe</option>
                        <option value="Paytm">📱 Paytm</option>
                        <option value="UCO Bank Account">🏦 UCO Bank Account</option>
                        <option value="State Bank of India Account">🏦 State Bank of India Account</option>
                        <option value="Bank Transfer (NEFT/IMPS/RTGS)">🏦 Bank Transfer (NEFT/IMPS/RTGS)</option>
                        <option value="UPI / QR Code">📲 UPI / QR Code</option>
                        <option value="Cash">💵 Cash</option>
                        <option value="Other">💳 Other Mode</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-[10px] font-black uppercase text-gray-600 tracking-wider">Txn / UTR Reference No.</label>
                      <input
                        type="text"
                        value={confirmPaymentModal.newRef}
                        onChange={(e) => setConfirmPaymentModal(prev => ({ ...prev, newRef: e.target.value }))}
                        placeholder="e.g. UTR394829104"
                        className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs font-mono font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-black uppercase text-gray-600 tracking-wider">Payment Date</label>
                      <input
                        type="date"
                        value={confirmPaymentModal.newDate}
                        onChange={(e) => setConfirmPaymentModal(prev => ({ ...prev, newDate: e.target.value }))}
                        className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      />
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <div className="flex-1 space-y-1">
                      <label className="text-[10px] font-black uppercase text-gray-600 tracking-wider">Installment Note / Purpose</label>
                      <input
                        type="text"
                        value={confirmPaymentModal.newNote}
                        onChange={(e) => setConfirmPaymentModal(prev => ({ ...prev, newNote: e.target.value }))}
                        placeholder="e.g. 1st Advance / 2nd Part Payment"
                        className="w-full px-3 py-1.5 bg-white border border-slate-300 rounded-xl text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      />
                    </div>
                    {enteredNewAmt > 0 && (
                      <button
                        type="button"
                        onClick={handleAddInstallmentToList}
                        className="mt-5 px-3 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-black transition-all shrink-0 flex items-center gap-1 shadow-2xs"
                      >
                        <Plus size={14} /> Add to List
                      </button>
                    )}
                  </div>
                </div>

                {/* Live Real-time Dynamic Calculation Preview */}
                {enteredNewAmt > 0 && (
                  <div className="bg-amber-50 border border-amber-200 rounded-2xl p-3 text-xs space-y-1">
                    <div className="flex justify-between font-bold text-amber-950">
                      <span>Total Advance After This Payment:</span>
                      <span className="font-mono font-black text-emerald-800 text-sm">
                        ₹{existingPaid.toLocaleString('en-IN')} + ₹{enteredNewAmt.toLocaleString('en-IN')} = ₹{projectedTotalAdvance.toLocaleString('en-IN')}
                      </span>
                    </div>
                    <div className="flex justify-between font-bold text-amber-900 text-[11px]">
                      <span>Remaining Balance at Pickup:</span>
                      <span className="font-mono font-black text-blue-900">₹{projectedBalance.toLocaleString('en-IN')}</span>
                    </div>
                  </div>
                )}

                {/* Booking Status Dropdown */}
                <div className="space-y-1">
                  <label className="text-[10px] font-black uppercase text-gray-600 tracking-wider">Update Booking Status</label>
                  <select
                    value={confirmPaymentModal.status}
                    onChange={(e) => setConfirmPaymentModal(prev => ({ ...prev, status: e.target.value }))}
                    className="w-full px-3 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-xs font-black text-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 cursor-pointer"
                  >
                    <option value="advance_paid">💳 Advance Received &amp; Booking Confirmed</option>
                    <option value="confirmed">👑 Confirmed Booking</option>
                    <option value="sent">🚘 Confirmed &amp; Chauffeur Allocated</option>
                    <option value="completed">✅ Tour Completed</option>
                  </select>
                </div>
              </div>

              {/* Modal Footer */}
              <div className="p-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between gap-2 shrink-0">
                <div className="text-xs">
                  <span className="text-slate-500 font-medium">Projected Advance: </span>
                  <span className="font-black font-mono text-emerald-700">₹{projectedTotalAdvance.toLocaleString('en-IN')}</span>
                  <span className="text-slate-400 mx-1.5">&bull;</span>
                  <span className="text-slate-500 font-medium">Due: </span>
                  <span className="font-black font-mono text-blue-800">₹{projectedBalance.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setConfirmPaymentModal({
                      isOpen: false,
                      quotation: null,
                      totalVal: 0,
                      status: 'advance_paid',
                      installments: [],
                      newAmount: '',
                      newMode: 'Google Pay (GPay)',
                      newRef: '',
                      newDate: '',
                      newNote: ''
                    })}
                    className="px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-100 transition-all"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleSavePaymentAndConfirm}
                    className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black uppercase tracking-wider transition-all shadow-md shadow-emerald-600/20 flex items-center gap-1.5"
                  >
                    ✓ Save Payments &amp; Confirm (₹{projectedTotalAdvance.toLocaleString('en-IN')})
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        );
      })()}

      {/* ── Bulk Itinerary Parser Modal ── */}
      {showBulkItineraryModal && (
        <div className="fixed inset-0 z-[120] bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-3xl max-w-2xl w-full overflow-hidden shadow-2xl border border-gray-100 flex flex-col max-h-[90vh]"
          >
            {/* Modal Header */}
            <div className="bg-gradient-to-r from-blue-950 via-slate-900 to-indigo-950 p-5 text-white flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-blue-500/20 text-blue-400 rounded-2xl border border-blue-400/20">
                  <span className="text-xl">⚡</span>
                </div>
                <div>
                  <h3 className="font-black text-base text-white">Bulk Itinerary Text Parser</h3>
                  <p className="text-[11px] text-blue-200">Paste multi-day itinerary text (WhatsApp / Email / Word) to generate clean Day cards instantly</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowBulkItineraryModal(false)}
                className="p-1.5 text-white/50 hover:text-white hover:bg-white/10 rounded-xl transition-all"
              >
                <X size={18} />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-4 overflow-y-auto flex-1">
              <div className="p-3 bg-amber-50 border border-amber-200/80 rounded-2xl text-xs text-amber-900 space-y-1">
                <p className="font-black flex items-center gap-1.5">
                  💡 Expected Input Format Example:
                </p>
                <p className="font-mono text-[10px] bg-white/80 p-2 rounded-xl border border-amber-200 text-amber-950 leading-relaxed">
                  Day 1 - Arrival - Khurda - Konark - Puri (Overnight Stay at Puri)<br />
                  Our services start with your arrival at Khurda Railway Station...<br /><br />
                  Day 2 - Puri - Sakhigopal - Taratarini - Chilika (Overnight Stay at Bhubaneswar)<br />
                  Morning after breakfast, transfer to Sakhigopal temple...
                </p>
              </div>

              <div>
                <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1.5">
                  Paste Raw Itinerary Text Below:
                </label>
                <textarea
                  rows={9}
                  placeholder="Paste multi-day itinerary here..."
                  value={bulkItineraryText}
                  onChange={(e) => setBulkItineraryText(e.target.value)}
                  className="w-full px-4 py-3 rounded-2xl border border-gray-200 text-xs focus:outline-none focus:border-blue-500 font-mono bg-slate-50 text-slate-900 leading-relaxed resize-y"
                />
              </div>
            </div>

            {/* Modal Footer */}
            <div className="bg-slate-50 p-4 border-t border-gray-100 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowBulkItineraryModal(false)}
                className="px-4 py-2.5 border border-gray-250 text-gray-600 rounded-xl text-xs font-bold hover:bg-gray-100 transition-all"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleParseBulkItinerary}
                className="px-5 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-xl text-xs font-black transition-all shadow-md shadow-blue-600/20 flex items-center gap-1.5"
              >
                ✨ Parse &amp; Auto-Generate Days
              </button>
            </div>
          </motion.div>
        </div>
      )}

      {/* Gen AI Itinerary Modal (Full Package or Day-Wise) */}
      <AiItineraryModal
        isOpen={showAiItineraryModal}
        onClose={() => setShowAiItineraryModal(false)}
        pickupDatePart={pickupDatePart}
        currentDurationDays={quotationForm.durationDays || 3}
        initialMode={aiModalMode}
        initialDayNumber={aiModalTargetDayIndex}
        onApplyItinerary={handleApplyAiItinerary}
      />

      {/* Create New Hotel Preset Modal */}
      {showCreatePresetModal && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm z-[9999] flex items-center justify-center p-4">
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white rounded-3xl w-full max-w-2xl overflow-hidden shadow-2xl border border-gray-150 flex flex-col max-h-[90vh]"
          >
            {/* Header */}
            <div className="bg-slate-900 text-white p-5 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-emerald-500/20 text-emerald-300 rounded-xl">
                  <Building2 size={20} />
                </div>
                <div>
                  <h4 className="font-black text-sm text-white">Create New Hotel Preset</h4>
                  <p className="text-[10px] text-slate-400 mt-0.5">Save a new hotel with room categories, amenities &amp; plan rates into your database</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowCreatePresetModal(false)}
                className="p-1.5 text-white/60 hover:text-white hover:bg-white/10 rounded-xl transition-all"
              >
                <X size={18} />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-4 overflow-y-auto flex-1 text-slate-800">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-wider block mb-1">Hotel Name &amp; Location *</label>
                  <input
                    type="text"
                    placeholder="e.g. Hotel Toshali Sands, Puri Beach"
                    value={newPresetForm.hotelName || ''}
                    onChange={e => setNewPresetForm({ ...newPresetForm, hotelName: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-250 text-xs font-bold bg-slate-50 text-slate-900 focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-wider block mb-1">Star Category</label>
                  <select
                    value={newPresetForm.category || '3 Star Standard Hotel'}
                    onChange={e => setNewPresetForm({ ...newPresetForm, category: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl border border-gray-250 text-xs font-bold bg-slate-50 text-slate-900 focus:outline-none"
                  >
                    <option value="2 Star Budget Hotel">2 Star Budget Hotel</option>
                    <option value="3 Star Standard Hotel">3 Star Standard Hotel</option>
                    <option value="4 Star Deluxe Hotel">4 Star Deluxe Hotel</option>
                    <option value="5 Star Luxury Resort">5 Star Luxury Resort</option>
                    <option value="Boutique / Homestay">Boutique / Homestay</option>
                  </select>
                </div>
              </div>

              {/* 4 Meal Plan Nightly Prices */}
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-3">
                <div className="flex items-center justify-between">
                  <h5 className="text-xs font-black text-slate-900 uppercase tracking-wider">Meal Plan Nightly Prices (₹ / Night)</h5>
                  <span className="text-[10px] text-slate-500 font-bold">Set per-night room rate for each meal plan</span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div>
                    <label className="text-[9px] font-extrabold text-slate-600 uppercase tracking-wider block mb-1">EP (Room Only)</label>
                    <input
                      type="number"
                      min={0}
                      placeholder="2500"
                      value={newPresetForm.planPrices?.EP !== undefined ? newPresetForm.planPrices.EP : ''}
                      onChange={e => {
                        const val = Number(e.target.value);
                        setNewPresetForm({
                          ...newPresetForm,
                          planPrices: { ...newPresetForm.planPrices, EP: val }
                        });
                      }}
                      className="w-full px-3 py-2 rounded-xl border border-slate-250 text-xs font-black bg-white text-slate-900 focus:outline-none focus:border-indigo-500"
                    />
                  </div>

                  <div>
                    <label className="text-[9px] font-extrabold text-indigo-700 uppercase tracking-wider block mb-1">CP (+ Breakfast)</label>
                    <input
                      type="number"
                      min={0}
                      placeholder="3000"
                      value={newPresetForm.planPrices?.CP !== undefined ? newPresetForm.planPrices.CP : ''}
                      onChange={e => {
                        const val = Number(e.target.value);
                        setNewPresetForm({
                          ...newPresetForm,
                          pricePerNight: val,
                          planPrices: { ...newPresetForm.planPrices, CP: val }
                        });
                      }}
                      className="w-full px-3 py-2 rounded-xl border border-indigo-300 text-xs font-black bg-white text-indigo-950 focus:outline-none focus:border-indigo-500"
                    />
                  </div>

                  <div>
                    <label className="text-[9px] font-extrabold text-amber-700 uppercase tracking-wider block mb-1">MAP (+ Bkf &amp; Dnr)</label>
                    <input
                      type="number"
                      min={0}
                      placeholder="3800"
                      value={newPresetForm.planPrices?.MAP !== undefined ? newPresetForm.planPrices.MAP : ''}
                      onChange={e => {
                        const val = Number(e.target.value);
                        setNewPresetForm({
                          ...newPresetForm,
                          planPrices: { ...newPresetForm.planPrices, MAP: val }
                        });
                      }}
                      className="w-full px-3 py-2 rounded-xl border border-slate-250 text-xs font-black bg-white text-slate-900 focus:outline-none focus:border-indigo-500"
                    />
                  </div>

                  <div>
                    <label className="text-[9px] font-extrabold text-emerald-700 uppercase tracking-wider block mb-1">AP (All Meals)</label>
                    <input
                      type="number"
                      min={0}
                      placeholder="4500"
                      value={newPresetForm.planPrices?.AP !== undefined ? newPresetForm.planPrices.AP : ''}
                      onChange={e => {
                        const val = Number(e.target.value);
                        setNewPresetForm({
                          ...newPresetForm,
                          planPrices: { ...newPresetForm.planPrices, AP: val }
                        });
                      }}
                      className="w-full px-3 py-2 rounded-xl border border-slate-250 text-xs font-black bg-white text-slate-900 focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>
              </div>

              {/* Amenities Selection Chips */}
              <div>
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-wider block mb-1.5">Key Amenities</label>
                <div className="flex flex-wrap gap-2">
                  {['🏊 Swimming Pool', '📶 Free WiFi', '☕ Complimentary Breakfast', '🏋️ Fitness Gym', '🅿️ Free Parking', '🍸 Lounge Bar', '🏖️ Beachfront View', '🧖 Spa & Wellness'].map((am) => {
                    const currentArr = Array.isArray(newPresetForm.amenities) ? newPresetForm.amenities : [];
                    const isSelected = currentArr.includes(am);
                    return (
                      <button
                        key={am}
                        type="button"
                        onClick={() => {
                          const updated = isSelected ? currentArr.filter((a: string) => a !== am) : [...currentArr, am];
                          setNewPresetForm({ ...newPresetForm, amenities: updated });
                        }}
                        className={`px-3 py-1.5 rounded-xl text-xs font-extrabold transition-all border ${
                          isSelected
                            ? 'bg-indigo-950 text-white border-indigo-950 shadow-2xs'
                            : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                        }`}
                      >
                        {am}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="bg-slate-50 p-4 border-t border-gray-100 flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setShowCreatePresetModal(false)}
                className="px-4 py-2.5 border border-gray-250 text-gray-600 rounded-xl text-xs font-bold hover:bg-gray-100 transition-all"
              >
                Cancel
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    if (!newPresetForm.hotelName || !newPresetForm.hotelName.trim()) {
                      toast.error('Please enter a hotel name & location');
                      return;
                    }
                    saveFullHotelPreset(newPresetForm);
                    setShowCreatePresetModal(false);
                    setNewPresetForm({
                      hotelName: '',
                      category: '3 Star Standard Hotel',
                      amenities: ['🏊 Swimming Pool', '📶 Free WiFi', '☕ Complimentary Breakfast'],
                      details: '',
                      planPrices: { EP: 2500, CP: 3000, MAP: 3800, AP: 4500 },
                      mealPlan: 'CP',
                      pricePerNight: 3000,
                      roomType: 'Double Sharing'
                    });
                  }}
                  className="px-4 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-black transition-all shadow-xs flex items-center gap-1.5"
                >
                  Save to Database Only
                </button>

                <button
                  type="button"
                  onClick={() => {
                    if (!newPresetForm.hotelName || !newPresetForm.hotelName.trim()) {
                      toast.error('Please enter a hotel name & location');
                      return;
                    }
                    saveFullHotelPreset(newPresetForm);
                    addSavedPresetToQuotation(newPresetForm);
                    setShowCreatePresetModal(false);
                    setNewPresetForm({
                      hotelName: '',
                      category: '3 Star Standard Hotel',
                      amenities: ['🏊 Swimming Pool', '📶 Free WiFi', '☕ Complimentary Breakfast'],
                      details: '',
                      planPrices: { EP: 2500, CP: 3000, MAP: 3800, AP: 4500 },
                      mealPlan: 'CP',
                      pricePerNight: 3000,
                      roomType: 'Double Sharing'
                    });
                  }}
                  className="px-5 py-2.5 bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700 text-white rounded-xl text-xs font-black transition-all shadow-md shadow-indigo-600/20 flex items-center gap-1.5"
                >
                  <CheckCircle size={14} /> Save &amp; Add to Quotation
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}

      {/* RECYCLE BIN TRASH MODAL */}
      {showTrashModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="bg-white w-full max-w-4xl rounded-3xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[85vh]"
          >
            {/* Modal Header */}
            <div className="bg-gradient-to-r from-rose-950 via-slate-900 to-rose-950 px-6 py-5 flex items-center justify-between text-white border-b border-rose-800/30">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-rose-500/20 rounded-2xl border border-rose-500/30 text-rose-400">
                  <Trash2 size={20} />
                </div>
                <div>
                  <h3 className="font-extrabold text-lg text-white flex items-center gap-2">
                    <span>Recycle Bin &amp; Trash History</span>
                    <span className="text-[10px] font-black uppercase bg-rose-500/30 text-rose-300 px-2 py-0.5 rounded-md border border-rose-500/40">
                      7-Day Auto Purge Policy
                    </span>
                  </h3>
                  <p className="text-slate-300 text-xs mt-0.5">
                    Quotations deleted by Sub-Admins or Admins stay restorable for 7 days. After 7 days, they are automatically purged permanently.
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowTrashModal(false)}
                className="p-2 text-slate-400 hover:text-white hover:bg-white/10 rounded-xl transition-all cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            {/* Modal Content */}
            <div className="p-6 overflow-y-auto flex-1 space-y-4">
              {loadingTrash ? (
                <div className="py-12 text-center text-slate-400 font-bold text-xs">
                  Loading Recycle Bin items...
                </div>
              ) : trashQuotations.length === 0 ? (
                <div className="py-16 text-center space-y-3">
                  <div className="w-14 h-14 bg-rose-50 rounded-2xl flex items-center justify-center text-rose-400 mx-auto border border-rose-100">
                    <Trash2 size={24} />
                  </div>
                  <p className="text-slate-800 font-extrabold text-sm">Recycle Bin is Empty!</p>
                  <p className="text-slate-400 text-xs max-w-sm mx-auto">
                    No soft-deleted quotations found. Deleted quotations will stay restorable here for 7 days.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {trashQuotations.map((tQ: any) => {
                    const daysLeft = tQ.daysRemaining !== undefined ? tQ.daysRemaining : 7;
                    const isUrgent = daysLeft <= 2;

                    return (
                      <div 
                        key={tQ.id}
                        className="bg-slate-50 hover:bg-slate-100/80 rounded-2xl p-4 border border-slate-200/80 transition-all flex flex-col md:flex-row md:items-center justify-between gap-4"
                      >
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono font-black text-blue-950 text-xs px-2.5 py-0.5 bg-white rounded-lg border border-slate-200 shadow-2xs">
                              {tQ.id}
                            </span>
                            <span className="font-bold text-slate-900 text-xs">
                              {tQ.guestName}
                            </span>
                            <span className="text-[10px] text-slate-400 font-medium">
                              ({tQ.guestPhone})
                            </span>
                            {tQ.clientCategory === 'Travel Agency' && (tQ.agencyName || tQ.companyName) && (
                              <span className="text-[10px] font-bold bg-amber-100 text-amber-800 px-2 py-0.5 rounded-md border border-amber-200">
                                🏢 {tQ.agencyName || tQ.companyName}
                              </span>
                            )}
                          </div>
                          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-slate-500 font-medium pt-1">
                            <span>Deleted By: <strong className="text-slate-700">{tQ.deletedBy || 'Sub-Admin'}</strong></span>
                            <span>Date Deleted: {tQ.deletedAt ? new Date(tQ.deletedAt).toLocaleString('en-IN') : 'Recently'}</span>
                          </div>
                        </div>

                        {/* Actions & Countdown Badge */}
                        <div className="flex items-center gap-3 shrink-0">
                          <div className={`px-3 py-1.5 rounded-xl text-xs font-black flex items-center gap-1.5 border ${
                            isUrgent 
                              ? 'bg-rose-100 text-rose-700 border-rose-300 shadow-2xs animate-pulse' 
                              : 'bg-amber-50 text-amber-700 border-amber-200'
                          }`}>
                            <span>⏳</span>
                            <span>Auto-purges in {daysLeft} {daysLeft === 1 ? 'Day' : 'Days'}</span>
                          </div>

                          <button
                            onClick={() => handleRestoreQuotation(tQ.id)}
                            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-black transition-all flex items-center gap-1.5 shadow-xs cursor-pointer"
                            title="Restore quotation back to active list"
                          >
                            <RotateCw size={13} />
                            <span>Restore</span>
                          </button>

                          <button
                            onClick={() => handlePermanentDeleteQuotation(tQ.id)}
                            className="px-3 py-2 bg-rose-50 hover:bg-rose-100 text-rose-600 hover:text-rose-700 rounded-xl text-xs font-bold transition-all border border-rose-200 cursor-pointer"
                            title="Permanently remove quotation right now"
                          >
                            <span>Permanently Delete</span>
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="bg-slate-50 px-6 py-4 border-t border-slate-200/80 flex items-center justify-between">
              <span className="text-[11px] font-bold text-slate-400">
                Showing {trashQuotations.length} deleted quotation(s) in Recycle Bin
              </span>
              <button
                onClick={() => setShowTrashModal(false)}
                className="px-5 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition-all cursor-pointer"
              >
                Close Recycle Bin
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
};
