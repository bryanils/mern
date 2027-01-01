import { Schema, model, type InferSchemaType, type Types } from 'mongoose';

const { ObjectId } = Schema.Types;

// The tenant. Every other document carries an agencyId.
const agencySchema = new Schema(
  {
    name: { type: String, required: true },
    apiKeyHash: { type: String, required: true, unique: true },
  },
  { timestamps: true },
);

// Phones are embedded: there are few of them and they are always read with the consumer.
const phoneSchema = new Schema(
  {
    number: { type: String, required: true },
    type: { type: String, enum: ['mobile', 'landline'], required: true },
    // Missing means nobody has asked yet.
    consent: { type: Boolean },
  },
  { _id: false },
);

const consumerSchema = new Schema(
  {
    agencyId: { type: ObjectId, ref: 'Agency', required: true },
    firstName: { type: String, required: true },
    middleName: { type: String },
    lastName: { type: String, required: true },
    phones: { type: [phoneSchema], default: [] },
  },
  { timestamps: true },
);
consumerSchema.index({ agencyId: 1, lastName: 1 });

export const ACCOUNT_STATUSES = ['active', 'delinquent', 'settled'] as const;

const accountSchema = new Schema(
  {
    agencyId: { type: ObjectId, ref: 'Agency', required: true },
    consumerId: { type: ObjectId, ref: 'Consumer', required: true },
    accountNumber: { type: String, required: true },
    status: { type: String, enum: ACCOUNT_STATUSES, required: true },
    originalCents: { type: Number, required: true, min: 0 },
    balanceCents: { type: Number, required: true, min: 0 },
    dueDate: { type: Date, required: true },
  },
  { timestamps: true },
);
accountSchema.index({ agencyId: 1, accountNumber: 1 }, { unique: true });
// Account list: equality fields first, then the sort fields.
accountSchema.index({ agencyId: 1, status: 1, dueDate: 1, _id: 1 });
accountSchema.index({ agencyId: 1, dueDate: 1, _id: 1 });

// Payments and activity are separate collections because they grow without limit.
const paymentSchema = new Schema(
  {
    agencyId: { type: ObjectId, ref: 'Agency', required: true },
    accountId: { type: ObjectId, ref: 'Account', required: true },
    amountCents: { type: Number, required: true, min: 1 },
    idempotencyKey: { type: String, required: true },
  },
  { timestamps: true },
);
paymentSchema.index({ agencyId: 1, idempotencyKey: 1 }, { unique: true });
paymentSchema.index({ accountId: 1, createdAt: -1 });

const activitySchema = new Schema(
  {
    agencyId: { type: ObjectId, ref: 'Agency', required: true },
    accountId: { type: ObjectId, ref: 'Account', required: true },
    type: { type: String, enum: ['payment', 'note'], required: true },
    message: { type: String, required: true },
  },
  { timestamps: true },
);
activitySchema.index({ accountId: 1, createdAt: -1 });

export const Agency = model('Agency', agencySchema);
export const Consumer = model('Consumer', consumerSchema);
export const Account = model('Account', accountSchema);
export const Payment = model('Payment', paymentSchema);
export const Activity = model('Activity', activitySchema);

export type AccountDoc = InferSchemaType<typeof accountSchema> & { _id: Types.ObjectId };
