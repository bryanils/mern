import { createHmac, timingSafeEqual } from 'node:crypto';
import { Router } from 'express';
import { bookings } from './db';
import { HttpError } from './errors';

// A development secret. The real one would come from the environment.
export const WEBHOOK_SECRET = 'dev-webhook-secret';

export const sign = (body: string | Buffer) => createHmac('sha256', WEBHOOK_SECRET).update(body).digest('hex');

function signatureMatches(body: string | Buffer, signature: string) {
  const expected = Buffer.from(sign(body));
  const actual = Buffer.from(signature);
  return expected.length === actual.length && timingSafeEqual(expected, actual);
}

export const webhookRoutes = Router();

// The payment provider signs the body it sends with our shared secret.
webhookRoutes.post('/payments', async (req, res) => {
  // express.raw gives us the exact bytes that were signed.
  if (!Buffer.isBuffer(req.body) || !signatureMatches(req.body, req.header('x-signature') ?? '')) {
    throw new HttpError(401, 'Bad signature');
  }
  const event = JSON.parse(req.body.toString());
  const booking = await bookings.update(String(event.bookingId), { paid: true });
  if (!booking) throw new HttpError(404, 'Booking not found');
  res.json({ ok: true });
});
