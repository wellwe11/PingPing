import './HomePage.scss';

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

// TODO:
// Prevent fetch when no region > city is selected
// Display on region the amount of selected cities. E.g. asia <3> (if 3 cities are selected). Like so, user can close a region, and still be aware that there are actively selected cities
// Add a 'Remove all' cities button

// BUG:
// Reloading while socket is active forces page to stay on 'Loading' state. Make sure reloading page also cleans up socket
// While only selecting

// memo so component doesnt fully reload when state remains the same
const DataView = memo(({ display }) => {
  const endpoints = useAtomValue(endpointsFilterAtom);
  useLivePings(endpoints, display);
  const pingResults = useAtomValue(pingResultAtom);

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

// Form-button
const InitButton = ({ children, handleDisplayFetch }) => {
  return (
    <Button
      className="main-homepage__fetch-button"
      onClick={handleDisplayFetch}
      hover={true}
      type="submit"
    >
      {children}
    </Button>
  );
};

// Form-input
const RegionInput = ({ children, updateEndpoint, endpoints, region }) => {
  return (
    <div className="main-homepage__region-section-input">
      <input
        type="checkbox"
        id={`select-endpoint_${children}`}
        name="city"
        checked={endpoints[region]?.includes(children) ?? false}
        onChange={(event) =>
          updateEndpoint({
            region,
            city: children,
            checked: event.target.checked,
          })
        }
      />
      <label htmlFor={`select-endpoint_${children}`}>{children}</label>
    </div>
  );
};

const Region = ({ region, cities, updateEndpoint, endpoints }) => {
  const [display, setDispaly] = useState(false);
  const handleDisplay = () => setDispaly(!display);

  return (
    <div className="main-homepage__region-section">
      <Button
        size="medium"
        hover={true}
        textPos="start"
        type="button"
        onClick={handleDisplay}
      >
        {region}
      </Button>
      <Activity mode={display ? 'visible' : 'hidden'}>
        {cities.map(({ city }, index) => (
          <RegionInput
            key={index}

            updateEndpoint={updateEndpoint}
            endpoints={endpoints}
            region={region}
          >
            {city}
          </RegionInput>
        ))}
      </Activity>
    </div>
  );
};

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
    <form className="main-homepage__form">
      {/** Clicking this button should start the fetch. Clicking it again should stop it */}
      <InitButton handleDisplayFetch={handleDisplayFetch}>
        Clink me to fetch data
      </InitButton>

      <fieldset>
        <legend></legend>
        {Object.entries(data.data.regions).map(([region, cities]) => (
          <Region
            key={region}
            region={region}
            cities={cities}
            updateEndpoint={updateEndpoint}
            endpoints={endpoints}
          />
        ))}
      </fieldset>
    </form>
  );
};

const HomePage = () => {
  // TODO: Move into atom-context
  const [displayData, setDisplayData] = useState(false);

  // In parent component because it truly has to exist for the page to load & prior to most other elements
  // First fetch the actual rows that will exist, such as regions, countries etc. before any 'live' data is displayed
  const {
    data: regions_data,
    error: regions_error,
    isLoading: regions_isLoading,
  } = useData('/api/ping?include=regions'); // TODO: import from .env once proper endpoints exist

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
