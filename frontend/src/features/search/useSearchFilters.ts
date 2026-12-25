import { useCallback, useMemo } from "react";
import { useSearchParams } from "react-router";
import { parseFilters, serializeFilters, type SearchFilters } from "./searchParams";

export function useSearchFilters() {
  const [sp, setSp] = useSearchParams();
  const filters = useMemo(() => parseFilters(sp), [sp]);

  const update = useCallback(
    (patch: Partial<SearchFilters>, options?: { replace?: boolean }) => {
      const next = { ...filters, ...patch, page: patch.page ?? 1 };
      if (patch.where) next.bounds = null;
      setSp(serializeFilters(next), options);
    },
    [filters, setSp],
  );

  const reset = useCallback(() => setSp(new URLSearchParams()), [setSp]);

  return { filters, update, reset };
}