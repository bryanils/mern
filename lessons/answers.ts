// SPOILERS. The right result for every lesson question, worked out in plain JavaScript.
import type { Model, Types } from 'mongoose';
import { Payment } from '../apps/api/src/models';

export type Question = {
  want: any;
  // Compare values, order and fields. Without it, only which records came back matters.
  exact?: true;
  // For questions that change data: put it back, and return what went wrong, if anything.
  verify?: () => Promise<string | null>;
};

const records = (want: any[]): Question => ({ want });
const exact = (want: unknown): Question => ({ want, exact: true });

const same = (a: unknown, b: unknown) => String(a) === String(b);
const by = (key: string, direction: 1 | -1 = 1) => (a: any, b: any) =>
  a[key] < b[key] ? -direction : a[key] > b[key] ? direction : 0;
const pick = (docs: any[], ...keys: string[]) => docs.map((d) => Object.fromEntries(keys.map((k) => [k, d[k]])));
const total = (docs: any[], key: string) => docs.reduce((sum, d) => sum + d[key], 0);
const fullName = (c: any) => `${c.firstName} ${c.lastName}`;

export async function loadQuestions(agencyId: Types.ObjectId, Account: Model<any>, Consumer: Model<any>) {
  const mine = (doc: any) => same(doc.agencyId, agencyId);
  const everyAccount: any[] = await Account.find().lean();
  const accounts = everyAccount.filter(mine);
  const consumers: any[] = (await Consumer.find().lean()).filter(mine);
  const payments: any[] = (await Payment.find().lean()).filter(mine);

  const active = accounts.filter((a) => a.status === 'active');
  const delinquent = accounts.filter((a) => a.status === 'delinquent');
  const notSettled = accounts.filter((a) => a.status !== 'settled');
  const unpaid = accounts.filter((a) => a.balanceCents === a.originalCents);
  const largest = (docs: any[], count: number) => docs.toSorted(by('balanceCents', -1)).slice(0, count);

  const hasPhone = (...numbers: string[]) =>
    consumers.filter((c) => c.phones.some((p: any) => numbers.includes(p.number)));
  const consents = (c: any, type?: string) => c.phones.some((p: any) => p.consent && (!type || p.type === type));
  const saidNo = (c: any, type?: string) => c.phones.some((p: any) => p.consent === false && (!type || p.type === type));
  const neverAsked = (p: any) => !('consent' in p);

  const account = (accountNumber: string) => accounts.find((a) => a.accountNumber === accountNumber);
  const owner = (a: any) => consumers.find((c) => same(c._id, a.consumerId));
  const paidOn = (accountNumber: string) =>
    payments.filter((p) => same(p.accountId, account(accountNumber)._id)).sort(by('amountCents'));
  const kimAccounts = accounts.filter((a) => owner(a).lastName === 'Kim');

  const afterPayment = account('AC-00001').balanceCents - 2_500;

  return {
    // Lesson 1
    delinquent: records(delinquent),
    midBalance: records(notSettled.filter((a) => a.balanceCents >= 100_000 && a.balanceCents <= 200_000)),
    topThree: exact(pick(largest(accounts, 3), 'accountNumber', 'balanceCents')),
    byPhone: records(hasPhone('555-0203')),

    // Lesson 1b
    isNotDelinquent: records(accounts.filter((a) => a.status !== 'delinquent')),
    isNotKim: records(consumers.filter((c) => c.lastName !== 'Kim')),
    middleIsNotRose: records(consumers.filter((c) => c.middleName !== 'Rose')),
    notAnaOrOmar: records(consumers.filter((c) => !['Ana', 'Omar'].includes(c.firstName))),
    notKimColeOrShah: records(consumers.filter((c) => !['Kim', 'Cole', 'Shah'].includes(c.lastName))),
    hasNoMiddle: records(consumers.filter((c) => !('middleName' in c))),
    noRInFirst: records(consumers.filter((c) => !c.firstName.includes('r'))),
    noAInLast: records(consumers.filter((c) => !c.lastName.includes('a'))),

    // Lesson 2
    settled: records(accounts.filter((a) => a.status === 'settled')),
    anas: records(consumers.filter((c) => c.firstName === 'Ana')),
    priyaKim: records(consumers.filter((c) => fullName(c) === 'Priya Kim')),
    bigBalances: records(accounts.filter((a) => a.balanceCents > 400_000)),
    notSettled: records(notSettled),
    omarOrGrace: records(consumers.filter((c) => ['Omar', 'Grace'].includes(c.firstName))),
    byNumber: records(hasPhone('555-0142')),
    byEitherNumber: records(hasPhone('555-0107', '555-0213')),
    smallestFive: exact(pick(notSettled.toSorted(by('balanceCents')).slice(0, 5), 'accountNumber', 'balanceCents')),
    delinquentTopThree: exact(
      pick(largest(delinquent.filter((a) => a.balanceCents < 300_000), 3), 'accountNumber', 'balanceCents'),
    ),
    middleNotLee: records(consumers.filter((c) => c.middleName && c.middleName !== 'Lee')),

    // Lesson 2b
    noneIsThisNumber: records(consumers.filter((c) => !hasPhone('555-0110').includes(c))),
    noneSaidYes: records(consumers.filter((c) => !consents(c))),
    noneSaidNo: records(consumers.filter((c) => !saidNo(c))),
    oneSaidNo: records(consumers.filter((c) => saidNo(c))),
    noneOfTheseNumbers: records(consumers.filter((c) => !hasPhone('555-0107', '555-0213').includes(c))),
    mobileSaidNo: records(consumers.filter((c) => saidNo(c, 'mobile'))),
    landlineNoConsent: records(consumers.filter((c) => c.phones.some((p: any) => p.type === 'landline' && !p.consent))),
    noneWereAsked: records(consumers.filter((c) => c.phones.every(neverAsked))),
    oneNotAsked: records(consumers.filter((c) => c.phones.some(neverAsked))),

    // Lesson 3
    dueFirst: exact(
      active.filter((a) => a.balanceCents >= 300_000).sort((a, b) => by('dueDate')(a, b) || by('balanceCents', -1)(a, b)),
    ),
    pageThree: exact(pick(delinquent.toSorted(by('accountNumber')).slice(20, 30), 'accountNumber')),
    biggestActive: exact(largest(active, 1)[0]),
    countOwing: exact(accounts.filter((a) => a.balanceCents > 200_000).length),
    anyHuge: exact(delinquent.some((a) => a.balanceCents > 440_000)),
    firstNames: exact([...new Set(consumers.map((c) => c.firstName))].sort()),
    reyesNames: exact(consumers.filter((c) => c.lastName === 'Reyes').map(fullName).sort()),
    totalDelinquent: exact(total(delinquent, 'balanceCents')),
    averageTopTen: exact(Math.round(total(largest(active, 10), 'balanceCents') / 10)),
    takePayment: {
      ...exact(afterPayment),
      verify: async () => {
        const changed: any[] = [];
        for (const before of everyAccount.filter((a) => a.accountNumber === 'AC-00001')) {
          const now: any = await Account.findById(before._id).lean();
          if (JSON.stringify(now) === JSON.stringify(before)) continue;
          changed.push(now);
          await Account.collection.replaceOne({ _id: before._id }, before, { upsert: true });
        }
        if (changed.some((a) => !mine(a))) return 'you changed the account of the other company';
        if (!changed.length) return 'the balance in the database did not change. Was it saved?';
        if (changed[0].balanceCents !== afterPayment)
          return `the balance in the database became ${changed[0].balanceCents}, should be ${afterPayment}`;
        return null;
      },
    },

    // Lesson 4
    lateOrLarge: records(accounts.filter((a) => a.status === 'delinquent' || a.balanceCents > 400_000)),
    activeExtremes: records(active.filter((a) => a.balanceCents < 60_000 || a.balanceCents > 400_000)),
    dueWindow: records(
      notSettled.filter((a) => a.dueDate >= new Date('2027-01-03') && a.dueDate < new Date('2027-01-06')),
    ),
    hasAnR: records(consumers.filter((c) => c.firstName.includes('r'))),
    textable: records(consumers.filter((c) => consents(c, 'mobile'))),
    neverConsented: records(consumers.filter((c) => !consents(c))),
    landlineNoMiddle: records(consumers.filter((c) => !c.middleName && consents(c, 'landline'))),
    nothingPaid: records(unpaid),
    stuckThree: exact(
      pick(largest(unpaid.filter((a) => a.status === 'delinquent'), 3), 'accountNumber', 'balanceCents'),
    ),
    callList: exact(
      consumers
        .filter((c) => consents(c, 'mobile') && c.lastName !== 'Kim')
        .sort((a, b) => by('lastName')(a, b) || by('firstName')(a, b))
        .map(fullName),
    ),

    // Lesson 5
    ownerOf: exact(owner(account('AC-00042'))),
    marcusAccounts: records(accounts.filter((a) => fullName(owner(a)) === 'Marcus Cole')),
    paymentsOn: exact(pick(paidOn('AC-00008'), 'amountCents')),
    totalPaid: exact(total(paidOn('AC-00012'), 'amountCents')),
    withOwner: exact({
      accountNumber: 'AC-00042',
      consumerId: pick([owner(account('AC-00042'))], 'firstName', 'lastName')[0],
    }),
    kimAccounts: records(kimAccounts),
    bigPayers: records(
      accounts.filter((a) => payments.some((p) => same(p.accountId, a._id) && p.amountCents > 400_000)),
    ),
    cantContact: records(notSettled.filter((a) => !consents(owner(a)))),
    kimsOwe: exact(total(kimAccounts, 'balanceCents')),
    callFirst: exact(
      largest(delinquent, 3).map((a) => ({
        name: fullName(owner(a)),
        accountNumber: a.accountNumber,
        balanceCents: a.balanceCents,
      })),
    ),
  } satisfies Record<string, Question>;
}
