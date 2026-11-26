import { useState, Activity, memo } from 'react';

import { useData } from '@/hooks';

// memo so component doesnt fully reload when data is the same
const DataView = memo(({ data, error, isLoading }) => {
  console.log(data, error, isLoading);

  // TODO: Move these two into a seperate component. The outcome needs to be inside its own component
  if (error) {
    return <h1>Error</h1>;
  }

  if (isLoading) {
    return <h1>loading</h1>;
  }

  return (
    <section className="main-homepage__data-section">
      {Object.entries(data ?? {}).map(([city, { error, responseTime }]) => (
        <div key={city}>
          <h2>{city}</h2>
          <h3>{error ?? responseTime}</h3>
        </div>
      ))}
    </section>
  );
});

const HomePage = () => {
  const [displayFetch, setDisplayFetch] = useState(false);
  const handleDisplayFetch = () => setDisplayFetch(!displayFetch);

  // TODO: import from .env once proper endpoints exist
  const { data, error, isLoading } = useData('/api/ping/', displayFetch);

  return (
    <div className="main-homepage">
      <section className="main-homepage__primary-section">
        {/** Clicking this button should start the fetch. Clicking it again should stop it */}
        <button
          className="main-homepage__fetch-button"
          onClick={handleDisplayFetch}
        >
          <span>Clink me to fetch data</span>
        </button>

        <Activity mode={displayFetch ? 'visible' : 'hidden'}>
          <DataView data={data} error={error} isLoading={isLoading} />
        </Activity>
      </section>
    </div>
  );
};

export default HomePage;
