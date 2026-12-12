import {
  AlarmSmoke, Bath, BriefcaseMedical, Check, CircleParking, CookingPot, Eye, FireExtinguisher,
  Flame, Laptop, Snowflake, Thermometer, Tv, WashingMachine, Waves, Wifi, type LucideIcon,
} from "lucide-react";

const icons: Record<string, LucideIcon> = {
  wifi: Wifi,
  kitchen: CookingPot,
  washer: WashingMachine,
  "air-conditioning": Snowflake,
  heating: Thermometer,
  workspace: Laptop,
  tv: Tv,
  pool: Waves,
  "hot-tub": Bath,
  fireplace: Flame,
  sauna: Flame,
  "panoramic-view": Eye,
  "free-parking": CircleParking,
  "smoke-alarm": AlarmSmoke,
  "first-aid-kit": BriefcaseMedical,
  "fire-extinguisher": FireExtinguisher,
  "co-alarm": AlarmSmoke,
};

export function amenityIcon(code: string): LucideIcon {
  return icons[code] ?? Check;
}
