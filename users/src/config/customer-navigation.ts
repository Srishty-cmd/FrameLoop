import {
  ArrowLeftRight,
  HandHeart,
  Heart,
  House,
  MessageCircle,
  Package,
  Settings,
  ShoppingBag,
  Sparkles,
  Tag,
  type LucideIcon,
} from 'lucide-react';

export interface CustomerNavigationItem {
  href: string;
  label: string;
  icon: LucideIcon;
}

export const customerNavigation: CustomerNavigationItem[] = [
  { href: '/dashboard', label: 'Home', icon: House },
  { href: '/marketplace', label: 'Marketplace', icon: ShoppingBag },
  { href: '/sell', label: 'Sell', icon: Tag },
  { href: '/exchange', label: 'Exchange', icon: ArrowLeftRight },
  { href: '/donate', label: 'Donate', icon: HandHeart },
  { href: '/wishlist', label: 'Wishlist', icon: Heart },
  { href: '/orders', label: 'My Orders', icon: Package },
  { href: '/ai-studio', label: 'AI Studio', icon: Sparkles },
  { href: '/messages', label: 'Messages', icon: MessageCircle },
];

export const settingsNavigation: CustomerNavigationItem = {
  href: '/settings',
  label: 'Settings',
  icon: Settings,
};
