type Endpoint = {
  city: string;
  host: string;
};

export type PingTarget = {
  success: boolean;

  status?: number;
  error?: string;
};

export interface PingResult extends PingTarget {
  city: string;
  region: string;
  responseTime: number;
}

export type Regions = Record<string, Endpoint[]>;

// If the endpoint has a different structure than expected <Endpoint>
export type Endpoints = Record<string, string[]>;
