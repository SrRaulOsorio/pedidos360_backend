export interface Product {
  id: number;
  category_id: number;
  name: string;
  sku: string;
  price: number;
  stock: number;
  is_active?: boolean;
}

export interface ProductCreateRequest {
  category_id: number;
  name: string;
  sku: string;
  price: number;
  stock: number;
  is_active?: boolean;
}
