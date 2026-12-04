type Endpoint = {
  city: string;
  host: string;
};
export type Regions = Record<string, Endpoint[]>;

// If the endpoint has a different structure than expected <Endpoint>
export type Endpoints = Record<string, string[]>;
