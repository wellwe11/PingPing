import type { Server } from 'http';
import { WebSocketServer } from 'ws';

import { initializePingSocket } from './ping.socket.ts';

export const initializeSockets = (server: Server) => {
  const wss = new WebSocketServer({ server });

  wss.on('connection', (socket) => {
    initializePingSocket(socket);
  });

  return wss;
};
