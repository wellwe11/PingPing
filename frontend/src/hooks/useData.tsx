import { fetchData } from '@/api';

import { useQuery } from '@tanstack/react-query';

const useData = (link: string, enabled?: boolean) => {
  return useQuery({
    queryKey: ['api-data', link],
    queryFn: ({ signal }) => fetchData(link, signal),
    enabled,
    staleTime: 30_000,
  });
};

export default useData;
