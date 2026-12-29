const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

export const money = (cents: number) => usd.format(cents / 100);
export const date = (iso: string) => new Date(iso).toLocaleDateString('en-US', { timeZone: 'UTC' });
