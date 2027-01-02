// SPOILERS. The right result for every lesson question, worked out in plain JavaScript.
import type { Model, Types } from 'mongoose';
import { Activity, Payment } from '../apps/api/src/models';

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
  const bigPayments = (a: any) => payments.filter((p) => same(p.accountId, a._id) && p.amountCents > 400_000).length;
  const kimAccounts = accounts.filter((a) => owner(a).lastName === 'Kim');

  const afterPayment = account('AC-00001').balanceCents - 2_500;

  // For questions that change data. Looks at every record afterwards, then puts them all back.
  const collections = { accounts: Account, consumers: Consumer, payments: Payment, activity: Activity } as Record<string, Model<any>>;
  const before: Record<string, any[]> = {};
  for (const [name, Model] of Object.entries(collections)) before[name] = await Model.collection.find().toArray();
  // Without ids and times, which Mongo fills in itself.
  const text = ({ _id, __v, createdAt, updatedAt, ...rest }: any) =>
    JSON.stringify(Object.fromEntries(Object.entries(rest).sort(([a], [b]) => (a < b ? -1 : 1))));
  const after = (change: (data: Record<string, any[]>) => void, want: unknown = 'done'): Question => ({
    ...exact(want),
    verify: async () => {
      const data = Object.fromEntries(Object.entries(before).map(([name, docs]) => [name, docs.map((d) => ({ ...d }))]));
      change(data);
      let wrong: string | null = null;
      for (const [name, { collection }] of Object.entries(collections)) {
        const now = await collection.find().toArray();
        const expected = data[name]!.map(text);
        const found = now.map(text);
        const extra = found.find((t) => !expected.includes(t));
        const missing = expected.find((t) => !found.includes(t));
        if (extra) wrong ??= `this is in ${name} now, and should not be: ${extra.slice(0, 300)}`;
        else if (missing) wrong ??= `this should be in ${name}, and is not: ${missing.slice(0, 300)}`;
        else if (expected.length !== found.length) wrong ??= `${name} has ${found.length} records, should be ${expected.length}`;
        const old = new Map(before[name]!.map((d) => [String(d._id), d]));
        const added = now.filter((d) => !old.has(String(d._id))).map((d) => d._id);
        if (added.length) await collection.deleteMany({ _id: { $in: added } });
        const present = new Map(now.map((d) => [String(d._id), JSON.stringify(d)]));
        for (const [id, d] of old)
          if (present.get(id) !== JSON.stringify(d)) await collection.replaceOne({ _id: d._id }, d, { upsert: true });
      }
      return wrong;
    },
  });
  const unchanged = (want: unknown) => after(() => {}, want);
  const pay = (accountNumber: string, cents: number) => (data: Record<string, any[]>) => {
    data.accounts!.find((a) => same(a._id, account(accountNumber)._id)).balanceCents -= cents;
  };
  const person = (data: Record<string, any[]>, number: string) =>
    data.consumers!.find((c) => same(c._id, hasPhone(number)[0]._id));
  const note = (message: string) => ({ agencyId, accountId: account('AC-00001')._id, type: 'note', message });
  const on8 = (a: any) => same(a.accountId, account('AC-00008')._id);

  const accountsOf = (test: (c: any) => boolean) => accounts.filter((a) => test(owner(a)));
  const marcus = consumers.find((c) => fullName(c) === 'Marcus Cole');
  const phones = consumers.flatMap((c) => c.phones);
  const mobiles = (consent: boolean) => phones.filter((p) => p.type === 'mobile' && p.consent === consent).length;
  const between = (from: number, to: number) => ({
    _id: from,
    count: delinquent.filter((a) => a.balanceCents >= from && a.balanceCents < to).length,
  });
  const balances = active.map((a) => a.balanceCents);
  const days = [...new Set(accounts.map((a) => a.dueDate.toISOString()))];
  const paid = new Set(payments.map((p) => String(p.accountId)));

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
    totalPaid: exact(total(paidOn('AC-00016'), 'amountCents')),
    withOwner: exact({
      accountNumber: 'AC-00042',
      consumerId: pick([owner(account('AC-00042'))], 'firstName', 'lastName')[0],
    }),
    kimAccounts: records(kimAccounts),
    // Empty when no account has two big payments, so old data asks for a restart instead of passing a wrong answer.
    bigPayers: records(accounts.some((a) => bigPayments(a) > 1) ? accounts.filter((a) => bigPayments(a) === 1) : []),
    cantContact: records(notSettled.filter((a) => !consents(owner(a)))),
    kimsOwe: exact(total(kimAccounts, 'balanceCents')),
    callFirst: exact(
      largest(delinquent, 3).map((a) => ({
        name: fullName(owner(a)),
        accountNumber: a.accountNumber,
        balanceCents: a.balanceCents,
      })),
    ),

    // Lesson 5b
    marcusFilled: exact({ ...marcus, accounts: accountsOf((c) => c === marcus) }),
    priyaAccounts: records(accountsOf((c) => fullName(c) === 'Priya Kim')),
    paymentsInside: records(paidOn('AC-00008')),
    ownerName: exact(fullName(owner(account('AC-00010')))),
    biggestPaymentAccount: exact(
      accounts.find((a) => same(a._id, payments.toSorted(by('amountCents', -1))[0].accountId)).accountNumber,
    ),
    allColeAccounts: records(accountsOf((c) => c.lastName === 'Cole')),

    // Lesson 6
    takeTen: after(pay('AC-00010', 1_000), account('AC-00010').balanceCents - 1_000),
    onlyIfEnough: unchanged(false),
    howManyMatched: unchanged(0),
    addPhone: after((data) => {
      const c = person(data, '555-0101');
      c.phones = [...c.phones, { number: '555-7777', type: 'mobile', consent: true }];
    }),
    giveConsent: after((data) => {
      const c = person(data, '555-0101');
      c.phones = c.phones.map((p: any) => (p.number === '555-0101' ? { ...p, consent: true } : p));
    }),
    dropLandline: after((data) => {
      const c = person(data, '555-0102');
      c.phones = c.phones.filter((p: any) => p.type !== 'landline');
    }),
    removeMiddle: after((data) => {
      delete person(data, '555-0100').middleName;
    }),
    addIfMissing: after((data) => data.consumers!.push({ agencyId, firstName: 'Nora', lastName: 'Quill', phones: [] })),
    twoNotes: after((data) => data.activity!.push(note('Called'), note('Left a voicemail'))),
    deleteHistory: after((data) => {
      data.activity = data.activity!.filter((a) => !on8(a));
    }, before.activity!.filter(on8).length),
    deleteOneNote: after((data) => {
      data.activity = data.activity!.filter((a) => !(on8(a) && a.message === 'Payment of 2500 cents posted'));
    }),
    payTogether: after((data) => {
      pay('AC-00001', 500)(data);
      data.activity!.push(note('Paid $5'));
    }),
    undoAll: unchanged('done'),

    // Lesson 7
    perStatus: exact(
      ['active', 'delinquent', 'settled'].map((status) => {
        const group = accounts.filter((a) => a.status === status);
        return { _id: status, count: group.length, balance: total(group, 'balanceCents') };
      }),
    ),
    activeNumbers: exact({
      average: total(active, 'balanceCents') / active.length,
      smallest: Math.min(...balances),
      largest: Math.max(...balances),
    }),
    mobilesPerAnswer: exact([false, true].map((consent) => ({ _id: consent, count: mobiles(consent) }))),
    balanceRanges: exact([between(0, 100_000), between(100_000, 200_000), between(200_000, 500_000)]),
    busyDays: exact(
      days
        .map((day) => ({ _id: day, owed: total(accounts.filter((a) => a.dueDate.toISOString() === day), 'balanceCents') }))
        .filter((d) => d.owed > 3_500_000)
        .sort(by('owed', -1)),
    ),
    topFive: exact(
      consumers
        .map((c) => ({ name: fullName(c), owed: total(accountsOf((o) => o === c), 'balanceCents') }))
        .sort(by('owed', -1))
        .slice(0, 5),
    ),

    // Lesson 8
    howManyKims: exact(consumers.filter((c) => c.lastName === 'Kim').length),
    emptyList: records(delinquent),
    tooMany: records(accounts.filter((a) => a.balanceCents >= 100_000 && a.balanceCents <= 200_000)),
    textId: exact(total(accounts, 'balanceCents')),
    totalTooHigh: exact(total(accounts.filter((a) => paid.has(String(a._id))), 'balanceCents')),
    oldValue: after(pay('AC-00010', 1_000), account('AC-00010').balanceCents - 1_000),
    nothingChanged: after(pay('AC-00010', account('AC-00010').balanceCents - 10_000)),
    tenAtOnce: after(pay('AC-00001', 5_000)),
    duplicate: unchanged(11_000),
    badId: exact('bad id'),

    // Lesson 9
    firstPhoneYes: records(consumers.filter((c) => c.phones[0].consent)),
    noMiddleNull: records(consumers.filter((c) => !c.middleName)),
    afterLastSeen: exact(accounts.toSorted(by('accountNumber')).slice(50, 60)),
    recordsRead: exact(everyAccount.length),
    withIndex: exact(1),
    indexOrder: exact('b'),
    wherePhones: exact('inside'),
    wherePayments: exact('separate'),
    largestDocument: exact(16),
    whoChecks: exact('mongoose'),
    whoseDatabase: exact('DocumentDB'),
  } satisfies Record<string, Question>;
}
