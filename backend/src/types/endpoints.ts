import { regions } from '@/data/regions.ts';

type Endpoint = {
  city: string;
  host: string;
};

export type PingTarget = {
  success: boolean;

  status?: number;
  error?: string;
};

export type Region = keyof typeof regions;

export interface PingResult extends PingTarget {
  city: string;
  region: Region;
  responseTime: number;
}

export type Regions = Record<Region, Endpoint[]>;

// If the endpoint has a different structure than expected <Endpoint>
export type Endpoints = Partial<Record<Region, string[]>>;
