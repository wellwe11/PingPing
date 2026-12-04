import WebSocket from 'ws';
import type z from 'zod';

import { startMonitoring } from '@/services/monitor.service.ts';
import { pingMessageScheme } from '@/schemas/index.ts';

type PingMessage = z.infer<typeof pingMessageScheme>;
type StartMessage = Extract<PingMessage, { type: 'START' }>;

const parseMessage = (message: WebSocket.RawData): PingMessage | undefined => {
  let request: unknown;

  try {
    request = JSON.parse(message.toString());
  } catch {
    console.error('Invalid JSON message');
    return;
  }

  const parsedMessage = pingMessageScheme.safeParse(request);

  if (!parsedMessage.success) {
    console.error('Invalid message structure', parsedMessage.error);
    return;
  }

  return parsedMessage.data;
};

const isStartMessage = (request: PingMessage): request is StartMessage =>
  request.type === 'START';

export const initializePingSocket = (socket: WebSocket) => {
  let monitoring = false;
  let controller: AbortController | null = null;

  socket.on('message', async (message) => {
    const request = parseMessage(message);
    if (!request) return;

    if (isStartMessage(request)) {
      if (monitoring) return;

      console.log('Start monitoring:', request.endpoints);

      monitoring = true;
      const currentController = new AbortController();
      controller = currentController;

      try {
        await startMonitoring(socket, request.endpoints, controller.signal);
      } catch (err) {
        console.error('Monitoring failed:', err);
      } finally {
        if (controller === currentController) {
          monitoring = false;
          controller = null;
        }
      }
    } else {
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
