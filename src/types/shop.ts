export interface Shop {
  id: string;
  name: string;
  category: ShopCategory;
  rating: number;
  reviewCount: number;
  priceLevel: 1 | 2 | 3 | 4;
  image: string;
  images: string[];
  address: string;
  area: string;
  latitude: number;
  longitude: number;
  phone: string;
  website?: string;
  hours: {
    day: string;
    open: string;
    close: string;
  }[];
  isOpen: boolean;
  distance?: number;
  tags: string[];
  description: string;
}

export interface ShopCategory {
  id: string;
  name: string;
  icon: string;
  color: string;
}

export interface Review {
  id: string;
  userId: string;
  userName: string;
  userAvatar?: string;
  shopId: string;
  rating: number;
  text: string;
  images: string[];
  createdAt: string;
  helpfulCount: number;
  isHelpful: boolean;
}

export interface ReviewSummary {
  avgRating: number;
  totalReviews: number;
  distribution: [number, number, number, number, number];
}

export interface SearchFilters {
  query?: string;
  categoryId?: string;
  area?: string;
  sortBy?: 'distance' | 'rating' | 'name';
}
