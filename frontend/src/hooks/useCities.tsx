import { fetchCities } from '@/api/fetchCities';
import { useQuery } from '@tanstack/react-query';

const useCities = (
  link: string,
  endpoints: Record<string, string[]>,
  enabled?: boolean
) => {
  return useQuery({
    queryKey: ['api-endpoints', link, endpoints],
    queryFn: ({ signal }) => fetchCities(link, endpoints, signal),
    enabled,
    staleTime: 0,
    refetchInterval: 250,
    refetchIntervalInBackground: true,
  });
};

export default useCities;
