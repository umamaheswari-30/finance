import {
  Home,
  UtensilsCrossed,
  Car,
  Zap,
  Clapperboard,
  HeartPulse,
  ShoppingBag,
  GraduationCap,
  Plane,
  Sparkles,
  MoreHorizontal,
  Briefcase,
  Laptop,
  TrendingUp,
  Gift,
} from "lucide-react";

const ICONS = {
  Home,
  UtensilsCrossed,
  Car,
  Zap,
  Clapperboard,
  HeartPulse,
  ShoppingBag,
  GraduationCap,
  Plane,
  Sparkles,
  MoreHorizontal,
  Briefcase,
  Laptop,
  TrendingUp,
  Gift,
};

export default function CategoryIcon({ name, className = "size-4", style }) {
  const Icon = ICONS[name] || MoreHorizontal;
  return <Icon className={className} style={style} strokeWidth={2} />;
}
