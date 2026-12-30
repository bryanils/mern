// Our own webhook test. Keep `bun dev` running in another terminal.
//   bun webhook                                     sends a payment we made up
//   bun webhook samples/provider-webhook.json    sends a file exactly as it is
import { createHmac } from 'node:crypto';
import { readFileSync } from 'node:fs';
import ports from '../../ports.json' with { type: 'json' };

const file = process.argv[2];
const body = file
  ? readFileSync(file)
  : JSON.stringify({ event: 'payment.succeeded', bookingId: 'b1', amount: 160 });

const res = await fetch(`http://127.0.0.1:${ports.shopApi}/api/webhooks/payments`, {
  method: 'POST',
  headers: {
    'content-type': 'application/json',
    'x-signature': createHmac('sha256', 'dev-webhook-secret').update(body).digest('hex'),
  },
  body,
});
console.log(res.status, await res.text());
