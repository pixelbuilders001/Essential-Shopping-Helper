export interface Product {
  id: string;
  name: string;
  brand: string;
  price: number;
  originalPrice?: number;
  unit: string;
  category: string;
  categoryId: string;
  icon: string;
  color: string;
  rating: number;
  reviews: number;
  inStock: boolean;
  isFeatured?: boolean;
  isOrganic?: boolean;
}

export interface Category {
  id: string;
  name: string;
  icon: string;
  color: string;
  count: number;
}

export const CATEGORIES: Category[] = [
  { id: 'produce', name: 'Produce', icon: 'leaf', color: '#16A34A', count: 24 },
  { id: 'dairy', name: 'Dairy', icon: 'cafe', color: '#0EA5E9', count: 18 },
  { id: 'bakery', name: 'Bakery', icon: 'pizza', color: '#D97706', count: 12 },
  { id: 'meat', name: 'Meat', icon: 'restaurant', color: '#DC2626', count: 16 },
  { id: 'beverages', name: 'Drinks', icon: 'wine', color: '#7C3AED', count: 30 },
  { id: 'snacks', name: 'Snacks', icon: 'fast-food', color: '#EA580C', count: 22 },
  { id: 'frozen', name: 'Frozen', icon: 'snow', color: '#06B6D4', count: 14 },
  { id: 'medicine', name: 'Medicine', icon: 'medkit', color: '#E11D48', count: 20 },
  { id: 'personal', name: 'Personal', icon: 'sparkles', color: '#8B5CF6', count: 15 },
  { id: 'cleaning', name: 'Cleaning', icon: 'sparkles', color: '#0891B2', count: 10 },
];

