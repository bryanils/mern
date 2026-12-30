import request from 'supertest';
import { beforeEach } from 'vitest';
import { createApp } from '../server/app';
import { resetData } from '../server/seed';

const app = createApp();
beforeEach(resetData);

export const get = (path: string, user = 'c1') => request(app).get(`/api${path}`).set('x-user-id', user);
export const post = (path: string, body: object = {}, user = 'c1') =>
  request(app).post(`/api${path}`).set('x-user-id', user).send(body);
export const patch = (path: string, body: object, user = 'c1') =>
  request(app).patch(`/api${path}`).set('x-user-id', user).send(body);

/** Sends the body exactly as written, the way another company's server would. */
export const postRaw = (path: string, body: string, signature: string) =>
  request(app)
    .post(`/api${path}`)
    .set('content-type', 'application/json')
    .set('x-signature', signature)
    .send(body);
