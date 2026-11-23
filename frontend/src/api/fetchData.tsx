export const fetchData = async (link: string, signal?: AbortSignal) => {
  const res = await fetch(link, { signal });

  if (!res.ok) {
    throw new Error(`Failed to fetch: ${res.status} ${res.statusText}`);
  }

  return await res.json();
};
