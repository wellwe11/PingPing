import express from 'express';

import { errorHandler } from '@/middleware/errorHandler.ts';

import { rootRoutes, healthRoutes } from '@/routes/index.ts';
import { initializeSockets } from './sockets/index.ts';
import { createServer } from 'node:http';

const app = express();
const server = createServer(app);

app.use(express.json());

app.use('/api', rootRoutes);
app.use('/api/health', healthRoutes); // Currently just a placeholder

initializeSockets(server);

app.use(errorHandler);

export { app, server };
