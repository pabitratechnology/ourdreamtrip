import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { motion } from 'framer-motion';

import { 
  Plus, X, Image as ImageIcon, CheckCircle, Mail, Phone, Building2
} from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import BlogEditor from '../components/BlogEditor';
import { toast, Toaster } from 'sonner';
import '../styles/admin-tw.css';

import { DashboardLayout } from './admin/DashboardLayout';
import { Overview } from './admin/Overview';
import { BookingsManager } from './admin/BookingsManager';
import { LeadsManager } from './admin/LeadsManager';
import { UsersManager } from './admin/UsersManager';
import { VehiclesManager } from './admin/VehiclesManager';
import { DriversManager } from './admin/DriversManager';
import { OffersManager } from './admin/OffersManager';
import { PackagesManager } from './admin/PackagesManager';
import { BlogsManager } from './admin/BlogsManager';
import { PricingManager } from './admin/PricingManager';
import { QuotationsManager } from './admin/QuotationsManager';
import { LocationsManager } from './admin/LocationsManager';
import { HotelsManager } from './admin/HotelsManager';
import { SubAdminProfile } from './admin/SubAdminProfile';
import { FreeTimeGame } from './admin/FreeTimeGame';
import { SalesAnalytics } from './admin/SalesAnalytics';
import { TotalOverview } from './admin/TotalOverview';
import { GrammarlyFloatingWidget } from '../components/GrammarlyFloatingWidget';
import { GrammarlyAssistant } from '../components/GrammarlyAssistant';

import { Booking, User, Vehicle, Driver, Offer, Blog, Package, PricingItem, QuotationItem, Location, Hotel } from './admin/types';

const DEFAULT_INCLUSIONS = [
  'All Transfer & sightseeing by Personalized AC Vehicle',
  'Fuel, Driver Allowance and Night Halt Charges',
  'Toll Tax and Parking charges',
  'Kilometer & Hour calculation starts from our rental location (Office to Office)'
];

const DEFAULT_EXCLUSIONS = [
  'Interstate Tax Charges (If Any)',
  'Any Airfare / Train Fare / Boating charges',
  'Monument Entrance Fees, Guide, personal expenses',
  'Kilometer & Hour calculation starts from our rental location (Office to Office)'
];

