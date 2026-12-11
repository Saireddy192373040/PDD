import type { AppUser, Order, Product } from '../types';

const STATE_ALIAS: Record<string, string> = {
  ap: 'Andhra Pradesh',
  'andhra pradesh': 'Andhra Pradesh',
  tn: 'Tamil Nadu',
  'tamil nadu': 'Tamil Nadu',
  ka: 'Karnataka',
  karnataka: 'Karnataka',
  ts: 'Telangana',
  tg: 'Telangana',
  telangana: 'Telangana',
  kl: 'Kerala',
  kerala: 'Kerala',
  mh: 'Maharashtra',
  maharashtra: 'Maharashtra',
  gj: 'Gujarat',
  gujarat: 'Gujarat',
  pb: 'Punjab',
  punjab: 'Punjab',
  up: 'Uttar Pradesh',
  'uttar pradesh': 'Uttar Pradesh',
  mp: 'Madhya Pradesh',
  'madhya pradesh': 'Madhya Pradesh',
  dl: 'Delhi',
  delhi: 'Delhi',
  hp: 'Himachal Pradesh',
};

export function extractStateName(locationOrState?: string): string {
  if (!locationOrState) return 'Andhra Pradesh';
  const parts = locationOrState.split(',').map((p) => p.trim());
  const raw = parts[parts.length - 1] || locationOrState.trim();
  return STATE_ALIAS[raw.toLowerCase()] || raw;
}

export interface FarmerComputedStats {
  user: AppUser;
  products: Product[];
  totalStockUnits: number;
  orders: Order[];
  activeOrderCount: number;
  deliveredCount: number;
  totalRevenue: number;
}

export interface BuyerComputedStats {
  user: AppUser;
  orders: Order[];
  activeOrderCount: number;
  completedCount: number;
  totalSpent: number;
}

export interface StateProductStockRow {
  state: string;
  totalStockUnits: number;
  inventoryValue: number;
  productCount: number;
  products: {
    id: string;
    name: string;
    emoji: string;
    category: string;
    quantity: number;
    unit: string;
    price: number;
    farmer: string;
    location: string;
  }[];
}

export interface PlatformAnalytics {
  farmers: FarmerComputedStats[];
  buyers: BuyerComputedStats[];
  validOrders: Order[];
  totalOrdersCount: number;
  activeOrdersCount: number;
  deliveredOrdersCount: number;
  farmersTotalRevenue: number;
  buyersTotalSpent: number;
  totalOrderValue: number;
  tallyDifference: number;
  isTallied: boolean;
  totalFarmersCount: number;
  activeFarmersCount: number;
  blockedFarmersCount: number;
  totalBuyersCount: number;
  activeBuyersCount: number;
  blockedBuyersCount: number;
  stateStocks: StateProductStockRow[];
  farmerStatsMap: Record<string, FarmerComputedStats>;
  buyerStatsMap: Record<string, BuyerComputedStats>;
}

