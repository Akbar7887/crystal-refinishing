import { LEAD_EMAIL_ACCESS_KEY } from '../data/content';

/**
 * Emails a new website inquiry to the business owner through Web3Forms
 * (https://web3forms.com). The access key only allows sending to the owner's own
 * address, so it is safe to ship in the page.
 *
 * Rejects if the key is missing or the request fails, so callers can tell whether
 * the owner was notified.
 */
export async function emailLeadToOwner(subject: string, fields: Record<string, string>): Promise<void> {
  if (!LEAD_EMAIL_ACCESS_KEY) {
    throw new Error('Lead email is not configured');
  }
  const res = await fetch('https://api.web3forms.com/submit', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({
      access_key: LEAD_EMAIL_ACCESS_KEY,
      subject,
      from_name: 'crystalrefinishing.com',
      ...fields,
    }),
  });
  const data = (await res.json().catch(() => ({}))) as { success?: boolean };
  if (!res.ok || !data.success) {
    throw new Error(`Lead email failed (${res.status})`);
  }
}

/**
 * Saves the lead and emails it; the submission counts as received if either succeeds,
 * so a temporary outage of one channel never loses the customer.
 */
export async function deliverLead(saveLead: Promise<unknown>, sendEmail: Promise<void>): Promise<void> {
  const [saved, emailed] = await Promise.allSettled([saveLead, sendEmail]);
  if (saved.status === 'rejected') console.error('Saving lead failed:', saved.reason);
  if (emailed.status === 'rejected') console.error('Emailing lead failed:', emailed.reason);
  if (saved.status === 'rejected' && emailed.status === 'rejected') {
    throw new Error('Lead could not be delivered');
  }
}
