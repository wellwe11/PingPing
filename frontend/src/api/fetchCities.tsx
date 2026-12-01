export const fetchCities = async (
  link: string,
  endpoints: Record<string, string[]>,
  signal?: AbortSignal
) => {
  const res = await fetch(link, {
    method: 'POST',
    signal,
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      endpoints,
    }),
  });

  if (!res.ok) {
    throw new Error(`Failed to fetch: ${res.status} ${res.statusText}`);
  }

  return await res.json();
};
