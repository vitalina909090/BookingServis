import { icons, type IconComponent } from "./icons";


export type Category = {
  id: string;
  label: string;
  icon: IconComponent;
  dot: string;
  tags: string[];
};

export const CATEGORIES: Category[] = [
  { id: "sea", label: "By the sea", icon: icons.sea, dot: "bg-cat-sea", tags: ["by-the-sea"] },
  { id: "mountains", label: "Mountains", icon: icons.mountains, dot: "bg-cat-mountains", tags: ["mountains"] },
  { id: "cities", label: "Cities", icon: icons.cities, dot: "bg-accent", tags: ["city"] },
  { id: "forest", label: "Forest", icon: icons.forest, dot: "bg-cat-forest", tags: ["forest"] },
  { id: "lakes", label: "Lakes", icon: icons.lakes, dot: "bg-cat-lakes", tags: ["lake"] },
  { id: "desert", label: "Desert", icon: icons.desert, dot: "bg-gold", tags: ["desert"] },
  { id: "unusual", label: "Unusual", icon: icons.unusual, dot: "bg-accent", tags: ["unique"] },
];

export const isCategoryActive = (category: Category, tags: string[]) =>
  category.tags.some((t) => tags.includes(t));

export function toggleCategory(category: Category, tags: string[]): string[] {
  if (isCategoryActive(category, tags)) return tags.filter((t) => !category.tags.includes(t));
  return [...tags, ...category.tags.filter((t) => !tags.includes(t))];
}