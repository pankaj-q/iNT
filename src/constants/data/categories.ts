import type { ShopCategory } from '@/types/shop';

export const CATEGORIES: ShopCategory[] = [
  { id: 'restaurant', name: 'Restaurants', icon: 'fork.knife', color: '#FF6B6B' },
  { id: 'cafe', name: 'Cafes', icon: 'cup.and.saucer', color: '#D4A574' },
  { id: 'grocery', name: 'Grocery', icon: 'cart', color: '#51CF66' },
  { id: 'pharmacy', name: 'Pharmacy', icon: 'pill', color: '#339AF0' },
  { id: 'electronics', name: 'Electronics', icon: 'desktopcomputer', color: '#845EF7' },
  { id: 'software', name: 'Software & IT', icon: 'laptopcomputer', color: '#4DABF7' },
  { id: 'fashion', name: 'Fashion', icon: 'tshirt', color: '#F06595' },
  { id: 'jewelry', name: 'Jewelers', icon: 'sparkle', color: '#FAB005' },
  { id: 'bakery', name: 'Bakeries', icon: 'birthday.cake', color: '#FCC419' },
  { id: 'fitness', name: 'Fitness', icon: 'figure.walk', color: '#20C997' },
  { id: 'salon', name: 'Salons', icon: 'scissors', color: '#BE4BDB' },
  { id: 'hardware', name: 'Hardware Store', icon: 'wrench', color: '#FF922B' },
  { id: 'carpenter', name: 'Carpentry', icon: 'hammer', color: '#A68B6B' },
  { id: 'blacksmith', name: 'Blacksmith', icon: 'flame', color: '#E8590C' },
  { id: 'bookstore', name: 'Bookstores', icon: 'book', color: '#748FFC' },
  { id: 'pet', name: 'Pet Stores', icon: 'pawprint', color: '#E599F7' },
  { id: 'plumbing', name: 'Plumbing', icon: 'drop', color: '#15AABF' },
  { id: 'electrician', name: 'Electricians', icon: 'bolt', color: '#FFD43B' },
  { id: 'automotive', name: 'Auto Repair', icon: 'car', color: '#868E96' },
  { id: 'tailor', name: 'Tailors', icon: 'scissors', color: '#E599F7' },
];

export function categoryPriority(id: string): number {
  switch (id) {
    case 'restaurant': case 'cafe': case 'grocery': case 'bakery':
      return 100;
    case 'salon': case 'pharmacy': case 'fitness':
      return 80;
    case 'hardware': case 'plumbing': case 'electrician': case 'automotive':
      return 60;
    case 'fashion': case 'electronics': case 'jewelry': case 'bookstore': case 'pet':
      return 40;
    default:
      return 20;
  }
}
