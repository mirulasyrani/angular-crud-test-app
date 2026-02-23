export interface Product {
  id?: number;
  name: string;
  sku: string;
  description: string;
  categoryId: number;
  categoryName?: string;
  price: number;
  quantity: number;
  imageUrl?: string;
}
