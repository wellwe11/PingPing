import { useEffect } from 'react';

import { updatePingResultAtom } from '@/pages/HomePage/atoms/updatePingResultAtom';
import { useSetAtom } from 'jotai';

const useLivePings = (
  endpoints: Record<string, string[]>,
  enabled: boolean
) => {
  const updatePingResult = useSetAtom(updatePingResultAtom);
  useEffect(() => {
    if (!enabled) return;

    let disposed = false;
    const socket = new WebSocket('ws://localhost:3000');

    socket.onopen = () => {
      if (disposed) {
        socket.close();
        return;
      }
      socket.send(
        JSON.stringify({
          type: 'START',
          endpoints,
        })
      );
    };

    socket.onmessage = (event) => {
      if (disposed) return;

      const message = JSON.parse(event.data);

      if (message.type === 'PING_RESULT') {
        const { region, city, ...result } = message.data;

        updatePingResult({
          region,
          city,
          result,
        });
      }
    };

    socket.onerror = (error) => {
      console.error('WebSocket error:', error);
    };

    return () => {
      disposed = true;
      if (socket.readyState === WebSocket.OPEN) {
        socket.send(JSON.stringify({ type: 'STOP' }));
        socket.close();
      }
    };
  }, [enabled, updatePingResult, endpoints]);
};

export default useLivePings;
