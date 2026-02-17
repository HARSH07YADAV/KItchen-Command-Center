export type OrderStatus = 'PENDING' | 'CONFIRMED' | 'BAKING' | 'READY' | 'PICKED_UP' | 'CANCELLED'
export type Priority = 'LOW' | 'NORMAL' | 'HIGH' | 'URGENT'
export type OrderSource = 'INSTAGRAM' | 'WHATSAPP' | 'PHONE' | 'WALK_IN' | 'WEBSITE'

export interface Customer {
  id: string
  name: string
  phone?: string | null
  email?: string | null
  instagram?: string | null
  whatsapp?: string | null
  createdAt: string
  updatedAt: string
}

export interface CakePreset {
  id: string
  name: string
  description?: string | null
  basePrice: number
  sizes: string
  flavors: string
  isActive: boolean
  createdAt: string
  updatedAt: string
}

export interface Order {
  id: string
  customerId: string
  customer: Customer
  cakePresetId?: string | null
  cakePreset?: CakePreset | null
  cakeName: string
  cakeSize: string
  cakeFlavor: string
  customMessage?: string | null
  quantity: number
  price: number
  isPaid: boolean
  paymentPhoto?: string | null
  status: OrderStatus
  priority: Priority
  pickupDate: string
  pickupTime?: string | null
  notes?: string | null
  source: OrderSource
  createdAt: string
  updatedAt: string
}

export const STATUS_CONFIG: Record<OrderStatus, { label: string; color: string; bg: string }> = {
  PENDING: { label: 'Pending', color: 'text-gray-600', bg: 'bg-gray-100' },
  CONFIRMED: { label: 'Confirmed', color: 'text-blue-600', bg: 'bg-blue-100' },
  BAKING: { label: 'Baking', color: 'text-orange-600', bg: 'bg-orange-100' },
  READY: { label: 'Ready', color: 'text-green-600', bg: 'bg-green-100' },
  PICKED_UP: { label: 'Picked Up', color: 'text-purple-600', bg: 'bg-purple-100' },
  CANCELLED: { label: 'Cancelled', color: 'text-red-600', bg: 'bg-red-100' },
}

export const PRIORITY_CONFIG: Record<Priority, { label: string; color: string; bg: string }> = {
  LOW: { label: 'Low', color: 'text-gray-500', bg: 'bg-gray-50' },
  NORMAL: { label: 'Normal', color: 'text-blue-500', bg: 'bg-blue-50' },
  HIGH: { label: 'High', color: 'text-orange-500', bg: 'bg-orange-50' },
  URGENT: { label: 'Urgent', color: 'text-red-500', bg: 'bg-red-50' },
}

export const SOURCE_CONFIG: Record<OrderSource, { label: string; icon: string }> = {
  INSTAGRAM: { label: 'Instagram', icon: '📷' },
  WHATSAPP: { label: 'WhatsApp', icon: '💬' },
  PHONE: { label: 'Phone', icon: '📞' },
  WALK_IN: { label: 'Walk-in', icon: '🚶' },
  WEBSITE: { label: 'Website', icon: '🌐' },
}

export const DEFAULT_CAKE_SIZES = [
  { label: 'Small (6")', value: 'SMALL', multiplier: 1 },
  { label: 'Medium (8")', value: 'MEDIUM', multiplier: 1.5 },
  { label: 'Large (10")', value: 'LARGE', multiplier: 2 },
  { label: 'Extra Large (12")', value: 'XL', multiplier: 2.5 },
]

export const DEFAULT_CAKE_FLAVORS = [
  'Chocolate',
  'Vanilla',
  'Red Velvet',
  'Black Forest',
  'Butterscotch',
  'Strawberry',
  'Mango',
  'Pineapple',
  'Carrot',
  'Cheesecake',
]

export const DEFAULT_CAKE_PRESETS = [
  { name: 'Birthday Cake', basePrice: 800, description: 'Classic birthday cake with custom design' },
  { name: 'Wedding Cake', basePrice: 3000, description: 'Multi-tier elegant wedding cake' },
  { name: 'Cupcakes (Dozen)', basePrice: 600, description: '12 decorated cupcakes' },
  { name: 'Cheesecake', basePrice: 1200, description: 'Creamy New York style cheesecake' },
  { name: 'Photo Cake', basePrice: 1500, description: 'Cake with edible photo print' },
  { name: 'Designer Cake', basePrice: 2500, description: 'Custom 3D sculpted cake' },
]