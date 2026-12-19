import type { ComponentType, SVGProps } from "react";

import All from "./svg/all.svg?react";
import Apartments from "./svg/apartments.svg?react";
import Cities from "./svg/cities.svg?react";
import Desert from "./svg/desert.svg?react";
import Forest from "./svg/forest.svg?react";
import Homes from "./svg/homes.svg?react";
import Hotels from "./svg/hotels.svg?react";
import Lakes from "./svg/lakes.svg?react";
import Mountains from "./svg/mountains.svg?react";
import Sea from "./svg/sea.svg?react";
import Search from "./svg/search.svg?react";
import Support from "./svg/support.svg?react";
import Unusual from "./svg/unusual.svg?react";

export type IconComponent = ComponentType<SVGProps<SVGSVGElement>>;

export const icons = {
  all: All,
  apartments: Apartments,
  cities: Cities,
  desert: Desert,
  forest: Forest,
  homes: Homes,
  hotels: Hotels,
  lakes: Lakes,
  mountains: Mountains,
  sea: Sea,
  search: Search,
  support: Support,
  unusual: Unusual,
} as const satisfies Record<string, IconComponent>;

export type IconName = keyof typeof icons;