import type { PingTarget } from '@/types/endpoints.ts';
import { normalizeURL } from '@/utils/index.ts';

const pingTarget = async (
  url: string,
  signal: AbortSignal
): Promise<PingTarget | null> => {
  const normalizedUrl = normalizeURL(url);

  try {
    // Fetch only head
    const res = await fetch(normalizedUrl, {
      method: 'HEAD',
      signal: AbortSignal.any([signal, AbortSignal.timeout(1000)]),
    });

    return {
      success: res.ok,
      status: res.status,
    };
  } catch (err) {
    if (signal.aborted) return null;

    return {
      success: false,
      error: err instanceof Error ? err.message : String(err),
    };
  }
};

export default pingTarget;
