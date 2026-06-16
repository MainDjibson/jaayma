// ─── Types globaux JAAYMA ────────────────────────────────────────────────────

export type UserRole =
  | 'super_admin'
  | 'manager'
  | 'seller'
  | 'buyer'
  | 'deliverer'
  | 'influencer';

export interface User {
  id: string;
  full_name: string;
  email: string;
  phone: string | null;
  role: UserRole;
  avatar_url: string | null;
  is_active: boolean;
  balance: number;
  created_at: string;
}

export interface Category {
  id: string;
  name_fr: string;
  name_en: string;
  icon: string;
  parent_id: string | null;
}

export interface Product {
  id: string;
  seller_id: string;
  title: string;
  description: string | null;
  price: number;
  stock: number;
  category_id: string | null;
  images: string[];
  is_active: boolean;
  created_at: string;
  seller?: Pick<User, 'id' | 'full_name' | 'avatar_url'>;
  category?: Category;
}

export type OrderStatus =
  | 'pending'
  | 'confirmed'
  | 'delivering'
  | 'delivered'
  | 'cancelled'
  | 'disputed';

export type PaymentMethod = 'wave' | 'orange_money' | 'cash';
export type PaymentStatus = 'pending' | 'succeeded' | 'failed' | 'cancelled';

export interface Order {
  id: string;
  buyer_id: string;
  seller_id: string;
  product_id: string;
  quantity: number;
  unit_price: number;
  total_price: number;
  platform_fee: number | null;
  influencer_id: string | null;
  influencer_fee: number | null;
  promo_code: string | null;
  status: OrderStatus;
  delivery_code: string | null;
  payment_method: PaymentMethod | null;
  payment_status: PaymentStatus;
  created_at: string;
  product?: Product;
  buyer?: Pick<User, 'id' | 'full_name' | 'phone'>;
  seller?: Pick<User, 'id' | 'full_name' | 'phone'>;
}

export type DeliveryStatus = 'assigned' | 'in_progress' | 'delivered' | 'failed';

export interface Delivery {
  id: string;
  order_id: string;
  deliverer_id: string | null;
  address_pickup: string | null;
  address_dropoff: string | null;
  scheduled_at: string | null;
  status: DeliveryStatus;
  delivery_code: string | null;
  notes: string | null;
  created_at: string;
  order?: Order;
  deliverer?: Pick<User, 'id' | 'full_name' | 'phone'>;
}

export interface PromoCode {
  id: string;
  code: string;
  influencer_id: string;
  usage_count: number;
  is_active: boolean;
  created_at: string;
}

export type TransactionType = 'sale_credit' | 'commission' | 'withdrawal' | 'refund';

export interface Transaction {
  id: string;
  user_id: string;
  order_id: string | null;
  type: TransactionType;
  amount: number;
  balance_before: number | null;
  balance_after: number | null;
  description: string | null;
  created_at: string;
}

export interface PlatformConfig {
  id: string;
  key: string;
  value: string;
  updated_by: string | null;
  updated_at: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface AuthSession {
  token: string;
  user: User;
}
