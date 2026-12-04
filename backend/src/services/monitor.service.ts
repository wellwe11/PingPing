import WebSocket from 'ws';

import type { Endpoints, PingResult, Region } from '@/types/endpoints.ts';
import { pingTarget } from '@/utils/index.ts';
import { regions } from '@/data/regions.ts';

// Throttle monitorEndPoints
const delay = (ms: number, signal: AbortSignal): Promise<void> =>
  new Promise<void>((resolve) => {
    if (signal.aborted) {
      resolve();
      return;
    }

    const timeout = setTimeout(() => {
      signal.removeEventListener('abort', handleAbort);
      resolve();
    }, ms);

    const handleAbort = () => {
      clearTimeout(timeout);
      resolve();
    };

    signal.addEventListener('abort', handleAbort, { once: true });
  });

const monitorEndPoints = async (
  region: Region,
  city: string,
  host: string,
  signal: AbortSignal,
  onResult: (result: PingResult) => void
) => {
  while (!signal.aborted) {
    const start = Date.now();
    const result = await pingTarget(host, signal);

    if (!result || signal.aborted) return;

    onResult({
      city,
      region,
      responseTime: Date.now() - start,
      ...result,
    });

    await delay(250, signal);
  }
};

export const startMonitoring = async (
  socket: WebSocket,
  endpoints: Endpoints,
  signal: AbortSignal
) => {
  const tasks = Object.entries(endpoints).flatMap(([region, cities]) => {
    const regionKey = region as Region;

    return (regions[regionKey] ?? [])
      .filter(({ city }) => cities?.includes(city))
      .map(({ city, host }) =>
        monitorEndPoints(regionKey, city, host, signal, (result) => {
          if (signal.aborted || socket.readyState !== WebSocket.OPEN) return;

          socket.send(
            JSON.stringify({
              type: 'PING_RESULT',
              data: result,
            })
          );
        })
      );
  });

  await Promise.all(tasks);
};
