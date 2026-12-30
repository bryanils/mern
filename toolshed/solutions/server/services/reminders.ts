import { bookings, customers } from '../db';
import { sendMail } from '../mailer';

/** Runs every morning. Emails everyone whose rental should be back by now. */
export async function sendOverdueReminders(today: string) {
  const overdue = await bookings.find((b) => b.status === 'active' && b.end < today);
  let sent = 0;

  for (const booking of overdue) {
    try {
      const customer = await customers.get(booking.customerId);
      await sendMail({ to: customer!.email, subject: `Your rental was due back on ${booking.end}` });
      sent++;
    } catch (err) {
      console.error(`Reminder for booking ${booking.id} failed`, err);
    }
  }

  return { overdue: overdue.length, sent, failed: overdue.length - sent };
}
