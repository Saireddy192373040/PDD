export type UserRole = 'farmer' | 'buyer' | 'admin';

export type PageId =
  | 'dashboard'
  | 'ai-detection'
  | 'iot-monitor'
  | 'advisor'
  | 'my-products'
  | 'marketplace'
  | 'orders'
  | 'revenue'
  | 'market-prices'
  | 'supply-chain'
  | 'community'
  | 'database'
  | 'notifications'
  | 'analytics'
  | 'manage-farmers'
  | 'manage-buyers'
  | 'manage-orders'
  | 'profile'
  | 'reports';

export type LanguageCode = 'en' | 'hi' | 'te' | 'ta' | 'mr' | 'kn';
export type ColorMode = 'dark' | 'light';

export interface AppUser {
  id: string;
  farmer_id?: string;
  username: string;
  password?: string;
  passwordHash?: string;
  name: string;
  email: string;
  mobile: string;
  role: UserRole;
  state: string;
  district?: string;
  aadhaar?: string;
  farmName?: string;
  company?: string;
  landSize?: string;
  soilType?: string;
  irrigationType?: string;
  primaryCrop?: string;
  farmingType?: string;
  specialization?: string;
  qualification?: string;
  gps?: string;
  rating?: number;
  avatar: string;
  avatarColor: string;
  totalSales?: number;
  verified: boolean;
  is_active?: boolean;
  auth_provider?: string;
}

export interface Farm {
  id: string;
  farmer_id: string;
  farm_name: string;
  total_land: number;
  land_unit: string;
  soil_type: string;
  irrigation_type: string;
  water_source: string;
  primary_crop: string;
  farming_type: string;
  latitude: number;
  longitude: number;
  gps_location: string;
  is_organic: boolean;
}

export interface Product {
  id: string;
  emoji: string;
  name: string;
  category: string;
  variety?: string;
  farmer: string;
  farmer_id?: string;
  location: string;
  price: number;
  unit: string;
  quantity: number;
  min_order?: number;
  grade: string;
  is_organic?: boolean;
  desc?: string;
  description?: string;
  image?: string;
}

export interface Order {
  id: string;
  order_id: string;
  product_name: string;
  farmer: string;
  buyer: string;
  buyer_id?: string | null;
  quantity: string;
  total_amount: number;
  status: 'pending' | 'confirmed' | 'in_transit' | 'delivered' | 'cancelled';
  status_label?: string;
  date: string;
  payment: string;
  delivery_address?: string;
}

export interface MarketPrice {
  id?: string;
  crop: string;
  emoji: string;
  price: number;
  change: number;
  unit: string;
  market: string;
  state: string;
  trend: 'up' | 'down';
}

export interface IoTSensor {
  id: string;
  label: string;
  emoji: string;
  unit: string;
  min: number;
  max: number;
  normal: [number, number];
  value: number;
}

export interface DiseaseInfo {
  name: string;
  emoji: string;
  severity: 'healthy' | 'low' | 'medium' | 'high' | 'critical';
  confidence: [number, number];
  healthPct: [number, number];
  affectedArea: string;
  medicine: string;
  fertilizer: string;
  water: string;
  yieldLoss: string;
  recovery: string;
  risk: string;
}

export interface AIScanRecord {
  id: string;
  cropName: string;
  diseaseName: string;
  severity: string;
  confidence: number;
  healthScore: number;
  affectedArea: string;
  medicine: string;
  fertilizer: string;
  waterAdvice: string;
  imagePreview?: string;
  visionLabels: string[];
  dominantColors: string[];
  bbox: { top: number; left: number; width: number; height: number };
  createdAt: string;
}

export interface CommunityPost {
  id: string;
  author: string;
  role: string;
  avatar: string;
  avatarColor: string;
  time: string;
  content: string;
  likes: number;
  replies: number;
  tags: string[];
}

export interface NotificationItem {
  id: string;
  icon: string;
  title: string;
  desc: string;
  time: string;
  type: string;
  unread: boolean;
}

export interface Consultation {
  id: string;
  farmer: string;
  crop: string;
  issue: string;
  time: string;
  urgent: boolean;
  status: 'pending' | 'resolved';
  expert_reply?: string;
}

export interface CartItem {
  id: string;
  name: string;
  price: number;
  unit: string;
  emoji: string;
  image?: string;
  farmer: string;
  location: string;
  qty: number;
}

export interface LiveLocationState {
  detected: boolean;
  lat: number;
  lng: number;
  city: string;
  state: string;
  district: string;
  nearestMandi: string;
  mandiDistance: number;
  temp: number;
  condition: string;
  humidity: number;
  rainfall: string;
  soilMoisture: string;
}

export interface ToastMessage {
  id: string;
  msg: string;
  type: 'success' | 'error' | 'warning' | 'info';
}
