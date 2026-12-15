export type WindowId =
  | 'nosotros'
  | 'carta'
  | 'experiencia'
  | 'promociones'
  | 'pedidos'
  | 'ubicacion'
  | 'privacidad'
  | 'admin';

export interface WindowStackItem {
  id: WindowId;
  originX: number;
  originY: number;
  openedAt: number;
}

export interface ProductRecord {
  id: number;
  externalId: string | null;
  name: string;
  category: string;
  description: string;
  price: number;
  imageUrl: string;
  isCustomerVisible: boolean;
  isAvailable: boolean;
  fudoSynced: boolean;
  manualPriceOverride: boolean;
  sortOrder: number;
}

export interface PromoRecord {
  id: number;
  title: string;
  kind: 'promo' | 'event' | string;
  schedule: string;
  eventDate: string;
  description: string;
  badgeText: string;
  isActive: boolean;
  sortOrder: number;
}

export interface EventsStatsRecord {
  id: number;
  statDate: string;
  topProductName: string;
  topProductQty: number;
  totalSalesToday: number;
  ordersCountToday: number;
  source: string;
}

export interface ContactMessageRecord {
  id: number;
  name: string;
  phone: string;
  topic: string;
  message: string;
  createdAt: string;
}

export interface BootstrapPayload {
  settings: Record<string, string>;
  products: ProductRecord[];
  promos: PromoRecord[];
  adminRegistered: boolean;
}

export interface OrderItemRecord {
  productId: number;
  externalId: string | null;
  name: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
}

export interface OrderRecord {
  id: number;
  customerName: string;
  customerPhone: string;
  orderType: 'takeaway' | 'table' | 'delivery' | string;
  tableOrAddress: string;
  notes: string;
  items: OrderItemRecord[];
  totalAmount: number;
  fudoOrderId: string;
  fudoSyncStatus: 'synced_to_fudo' | 'pending_fudo' | 'fudo_error' | string;
  fudoError: string;
  createdAt: string;
}

export interface AdminOverviewPayload extends BootstrapPayload {
  stats: EventsStatsRecord | null;
  messages: ContactMessageRecord[];
  orders: OrderRecord[];
  adminEmail: string;
}

export function formatARS(value: number): string {
  return new Intl.NumberFormat('es-AR', {
    style: 'currency',
    currency: 'ARS',
    maximumFractionDigits: 0,
  }).format(value);
}
