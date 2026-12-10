export type OrderStatus = 'pendiente' | 'pagado' | 'cancelado';

export interface OrderItemRequest {
  product_id: number;
  quantity: number;
}

export interface OrderCreateRequest {
  notes?: string;
  items: OrderItemRequest[];
}

export interface OrderItem {
  id?: number;
  product_id: number;
  quantity: number;
  unit_price?: number;
  subtotal?: number;
  product_name?: string;
  name?: string;
}

export interface Order {
  id: number;
  user_id?: number;
  status: OrderStatus;
  total?: number;
  notes?: string | null;
  created_at?: string;
  items?: OrderItem[];
  [key: string]: unknown;
}
