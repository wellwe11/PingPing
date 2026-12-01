import { regions } from '@/data/regions.ts';
import { pingTarget } from '@/utils/index.ts';
import WebSocket from 'ws';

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

export const initializePingSocket = (socket: WebSocket) => {
  let monitoring = false;
  let controller: AbortController | null = null;

  socket.on('message', async (message) => {
    const request = JSON.parse(message.toString());

    if (request.type === 'START') {
      if (monitoring) return;

      console.log('Start monitoring:', request.endpoints);

      monitoring = true;
      controller = new AbortController();

      while (monitoring && socket.readyState === WebSocket.OPEN) {
        // TODO: Validate endpoints
        await pingEndpoints(
          regions,
          request.endpoints,
          controller.signal,

          (result) => {
            if (socket.readyState !== WebSocket.OPEN) return;

            socket.send(
              JSON.stringify({
                type: 'PING_RESULT',
                data: result,
              })
            );
          }
        );

        if (!monitoring) break;
      }
    }
    if (request.type === 'STOP') {
      console.log('Stop monitoring');
      monitoring = false;
      controller?.abort();
    }
  });

  socket.on('close', () => {
    monitoring = false;
    controller?.abort();
    console.log('Client disconnected');
  });
};
