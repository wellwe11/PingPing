import WebSocket from 'ws';

import { regions } from '@/data/regions.ts';
import { pingEndpoints } from '@/utils/index.ts';
import type { Endpoints } from '@/types/endpoints.ts';

// TODO: Implement individual monitorEndpoint  & startMonitoring from chatgpt

export const startMonitoring = async (
  socket: WebSocket,
  endpoints: Endpoints,
  signal: AbortSignal
) => {
  while (!signal.aborted && socket.readyState === WebSocket.OPEN) {
    await pingEndpoints(regions, endpoints, signal, (result) => {
      if (socket.readyState !== WebSocket.OPEN) return;

      socket.send(
        JSON.stringify({
          type: 'PING_RESULT',
          data: result,
        })
      );
    });
  }
};
