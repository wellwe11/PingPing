import { Router } from 'express';

import { pingTarget } from '@/utils/index.ts';
import { regions } from '@/data/regions.ts';

const router = Router();

// Placeholder for now.
// TODO: Update so root.routes.ts handles the route, i.e. '/ping', '/health', etc. and move pingRoutes into its own file
router.get('/ping', async (req, res, next) => {
  try {
    // TODO: Use Z to clean req.query first
    const include = String(req.query.include ?? 'regions,pings')
      .split(',')
      .map((item) => item.trim());

    const includedRegions = include.includes('regions');
    const includedPings = include.includes('pings');

    if (!includedRegions && !includedPings) {
      return res.status(400).json({
        success: false,
        error: 'Invalid include parameter',
      });
    }

    const data: Record<string, unknown> = {};

    if (includedRegions) {
      data.regions = regions;
    }

    if (includedPings) {
      const pingResults = await Promise.all(
        Object.entries(regions).map(async ([continent, locations]) => {
          const results = await Promise.all(
            locations.map(async ({ city, host }) => ({
              city,
              ...(await pingTarget(host)),
            }))
          );

          return [continent, results];
        })
      );

      data.pings = Object.fromEntries(pingResults);
    }

    return res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    next(err);
  }
});

router.post('/ping', async (req, res, next) => {
  try {
    const { endpoints } = req.body;

    const pingResult = await Promise.all(
      Object.entries(endpoints).map(async ([region, cities]) => {
        const selectedCities = regions[region].filter(({ city }) =>
          cities.includes(city)
        );

        const results = await Promise.all(
          selectedCities.map(async ({ city, host }) => ({
            city,
            ...(await pingTarget(host)),
          }))
        );

        return [region, results];
      })
    );

    const data = Object.fromEntries(pingResult);

    return res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    next(err);
  }
});

export default router;