export default function AdminDashboard() {
  const { user, token, logout } = useAuth();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [offers, setOffers] = useState<Offer[]>([]);
  const [blogs, setBlogs] = useState<Blog[]>([]);
  const [packages, setPackages] = useState<Package[]>([]);
  const [pricing, setPricing] = useState<PricingItem[]>([]);
  const [locations, setLocations] = useState<Location[]>([]);
  const [hotels, setHotels] = useState<Hotel[]>([]);
  const [loading, setLoading] = useState(true);
  type AdminTab = 'overview' | 'bookings' | 'leads' | 'quotations' | 'users' | 'packages' | 'hotels' | 'locations' | 'vehicles' | 'drivers' | 'offers' | 'blogs' | 'pricing' | 'sales_analytics' | 'total_overview' | 'profile' | 'game';
  const VALID_TABS: AdminTab[] = ['overview','bookings','leads','quotations','users','packages','hotels','locations','vehicles','drivers','offers','blogs','pricing','sales_analytics','total_overview','profile','game'];

  const getTabFromHash = (): AdminTab => {
    const hash = window.location.hash.replace('#', '') as AdminTab;
    return VALID_TABS.includes(hash) ? hash : 'overview';
  };

  const [activeTab, setActiveTabState] = useState<AdminTab>(getTabFromHash);

  const setActiveTab = (tab: AdminTab) => {
    setActiveTabState(tab);
    window.location.hash = tab;
  };

  // Sync tab when browser back/forward changes the hash
  useEffect(() => {
    const onHashChange = () => {
      setActiveTabState(getTabFromHash());
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  // Quotation state
  const [quotations, setQuotations] = useState<QuotationItem[]>([]);
  const [showQuotationWizard, setShowQuotationWizard] = useState(false);
  const [wizardStep, setWizardStep] = useState(1);
  const [editingQuotation, setEditingQuotation] = useState<QuotationItem | null>(null);

  const [quotationForm, setQuotationForm] = useState<any>({
    packageTitle: '', itineraryDescription: '', kmLimit: '', extraKmRate: '', rentalLocationNote: '', guestName: '', guestPhone: '', guestEmail: '', gstin: '', companyName: '', address: '',
    paxCount: 2, adultCount: 2, childCount: 0, kidsNote: '', durationDays: 0, pickupDate: '', pickupAddress: '', returnDate: '', returnAddress: '',
    itinerary: [] as {date:string;title:string;pickupTime:string;dropTime:string;description:string}[],
    hotelDetails: [] as any[],
    inclusions: [...DEFAULT_INCLUSIONS],
    exclusions: [...DEFAULT_EXCLUSIONS],
    rates: [] as {cabName:string;qty:number;rate:number}[],
    gstRate: 5,
    discountType: 'none',
    discountValue: 0,
    discountReason: '',
    couponCode: '',
    manualSubtotalOverride: '',
    manualDiscountOverride: '',
    manualTaxOverride: '',
    manualAdvanceOverride: '',
    advancePercent: 50,
    paymentMode: 'Google Pay (GPay)',
    paymentRef: '',
    paymentDate: '',
    advancePaid: 0,
    representative: 'balaram',
    driverId: '',
    quotationType: 'E-Tour',
    clientCategory: 'Normal Customer',
    quotationBrand: 'Our Dream Trip',
    agencyName: '',
    agencyContactPerson: '',
    agencyPhone: '',
    agencyEmail: '',
    agencyGst: ''
  });
  const [showModal, setShowModal] = useState<string | null>(null);
  const [editingEntity, setEditingEntity] = useState<any>(null);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [blogForm, setBlogForm] = useState({ title: '', excerpt: '', author: '', image: '', content: '', slug: '' });
  const [editingBlogId, setEditingBlogId] = useState<string | null>(null);
  const [packageImageUrl, setPackageImageUrl] = useState('');
  const [driverImageUrl, setDriverImageUrl] = useState('');
  const [hotelImageUrl, setHotelImageUrl] = useState('');
  const [hotelAmenities, setHotelAmenities] = useState<string[]>([]);
  const [hotelVerified, setHotelVerified] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [blogPreviewMode, setBlogPreviewMode] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  // Package Advanced Editor states
  const [pkgItinerary, setPkgItinerary] = useState<any[]>([]);
  const [pkgInclusions, setPkgInclusions] = useState<string[]>([]);
  const [pkgExclusions, setPkgExclusions] = useState<string[]>([]);
  const [pkgPricing, setPkgPricing] = useState<any[]>([]);

  const safeParse = (str: any, fallback: any = []) => {
    if (!str) return fallback;
    if (typeof str === 'object') return str;
    try {
      return JSON.parse(str);
    } catch (e) {
      return fallback;
    }
  };

  useEffect(() => {
    if (showModal === 'packages') {
      if (editingEntity) {
        setPkgItinerary(safeParse(editingEntity.itinerary, [{ day: '1', title: '', details: '', stay: '', meals: '' }]));
        setPkgInclusions(safeParse(editingEntity.inclusions, ['']));
        setPkgExclusions(safeParse(editingEntity.exclusions, ['']));
        setPkgPricing(safeParse(editingEntity.pricing, [{ group: '2-4 Pax', price: '', label: 'Per Person' }]));
      } else {
        setPkgItinerary([{ day: '1', title: 'Arrival & Sightseeing', details: 'Meet & greet at arrival point, transfer to hotel and sightseeing.', stay: 'Hotel Stay', meals: 'Breakfast & Dinner' }]);
        setPkgInclusions(['Personalized AC Vehicle for transfers & sightseeing', 'Fuel, Driver Allowance, Toll Tax & Parking', 'Hotel Stay with Breakfast']);
        setPkgExclusions(['Airfare / Train fare', 'Monument entry fees & personal expenses', 'GST 5% Extra']);
        setPkgPricing([{ group: '2-4 Pax', price: '4500', label: 'Per Person' }]);
      }
    }
  }, [editingEntity, showModal]);


  const [selectedBookingDetail, setSelectedBookingDetail] = useState<Booking | null>(null);

  // Safely parse JSON serialized hotel details
  const parseHotelDetails = (detailsStr: string | undefined) => {
    if (!detailsStr) return null;
    try {
      return JSON.parse(detailsStr);
    } catch (e) {
      return null;
    }
  };

  // --- Helper: show toast messages (install react-hot-toast or replace with alert) ---
  const showToast = (msg: string, type: 'success' | 'error' = 'success') => {
    if (type === 'success') toast.success(msg);
    else toast.error(msg);
  };

  const notifySync = React.useCallback(() => {
    try {
      const bc = new BroadcastChannel('admin_data_sync');
      bc.postMessage({ type: 'REFRESH_ADMIN_DATA' });
      bc.close();
    } catch (e) {}
    try {
      localStorage.setItem('admin_sync_timestamp', Date.now().toString());
    } catch (e) {}
  }, []);

  // --- Fetch all data ---
  const fetchData = React.useCallback(async (isInitial = false) => {
    const activeToken = token || localStorage.getItem('auth_token');
    const activeUser = user || (localStorage.getItem('auth_user') ? JSON.parse(localStorage.getItem('auth_user')!) : null);

    if (!activeToken || (activeUser?.role !== 'admin' && activeUser?.role !== 'subadmin')) return;
    if (isInitial) setLoading(true);
    try {
      const [bookingsRes, usersRes, vehiclesRes, driversRes, offersRes, blogsRes, packagesRes, pricingRes, quotationsRes, locationsRes, hotelsRes] = await Promise.all([
        fetch('/api/admin/all-bookings', { headers: { 'Authorization': `Bearer ${activeToken}` } }),
        fetch('/api/admin/users', { headers: { 'Authorization': `Bearer ${activeToken}` } }),
        fetch('/api/admin/vehicles', { headers: { 'Authorization': `Bearer ${activeToken}` } }),
        fetch('/api/admin/drivers', { headers: { 'Authorization': `Bearer ${activeToken}` } }),
        fetch('/api/admin/offers', { headers: { 'Authorization': `Bearer ${activeToken}` } }),
        fetch('/api/blogs'),
        fetch('/api/admin/packages', { headers: { 'Authorization': `Bearer ${activeToken}` } }),
        fetch('/api/admin/pricing', { headers: { 'Authorization': `Bearer ${activeToken}` } }),
        fetch('/api/admin/quotations', { headers: { 'Authorization': `Bearer ${activeToken}` } }),
        fetch('/api/admin/locations', { headers: { 'Authorization': `Bearer ${activeToken}` } }),
        fetch('/api/admin/hotels', { headers: { 'Authorization': `Bearer ${activeToken}` } })
      ]);
      
      if (bookingsRes.ok) {
        const data = await bookingsRes.json();
        setBookings(Array.isArray(data) ? data : (data.bookings || []));
      } else if (isInitial) showToast('Failed to load bookings', 'error');
      
      if (usersRes.ok) { const d = await usersRes.json(); setUsers(Array.isArray(d) ? d : (d.users || [])); }
      if (vehiclesRes.ok) { const d = await vehiclesRes.json(); setVehicles(Array.isArray(d) ? d : (d.vehicles || [])); }
      if (driversRes.ok) { const d = await driversRes.json(); setDrivers(Array.isArray(d) ? d : (d.drivers || [])); }
      if (offersRes.ok) { const d = await offersRes.json(); setOffers(Array.isArray(d) ? d : (d.offers || [])); }
      if (blogsRes.ok) { const d = await blogsRes.json(); setBlogs(Array.isArray(d) ? d : (d.blogs || [])); }
      if (packagesRes.ok) { const d = await packagesRes.json(); setPackages(Array.isArray(d) ? d : (d.packages || [])); }
      if (pricingRes.ok) { const d = await pricingRes.json(); setPricing(Array.isArray(d) ? d : (d.pricing || [])); }
      if (quotationsRes.ok) { const d = await quotationsRes.json(); setQuotations(Array.isArray(d) ? d : (d.quotations || [])); }
      if (locationsRes.ok) { const d = await locationsRes.json(); setLocations(Array.isArray(d) ? d : (d.locations || [])); }
      if (hotelsRes.ok) { const d = await hotelsRes.json(); setHotels(Array.isArray(d) ? d : (d.hotels || [])); }
    } catch (err) {
      console.error('Fetch error:', err);
      if (isInitial) showToast('Network error', 'error');
    } finally {
      if (isInitial) setLoading(false);
    }
  }, [token, user]);

  useEffect(() => {
    const activeToken = token || localStorage.getItem('odt_admin_token') || localStorage.getItem('auth_token');
    const activeUser = user || (localStorage.getItem('auth_user') ? JSON.parse(localStorage.getItem('auth_user')!) : null);

    if (!activeToken || (activeUser?.role !== 'admin' && activeUser?.role !== 'subadmin' && activeUser?.role !== 'superadmin')) {
      logout();
      return;
    }

    fetchData(true);

    // 1. Listen for BroadcastChannel events (instant cross-tab sync in same origin)
    let bc: BroadcastChannel | null = null;
    try {
      bc = new BroadcastChannel('admin_data_sync');
      bc.onmessage = (event) => {
        if (event.data?.type === 'REFRESH_ADMIN_DATA') {
          fetchData(false);
        }
      };
    } catch (e) {}

    // 2. Listen for localStorage storage events (cross-window/cross-tab sync)
    const onStorage = (e: StorageEvent) => {
      if (e.key === 'admin_sync_timestamp') {
        fetchData(false);
      }
    };
    window.addEventListener('storage', onStorage);

    // 3. Listen for window focus & document visibility change
    const onFocusOrVisibility = () => {
      if (document.visibilityState === 'visible') {
        fetchData(false);
      }
    };
    window.addEventListener('focus', onFocusOrVisibility);
    document.addEventListener('visibilitychange', onFocusOrVisibility);

    return () => {
      if (bc) bc.close();
      window.removeEventListener('storage', onStorage);
      window.removeEventListener('focus', onFocusOrVisibility);
      document.removeEventListener('visibilitychange', onFocusOrVisibility);
    };
  }, [token, user, navigate, fetchData]);

  // --- Auto-trigger Quotation Edit from Query Parameter ---
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const editQuoteId = params.get('editQuote');
    if (editQuoteId && quotations.length > 0) {
      const q = quotations.find(item => item.id === editQuoteId);
      if (q) {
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

        setQuotationForm({
          bookingId: q.bookingId || '',
          packageTitle: title,
          itineraryDescription: fullItineraryText,
          kmLimit: (q as any).kmLimit || '',
          extraKmRate: (q as any).extraKmRate || '',
          rentalLocationNote: (q as any).rentalLocationNote || '',
          guestName: q.guestName,
          guestPhone: q.guestPhone,
          guestEmail: q.guestEmail,
          gstin: q.gstin || '',
          companyName: q.companyName || '',
          address: q.address || '',
          paxCount: q.paxCount,
          adultCount: (q as any).adultCount !== undefined ? (q as any).adultCount : q.paxCount,
          childCount: (q as any).childCount || 0,
          kidsNote: (q as any).kidsNote || '',
          durationDays: q.durationDays,
          pickupDate: q.pickupDate,
          pickupAddress: q.pickupAddress,
          returnDate: q.returnDate,
          returnAddress: q.returnAddress,
          itinerary: parsedItinerary,
          hotelDetails: safeParse(q.hotelDetails, []),
          inclusions: safeParse(q.inclusions, [...DEFAULT_INCLUSIONS]),
          exclusions: safeParse(q.exclusions, [...DEFAULT_EXCLUSIONS]),
          rates: safeParse(q.rates, []),
          gstRate: q.gstRate !== undefined ? q.gstRate : 5,
          discountType: q.discountType || 'none',
          discountValue: q.discountValue || 0,
          discountReason: q.discountReason || '',
          couponCode: q.couponCode || '',
          manualSubtotalOverride: q.manualSubtotalOverride !== undefined && q.manualSubtotalOverride !== null ? String(q.manualSubtotalOverride) : '',
          manualDiscountOverride: q.manualDiscountOverride !== undefined && q.manualDiscountOverride !== null ? String(q.manualDiscountOverride) : '',
          manualTaxOverride: q.manualTaxOverride !== undefined && q.manualTaxOverride !== null ? String(q.manualTaxOverride) : '',
          manualAdvanceOverride: q.manualAdvanceOverride !== undefined && q.manualAdvanceOverride !== null ? String(q.manualAdvanceOverride) : '',
          advancePercent: q.advancePercent !== undefined && q.advancePercent !== null ? Number(q.advancePercent) : 50,
          status: q.status || 'draft',
          advancePaid: q.advancePaid !== undefined && q.advancePaid !== null ? Number(q.advancePaid) : 0,
          paymentMode: q.paymentMode || 'Google Pay (GPay)',
          paymentRef: q.paymentRef || '',
          paymentDate: q.paymentDate || '',
          representative: q.representative || 'balaram',
          driverId: q.driverId || '',
          quotationType: q.quotationType || 'E-Tour',
          clientCategory: (q as any).clientCategory || 'Normal Customer',
          quotationBrand: (q as any).quotationBrand || 'Our Dream Trip',
          agencyName: (q as any).agencyName || '',
          agencyContactPerson: (q as any).agencyContactPerson || '',
          agencyPhone: (q as any).agencyPhone || '',
          agencyEmail: (q as any).agencyEmail || '',
          agencyGst: (q as any).agencyGst || ''
        });
        setEditingQuotation(q);
        setActiveTab('quotations');
        window.location.hash = 'quotations';
        setWizardStep(1);
        setShowQuotationWizard(true);
        // Clear the URL parameter without reloading
        navigate('/admin#quotations', { replace: true });
      }
    }
  }, [location.search, quotations, navigate]);

  // --- Update booking status (used in both bookings & leads tabs) ---
  const updateBookingStatus = async (id: string, status: string) => {
    try {
      const response = await fetch(`/api/admin/bookings/${id}`, {
        method: 'PATCH',
        headers: { 
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ status })
      });
      if (response.ok) {
        setBookings(bookings.map(b => b.id === id ? { ...b, status: status as any } : b));
        showToast(`Booking ${status}`, 'success');
        notifySync();
      } else throw new Error();
    } catch (err) {
      showToast('Update failed', 'error');
    }
  };

  // --- Generic CRUD for all entities ---
  const deleteEntity = async (type: string, id: string) => {
    if (!window.confirm(`Are you sure you want to delete this ${type}?`)) return;
    const activeToken = token || localStorage.getItem('auth_token');
    try {
      const pathType = type === 'pricing' ? 'pricing' : `${type}s`;
      const response = await fetch(`/api/admin/${pathType}/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${activeToken}` }
      });
      if (response.ok) {
        if (type === 'vehicle') setVehicles(vehicles.filter(v => v.id !== id));
        if (type === 'driver') setDrivers(drivers.filter(d => d.id !== id));
        if (type === 'offer') setOffers(offers.filter(o => o.id !== id));
        if (type === 'package') setPackages(packages.filter(p => p.id !== id));
        if (type === 'pricing') setPricing(pricing.filter(p => p.id !== id));
        if (type === 'user') setUsers(users.filter(u => u.id !== id));
        if (type === 'blog') setBlogs(blogs.filter(b => b.id !== id));
        if (type === 'hotel') setHotels(hotels.filter(h => h.id !== id));
        showToast(`${type.toUpperCase()} deleted successfully!`, 'success');
        notifySync();
        await fetchData(false);
      } else {
        const errData = await response.json().catch(() => ({}));
        showToast(`Failed to delete ${type}: ${errData.details || errData.error || 'Server error'}`, 'error');
      }
    } catch (err: any) {
      showToast(`Error deleting ${type}: ${err.message || 'Network error'}`, 'error');
    }
  };

  const handleCreate = async (type: string, data: any) => {
    try {
      const pathType = type === 'pricing' ? 'pricing' : `${type}s`;
      const url = editingEntity ? `/api/admin/${pathType}/${editingEntity.id}` : `/api/admin/${pathType}`;
      const method = editingEntity ? 'PUT' : 'POST';
      
      const response = await fetch(url, {
        method,
        headers: { 
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });
      if (response.ok) {
        const item = await response.json();
        if (editingEntity) {
          if (type === 'user') setUsers(users.map(u => u.id === editingEntity.id ? item : u));
          if (type === 'vehicle') setVehicles(vehicles.map(v => v.id === editingEntity.id ? item : v));
          if (type === 'driver') setDrivers(drivers.map(d => d.id === editingEntity.id ? item : d));
          if (type === 'offer') setOffers(offers.map(o => o.id === editingEntity.id ? item : o));
          if (type === 'package') setPackages(packages.map(p => p.id === editingEntity.id ? item : p));
          if (type === 'pricing') setPricing(pricing.map(p => p.id === editingEntity.id ? item : p));
          if (type === 'hotel') setHotels(hotels.map(h => h.id === editingEntity.id ? item : h));
        } else {
          if (type === 'user') setUsers([item, ...users]);
          if (type === 'vehicle') setVehicles([item, ...vehicles]);
          if (type === 'driver') setDrivers([item, ...drivers]);
          if (type === 'offer') setOffers([item, ...offers]);
          if (type === 'package') setPackages([item, ...packages]);
          if (type === 'pricing') setPricing([item, ...pricing]);
          if (type === 'hotel') setHotels([item, ...hotels]);
        }
        setShowModal(null);
        setEditingEntity(null);
        showToast(`${type.toUpperCase()} saved to server successfully!`, 'success');
        notifySync();
        await fetchData(false);
      } else {
        const errData = await response.json().catch(() => ({}));
        showToast(`Failed to save ${type}: ${errData.details || errData.error || 'Server error'}`, 'error');
      }
    } catch (err: any) {
      showToast(`Error saving ${type}: ${err.message || 'Network error'}`, 'error');
    }
  };

  // --- Locations handlers ---
  const handleAddLocation = async (name: string) => {
    try {
      const response = await fetch('/api/admin/locations', {
        method: 'POST',
        headers: { 
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ name })
      });
      if (response.ok) {
        const item = await response.json();
        setLocations(prev => [...prev, item]);
        showToast('Location added successfully');
        notifySync();
      } else {
        const err = await response.json();
        showToast(err.error || 'Failed to add location', 'error');
      }
    } catch (err) {
      showToast('Network error while adding location', 'error');
    }
  };

  const handleDeleteLocation = async (id: string) => {
    if (!window.confirm('Delete this location?')) return;
    try {
      const response = await fetch(`/api/admin/locations/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        setLocations(prev => prev.filter(loc => loc.id !== id));
        showToast('Location deleted');
        notifySync();
      } else {
        showToast('Failed to delete location', 'error');
      }
    } catch (err) {
      showToast('Network error while deleting location', 'error');
    }
  };

  // --- Blog image upload & CRUD ---
  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    const formData = new FormData();
    formData.append('image', file);

    try {
      const res = await fetch('/api/admin/upload', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` },
        body: formData
      });
      const data = await res.json();
      if (!res.ok || !data.url) {
        throw new Error(data.error || 'Upload failed');
      }
      setBlogForm(prev => ({ ...prev, image: data.url }));
      showToast('Blog featured image uploaded!');
    } catch (err: any) {
      showToast(err?.message || 'Image upload failed', 'error');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handlePackageImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    const formData = new FormData();
    formData.append('image', file);

    try {
      const res = await fetch('/api/admin/upload', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` },
        body: formData
      });
      const data = await res.json();
      if (data.url) {
        setPackageImageUrl(data.url);
        showToast('Package image uploaded');
      }
    } catch (err) {
      showToast('Upload failed', 'error');
    } finally {
      setUploading(false);
    }
  };
  const handleDriverImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    const formData = new FormData();
    formData.append('image', file);

    try {
      const res = await fetch('/api/admin/upload', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` },
        body: formData
      });
      const data = await res.json();
      if (data.url) {
        setDriverImageUrl(data.url);
        showToast('Driver image uploaded');
      }
    } catch (err) {
      showToast('Upload failed', 'error');
    } finally {
      setUploading(false);
    }
  };

  const handleHotelImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    const formData = new FormData();
    formData.append('image', file);

    try {
      const res = await fetch('/api/admin/upload', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` },
        body: formData
      });
      const data = await res.json();
      if (data.url) {
        setHotelImageUrl(data.url);
        showToast('Hotel image uploaded');
      }
    } catch (err) {
      showToast('Upload failed', 'error');
    } finally {
      setUploading(false);
    }
  };

  const openHotelsModal = (hotel?: any) => {
    if (hotel) {
      setEditingEntity(hotel);
      setHotelImageUrl(hotel.image || '');
      setHotelVerified(hotel.verified === undefined ? true : !!hotel.verified);
      setHotelAmenities(
        Array.isArray(hotel.amenities)
          ? hotel.amenities
          : (() => {
              try {
                return JSON.parse(hotel.amenities as string) || [];
              } catch {
                return [];
              }
            })()
      );
    } else {
      setEditingEntity(null);
      setHotelImageUrl('');
      setHotelVerified(true);
      setHotelAmenities(['WiFi', 'AC', 'Room Service']);
    }
    setShowModal('hotels');
  };


const saveBlog = async (e: React.FormEvent) => {
  e.preventDefault();
  
  const payload = {
    title: blogForm.title,
    excerpt: blogForm.excerpt,
    author: blogForm.author || "Admin",
    image: blogForm.image,
    coverImage: blogForm.image,
    content: blogForm.content,
    slug: blogForm.slug || "",
    date: new Date().toISOString().split('T')[0] // FIX: Add current date YYYY-MM-DD
  };

  try {
    const res = await fetch(editingBlogId ? `/api/admin/blogs/${editingBlogId}` : '/api/admin/blogs', {
      method: editingBlogId ? 'PUT' : 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}` 
      },
      body: JSON.stringify(payload)
    });
    
    if (res.ok) {
      showToast(editingBlogId ? 'Blog updated' : 'Blog published', 'success');
      // Update local state to show the new blog immediately
      const savedBlog = await res.json();
      if (editingBlogId) {
        setBlogs(blogs.map(b => b.id === editingBlogId ? savedBlog : b));
      } else {
        setBlogs([savedBlog, ...blogs]);
      }
      notifySync();
      closeBlogModal();
    } else {
      const errData = await res.json();
      showToast(errData.error || 'Failed to save blog', 'error');
    }
  } catch (err) {
    showToast('Network error while saving blog', 'error');
  }
};
  const openCreateBlog = () => {
    setBlogForm({ title: '', excerpt: '', author: '', image: '', content: '', slug: '' });
    setEditingBlogId(null);
    setBlogPreviewMode(false);
    setShowModal('blogs');
  };

  const openEditBlog = (blog: Blog) => {
    setBlogForm({
      title: blog.title,
      excerpt: blog.excerpt,
      author: blog.author,
      image: blog.image,
      content: blog.content,
      slug: (blog as any).slug || ''
    });
    setEditingBlogId(blog.id);
    setShowModal('blogs');
  };

  const closeBlogModal = () => {
    setShowModal(null);
    setEditingBlogId(null);
    setBlogForm({ title: '', excerpt: '', author: '', image: '', content: '', slug: '' });
    setBlogPreviewMode(false);
  };



  const fetchUserDetails = async (id: string) => {
    try {
      const activeToken = token || localStorage.getItem('auth_token');
      const response = await fetch(`/api/admin/users/${id}`, {
        headers: { 'Authorization': `Bearer ${activeToken}` }
      });
      if (response.ok) {
        setSelectedUser(await response.json());
      } else {
        const errData = await response.json().catch(() => ({}));
        showToast(errData.error || 'User not found in system', 'error');
        await fetchData(false);
      }
    } catch (err) {
      console.error('Failed to fetch user details', err);
      showToast('Network error fetching user details', 'error');
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  if (!user || (user.role !== 'admin' && user.role !== 'subadmin')) return null;

  // Booking count for quick stats
  const pendingCount = bookings.filter(b => b.status === 'pending').length;

  // ========== QUOTATION FUNCTIONS ==========
  const openQuotationWizard = (fromBooking?: Booking) => {
    const form = {
      bookingId: fromBooking?.id || '',
      guestName: fromBooking?.name || '',
      guestPhone: fromBooking?.phone || '',
      guestEmail: fromBooking?.email || '',
      gstin: '', companyName: '', address: '',
      paxCount: Number(fromBooking?.travelers) || 0,
      durationDays: 0,
      pickupDate: fromBooking?.date || '',
      pickupAddress: fromBooking?.destination || '',
      returnDate: '', returnAddress: '',
      itinerary: [] as any[],
      hotelDetails: [] as any[],
      inclusions: [...DEFAULT_INCLUSIONS],
      exclusions: [...DEFAULT_EXCLUSIONS],
      rates: [] as any[],
      gstRate: 5,
      discountType: 'none',
      discountValue: 0,
      discountReason: '',
      couponCode: '',
      manualSubtotalOverride: '',
      manualDiscountOverride: '',
      manualTaxOverride: '',
      manualAdvanceOverride: '',
      advancePercent: 50,
      status: 'draft',
      advancePaid: 0,
      paymentMode: 'Google Pay (GPay)',
      paymentRef: '',
      paymentDate: '',
      representative: user?.email === 'ourdreamtrip1@gmail.com' ? 'bandana' : user?.email === 'ourdreamtrip1@gmail.com' ? 'bijaylaxmi' : 'balaram',
      driverId: '',
      quotationType: 'E-Tour',
      clientCategory: 'Normal Customer',
      quotationBrand: 'Our Dream Trip',
      agencyName: '',
      agencyContactPerson: '',
      agencyPhone: '',
      agencyEmail: '',
      agencyGst: ''
    };
    setQuotationForm(form);
    setEditingQuotation(null);
    setWizardStep(1);
    setActiveTab('quotations');
    setShowQuotationWizard(true);
  };







  // Helper to get leads (guest bookings)
  const leads = bookings.filter(b => b.userId === null);



  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center gap-4">
        <div className="w-12 h-12 border-4 border-orange-600 border-t-transparent rounded-full animate-spin" />
        <p className="text-sm font-bold text-blue-950 uppercase tracking-widest animate-pulse">Loading dashboard...</p>
      </div>
    );
  }

  return (
    <React.Fragment>
      <DashboardLayout
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        pendingBookingsCount={pendingCount}
        handleLogout={handleLogout}
        onRefresh={fetchData}
      >
        <div className="space-y-8">
          <div className="flex items-center justify-between">
            <h1 className="text-3xl font-extrabold text-blue-950 capitalize">
              Manage {activeTab}
            </h1>
            <div className="flex gap-4">
              {activeTab === 'blogs' ? (
                <button 
                  onClick={openCreateBlog}
                  className="flex items-center gap-3 px-6 py-3 bg-orange-600 text-white rounded-2xl text-sm font-bold hover:bg-orange-700 transition-all shadow-lg shadow-orange-600/20"
                >
                  <Plus className="w-5 h-5" /> Write New Blog Post
                </button>
              ) : activeTab === 'quotations' ? (
                <button
                  onClick={() => openQuotationWizard()}
                  className="flex items-center gap-2 px-5 py-2.5 bg-orange-600 text-white rounded-xl text-sm font-bold hover:bg-orange-700 transition-colors shadow-lg shadow-orange-600/20"
                >
                  <Plus className="w-4 h-4" /> New Quotation
                </button>
              ) : activeTab === 'hotels' ? (
                <button
                  onClick={() => {
                    setHotelImageUrl('');
                    setEditingEntity(null);
                    setHotelAmenities(['WiFi', 'Pool', 'Restaurant', 'AC', 'Parking']);
                    setHotelVerified(true);
                    setShowModal('hotels');
                  }}
                  className="flex items-center gap-2 px-5 py-2.5 bg-orange-600 text-white rounded-xl text-sm font-bold hover:bg-orange-700 transition-colors shadow-lg shadow-orange-600/20"
                >
                  <Plus className="w-4 h-4" /> Add Hotel
                </button>
              ) : ['vehicles', 'drivers', 'offers', 'packages', 'pricing'].includes(activeTab) && (
                <button 
                  onClick={() => {
                    if (activeTab === 'packages') {
                      setPackageImageUrl('');
                      setEditingEntity(null);
                      setPkgItinerary([{ day: '1', title: 'Arrival & Sightseeing', details: '', stay: '', meals: '' }]);
                      setPkgInclusions(['AC Transportation', 'Hotel Accommodation', 'Daily Breakfast']);
                      setPkgExclusions(['Airfare/Trainfare', 'Entry Fees/Camera Fees', 'GST 5%']);
                      setPkgPricing([{ group: '2-4 Pax', price: '', label: 'Per Person' }]);
                    }
                    if (activeTab === 'drivers') {
                      setDriverImageUrl('');
                    }
                    setShowModal(activeTab);
                  }}
                  className="flex items-center gap-2 px-4 py-2 bg-orange-600 text-white rounded-xl text-sm font-bold hover:bg-orange-700 transition-colors"
                >
                  <Plus className="w-4 h-4" /> Add {activeTab === 'pricing' ? 'Price Chart Vehicle' : activeTab.slice(0, -1)}
                </button>
              )}
            </div>
          </div>

          {/* Tab Content Rendering */}
          {activeTab === 'overview' && (
            <Overview 
              bookings={bookings} 
              users={users} 
              pendingCount={pendingCount} 
            />
          )}
          {activeTab === 'bookings' && (
            <BookingsManager 
              bookings={bookings} 
              updateBookingStatus={updateBookingStatus} 
              openQuotationWizard={openQuotationWizard} 
              setSelectedBookingDetail={setSelectedBookingDetail} 
            />
          )}
          {activeTab === 'leads' && (
            <LeadsManager 
              leads={leads} 
              updateBookingStatus={updateBookingStatus} 
            />
          )}
          {activeTab === 'users' && (
            <UsersManager 
              users={users} 
              setEditingEntity={setEditingEntity} 
              setShowModal={setShowModal} 
              deleteEntity={deleteEntity} 
              onViewDetails={fetchUserDetails}
            />
          )}
          {activeTab === 'vehicles' && (
            <VehiclesManager 
              vehicles={vehicles} 
              setEditingEntity={setEditingEntity} 
              setShowModal={setShowModal} 
              deleteEntity={deleteEntity} 
            />
          )}
          {activeTab === 'drivers' && (
            <DriversManager 
              drivers={drivers} 
              setEditingEntity={setEditingEntity} 
              setDriverImageUrl={setDriverImageUrl}
              setShowModal={setShowModal} 
              deleteEntity={deleteEntity} 
            />
          )}
          {activeTab === 'offers' && (
            <OffersManager 
              offers={offers} 
              setEditingEntity={setEditingEntity} 
              setShowModal={setShowModal} 
              deleteEntity={deleteEntity} 
            />
          )}
          {activeTab === 'packages' && (
            <PackagesManager 
              packages={packages} 
              setEditingEntity={setEditingEntity} 
              setPackageImageUrl={setPackageImageUrl} 
              setShowModal={setShowModal} 
              deleteEntity={deleteEntity} 
              openAddModal={() => {
                setPackageImageUrl('');
                setEditingEntity(null);
                setPkgItinerary([{ day: '1', title: 'Arrival & Sightseeing', details: 'Meet & greet at arrival point, transfer to hotel and sightseeing.', stay: 'Hotel Stay', meals: 'Breakfast & Dinner' }]);
                setPkgInclusions(['Personalized AC Vehicle for transfers & sightseeing', 'Fuel, Driver Allowance, Toll Tax & Parking', 'Hotel Stay with Breakfast']);
                setPkgExclusions(['Airfare / Train fare', 'Monument entry fees & personal expenses', 'GST 5% Extra']);
                setPkgPricing([{ group: '2-4 Pax', price: '4500', label: 'Per Person' }]);
                setShowModal('packages');
              }}
            />
          )}
          {activeTab === 'blogs' && (
            <BlogsManager 
              blogs={blogs} 
              openEditBlog={openEditBlog} 
              deleteEntity={deleteEntity} 
            />
          )}
          {activeTab === 'pricing' && (
            <PricingManager 
              pricing={pricing} 
              setEditingEntity={setEditingEntity} 
              setShowModal={setShowModal} 
              deleteEntity={deleteEntity} 
              onSavePricing={(data) => handleCreate('pricing', data)}
            />
          )}
          {activeTab === 'quotations' && (
            <QuotationsManager 
              quotations={quotations} 
              token={token} 
              setQuotations={setQuotations} 
              showQuotationWizard={showQuotationWizard} 
              setShowQuotationWizard={setShowQuotationWizard} 
              wizardStep={wizardStep} 
              setWizardStep={setWizardStep} 
              editingQuotation={editingQuotation} 
              setEditingQuotation={setEditingQuotation} 
              quotationForm={quotationForm} 
              setQuotationForm={setQuotationForm} 
              hotels={hotels}
            />
          )}
          {activeTab === 'locations' && (
            <LocationsManager 
              locations={locations}
              onAddLocation={handleAddLocation}
              onDeleteLocation={handleDeleteLocation}
            />
          )}
          {activeTab === 'hotels' && (
            <HotelsManager
              hotels={hotels}
              onEditHotel={(hotel) => openHotelsModal(hotel)}
              deleteEntity={deleteEntity}
              openAddModal={() => openHotelsModal()}
            />
          )}
          {activeTab === 'profile' && <SubAdminProfile />}
          {activeTab === 'game' && <FreeTimeGame />}
          {activeTab === 'sales_analytics' && (
            <SalesAnalytics
              quotations={quotations}
              bookings={bookings}
              users={users}
            />
          )}
          {activeTab === 'total_overview' && (
            <TotalOverview
              quotations={quotations}
              bookings={bookings}
              users={users}
              vehicles={vehicles}
              drivers={drivers}
              hotels={hotels}
              locations={locations}
            />
          )}
        </div>
      </DashboardLayout>

      {/* Grammarly Floating AI Assistant Widget */}
      <GrammarlyFloatingWidget />

      {/* User Details Modal (unchanged) */}
      {selectedUser && (
        <div className="fixed inset-0 bg-blue-950/40 backdrop-blur-sm flex items-center justify-center z-[250] p-4">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-3xl shadow-2xl w-full max-w-2xl overflow-hidden"
          >
            <div className="bg-blue-950 p-8 text-white flex justify-between items-center">
              <div>
                <h2 className="text-2xl font-bold">{selectedUser.name}</h2>
                <p className="text-blue-200 text-sm">{selectedUser.email}</p>
              </div>
              <button onClick={() => setSelectedUser(null)} className="p-2 hover:bg-white/10 rounded-full">
                <X className="w-6 h-6" />
              </button>
            </div>
            <div className="p-8">
              <div className="grid grid-cols-2 gap-8 mb-8">
                <div><div className="text-[10px] uppercase text-gray-400 font-bold">Phone</div><div>{selectedUser.phone || 'Not provided'}</div></div>
                <div><div className="text-[10px] uppercase text-gray-400 font-bold">Role</div><div className="capitalize">{selectedUser.role}</div></div>
                <div className="col-span-2"><div className="text-[10px] uppercase text-gray-400 font-bold">Address</div><div>{selectedUser.address || 'Not provided'}</div></div>
                <div className="col-span-2"><div className="text-[10px] uppercase text-gray-400 font-bold">Preferences</div><div>{selectedUser.preferences || 'None'}</div></div>
              </div>
              <div className="border-t pt-8">
                <h3 className="text-lg font-bold mb-4">Recent Bookings</h3>
                <div className="space-y-3 max-h-60 overflow-auto">
                  {selectedUser.bookings?.length ? selectedUser.bookings.map(b => (
                    <div key={b.id} className="flex justify-between p-4 bg-gray-50 rounded-2xl">
                      <div><div className="font-bold">{b.destination}</div><div className="text-xs text-gray-500">{b.type} • {new Date(b.createdAt).toLocaleDateString()}</div></div>
                      <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase ${b.status === 'confirmed' ? 'bg-green-100 text-green-700' : b.status === 'pending' ? 'bg-orange-100 text-orange-700' : 'bg-red-100 text-red-700'}`}>{b.status}</span>
                    </div>
                  )) : <div className="text-center py-8 text-gray-400">No bookings found</div>}
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}

      {/* CRUD Modals */}
      {showModal && showModal !== 'blogs' && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[200] flex items-center justify-center p-4">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className={`bg-white rounded-[2.5rem] p-10 w-full shadow-2xl relative max-h-[90vh] overflow-y-auto ${
              showModal === 'packages' || showModal === 'hotels' ? 'max-w-4xl' : 'max-w-md'
            }`}
          >
            <button
              onClick={() => { setShowModal(null); setEditingEntity(null); }}
              className="absolute top-6 right-6 p-2 hover:bg-gray-100 rounded-full"
            >
              <X className="w-6 h-6 text-gray-400" />
            </button>
            <h2 className="text-2xl font-bold text-blue-950 mb-8 capitalize">
              {showModal === 'pricing' ? (editingEntity ? 'Edit Vehicle Pricing' : 'Add Vehicle to Price Chart') : `${editingEntity ? 'Edit' : 'Add New'} ${showModal.slice(0, -1)}`}
            </h2>
            <form
              key={editingEntity ? `edit-${showModal}-${editingEntity.id}` : `create-${showModal}`}
              onSubmit={(e) => {
                e.preventDefault();
                const formData = new FormData(e.currentTarget);
                let data: any = Object.fromEntries(formData.entries());
                if (showModal === 'packages') {
                  data = {
                    title: formData.get('title'),
                    duration: formData.get('duration'),
                    price: formData.get('price'),
                    description: formData.get('description'),
                    image: packageImageUrl,
                    itinerary: pkgItinerary,
                    inclusions: pkgInclusions,
                    exclusions: pkgExclusions,
                    pricing: pkgPricing,
                  };
                }
                if (showModal === 'hotels') {
                  data = {
                    name: formData.get('name'),
                    location: formData.get('location'),
                    category: formData.get('category'),
                    price: formData.get('price'),
                    address: formData.get('address'),
                    description: formData.get('description'),
                    image: hotelImageUrl,
                    amenities: hotelAmenities,
                    verified: hotelVerified
                  };
                }
                if (showModal === 'drivers') {
                  data.image = driverImageUrl;
                }
                handleCreate(showModal === 'pricing' ? 'pricing' : showModal.slice(0, -1), data);
              }}
              className="space-y-4"
            >
              {/* Shared input style */}
              {showModal === 'users' && (
                <>
                  <input name="name" defaultValue={editingEntity?.name} placeholder="Full Name" required
                    className="w-full px-5 py-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-orange-500" />
                  <input name="email" defaultValue={editingEntity?.email} type="email" placeholder="Email" required
                    className="w-full px-5 py-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-orange-500" />
                  {!editingEntity && (
                    <input name="password" type="password" placeholder="Password" required
                      className="w-full px-5 py-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-orange-500" />
                  )}
                  <select name="role" defaultValue={editingEntity?.role || 'user'}
                    className="w-full px-5 py-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-orange-500">
                    <option value="user">User (Customer)</option>
                    <option value="subadmin">Sub-Admin (Manager)</option>
                    <option value="admin">Admin (Full Access)</option>
                  </select>
                </>
              )}
              {showModal === 'vehicles' && (
                <>
                  <input name="name" defaultValue={editingEntity?.name} placeholder="Vehicle Name" required
                    className="w-full px-5 py-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-orange-500" />
                  <input name="type" defaultValue={editingEntity?.type} placeholder="Type (e.g. SUV, Bus)" required
                    className="w-full px-5 py-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-orange-500" />
                  <input name="number" defaultValue={editingEntity?.number} placeholder="Registration Number" required
                    className="w-full px-5 py-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-orange-500" />
                  <input name="capacity" defaultValue={editingEntity?.capacity} type="number" placeholder="Seating Capacity" required
                    className="w-full px-5 py-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-orange-500" />
                </>
              )}
              {showModal === 'drivers' && (
                <>
                  <input name="name" defaultValue={editingEntity?.name} placeholder="Driver Full Name" required
                    className="w-full px-5 py-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-orange-500" />
                  <input name="phone" defaultValue={editingEntity?.phone} placeholder="Phone Number" required
                    className="w-full px-5 py-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-orange-500" />
                  <input name="license" defaultValue={editingEntity?.license} placeholder="License Number" required
                    className="w-full px-5 py-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-orange-500" />
                  <input name="experience" defaultValue={editingEntity?.experience} placeholder="Years of Experience (e.g. 10 Yrs)" required
                    className="w-full px-5 py-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-orange-500" />
                  <input name="cabNo" defaultValue={editingEntity?.cabNo} placeholder="Assigned Cab Number (e.g. OD 02 AY 6333)"
                    className="w-full px-5 py-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-orange-500" />
                  <input name="cabType" defaultValue={editingEntity?.cabType} placeholder="Assigned Fleet Type (e.g. AC 25 Seater Force Traveller)"
                    className="w-full px-5 py-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-orange-500" />
                  
                  {/* Premium Driver Photo Upload */}
                  <div className="space-y-2">
                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider">
                      Chauffeur Photo
                    </label>
                    <div className="flex items-center gap-4">
                      {driverImageUrl ? (
                        <div className="relative w-20 h-20 rounded-2xl overflow-hidden border border-gray-100 shadow-sm group">
                          <img src={driverImageUrl.startsWith('http://') || driverImageUrl.startsWith('https://') || driverImageUrl.startsWith('/') ? driverImageUrl : driverImageUrl.startsWith('api/uploads/') ? `/${driverImageUrl}` : `/uploads/${driverImageUrl}`} className="w-full h-full object-cover" alt="Driver Preview" />
                          <button
                            type="button"
                            onClick={() => setDriverImageUrl('')}
                            className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 flex items-center justify-center text-white transition-opacity duration-200 text-xs font-semibold"
                          >
                            Remove
                          </button>
                        </div>
                      ) : (
                        <label className="flex flex-col items-center justify-center w-20 h-20 rounded-2xl border-2 border-dashed border-gray-200 hover:border-orange-500 transition-colors cursor-pointer bg-gray-50 shrink-0">
                          <ImageIcon className="w-5 h-5 text-gray-400" />
                          <span className="text-[9px] text-gray-500 mt-1 font-semibold">Upload Photo</span>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={handleDriverImageUpload}
                            className="hidden"
                          />
                        </label>
                      )}
                      <div className="flex-1">
                        <input 
                          type="text" 
                          placeholder="Or paste driver image URL"
                          value={driverImageUrl}
                          onChange={(e) => setDriverImageUrl(e.target.value)}
                          className="w-full px-4 py-2 text-xs rounded-xl border border-gray-200 focus:outline-none focus:border-orange-500" 
                        />
                        <p className="text-[9px] text-gray-400 mt-1">
                          Max size 2MB. Supports local file upload or direct URL.
                        </p>
                      </div>
                    </div>
                  </div>
                </>
              )}
              {showModal === 'offers' && (
                <>
                  <input name="title" defaultValue={editingEntity?.title} placeholder="Offer Title" required
                    className="w-full px-5 py-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-orange-500" />
                  <input name="description" defaultValue={editingEntity?.description} placeholder="Short Description" required
                    className="w-full px-5 py-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-orange-500" />
                  <input name="code" defaultValue={editingEntity?.code} placeholder="Promo Code (e.g. SAVE20)" required
                    className="w-full px-5 py-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-orange-500" />
                  <input name="discount" defaultValue={editingEntity?.discount} placeholder="Discount (e.g. 20% OFF)" required
                    className="w-full px-5 py-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-orange-500" />
                  <input name="image" defaultValue={editingEntity?.image} placeholder="Image URL (optional)"
                    className="w-full px-5 py-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-orange-500" />
                </>
              )}
              {showModal === 'packages' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <div>
                      <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Package Title</label>
                      <input name="title" defaultValue={editingEntity?.title} placeholder="Package Title" required
                        className="w-full px-5 py-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-orange-500" />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Duration</label>
                      <input name="duration" defaultValue={editingEntity?.duration} placeholder="Duration (e.g. 3 Days 2 Nights)" required
                        className="w-full px-5 py-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-orange-500" />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Price per person</label>
                      <input name="price" defaultValue={editingEntity?.price} placeholder="Price per person" required
                        className="w-full px-5 py-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-orange-500" />
                    </div>
                    {/* Premium Image Upload */}
                    <div className="space-y-2">
                      <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider">
                        Cover Image
                      </label>
                      <div className="flex items-center gap-4">
                        {packageImageUrl ? (
                          <div className="relative w-24 h-24 rounded-2xl overflow-hidden border border-gray-100 shadow-sm group">
                            <img src={packageImageUrl.startsWith('http://') || packageImageUrl.startsWith('https://') || packageImageUrl.startsWith('/') ? packageImageUrl : packageImageUrl.startsWith('api/uploads/') ? `/${packageImageUrl}` : `/uploads/${packageImageUrl}`} className="w-full h-full object-cover" alt="Preview" />
                            <button
                              type="button"
                              onClick={() => setPackageImageUrl('')}
                              className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 flex items-center justify-center text-white transition-opacity duration-200 text-xs font-semibold"
                            >
                              Remove
                            </button>
                          </div>
                        ) : (
                          <label className="flex flex-col items-center justify-center w-24 h-24 rounded-2xl border-2 border-dashed border-gray-200 hover:border-orange-500 transition-colors cursor-pointer bg-gray-50">
                            <ImageIcon className="w-6 h-6 text-gray-400" />
                            <span className="text-[10px] text-gray-500 mt-1 font-semibold">Upload Image</span>
                            <input
                              type="file"
                              accept="image/*"
                              onChange={handlePackageImageUpload}
                              className="hidden"
                            />
                          </label>
                        )}
                        <div className="flex-1">
                          <input 
                            type="text" 
                            placeholder="Or paste image URL"
                            value={packageImageUrl}
                            onChange={(e) => setPackageImageUrl(e.target.value)}
                            className="w-full px-4 py-2.5 text-xs rounded-xl border border-gray-200 focus:outline-none focus:border-orange-500" 
                          />
                          <p className="text-[10px] text-gray-400 mt-1">
                            Recommended ratio 16:9, max size 2MB. Supports local file upload.
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Package Description</label>
                      <textarea name="description" defaultValue={editingEntity?.description} placeholder="Package Description" rows={2} required
                        className="w-full px-5 py-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-orange-500" />
                    </div>
                    
                    {/* Day-wise Itinerary Editor */}
                    <div className="space-y-2">
                      <div className="flex justify-between items-center">
                        <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider">Day-Wise Itinerary</label>
                        <button
                          type="button"
                          onClick={() => setPkgItinerary([...pkgItinerary, { day: (pkgItinerary.length + 1).toString(), title: '', details: '', stay: '', meals: '' }])}
                          className="text-[10px] bg-blue-905 bg-orange-600 text-white px-3 py-1.5 rounded-lg font-bold hover:bg-orange-700 transition-colors"
                        >
                          + Add Day
                        </button>
                      </div>
                      <div className="space-y-3 max-h-[220px] overflow-y-auto pr-2 border border-gray-150 p-3 rounded-2xl bg-gray-50/50">
                        {pkgItinerary.map((item, idx) => (
                          <div key={idx} className="p-4 bg-white rounded-xl border border-gray-200 shadow-sm relative space-y-3">
                            <button
                              type="button"
                              onClick={() => setPkgItinerary(pkgItinerary.filter((_, i) => i !== idx))}
                              className="absolute top-2 right-2 text-red-500 hover:text-red-700 text-xs font-semibold"
                            >
                              Remove
                            </button>
                            <div className="grid grid-cols-5 gap-2">
                              <div className="col-span-1">
                                <label className="text-[9px] font-bold text-gray-400">Day</label>
                                <input
                                  type="text"
                                  value={item.day}
                                  onChange={(e) => {
                                    const next = [...pkgItinerary];
                                    next[idx].day = e.target.value;
                                    setPkgItinerary(next);
                                  }}
                                  className="w-full px-2 py-1 text-xs border border-gray-200 rounded-lg focus:outline-none focus:border-orange-500"
                                />
                              </div>
                              <div className="col-span-4">
                                <label className="text-[9px] font-bold text-gray-400">Day Title</label>
                                <input
                                  type="text"
                                  placeholder="e.g. Arrival & Sightseeing"
                                  value={item.title}
                                  onChange={(e) => {
                                    const next = [...pkgItinerary];
                                    next[idx].title = e.target.value;
                                    setPkgItinerary(next);
                                  }}
                                  className="w-full px-2 py-1 text-xs border border-gray-200 rounded-lg focus:outline-none focus:border-orange-500"
                                />
                              </div>
                            </div>
                            <div>
                              <label className="text-[9px] font-bold text-gray-400">Details / Description</label>
                              <textarea
                                placeholder="Details about sights visited, activities..."
                                rows={2}
                                value={item.details}
                                onChange={(e) => {
                                  const next = [...pkgItinerary];
                                  next[idx].details = e.target.value;
                                  setPkgItinerary(next);
                                }}
                                className="w-full px-2 py-1 text-xs border border-gray-200 rounded-lg focus:outline-none focus:border-orange-500"
                              />
                            </div>
                            <div className="grid grid-cols-2 gap-2">
                              <div>
                                <label className="text-[9px] font-bold text-gray-400">Accommodation / Stay</label>
                                <input
                                  type="text"
                                  placeholder="e.g. Luxury Camp / Puri Hotel"
                                  value={item.stay || ''}
                                  onChange={(e) => {
                                    const next = [...pkgItinerary];
                                    next[idx].stay = e.target.value;
                                    setPkgItinerary(next);
                                  }}
                                  className="w-full px-2 py-1 text-xs border border-gray-200 rounded-lg focus:outline-none focus:border-orange-500"
                                />
                              </div>
                              <div>
                                <label className="text-[9px] font-bold text-gray-400">Meals Included</label>
                                <input
                                  type="text"
                                  placeholder="e.g. Breakfast & Dinner"
                                  value={item.meals || ''}
                                  onChange={(e) => {
                                    const next = [...pkgItinerary];
                                    next[idx].meals = e.target.value;
                                    setPkgItinerary(next);
                                  }}
                                  className="w-full px-2 py-1 text-xs border border-gray-200 rounded-lg focus:outline-none focus:border-orange-500"
                                />
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* What's Included Editor */}
                    <div className="space-y-2">
                      <div className="flex justify-between items-center">
                        <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider">Inclusions</label>
                        <button
                          type="button"
                          onClick={() => setPkgInclusions([...pkgInclusions, ''])}
                          className="text-[10px] bg-orange-600 text-white px-3 py-1.5 rounded-lg font-bold hover:bg-orange-700 transition-colors"
                        >
                          + Add Inclusion
                        </button>
                      </div>
                      <div className="space-y-2 max-h-[140px] overflow-y-auto pr-2 border border-gray-150 p-2 rounded-2xl bg-gray-50/50">
                        {pkgInclusions.map((item, idx) => (
                          <div key={idx} className="flex gap-2 items-center">
                            <input
                              type="text"
                              placeholder="e.g. AC Private Cab for entire tour"
                              value={item}
                              onChange={(e) => {
                                const next = [...pkgInclusions];
                                next[idx] = e.target.value;
                                setPkgInclusions(next);
                              }}
                              className="flex-1 px-4 py-2 text-xs border border-gray-200 rounded-lg focus:outline-none focus:border-orange-500"
                            />
                            <button
                              type="button"
                              onClick={() => setPkgInclusions(pkgInclusions.filter((_, i) => i !== idx))}
                              className="text-red-500 hover:text-red-700 text-xs font-bold p-1"
                            >
                              Remove
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* What's Excluded Editor */}
                    <div className="space-y-2">
                      <div className="flex justify-between items-center">
                        <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider">Exclusions</label>
                        <button
                          type="button"
                          onClick={() => setPkgExclusions([...pkgExclusions, ''])}
                          className="text-[10px] bg-orange-600 text-white px-3 py-1.5 rounded-lg font-bold hover:bg-orange-700 transition-colors"
                        >
                          + Add Exclusion
                        </button>
                      </div>
                      <div className="space-y-2 max-h-[140px] overflow-y-auto pr-2 border border-gray-150 p-2 rounded-2xl bg-gray-50/50">
                        {pkgExclusions.map((item, idx) => (
                          <div key={idx} className="flex gap-2 items-center">
                            <input
                              type="text"
                              placeholder="e.g. Toll taxes & Parking charges"
                              value={item}
                              onChange={(e) => {
                                const next = [...pkgExclusions];
                                next[idx] = e.target.value;
                                setPkgExclusions(next);
                              }}
                              className="flex-1 px-4 py-2 text-xs border border-gray-200 rounded-lg focus:outline-none focus:border-orange-500"
                            />
                            <button
                              type="button"
                              onClick={() => setPkgExclusions(pkgExclusions.filter((_, i) => i !== idx))}
                              className="text-red-500 hover:text-red-700 text-xs font-bold p-1"
                            >
                              Remove
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Pricing Tiers Editor */}
                    <div className="space-y-2">
                      <div className="flex justify-between items-center">
                        <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider">Pricing Tiers (Group / Pax rates)</label>
                        <button
                          type="button"
                          onClick={() => setPkgPricing([...pkgPricing, { group: '', price: '', label: 'Per Person' }])}
                          className="text-[10px] bg-orange-600 text-white px-3 py-1.5 rounded-lg font-bold hover:bg-orange-700 transition-colors"
                        >
                          + Add Pricing Tier
                        </button>
                      </div>
                      <div className="space-y-2 max-h-[160px] overflow-y-auto pr-2 border border-gray-150 p-3 rounded-2xl bg-gray-50/50">
                        {pkgPricing.map((item, idx) => (
                          <div key={idx} className="flex gap-2 items-center">
                            <input
                              type="text"
                              placeholder="Group size (e.g. 2-4 Pax)"
                              value={item.group}
                              onChange={(e) => {
                                const next = [...pkgPricing];
                                next[idx].group = e.target.value;
                                setPkgPricing(next);
                              }}
                              className="w-1/2 px-3 py-2 text-xs border border-gray-200 rounded-lg focus:outline-none focus:border-orange-500"
                            />
                            <input
                              type="text"
                              placeholder="Price per person"
                              value={item.price}
                              onChange={(e) => {
                                const next = [...pkgPricing];
                                next[idx].price = e.target.value;
                                setPkgPricing(next);
                              }}
                              className="w-1/3 px-3 py-2 text-xs border border-gray-200 rounded-lg focus:outline-none focus:border-orange-500"
                            />
                            <input
                              type="text"
                              placeholder="Label"
                              value={item.label}
                              onChange={(e) => {
                                const next = [...pkgPricing];
                                next[idx].label = e.target.value;
                                setPkgPricing(next);
                              }}
                              className="w-1/4 px-2 py-2 text-[10px] border border-gray-200 rounded-lg focus:outline-none focus:border-orange-500"
                            />
                            <button
                              type="button"
                              onClick={() => setPkgPricing(pkgPricing.filter((_, i) => i !== idx))}
                              className="text-red-500 hover:text-red-700 text-xs font-bold p-1"
                            >
                              Remove
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}
              {showModal === 'hotels' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Left Column: Basic Details */}
                  <div className="space-y-4">
                    <div>
                      <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Hotel Name *</label>
                      <input name="name" defaultValue={editingEntity?.name} placeholder="e.g. Mayfair Lagoon" required
                        className="w-full px-5 py-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-orange-500" />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Location *</label>
                        <select name="location" defaultValue={editingEntity?.location || 'Bhubaneswar'} required
                          className="w-full px-5 py-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-orange-500">
                          <option value="Bhubaneswar">Bhubaneswar</option>
                          <option value="Puri">Puri</option>
                          <option value="Rourkela">Rourkela</option>
                          <option value="Konark">Konark</option>
                          <option value="Cuttack">Cuttack</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Category *</label>
                        <select name="category" defaultValue={editingEntity?.category || '3★'} required
                          className="w-full px-5 py-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-orange-500">
                          <option value="5★">5★ Luxury</option>
                          <option value="4★">4★ Premium</option>
                          <option value="3★">3★ Standard</option>
                          <option value="2★">2★ Budget</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Starting Price (per night) *</label>
                      <input name="price" defaultValue={editingEntity?.price || '₹4,500'} placeholder="e.g. ₹6,500" required
                        className="w-full px-5 py-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-orange-500" />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Address</label>
                      <input name="address" defaultValue={editingEntity?.address} placeholder="e.g. Jaydev Vihar, Bhubaneswar" required
                        className="w-full px-5 py-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-orange-500" />
                    </div>

                    {/* Hotel Verified Toggle */}
                    <div className="flex items-center justify-between p-4 bg-gray-50 rounded-2xl border border-gray-100">
                      <div>
                        <p className="text-xs font-bold text-blue-950">Verified Property</p>
                        <p className="text-[10px] text-gray-400 font-medium">Display verification trust badge to clients</p>
                      </div>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input 
                          type="checkbox" 
                          checked={hotelVerified} 
                          onChange={(e) => setHotelVerified(e.target.checked)}
                          className="sr-only peer" 
                        />
                        <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-orange-500"></div>
                      </label>
                    </div>
                  </div>

                  {/* Right Column: Image & Description */}
                  <div className="space-y-4">
                    {/* Cover Image Upload */}
                    <div className="space-y-3 p-4 bg-slate-50/50 rounded-2xl border border-slate-100">
                      <div>
                        <label className="block text-xs font-black text-blue-950 uppercase tracking-widest">Hotel Cover Image</label>
                        <p className="text-[10px] text-slate-400 font-medium mt-0.5 leading-relaxed">
                          Select a local file to upload via the backend Multer service, or enter a direct external web URL.
                        </p>
                      </div>

                      <div className="flex flex-col sm:flex-row gap-4 items-center">
                        {/* Option A: Local Upload */}
                        <div className="w-full sm:w-auto flex-shrink-0">
                          <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Option 1: Local Upload (Multer)</p>
                          {hotelImageUrl && (hotelImageUrl.startsWith('/uploads/') || !hotelImageUrl.startsWith('http')) ? (
                            <div className="relative w-28 h-20 rounded-xl overflow-hidden border border-slate-200 group">
                              <img src={hotelImageUrl} className="w-full h-full object-cover" alt="Local Upload" />
                              <button
                                type="button"
                                onClick={() => setHotelImageUrl('')}
                                className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex items-center justify-center text-white transition-opacity duration-150 text-[10px] font-bold"
                              >
                                Remove File
                              </button>
                            </div>
                          ) : (
                            <label className="flex flex-col items-center justify-center w-28 h-20 rounded-xl border border-dashed border-gray-250 hover:border-orange-500 transition-colors cursor-pointer bg-white">
                              <Building2 className="w-5 h-5 text-slate-400" />
                              <span className="text-[9px] text-slate-500 mt-1 font-bold text-center leading-none">Upload Local File</span>
                              <input
                                type="file"
                                accept="image/*"
                                onChange={handleHotelImageUpload}
                                className="hidden"
                              />
                            </label>
                          )}
                        </div>

                        {/* Divider */}
                        <div className="hidden sm:block text-slate-300 font-bold text-xs uppercase">or</div>

                        {/* Option B: Direct URL */}
                        <div className="flex-1 w-full">
                          <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Option 2: Direct Image URL</p>
                          <input 
                            type="text" 
                            placeholder="e.g. https://images.unsplash.com/photo-... or /uploads/custom.jpg"
                            value={hotelImageUrl}
                            onChange={(e) => setHotelImageUrl(e.target.value)}
                            className="w-full px-4 py-2.5 text-xs rounded-xl border border-slate-200 bg-white text-slate-800 placeholder-slate-400 focus:outline-none focus:border-orange-500" 
                          />
                          {hotelImageUrl && hotelImageUrl.startsWith('http') && (
                            <p className="text-[9px] text-emerald-600 font-bold mt-1">Using external web URL</p>
                          )}
                          {hotelImageUrl && hotelImageUrl.startsWith('/uploads/') && (
                            <p className="text-[9px] text-orange-600 font-bold mt-1">Uploaded securely via Multer backend</p>
                          )}
                        </div>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Description</label>
                      <textarea name="description" defaultValue={editingEntity?.description} placeholder="Describe hotel features, rooms, and atmosphere..." rows={3}
                        className="w-full px-5 py-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-orange-500" />
                    </div>

                    {/* Amenities Checklist */}
                    <div>
                      <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Amenities</label>
                      <div className="grid grid-cols-3 gap-2 max-h-[140px] overflow-y-auto p-3 border border-gray-100 rounded-2xl bg-gray-50/50">
                        {['WiFi', 'Pool', 'Spa', 'Parking', 'Restaurant', 'Gym', 'Bar', 'AC', 'Room Service'].map(amenity => {
                          const isChecked = hotelAmenities.includes(amenity);
                          return (
                            <label key={amenity} className="flex items-center gap-2 cursor-pointer p-1.5 hover:bg-white rounded-lg transition-colors">
                              <input 
                                type="checkbox" 
                                checked={isChecked} 
                                onChange={() => {
                                  if (isChecked) {
                                    setHotelAmenities(hotelAmenities.filter(a => a !== amenity));
                                  } else {
                                    setHotelAmenities([...hotelAmenities, amenity]);
                                  }
                                }}
                                className="rounded text-orange-500 focus:ring-orange-500 w-3.5 h-3.5" 
                              />
                              <span className="text-xs font-semibold text-slate-700">{amenity}</span>
                            </label>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </div>
              )}
              {showModal === 'vehicles' && (
                <>
                  <input name="name" defaultValue={editingEntity?.name} placeholder="Vehicle Name (e.g. 17 Seater Traveller)" required
                    className="w-full px-5 py-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-orange-500" />
                  <input name="type" defaultValue={editingEntity?.type} placeholder="Type / Brand (e.g. Force Traveller AC)" required
                    className="w-full px-5 py-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-orange-500" />
                  <input name="capacity" defaultValue={editingEntity?.capacity} placeholder="Capacity (e.g. 17+1)" required
                    className="w-full px-5 py-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-orange-500" />
                  <input name="number" defaultValue={editingEntity?.number} placeholder="Registration No. (e.g. OD 02 AY 6333)" required
                    className="w-full px-5 py-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-orange-500" />
                </>
              )}
              {showModal === 'pricing' && (
                <>
                  <select name="category" defaultValue={editingEntity?.category || 'SEDAN CAR'} required
                    className="w-full px-5 py-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-orange-500">
                    <option value="SEDAN CAR">SEDAN CAR</option>
                    <option value="SUV CAR">SUV CAR</option>
                    <option value="LUXURY CAR">LUXURY CAR</option>
                    <option value="AC WINGER / TRAVELLER">AC WINGER / TRAVELLER</option>
                    <option value="URBANIA">URBANIA</option>
                    <option value="COACH / BUS">COACH / BUS</option>
                  </select>
                  <input name="icon" defaultValue={editingEntity?.icon || '🚗'} placeholder="Icon (e.g. 🚗)" required
                    className="w-full px-5 py-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-orange-500" />
                  <input name="description" defaultValue={editingEntity?.description} placeholder="Category description" required
                    className="w-full px-5 py-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-orange-500" />
                  <input name="vehicleName" defaultValue={editingEntity?.vehicleName} placeholder="Vehicle Name (e.g. AC Hyundai Xcent)" required
                    className="w-full px-5 py-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-orange-500" />
                  <div className="grid grid-cols-2 gap-4">
                    <input name="h8" defaultValue={editingEntity?.h8} placeholder="8 Hours / 80 km Rate (e.g. 1,900)" required
                      className="w-full px-5 py-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-orange-500" />
                    <input name="h12" defaultValue={editingEntity?.h12} placeholder="12 Hours / 120 km Rate (e.g. 2,350)" required
                      className="w-full px-5 py-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-orange-500" />
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <input name="extraKm" defaultValue={editingEntity?.extraKm} placeholder="Extra Km (e.g. 12 / km)" required
                      className="w-full px-5 py-3 rounded-xl border border-gray-200 text-xs focus:outline-none focus:border-orange-500" />
                    <input name="extraHr" defaultValue={editingEntity?.extraHr} placeholder="Extra Hr (e.g. 150 / hr)" required
                      className="w-full px-5 py-3 rounded-xl border border-gray-200 text-xs focus:outline-none focus:border-orange-500" />
                    <input name="night" defaultValue={editingEntity?.night} placeholder="Night Charge (e.g. 250)" required
                      className="w-full px-5 py-3 rounded-xl border border-gray-200 text-xs focus:outline-none focus:border-orange-500" />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <input name="capacity" defaultValue={editingEntity?.capacity} placeholder="Capacity (e.g. 4+1)" required
                      className="w-full px-5 py-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-orange-500" />
                    <input name="sortOrder" defaultValue={editingEntity?.sortOrder ?? 0} type="number" placeholder="Sort Order" required
                      className="w-full px-5 py-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-orange-500" />
                  </div>
                  <select name="popular" defaultValue={editingEntity?.popular ?? 0}
                    className="w-full px-5 py-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-orange-500">
                    <option value={0}>Standard Vehicle</option>
                    <option value={1}>⭐ Popular Choice</option>
                  </select>
                </>
              )}
              <button type="submit" className="w-full bg-orange-600 text-white py-4 rounded-xl font-bold hover:bg-orange-700 transition-all shadow-lg shadow-orange-600/20 mt-2">
                {showModal === 'pricing' ? (editingEntity ? 'Update Vehicle' : 'Create Vehicle') : `${editingEntity ? 'Update' : 'Create'} ${showModal.slice(0, -1)}`}
              </button>
            </form>
          </motion.div>
        </div>
      )}

      {/* Blog Modal (unchanged but fully functional) */}
      {showModal === 'blogs' && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-md flex items-center justify-center z-[200] p-4">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-[2.5rem] w-full max-w-5xl max-h-[90vh] overflow-hidden shadow-2xl flex flex-col"
          >
            <div className="p-8 border-b border-gray-100 flex justify-between items-center bg-white">
              <div>
                <h3 className="text-2xl font-bold text-blue-950">{editingBlogId ? 'Edit Blog Post' : 'Create New Blog Post'}</h3>
                <p className="text-sm text-gray-500">Share stories and updates about Odisha Tourism</p>
              </div>
              <div className="flex items-center gap-4">
                <div className="flex bg-gray-100 p-1 rounded-xl">
                  <button onClick={() => setBlogPreviewMode(false)} className={`px-4 py-2 rounded-lg text-sm font-bold ${!blogPreviewMode ? 'bg-white text-blue-950 shadow-sm' : 'text-gray-500'}`}>Edit</button>
                  <button onClick={() => setBlogPreviewMode(true)} className={`px-4 py-2 rounded-lg text-sm font-bold ${blogPreviewMode ? 'bg-white text-blue-950 shadow-sm' : 'text-gray-500'}`}>Preview</button>
                </div>
                <button onClick={closeBlogModal} className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full"><X size={24} /></button>
              </div>
            </div>
            <div className="flex-1 overflow-y-auto">
              {!blogPreviewMode ? (
                <form onSubmit={saveBlog} className="p-8 space-y-8">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div>
                      <label className="text-sm font-bold text-blue-950">Blog Title</label>
                      <input 
                        type="text" 
                        required 
                        value={blogForm.title} 
                        onChange={(e) => {
                          const val = e.target.value;
                          const generatedSlug = val
                            .toLowerCase()
                            .replace(/[^a-z0-9\s-]/g, '')
                            .trim()
                            .replace(/\s+/g, '-')
                            .replace(/-+/g, '-');
                          setBlogForm({ ...blogForm, title: val, slug: generatedSlug });
                        }} 
                        className="w-full px-6 py-4 bg-gray-50 rounded-2xl mt-1 focus:outline-none focus:ring-2 focus:ring-orange-500" 
                      />
                    </div>
                    <div>
                      <label className="text-sm font-bold text-blue-950">SEO Friendly URL Slug</label>
                      <input 
                        type="text" 
                        placeholder="auto-generated-from-title" 
                        value={blogForm.slug} 
                        onChange={(e) => setBlogForm({ ...blogForm, slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '-') })} 
                        className="w-full px-6 py-4 bg-gray-50 rounded-2xl mt-1 focus:outline-none focus:ring-2 focus:ring-orange-500" 
                      />
                      <p className="text-[10px] text-gray-400 mt-1">
                        Canonical: /blog/{blogForm.slug || 'url-slug'}
                      </p>
                    </div>
                    <div>
                      <label className="text-sm font-bold text-blue-950">Author</label>
                      <input 
                        type="text" 
                        required 
                        value={blogForm.author} 
                        onChange={(e) => setBlogForm({ ...blogForm, author: e.target.value })} 
                        className="w-full px-6 py-4 bg-gray-50 rounded-2xl mt-1 focus:outline-none focus:ring-2 focus:ring-orange-500" 
                      />
                    </div>
                  </div>
                  <div>
                    <GrammarlyAssistant
                      label="Blog Excerpt (Grammarly AI Checked)"
                      placeholder="Enter blog excerpt / summary..."
                      rows={2}
                      text={blogForm.excerpt}
                      onUpdateText={(val) => setBlogForm({ ...blogForm, excerpt: val })}
                    />
                  </div>
                  <div>
                    <label className="text-sm font-bold text-blue-950">Featured Image</label>
                    <div className="flex gap-4 mt-1">
                      <input type="text" value={blogForm.image} onChange={(e) => setBlogForm({ ...blogForm, image: e.target.value })} placeholder="Image URL or upload from device" className="flex-1 px-6 py-4 bg-gray-50 rounded-2xl" />
                      <label className="cursor-pointer bg-orange-600 hover:bg-orange-700 text-white px-6 py-4 rounded-2xl font-bold shrink-0">
                        {uploading ? 'Uploading...' : 'Upload Photo'}
                        <input type="file" className="hidden" accept="image/*" disabled={uploading} onChange={handleImageUpload} />
                      </label>
                    </div>
                    {uploading && <p className="text-orange-600 text-xs font-semibold mt-1.5">Uploading image to server...</p>}
                    {blogForm.image && (
                      <div className="mt-3 flex items-center gap-4 p-3 bg-gray-50 rounded-2xl border border-gray-200">
                        <img
                          src={blogForm.image.startsWith('http://') || blogForm.image.startsWith('https://') || blogForm.image.startsWith('/') ? blogForm.image : blogForm.image.startsWith('api/uploads/') ? `/${blogForm.image}` : `/uploads/${blogForm.image}`}
                          alt="Featured preview"
                          className="w-24 h-16 object-cover rounded-xl border border-gray-200 shrink-0"
                        />
                        <div className="flex-1 min-w-0">
                          <span className="text-[10px] font-black uppercase tracking-wider text-emerald-700 block">✓ Featured Image Ready</span>
                          <span className="text-xs text-gray-500 truncate block">{blogForm.image}</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => setBlogForm(prev => ({ ...prev, image: '' }))}
                          className="px-3 py-1.5 rounded-xl bg-rose-50 text-rose-700 text-xs font-bold hover:bg-rose-100"
                        >
                          Remove
                        </button>
                      </div>
                    )}
                  </div>
                  <div><label className="text-sm font-bold text-blue-950">Content</label><BlogEditor content={blogForm.content} onChange={(c) => setBlogForm({ ...blogForm, content: c })} /></div>
                  <div className="flex justify-end gap-4"><button type="button" onClick={closeBlogModal} className="px-8 py-4 border rounded-2xl font-bold">Discard</button><button type="submit" className="px-12 py-4 bg-orange-600 text-white rounded-2xl font-bold shadow-xl flex items-center gap-2"><CheckCircle size={20} />{editingBlogId ? 'Update' : 'Publish'}</button></div>
                </form>
              ) : (
                <div className="p-12 max-w-3xl mx-auto">
                  {blogForm.image && <img src={blogForm.image.startsWith('http://') || blogForm.image.startsWith('https://') || blogForm.image.startsWith('/') ? blogForm.image : blogForm.image.startsWith('api/uploads/') ? `/${blogForm.image}` : `/uploads/${blogForm.image}`} alt={blogForm.title} className="w-full h-[400px] object-cover rounded-[2.5rem] shadow-2xl mb-12" />}
                  <div className="space-y-6">
                    <div className="flex items-center gap-4 text-orange-600 font-bold text-sm uppercase"><span>{blogForm.author || 'Author'}</span><span className="w-1 h-1 bg-orange-600 rounded-full"></span><span>{new Date().toLocaleDateString()}</span></div>
                    <h2 className="text-5xl font-bold text-blue-950 leading-tight">{blogForm.title || 'Your Blog Title'}</h2>
                    <p className="text-xl text-gray-500 italic border-l-4 border-orange-500 pl-6">{blogForm.excerpt || 'Excerpt...'}</p>
                    <div className="prose prose-lg max-w-none" dangerouslySetInnerHTML={{ __html: blogForm.content || '<p class="text-gray-400">No content yet...</p>' }} />
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      )}

      {/* ===== BOOKING DETAIL MODAL ===== */}
      {selectedBookingDetail && (() => {
        const b = selectedBookingDetail;
        const hi = b.type === 'Hotel Booking' ? parseHotelDetails(b.details) : null;
        return (
          <div
            className="fixed inset-0 bg-blue-950/60 backdrop-blur-sm flex items-end md:items-center justify-center z-[300] p-0 md:p-4"
            onClick={() => setSelectedBookingDetail(null)}
          >
            <motion.div
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white rounded-t-[2.5rem] md:rounded-[2.5rem] w-full md:max-w-2xl max-h-[92vh] overflow-y-auto shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Modal Header */}
              <div className={`p-8 text-white rounded-t-[2.5rem] relative overflow-hidden ${hi ? 'bg-gradient-to-br from-emerald-900 to-blue-950' : 'bg-blue-950'}`}>
                <div className="absolute -top-16 -right-16 w-48 h-48 bg-white/5 rounded-full" />
                <div className="relative z-10">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="px-3 py-1 rounded-xl text-[9px] font-black uppercase tracking-widest bg-white/15 border border-white/20">{b.type || 'General'}</span>
                      <span className={`px-3 py-1 rounded-xl text-[9px] font-black uppercase tracking-widest border ${b.status === 'confirmed' ? 'bg-green-400/20 border-green-400/30 text-green-200' : b.status === 'pending' ? 'bg-orange-400/20 border-orange-400/30 text-orange-200' : 'bg-red-400/20 border-red-400/30 text-red-200'}`}>{b.status}</span>
                      {b.userId ? <span className="px-3 py-1 rounded-xl text-[9px] font-black uppercase tracking-widest bg-blue-400/20 border border-blue-400/30 text-blue-200">Member</span> : <span className="px-3 py-1 rounded-xl text-[9px] font-black uppercase tracking-widest bg-white/10 border border-white/20 text-white/70">Guest</span>}
                    </div>
                    <button onClick={() => setSelectedBookingDetail(null)} className="p-2 hover:bg-white/10 rounded-full"><X className="w-5 h-5" /></button>
                  </div>
                  <h2 className="text-2xl font-black">{hi ? hi.hotelName : (b.destination || 'Booking Details')}</h2>
                  <p className="text-white/50 text-[10px] font-mono mt-1">ID: {b.id}</p>
                </div>
              </div>

              <div className="p-6 space-y-5">
                {/* Customer */}
                <div className="bg-gray-50 rounded-2xl p-5">
                  <p className="text-[9px] font-black uppercase tracking-widest text-gray-400 mb-4">Customer Information</p>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-[9px] font-bold uppercase text-gray-400 mb-1">Name</p>
                      <p className="font-black text-blue-950 text-sm">{b.name}</p>
                    </div>
                    <div>
                      <p className="text-[9px] font-bold uppercase text-gray-400 mb-1">Booked On</p>
                      <p className="font-semibold text-slate-600 text-xs">{new Date(b.createdAt).toLocaleString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}</p>
                    </div>
                    <div>
                      <p className="text-[9px] font-bold uppercase text-gray-400 mb-1">Email</p>
                      <a href={`mailto:${b.email}`} className="text-xs text-blue-600 hover:underline font-semibold flex items-center gap-1"><Mail size={11} className="shrink-0" />{b.email}</a>
                    </div>
                    <div>
                      <p className="text-[9px] font-bold uppercase text-gray-400 mb-1">Phone</p>
                      <a href={`tel:${b.phone}`} className="text-xs text-blue-600 hover:underline font-semibold flex items-center gap-1"><Phone size={11} className="shrink-0" />{b.phone}</a>
                    </div>
                  </div>
                </div>

                {/* Booking-specific fields */}
                {hi ? (
                  <div className="bg-emerald-50 border border-emerald-100 rounded-2xl p-5">
                    <p className="text-[9px] font-black uppercase tracking-widest text-emerald-700 mb-4">Hotel Reservation Details</p>
                    <div className="grid grid-cols-2 gap-4">
                      <div><p className="text-[9px] font-bold uppercase text-gray-400 mb-1">Room Type</p><span className="px-3 py-1 bg-emerald-100 text-emerald-800 rounded-xl text-[10px] font-black uppercase">{hi.roomType}</span></div>
                      <div><p className="text-[9px] font-bold uppercase text-gray-400 mb-1">Property Status</p><span className={`px-3 py-1 rounded-xl text-[10px] font-black uppercase ${hi.provisional ? 'bg-amber-100 text-amber-700' : 'bg-green-100 text-green-700'}`}>{hi.provisional ? 'Provisional' : 'Verified Partner'}</span></div>
                      <div><p className="text-[9px] font-bold uppercase text-gray-400 mb-1">Check-In</p><p className="font-black text-blue-950">{hi.checkIn}</p></div>
                      <div><p className="text-[9px] font-bold uppercase text-gray-400 mb-1">Check-Out</p><p className="font-black text-blue-950">{hi.checkOut}</p></div>
                      <div><p className="text-[9px] font-bold uppercase text-gray-400 mb-1">Adults</p><p className="font-bold text-slate-700">{hi.adults}</p></div>
                      <div><p className="text-[9px] font-bold uppercase text-gray-400 mb-1">Children</p><p className="font-bold text-slate-700">{hi.children}</p></div>
                      <div className="col-span-2"><p className="text-[9px] font-bold uppercase text-gray-400 mb-1">Payment Method</p><span className="px-3 py-1 bg-slate-100 border rounded-xl text-[10px] font-black uppercase">{hi.paymentMethod || '—'}</span></div>
                      {hi.specialRequests && <div className="col-span-2"><p className="text-[9px] font-bold uppercase text-gray-400 mb-1">Special Requests</p><p className="text-xs text-slate-600 bg-white p-3 rounded-xl border italic">"{hi.specialRequests}"</p></div>}
                    </div>
                  </div>
                ) : (
                  <div className="bg-blue-50 border border-blue-100 rounded-2xl p-5">
                    <p className="text-[9px] font-black uppercase tracking-widest text-blue-700 mb-4">Booking Details</p>
                    <div className="grid grid-cols-2 gap-4">
                      <div><p className="text-[9px] font-bold uppercase text-gray-400 mb-1">Destination</p><p className="font-black text-blue-950">{b.destination || '—'}</p></div>
                      <div><p className="text-[9px] font-bold uppercase text-gray-400 mb-1">Travel Date</p><p className="font-bold text-slate-700">{b.date || '—'}</p></div>
                      <div><p className="text-[9px] font-bold uppercase text-gray-400 mb-1">Travelers</p><p className="font-bold text-slate-700">{b.travelers ? `${b.travelers} Pax` : '—'}</p></div>
                      <div><p className="text-[9px] font-bold uppercase text-gray-400 mb-1">Type</p><p className="font-bold text-slate-700">{b.type}</p></div>
                    </div>
                  </div>
                )}

                {/* Status updater */}
                <div className="bg-gray-50 rounded-2xl p-5">
                  <p className="text-[9px] font-black uppercase tracking-widest text-gray-400 mb-3">Update Status</p>
                  <div className="flex items-center gap-4">
                    <select
                      value={b.status}
                      onChange={(e) => { updateBookingStatus(b.id, e.target.value); setSelectedBookingDetail({ ...b, status: e.target.value as any }); }}
                      className={`px-4 py-2.5 rounded-xl text-[10px] font-black uppercase outline-none border cursor-pointer ${b.status === 'confirmed' ? 'bg-green-50 border-green-200 text-green-700' : b.status === 'pending' ? 'bg-orange-50 border-orange-200 text-orange-700' : 'bg-red-50 border-red-200 text-red-700'}`}
                    >
                      <option value="pending">Pending</option>
                      <option value="confirmed">Confirmed</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                    <p className="text-xs text-gray-400">Saved immediately.</p>
                  </div>
                </div>
              </div>

              <div className="px-6 pb-6 flex justify-end">
                <button onClick={() => setSelectedBookingDetail(null)} className="px-8 py-3 bg-blue-950 text-white rounded-2xl font-bold hover:bg-blue-900 transition-all text-sm">
                  Close
                </button>
              </div>
            </motion.div>
          </div>
        );
      })()}


    </React.Fragment>
  );
}