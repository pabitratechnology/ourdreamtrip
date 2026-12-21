export interface Booking {
  id: string;
  userId: string | null;
  name: string;       // The name from the booking table (Guest)
  userName?: string;  // The name from the users table (Member)
  userEmail?: string;
  email: string;
  phone: string;
  destination: string;
  date: string;
  travelers: string;
  type: string;
  details?: string;   // JSON-serialized extra data (hotel bookings, etc.)
  status: 'pending' | 'confirmed' | 'cancelled';
  createdAt: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  phone?: string;
  address?: string;
  preferences?: string;
  createdAt: string;
  bookings?: Booking[];
}

export interface Vehicle {
  id: string;
  name: string;
  type: string;
  number: string;
  capacity: number;
}

export interface Driver {
  id: string;
  name: string;
  phone: string;
  license: string;
  experience: string;
  image?: string;
  cabNo?: string;
  cabType?: string;
}

export interface Offer {
  id: string;
  title: string;
  description: string;
  code: string;
  discount: string;
  image: string;
}

export interface Blog {
  id: string;
  title: string;
  excerpt: string;
  content: string;
  author: string;
  image: string;
  date: string;
  createdAt: string;
}


export interface LocationItem {
  id?: string;
  name: string;
  arrivalTime?: string;
  departureTime?: string;
  description?: string;
  image?: string;
  images?: string[];
}

export interface ItineraryDay {
  day?: string;
  date?: string;
  title: string;
  details?: string;
  description?: string;
  stay?: string;
  meals?: string;
  pickupTime?: string;
  dropTime?: string;
  locations?: LocationItem[];
  image?: string;
}

export interface PricingGroup {
  group: string;
  price: string;
  label: string;
}

export interface Package {
  id: string;
  title: string;
  description: string;
  duration: string;
  price: string;
  image: string;
  itinerary: ItineraryDay[] | string;
  inclusions: string[] | string;
  exclusions: string[] | string;
  pricing: PricingGroup[] | string;
  createdAt?: string;
}


export interface PricingItem {
  id: string;
  category: string;
  icon: string;
  description: string;
  vehicleName: string;
  h8: string;
  h12: string;
  extraKm: string;
  extraHr: string;
  night: string;
  popular: number | boolean;
  capacity: string;
  sortOrder: number;
}

export interface QuotationItem {
  id: string;
  bookingId?: string;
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
  itinerary: string;
  hotelDetails: string;
  inclusions: string;
  exclusions: string;
  rates: string;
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
  customDriverName?: string;
  customDriverPhone?: string;
  customVehicleModel?: string;
  customVehicleNumber?: string;
  driverName?: string;
  driverPhone?: string;
  driverLicense?: string;
  driverExperience?: string;
  driverCabNo?: string;
  driverCabType?: string;
  status: string;
  quotationType?: string;
  quotationBrand?: 'Our Dream Trip' | 'Odisha Tour Travels' | 'Custom Agency';
  clientCategory?: 'Direct Customer' | 'Travel Agency';
  agencyName?: string;
  agencyContactPerson?: string;
  agencyPhone?: string;
  agencyEmail?: string;
  agencyGst?: string;
  gstSent?: boolean;
  gstSentAt?: string;
  createdAt: string;
}

export interface Location {
  id: string;
  name: string;
}

export interface Hotel {
  id: string;
  name: string;
  location: string;
  category: string;
  price: string;
  image: string;
  amenities: string[] | string;
  verified: boolean;
  address: string;
  description: string;
  createdAt?: string;
  updatedAt?: string;
}
