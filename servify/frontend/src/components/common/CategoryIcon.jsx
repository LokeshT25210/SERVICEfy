import {
  Home,
  Zap,
  Wrench,
  Hammer,
  PaintRoller,
  Sparkles,
  Car,
  Wind,
  Laptop,
  GraduationCap,
  Truck,
  ShieldAlert,
  MoreHorizontal,
} from 'lucide-react';

const ICON_MAP = {
  Home,
  Zap,
  Wrench,
  Hammer,
  PaintRoller,
  Sparkles,
  Car,
  Wind,
  Laptop,
  GraduationCap,
  Truck,
  ShieldAlert,
};

export default function CategoryIcon({ name, className = 'w-6 h-6 text-[#E31E24]' }) {
  const Icon = ICON_MAP[name] || MoreHorizontal;
  return <Icon className={className} strokeWidth={2} />;
}
