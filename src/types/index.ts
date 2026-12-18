export interface Product {
  id: string; name: string; description: string; price: number;
  regularPrice?: number; discount?: number;
  discountPrice?: number; category: string; sku: string; stock: number;
  capacity: string; sizes?: string; image?: string;
  imageFront?: string; imageBack?: string; imageLeft?: string; imageRight?: string;
  featured: boolean; createdAt: string;
  totalSold?: number;
}

export interface Order {
  id: string; userId: string; status: string; totalAmount: number;
  shippingCost: number; paymentMethod?: string; paymentPhone?: string;
  paymentReceipt?: string | null;
  createdAt: string; items: OrderItem[];
  user?: { name: string | null; email: string };
}

export interface OrderItem { id: string; productId: string; quantity: number; price: number }
