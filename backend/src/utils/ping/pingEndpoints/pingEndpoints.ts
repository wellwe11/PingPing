import { pingTarget } from '@/utils/index.ts';

type Regions = Record<string, Endpoint[]>;

const pingEndpoints = async (
  regions: Regions,
  endpoints,
  signal,
  onResult: (result) => void
) => {
  await Promise.all(
    Object.entries(endpoints).flatMap(([region, cities]) =>
      (regions[region] ?? [])
        .filter(({ city }) => cities.includes(city))
        .map(async ({ city, host }) => {
          const start = Date.now();
          const result = await pingTarget(host, signal);

          if (!result || signal.aborted) return;

          // If i need to throttle the request
          // await new Promise((resolve) => setTimeout(resolve, 100));
          onResult({
            city,
            region,
            responseTime: Date.now() - start,
            ...result,
          });
        })
    )
  );
};

export default pingEndpoints;
