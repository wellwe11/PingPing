import { useState, Activity, memo } from 'react';

import { useData } from '@/hooks';
import Button from '@/components/ui/Button/Button';
import { useAtomValue, useSetAtom } from 'jotai';
import {
  endpointsFilterAtom,
  handleSelectedEndpointsAtom,
} from './atoms/displayDataAtom';
import useLivePings from '@/hooks/useLivePings';
import { pingResultAtom } from './atoms/pingResultAtom';

// TODO: tanstack-query has its own "repeat pull" that I can use instead of making a custom interval pull

// memo so component doesnt fully reload when state remains the same
const DataView = memo(({ display }) => {
  const endpoints = useAtomValue(endpointsFilterAtom);
  useLivePings(endpoints, display);
  const pingResults = useAtomValue(pingResultAtom);

  console.log(pingResults);

  // TODO: Move these two into a seperate component. The outcome needs to be inside its own component
  // if (error) {
  // return <h1>Error</h1>;
  // }

  // if (isLoading) {
  // return <h1>loading</h1>;
  // }

  return (
    <section className="main-homepage__data-section">
      {Object.entries(endpoints).map(([region, cities]) => (
        <div key={region}>
          <h1>{region}</h1>

          {Object.values(cities).map((city) => {
            const result = pingResults[region]?.[city];

            return (
              <div key={city}>
                <h2>{city}</h2>
                <h3>{result?.responseTime ?? 'Waiting...'}</h3>
              </div>
            );
          })}
        </div>
      ))}
    </section>
  );
});

const EndPointView = ({
  data,
  error,
  isLoading,
  displayData,
  handleDisplayData,
}) => {
  const handleDisplayFetch = (e) => {
    e.preventDefault();
    handleDisplayData(!displayData);
  };

  const updateEndpoint = useSetAtom(handleSelectedEndpointsAtom);
  const endpoints = useAtomValue(endpointsFilterAtom);

  if (error) {
    return <h1>Error</h1>;
  }

  if (isLoading) {
    return <h1>loading</h1>;
  }

  return (
    <form>
      <fieldset>
        <legend>Choose endpoints</legend>
        {Object.entries(data.data.regions).map(([region, cities]) => (
          <div>
            <Button size="medium" hover={true} textPos="start" type="button">
              {region}
            </Button>
            {cities.map(({ city }) => (
              <div>
                <input
                  type="checkbox"
                  id="select-endpoint_city"
                  name="city"
                  checked={endpoints[region]?.includes(city) ?? false}
                  onChange={(event) =>
                    updateEndpoint({
                      region,
                      city,
                      checked: event.target.checked,
                    })
                  }
                />
                <label htmlFor="select-endpoint_city">{city}</label>
              </div>
            ))}
          </div>
        ))}
      </fieldset>

      {/** Clicking this button should start the fetch. Clicking it again should stop it */}
      <Button
        className="main-homepage__fetch-button"
        onClick={handleDisplayFetch}
        hover={true}
        type="submit"
      >
        Clink me to fetch data
      </Button>
    </form>
  );
};

const HomePage = () => {
  // TODO: import from .env once proper endpoints exist
  // In parent component because it truly has to exist for the page to load

  const [displayData, setDisplayData] = useState(false);

  // First fetch the actual rows that will exist, such as regions, countries etc. before any 'live' data is displayed
  const {
    data: regions_data,
    error: regions_error,
    isLoading: regions_isLoading,
  } = useData('/api/ping?include=regions');

  return (
    <div className="main-homepage">
      <section className="main-homepage__primary-section">
        <EndPointView
          data={regions_data}
          error={regions_error}
          isLoading={regions_isLoading}
          displayData={displayData}
          handleDisplayData={setDisplayData}
        />

        <Activity mode={displayData ? 'visible' : 'hidden'}>
          <DataView display={displayData} />
        </Activity>
      </section>
    </div>
  );
};

export default HomePage;
