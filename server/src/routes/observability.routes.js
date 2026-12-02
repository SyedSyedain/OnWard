import { Router } from 'express';
import { z } from 'zod';
import * as controller from '../controllers/observability.controller.js';
import { observabilityLimiter } from '../middleware/rateLimiters.js';
import { validate } from '../middleware/validate.js';
import { PAGES } from '../services/observability/actions.js';
import { DEVICE_ID } from '../services/observability/device.js';

const metricsQuery = z.object({ minutes: z.coerce.number().int().min(5).max(60).default(15) });
const visitBody = z.object({ device: z.string().regex(DEVICE_ID), page: z.enum(Object.keys(PAGES)).optional() });

export const observabilityRouter = Router();

observabilityRouter.get('/metrics', observabilityLimiter, validate('query', metricsQuery), controller.getMetrics);
observabilityRouter.post('/visits', observabilityLimiter, validate('body', visitBody), controller.recordVisit);
