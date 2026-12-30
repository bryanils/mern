export interface Mail {
  to: string;
  subject: string;
}

export const outbox: Mail[] = [];

export async function sendMail(mail: Mail) {
  await new Promise((resolve) => setTimeout(resolve, 3));
  if (!mail.to.includes('@')) throw new Error(`Mail server rejected address: ${mail.to}`);
  outbox.push(mail);
}
