import type { Address, DeliverySlot, SavedCard } from '@/types/shop';

export const INITIAL_ADDRESSES: Address[] = [
  {
    id: 'addr-1',
    label: 'Home',
    fullName: 'Aarav Mehta',
    phone: '+91 98204 51290',
    line1: '402, Breeze Apartments, 14th Road',
    line2: 'Near Khar Gymkhana, Khar West',
    city: 'Mumbai',
    state: 'Maharashtra',
    pincode: '400052',
  },
  {
    id: 'addr-2',
    label: 'Work',
    fullName: 'Aarav Mehta',
    phone: '+91 98204 51290',
    line1: 'Floor 6, WeWork Spectrum Tower',
    line2: 'Malad West, Mindspace',
    city: 'Mumbai',
    state: 'Maharashtra',
    pincode: '400064',
  },
];

export const SAVED_CARDS: SavedCard[] = [
  {
    id: 'card-1',
    network: 'Visa',
    last4: '4242',
    expiry: '09/28',
    holderName: 'AARAV MEHTA',
  },
  {
    id: 'card-2',
    network: 'RuPay',
    last4: '8819',
    expiry: '11/27',
    holderName: 'AARAV MEHTA',
  },
];

export const POPULAR_BANKS = [
  { id: 'hdfc', name: 'HDFC Bank', short: 'HDFC' },
  { id: 'icici', name: 'ICICI Bank', short: 'ICICI' },
  { id: 'sbi', name: 'State Bank of India', short: 'SBI' },
  { id: 'axis', name: 'Axis Bank', short: 'AXIS' },
];

export const ALL_BANKS = [
  'HDFC Bank',
  'ICICI Bank',
  'State Bank of India',
  'Axis Bank',
  'Kotak Mahindra Bank',
  'Yes Bank',
  'IndusInd Bank',
  'Punjab National Bank',
  'Bank of Baroda',
  'IDFC First Bank',
  'Federal Bank',
  'Canara Bank',
];

export const DELIVERY_SLOTS: DeliverySlot[] = [
  {
    id: 'slot-standard',
    label: 'Standard Delivery',
    window: '9:00 AM – 8:00 PM',
    eta: '2–3 business days',
  },
  {
    id: 'slot-express',
    label: 'Morning Express',
    window: '8:00 AM – 12:00 PM',
    eta: 'Tomorrow',
  },
  {
    id: 'slot-weekend',
    label: 'Weekend Drop',
    window: '10:00 AM – 6:00 PM',
    eta: 'This Saturday',
  },
];
