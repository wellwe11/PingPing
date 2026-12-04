import { normalizeURL } from '@/utils/index.ts';

const pingTarget = async (
  url: string,
  signal: AbortSignal
): Promise<{
  success: boolean;
  responseTime: number;

  status?: number;
  error?: string;
} | null> => {
  const start = performance.now();

  const normalizedUrl = normalizeURL(url);

  try {
    // Fetch only head
    const res = await fetch(normalizedUrl, {
      method: 'HEAD',
      signal: AbortSignal.any([signal, AbortSignal.timeout(1000)]),
    });
    const responseTime = Math.round(performance.now() - start);

    return {
      success: res.ok,
      status: res.status,
      responseTime,
    };
  } catch (err) {
    if (signal.aborted) return null;

    const responseTime = Math.round(performance.now() - start);

    return {
      success: false,
      responseTime,
      error: err instanceof Error ? err.message : String(err),
    };
  }
};

export default pingTarget;