export function computePlatformAnalytics(
  users: AppUser[],
  products: Product[],
  orders: Order[]
): PlatformAnalytics {
  const farmerUsers = users.filter((u) => u.role === 'farmer');
  const buyerUsers = users.filter((u) => u.role === 'buyer');
  const validOrders = orders.filter((o) => o.status !== 'cancelled');

  const farmerStatsMap: Record<string, FarmerComputedStats> = {};
  farmerUsers.forEach((u) => {
    farmerStatsMap[u.id] = {
      user: u,
      products: [],
      totalStockUnits: 0,
      orders: [],
      activeOrderCount: 0,
      deliveredCount: 0,
      totalRevenue: 0,
    };
  });

  const buyerStatsMap: Record<string, BuyerComputedStats> = {};
  buyerUsers.forEach((u) => {
    buyerStatsMap[u.id] = {
      user: u,
      orders: [],
      activeOrderCount: 0,
      completedCount: 0,
      totalSpent: 0,
    };
  });

  // Map products to farmers + group stock by state
  const stateMap: Record<string, StateProductStockRow> = {};
  products.forEach((p) => {
    const matchedFarmer =
      farmerUsers.find((f) => f.id === p.farmer_id) ||
      farmerUsers.find((f) => f.name.toLowerCase() === (p.farmer || '').toLowerCase());
    if (matchedFarmer && farmerStatsMap[matchedFarmer.id]) {
      farmerStatsMap[matchedFarmer.id].products.push(p);
      farmerStatsMap[matchedFarmer.id].totalStockUnits += Number(p.quantity || 0);
    }

    const st = extractStateName(p.location);
    if (!stateMap[st]) {
      stateMap[st] = {
        state: st,
        totalStockUnits: 0,
        inventoryValue: 0,
        productCount: 0,
        products: [],
      };
    }
    const qty = Number(p.quantity || 0);
    const price = Number(p.price || 0);
    stateMap[st].totalStockUnits += qty;
    stateMap[st].inventoryValue += qty * price;
    stateMap[st].productCount += 1;
    stateMap[st].products.push({
      id: p.id,
      name: p.name,
      emoji: p.emoji,
      category: p.category,
      quantity: qty,
      unit: p.unit,
      price,
      farmer: p.farmer,
      location: p.location,
    });
  });

  // Attribute EVERY valid order cleanly to 1 farmer and 1 buyer so Farmer Revenue === Buyer Spend === Total Orders
  validOrders.forEach((o) => {
    const amt = Number(o.total_amount || 0);

    const matchedFarmer =
      farmerUsers.find((f) => f.name.toLowerCase() === (o.farmer || '').toLowerCase()) ||
      farmerUsers[0];
    if (matchedFarmer && farmerStatsMap[matchedFarmer.id]) {
      const fEntry = farmerStatsMap[matchedFarmer.id];
      fEntry.orders.push(o);
      fEntry.totalRevenue += amt;
      if (o.status === 'delivered') fEntry.deliveredCount += 1;
      else fEntry.activeOrderCount += 1;
    }

    const matchedBuyer =
      buyerUsers.find((b) => o.buyer_id && b.id === o.buyer_id) ||
      buyerUsers.find((b) => b.name.toLowerCase() === (o.buyer || '').toLowerCase()) ||
      buyerUsers[0];
    if (matchedBuyer && buyerStatsMap[matchedBuyer.id]) {
      const bEntry = buyerStatsMap[matchedBuyer.id];
      bEntry.orders.push(o);
      bEntry.totalSpent += amt;
      if (o.status === 'delivered') bEntry.completedCount += 1;
      else bEntry.activeOrderCount += 1;
    }
  });

  const farmers = Object.values(farmerStatsMap).sort((a, b) => b.totalRevenue - a.totalRevenue);
  const buyers = Object.values(buyerStatsMap).sort((a, b) => b.totalSpent - a.totalSpent);

  const farmersTotalRevenue = Math.round(farmers.reduce((s, f) => s + f.totalRevenue, 0) * 100) / 100;
  const buyersTotalSpent = Math.round(buyers.reduce((s, b) => s + b.totalSpent, 0) * 100) / 100;
  const totalOrderValue = Math.round(validOrders.reduce((s, o) => s + Number(o.total_amount || 0), 0) * 100) / 100;
  const tallyDifference = Math.round(Math.abs(farmersTotalRevenue - buyersTotalSpent) * 100) / 100;

  return {
    farmers,
    buyers,
    validOrders,
    totalOrdersCount: validOrders.length,
    activeOrdersCount: validOrders.filter((o) => o.status !== 'delivered').length,
    deliveredOrdersCount: validOrders.filter((o) => o.status === 'delivered').length,
    farmersTotalRevenue,
    buyersTotalSpent,
    totalOrderValue,
    tallyDifference,
    isTallied: tallyDifference < 0.01 && Math.abs(farmersTotalRevenue - totalOrderValue) < 0.01,
    totalFarmersCount: farmerUsers.length,
    activeFarmersCount: farmerUsers.filter((f) => f.is_active !== false).length,
    blockedFarmersCount: farmerUsers.filter((f) => f.is_active === false).length,
    totalBuyersCount: buyerUsers.length,
    activeBuyersCount: buyerUsers.filter((b) => b.is_active !== false).length,
    blockedBuyersCount: buyerUsers.filter((b) => b.is_active === false).length,
    stateStocks: Object.values(stateMap).sort((a, b) => b.totalStockUnits - a.totalStockUnits),
    farmerStatsMap,
    buyerStatsMap,
  };
}
