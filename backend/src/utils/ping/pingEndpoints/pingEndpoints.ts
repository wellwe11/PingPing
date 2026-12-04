import type { Endpoints, PingResult, Regions } from '@/types/endpoints.ts';
import { pingTarget } from '@/utils/index.ts';

const pingEndpoints = async (
  regions: Regions,
  endpoints: Endpoints,
  signal: AbortSignal,
  onResult: (result: PingResult) => void
) => {
  await Promise.all(
    Object.entries(endpoints).flatMap(([region, cities]) =>
      (regions[region] ?? [])
        .filter(({ city }) => cities.includes(city))
        .map(async ({ city, host }) => {
          const result = await pingTarget(host, signal);

          if (!result || signal.aborted) return;

          // If i need to throttle the request
          await new Promise((resolve) => setTimeout(resolve, 250));

          onResult({
            city,
            region,
            ...result,
          });
        })
    )
  );
};

export default pingEndpoints;
