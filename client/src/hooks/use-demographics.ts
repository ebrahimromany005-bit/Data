import { useQuery } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";

// Hook for fetching the full analysis metrics
export function useDemographicAnalysis() {
  return useQuery({
    queryKey: [api.analysis.get.path],
    queryFn: async () => {
      const res = await fetch(api.analysis.get.path);
      if (!res.ok) throw new Error("Failed to fetch analysis");
      return api.analysis.get.responses[200].parse(await res.json());
    },
  });
}

// Hook for fetching paginated raw data
export function useDemographicData(limit = 50, offset = 0) {
  return useQuery({
    queryKey: [api.data.list.path, limit, offset],
    queryFn: async () => {
      // Manually constructing URL with params since route definition inputs are optional/validated
      const url = `${api.data.list.path}?limit=${limit}&offset=${offset}`;
      const res = await fetch(url);
      if (!res.ok) throw new Error("Failed to fetch demographic data");
      return api.data.list.responses[200].parse(await res.json());
    },
    keepPreviousData: true, // Keep old data while fetching new page for smooth transitions
  });
}