export const PRODUCTS: Product[] = [
  // Produce
  { id: 'p1', name: 'Organic Avocados', brand: 'FreshFarm', price: 5.99, originalPrice: 7.99, unit: 'bag of 4', category: 'Produce', categoryId: 'produce', icon: 'leaf', color: '#16A34A', rating: 4.8, reviews: 234, inStock: true, isFeatured: true, isOrganic: true },
  { id: 'p2', name: 'Baby Spinach', brand: 'Green Valley', price: 3.49, unit: '5 oz bag', category: 'Produce', categoryId: 'produce', icon: 'leaf', color: '#15803D', rating: 4.6, reviews: 189, inStock: true, isOrganic: true },
  { id: 'p3', name: 'Roma Tomatoes', brand: 'SunRipe', price: 2.99, unit: 'per lb', category: 'Produce', categoryId: 'produce', icon: 'leaf', color: '#DC2626', rating: 4.5, reviews: 156, inStock: true },
  { id: 'p4', name: 'Fuji Apples', brand: 'OrchardFresh', price: 4.49, unit: 'bag of 6', category: 'Produce', categoryId: 'produce', icon: 'leaf', color: '#EF4444', rating: 4.7, reviews: 312, inStock: true, isFeatured: true },
  { id: 'p5', name: 'Blueberries', brand: 'WildPick', price: 5.49, originalPrice: 6.99, unit: 'pint', category: 'Produce', categoryId: 'produce', icon: 'leaf', color: '#7C3AED', rating: 4.9, reviews: 421, inStock: true, isOrganic: true },
  { id: 'p6', name: 'Yellow Bananas', brand: 'TropicBest', price: 1.29, unit: 'per lb', category: 'Produce', categoryId: 'produce', icon: 'leaf', color: '#EAB308', rating: 4.4, reviews: 98, inStock: true },

  // Dairy
  { id: 'd1', name: 'Whole Milk', brand: 'Horizon Organic', price: 4.99, unit: '1 gallon', category: 'Dairy', categoryId: 'dairy', icon: 'cafe', color: '#0EA5E9', rating: 4.7, reviews: 301, inStock: true, isFeatured: true, isOrganic: true },
  { id: 'd2', name: 'Greek Yogurt', brand: "Chobani", price: 5.49, originalPrice: 6.49, unit: '32 oz', category: 'Dairy', categoryId: 'dairy', icon: 'cafe', color: '#38BDF8', rating: 4.8, reviews: 567, inStock: true },
  { id: 'd3', name: 'Cheddar Cheese', brand: 'Tillamook', price: 6.99, unit: '16 oz block', category: 'Dairy', categoryId: 'dairy', icon: 'cafe', color: '#F59E0B', rating: 4.6, reviews: 234, inStock: true },
  { id: 'd4', name: 'Free Range Eggs', brand: 'Pete & Gerry\'s', price: 7.49, unit: 'dozen', category: 'Dairy', categoryId: 'dairy', icon: 'cafe', color: '#FEF3C7', rating: 4.9, reviews: 678, inStock: true, isOrganic: true },
  { id: 'd5', name: 'Almond Milk', brand: 'Silk', price: 3.99, unit: '64 oz', category: 'Dairy', categoryId: 'dairy', icon: 'cafe', color: '#FCD34D', rating: 4.5, reviews: 189, inStock: true },

  // Beverages
  { id: 'b1', name: 'Sparkling Water', brand: 'LaCroix', price: 5.99, unit: '12-pack', category: 'Beverages', categoryId: 'beverages', icon: 'wine', color: '#7C3AED', rating: 4.6, reviews: 445, inStock: true, isFeatured: true },
  { id: 'b2', name: 'Cold Brew Coffee', brand: 'Chameleon', price: 8.99, originalPrice: 10.99, unit: '32 oz', category: 'Beverages', categoryId: 'beverages', icon: 'wine', color: '#78350F', rating: 4.8, reviews: 334, inStock: true },
  { id: 'b3', name: 'Green Tea', brand: 'Bigelow', price: 4.49, unit: '40 bags', category: 'Beverages', categoryId: 'beverages', icon: 'wine', color: '#16A34A', rating: 4.5, reviews: 223, inStock: true },
  { id: 'b4', name: 'Orange Juice', brand: 'Tropicana', price: 5.79, unit: '52 oz', category: 'Beverages', categoryId: 'beverages', icon: 'wine', color: '#EA580C', rating: 4.4, reviews: 167, inStock: true },

  // Snacks
  { id: 's1', name: 'Almonds Roasted', brand: 'Blue Diamond', price: 9.99, unit: '16 oz', category: 'Snacks', categoryId: 'snacks', icon: 'fast-food', color: '#EA580C', rating: 4.7, reviews: 289, inStock: true, isFeatured: true },
  { id: 's2', name: 'Dark Chocolate', brand: 'Lindt 85%', price: 3.49, originalPrice: 4.49, unit: '3.5 oz bar', category: 'Snacks', categoryId: 'snacks', icon: 'fast-food', color: '#7C2D12', rating: 4.8, reviews: 512, inStock: true },
  { id: 's3', name: 'Tortilla Chips', brand: "Siete", price: 6.49, unit: '5 oz bag', category: 'Snacks', categoryId: 'snacks', icon: 'fast-food', color: '#D97706', rating: 4.5, reviews: 178, inStock: true },
  { id: 's4', name: 'Mixed Nuts', brand: 'Planters', price: 8.99, unit: '15.25 oz', category: 'Snacks', categoryId: 'snacks', icon: 'fast-food', color: '#92400E', rating: 4.6, reviews: 234, inStock: true },

  // Medicine
  { id: 'm1', name: 'Vitamin D3 5000IU', brand: 'NatureWise', price: 14.99, originalPrice: 19.99, unit: '360 softgels', category: 'Medicine', categoryId: 'medicine', icon: 'medkit', color: '#E11D48', rating: 4.9, reviews: 1234, inStock: true, isFeatured: true },
  { id: 'm2', name: 'Ibuprofen 200mg', brand: 'Advil', price: 9.99, unit: '100 tablets', category: 'Medicine', categoryId: 'medicine', icon: 'medkit', color: '#DC2626', rating: 4.7, reviews: 890, inStock: true },
  { id: 'm3', name: 'Fish Oil Omega-3', brand: 'Nordic Naturals', price: 28.99, originalPrice: 34.99, unit: '120 softgels', category: 'Medicine', categoryId: 'medicine', icon: 'medkit', color: '#0EA5E9', rating: 4.8, reviews: 567, inStock: true },
  { id: 'm4', name: 'Melatonin 5mg', brand: 'Natrol', price: 8.49, unit: '90 tablets', category: 'Medicine', categoryId: 'medicine', icon: 'medkit', color: '#7C3AED', rating: 4.6, reviews: 445, inStock: true },
  { id: 'm5', name: 'Vitamin C 1000mg', brand: 'Nature Made', price: 12.99, unit: '100 tablets', category: 'Medicine', categoryId: 'medicine', icon: 'medkit', color: '#EA580C', rating: 4.7, reviews: 334, inStock: true },
  { id: 'm6', name: 'Allergy Relief', brand: 'Zyrtec', price: 19.99, originalPrice: 24.99, unit: '45 tablets', category: 'Medicine', categoryId: 'medicine', icon: 'medkit', color: '#0891B2', rating: 4.5, reviews: 678, inStock: true },
  { id: 'm7', name: 'Probiotic 50B', brand: 'Garden of Life', price: 32.99, unit: '30 capsules', category: 'Medicine', categoryId: 'medicine', icon: 'medkit', color: '#16A34A', rating: 4.8, reviews: 345, inStock: true },
  { id: 'm8', name: 'Zinc + Elderberry', brand: 'Zicam', price: 13.99, unit: '60 gummies', category: 'Medicine', categoryId: 'medicine', icon: 'medkit', color: '#7C3AED', rating: 4.6, reviews: 223, inStock: true },

  // Bakery
  { id: 'bk1', name: 'Sourdough Bread', brand: 'La Brea', price: 5.99, unit: '24 oz loaf', category: 'Bakery', categoryId: 'bakery', icon: 'pizza', color: '#D97706', rating: 4.7, reviews: 234, inStock: true, isFeatured: true },
  { id: 'bk2', name: 'Whole Wheat Tortillas', brand: 'Mission', price: 4.49, unit: '10 count', category: 'Bakery', categoryId: 'bakery', icon: 'pizza', color: '#92400E', rating: 4.5, reviews: 156, inStock: true },

  // Personal Care
  { id: 'pc1', name: 'Hand Sanitizer', brand: 'Purell', price: 6.99, unit: '12 oz', category: 'Personal', categoryId: 'personal', icon: 'sparkles', color: '#8B5CF6', rating: 4.8, reviews: 567, inStock: true },
  { id: 'pc2', name: 'Shampoo', brand: "Dove", price: 7.99, unit: '12 oz', category: 'Personal', categoryId: 'personal', icon: 'sparkles', color: '#A78BFA', rating: 4.6, reviews: 312, inStock: true },
];

export const FEATURED_PRODUCTS = PRODUCTS.filter(p => p.isFeatured);
