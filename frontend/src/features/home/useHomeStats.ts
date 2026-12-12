import { useGetApiListingsStats } from "@/shared/api/generated/endpoints";
import { countByGroup } from "./groups";

export function useHomeStats() {
  const { data, isPending, isError } = useGetApiListingsStats({
    query: { staleTime: Infinity },
  });

  const stats = data && {
    total: data.total,
    countries: data.countries,
    groups: countByGroup(data.byType),
  };

  return { stats, isPending, isError };
}
