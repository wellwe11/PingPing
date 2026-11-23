import { useEffect, useState } from 'react';

import { fetchData } from '@/api';

const useData = (link: string) => {
  const [data, setData] = useState<unknown>(null);
  const [error, setError] = useState<Error | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();

    const getData = async () => {
      setLoading(true);
      setError(null);
      setData(null);

      try {
        const res = await fetchData(link, controller.signal);

        setData(res);
      } catch (err) {
        if (err instanceof Error && err.name === 'AbortError') {
          return;
        }

        setError(
          err instanceof Error ? err : new Error('Unexpected error occured')
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    getData();

    return () => {
      controller.abort();
    };
  }, [link]);

  return { data, error, loading };
};

export default useData;
