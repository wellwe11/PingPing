import { atom } from 'jotai';
import { pingResultAtom } from './pingResultAtom';

export const updatePingResultAtom = atom(
  null,
  (get, set, { region, city, result }) => {
    const current = get(pingResultAtom);

    set(pingResultAtom, {
      ...current,
      [region]: {
        ...current[region],
        [city]: result,
      },
    });
  }
);
