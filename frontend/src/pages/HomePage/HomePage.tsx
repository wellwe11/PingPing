import { useState, Activity, memo } from 'react';

import { useData } from '@/hooks';
import Button from '@/components/ui/Button/Button';
import { useAtom, useAtomValue } from 'jotai';
import { endpointsFilterAtom } from './atoms/displayDataAtom';

// TODO: tanstack-query has its own "repeat pull" that I can use instead of making a custom interval pull

// memo so component doesnt fully reload when state remains the same
const DataView = memo(({ data, error, isLoading }) => {
  // TODO: Move these two into a seperate component. The outcome needs to be inside its own component
  if (error) {
    return <h1>Error</h1>;
  }

  if (isLoading) {
    return <h1>loading</h1>;
  }

  return (
    <section className="main-homepage__data-section">
      {Object.entries(data?.data ?? {}).map(
        ([city, { error, responseTime }]) => (
          <div key={city}>
            <h2>{city}</h2>
            <h3>{error ?? responseTime}</h3>
          </div>
        )
      )}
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

  const [endpoints, setEndpoints] = useAtom(endpointsFilterAtom);

  const handleSelectedCities = (city: string, checked: boolean) =>
    setEndpoints((curr) => {
      return checked ? [...curr, city] : curr.filter((i) => i !== city);
    });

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
                  checked={endpoints.includes(city)}
                  onChange={(event) =>
                    handleSelectedCities(city, event.target.checked)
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

  const endpoints = useAtomValue(endpointsFilterAtom);
  const [displayData, setDisplayData] = useState(false);

  console.log(endpoints);

  const {
    data: regions_data,
    error: regions_error,
    isLoading: regions_isLoading,
  } = useData('/api/ping?include=regions');

  const {
    data: pings_data,
    error: pings_error,
    isLoading: pings_isLoading,
  } = useData('/api/ping?include=pings', displayData);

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
          <DataView
            data={pings_data}
            error={pings_error}
            isLoading={pings_isLoading}
          />
        </Activity>
      </section>
    </div>
  );
};

export default HomePage;
