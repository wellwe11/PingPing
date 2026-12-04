import WebSocket from 'ws';

import { startMonitoring } from '@/services/index.ts';

// Fix types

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

      try {
        await startMonitoring(socket, request.endpoints, controller.signal);
      } catch (err) {
        console.error('Monitoring failed:', err);
      } finally {
        monitoring = false;
        controller = null;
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
