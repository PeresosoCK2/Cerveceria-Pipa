import {
  boolean,
  integer,
  pgTable,
  serial,
  text,
  timestamp,
} from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(),
  email: text('email').notNull(),
  role: text('role').notNull().default('admin'),
  createdAt: timestamp('created_at').defaultNow(),
});

export const products = pgTable('products', {
  id: serial('id').primaryKey(),
  externalId: text('external_id').unique(),
  name: text('name').notNull(),
  category: text('category').notNull(),
  description: text('description').notNull(),
  price: integer('price').notNull(),
  imageUrl: text('image_url').notNull().default(''),
  isCustomerVisible: boolean('is_customer_visible').notNull().default(true),
  isAvailable: boolean('is_available').notNull().default(true),
  fudoSynced: boolean('fudo_synced').notNull().default(false),
  manualPriceOverride: boolean('manual_price_override').notNull().default(false),
  sortOrder: integer('sort_order').notNull().default(0),
  updatedAt: timestamp('updated_at').defaultNow(),
});

export const sales = pgTable('sales', {
  id: serial('id').primaryKey(),
  externalSaleId: text('external_sale_id').notNull().unique(),
  productExternalId: text('product_external_id'),
  productName: text('product_name').notNull(),
  quantity: integer('quantity').notNull().default(1),
  totalAmount: integer('total_amount').notNull().default(0),
  soldAt: timestamp('sold_at').notNull().defaultNow(),
});

export const eventsStats = pgTable('events_stats', {
  id: serial('id').primaryKey(),
  statDate: text('stat_date').notNull().unique(),
  topProductName: text('top_product_name').notNull(),
  topProductQty: integer('top_product_qty').notNull().default(0),
  totalSalesToday: integer('total_sales_today').notNull().default(0),
  ordersCountToday: integer('orders_count_today').notNull().default(0),
  source: text('source').notNull().default('manual'),
  updatedAt: timestamp('updated_at').defaultNow(),
});

export const promosEvents = pgTable('promos_events', {
  id: serial('id').primaryKey(),
  title: text('title').notNull(),
  kind: text('kind').notNull().default('promo'),
  schedule: text('schedule').notNull(),
  eventDate: text('event_date').notNull().default(''),
  description: text('description').notNull(),
  badgeText: text('badge_text').notNull().default(''),
  isActive: boolean('is_active').notNull().default(true),
  sortOrder: integer('sort_order').notNull().default(0),
  updatedAt: timestamp('updated_at').defaultNow(),
});

export const siteSettings = pgTable('site_settings', {
  key: text('key').primaryKey(),
  value: text('value').notNull(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

export const contactMessages = pgTable('contact_messages', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
  phone: text('phone').notNull(),
  topic: text('topic').notNull(),
  message: text('message').notNull(),
  createdAt: timestamp('created_at').defaultNow(),
});

export const orders = pgTable('orders', {
  id: serial('id').primaryKey(),
  customerName: text('customer_name').notNull(),
  customerPhone: text('customer_phone').notNull(),
  orderType: text('order_type').notNull().default('takeaway'),
  tableOrAddress: text('table_or_address').notNull().default(''),
  notes: text('notes').notNull().default(''),
  itemsJson: text('items_json').notNull(),
  totalAmount: integer('total_amount').notNull(),
  fudoOrderId: text('fudo_order_id').notNull().default(''),
  fudoSyncStatus: text('fudo_sync_status').notNull().default('pending_fudo'),
  fudoError: text('fudo_error').notNull().default(''),
  createdAt: timestamp('created_at').defaultNow(),
});
