export interface Category {
  id: number;
  name: string;
  description?: string | null;
  is_active?: boolean;
}

export interface CategoryCreateRequest {
  name: string;
  description?: string;
  is_active?: boolean;
}
