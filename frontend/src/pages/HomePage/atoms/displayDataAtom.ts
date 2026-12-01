import { atom } from 'jotai';

export const endpointsFilterAtom = atom<Record<string, string[]>>({});

export const handleSelectedEndpointsAtom = atom(
  null,
  (
    get,
    set,
    {
      region,
      city,
      checked,
    }: {
      region: string;
      city: string;
      checked: boolean;
    }
  ) => {
    const current = get(endpointsFilterAtom);
    const cities = current[region] ?? [];

    if (checked) {
      set(endpointsFilterAtom, {
        ...current,
        [region]: cities.includes(city) ? cities : [...cities, city],
      });
    } else {
      set(endpointsFilterAtom, {
        ...current,
        [region]: cities.filter((i) => i !== city),
      });
    }
  }
);
