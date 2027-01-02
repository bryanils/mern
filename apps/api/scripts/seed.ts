import type { Types } from 'mongoose';
import { hashApiKey } from '../src/middleware/auth';
import { ACCOUNT_STATUSES, Account, Activity, Agency, Consumer, Payment } from '../src/models';

// 50 first names and 45 last names, so no two consumers in an agency share a full name.
// The lessons look for Ana, Omar, Grace, Priya Kim, Marcus Cole, Reyes, Kim, Cole and Shah.
const FIRST = [
  'Ana', 'Marcus', 'Dev', 'Priya', 'Lena', 'Omar', 'Grace', 'Theo', 'Hannah', 'Victor',
  'Mei', 'Carlos', 'Sofia', 'Patrick', 'Ingrid', 'Jamal', 'Nina', 'Wesley', 'Fatima', 'Oscar',
  'Beth', 'Diego', 'Yuki', 'Andre', 'Ruth', 'Kofi', 'Paula', 'Simon', 'Leila', 'Gordon',
  'Tessa', 'Hugo', 'Amara', 'Felix', 'Joan', 'Rashid', 'Clara', 'Dmitri', 'Naomi', 'Peter',
  'Isaac', 'Wanda', 'Camila', 'Trevor', 'Zoe', 'Vincent', 'Bianca', 'Howard', 'Elena', 'Kurt',
];
const MIDDLE = ['Lee', 'Rose', 'James'];
const LAST = [
  'Reyes', 'Cole', 'Novak', 'Kim', 'Shah', 'Brooks', 'Haddad', 'Lund', 'Okafor',
  'Bennett', 'Ortiz', 'Nguyen', 'Fischer', 'Walsh', 'Moreno', 'Tanaka', 'Pruitt', 'Dixon',
  'Ivanov', 'Grant', 'Silva', 'Hughes', 'Mercer', 'Chen', 'Doyle', 'Vargas', 'Whitlock',
  'Osei', 'Larsen', 'Boyd', 'Rossi', 'Becker', 'Quinn', 'Farah', 'Stone', 'Delgado',
  'Hicks', 'Yoder', 'Petrov', 'Lowe', 'Costa', 'Jensen', 'Burke', 'Sato', 'Emery',
];

// Two tenants with the same shape of data. Keys are for local use only.
export const DEMO_KEYS = { 'Acme Recovery': 'demo-acme-key', 'Borealis Credit': 'demo-borealis-key' };

export async function seed(accountsPerAgency = 200) {
  for (const [name, key] of Object.entries(DEMO_KEYS)) {
    const agency = await Agency.create({ name, apiKeyHash: hashApiKey(key) });
    const agencyId = agency._id;

    const consumers = await Consumer.insertMany(
      Array.from({ length: accountsPerAgency / 2 }, (_, i) => ({
        agencyId,
        firstName: FIRST[i % FIRST.length]!,
        // Only every third consumer has the field at all.
        ...(i % 3 === 0 && { middleName: MIDDLE[(i / 3) % MIDDLE.length]! }),
        lastName: LAST[i % LAST.length]!,
        // Some phones have no consent field: every third mobile and every fourth landline.
        phones: [
          { number: `555-01${String(i % 100).padStart(2, '0')}`, type: 'mobile', ...(i % 3 !== 2 && { consent: i % 3 === 0 }) },
          { number: `555-02${String(i % 100).padStart(2, '0')}`, type: 'landline', ...(i % 4 !== 3 && { consent: i % 2 === 0 }) },
        ],
      })),
    );

    const accounts = [];
    const payments: { agencyId: Types.ObjectId; accountId: Types.ObjectId; amountCents: number; idempotencyKey: string }[] = [];
    const activity: { agencyId: Types.ObjectId; accountId: Types.ObjectId; type: 'payment'; message: string }[] = [];
    for (let i = 0; i < accountsPerAgency; i++) {
      const status = ACCOUNT_STATUSES[i % 3]!;
      // AC-00198 is settled with two payments over $4,000. Lesson 5 question 7 needs one account like that.
      const twoBig = i === 197 ? [405_000, 410_000] : null;
      const originalCents = twoBig ? 815_000 : 50_000 + ((i * 7_919) % 400_000);
      // Settled accounts are paid in full. Others have made 0 to 3 payments.
      const amounts =
        twoBig ? twoBig : status === 'settled' ? [originalCents] : Array.from({ length: i % 4 }, (_, n) => 2_500 * (n + 1));
      const account = new Account({
        agencyId,
        consumerId: consumers[i % consumers.length]!._id,
        accountNumber: `AC-${String(i + 1).padStart(5, '0')}`,
        status,
        originalCents,
        balanceCents: originalCents - amounts.reduce((sum, a) => sum + a, 0),
        // Twenty accounts share each due date, as they would after a bulk import.
        dueDate: new Date(Date.UTC(2027, 0, 1 + Math.floor(i / 20))),
      });
      accounts.push(account);
      amounts.forEach((amountCents, n) => {
        payments.push({ agencyId, accountId: account._id, amountCents, idempotencyKey: `seed-${i}-${n}` });
        activity.push({
          agencyId,
          accountId: account._id,
          type: 'payment',
          message: `Payment of ${amountCents} cents posted`,
        });
      });
    }
    await Account.insertMany(accounts);
    await Payment.insertMany(payments);
    await Activity.insertMany(activity);
  }
}
