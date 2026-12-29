import { Router } from 'express';
import { z } from 'zod';
import { ACCOUNT_STATUSES } from '../models';
import { getAccount, listAccounts } from '../services/accounts';
import { getConsumer, listTextable } from '../services/consumers';
import { postPayment } from '../services/payments';
import { portfolioReport } from '../services/reports';

const idParams = z.object({ id: z.string().regex(/^[a-f0-9]{24}$/i, 'Invalid id').toLowerCase() });

const listQuery = z.object({
  status: z.enum(ACCOUNT_STATUSES).optional(),
  limit: z.coerce.number().int().min(1).max(100).default(25),
  cursor: z.string().optional(),
});

const paymentBody = z.object({ amountCents: z.number().int().positive() });
const idempotencyHeader = z.string({ error: 'Idempotency-Key header is required' }).min(8).max(100);

export const routes = Router();

routes.get('/accounts', async (req, res) => {
  res.json(await listAccounts(req.agencyId, listQuery.parse(req.query)));
});

routes.get('/accounts/:id', async (req, res) => {
  const { id } = idParams.parse(req.params);
  res.json(await getAccount(req.agencyId, id));
});

routes.post('/accounts/:id/payments', async (req, res) => {
  const { id } = idParams.parse(req.params);
  const { amountCents } = paymentBody.parse(req.body);
  const idempotencyKey = idempotencyHeader.parse(req.header('idempotency-key'));
  const { payment, replayed } = await postPayment({
    agencyId: req.agencyId,
    accountId: id,
    amountCents,
    idempotencyKey,
  });
  res.status(replayed ? 200 : 201).json({ payment });
});

routes.get('/consumers/textable', async (req, res) => {
  res.json({ items: await listTextable(req.agencyId) });
});

routes.get('/consumers/:id', async (req, res) => {
  const { id } = idParams.parse(req.params);
  res.json(await getConsumer(req.agencyId, id));
});

routes.get('/reports/portfolio', async (req, res) => {
  res.json({ rows: await portfolioReport(req.agencyId) });
});
