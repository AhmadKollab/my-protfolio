import { Resend } from 'resend';

const RECIPIENT = 'ahmed.w.kollab@gmail.com';
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ENTITIES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

const escapeHtml = (text) => text.replace(/[&<>"']/g, (char) => ENTITIES[char]);
const line = (value, max) =>
  typeof value === 'string' ? value.replace(/\s+/g, ' ').trim().slice(0, max) : '';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const body = req.body ?? {};
  if (body.honeypot) return res.status(400).json({ error: 'Spam detected' });

  const name = line(body.name, 100);
  const email = line(body.email, 254);
  const subject = line(body.subject, 150);
  const message = typeof body.message === 'string' ? body.message.trim() : '';

  if (!name || !email || !message) return res.status(400).json({ error: 'Missing required fields' });
  if (!EMAIL.test(email)) return res.status(400).json({ error: 'Invalid email address' });
  if (message.length < 10) return res.status(400).json({ error: 'Message too short (min 10 characters)' });
  if (message.length > 1000) return res.status(400).json({ error: 'Message too long (max 1000 characters)' });

  const key = process.env.RESEND_EMAIL_API;
  if (!key) {
    console.error('RESEND_EMAIL_API is not set');
    return res.status(503).json({ error: 'Email is not configured' });
  }

  try {
    // Resend reports failures in `error` instead of throwing.
    const { data, error } = await new Resend(key).emails.send({
      from: 'Ahmad Kollab Portfolio <onboarding@resend.dev>',
      to: RECIPIENT,
      replyTo: email,
      subject: subject || `New message from ${name}`,
      html: `
        <h3>New message from your portfolio</h3>
        <p><strong>Name:</strong> ${escapeHtml(name)}</p>
        <p><strong>Email:</strong> ${escapeHtml(email)}</p>
        <p><strong>Subject:</strong> ${escapeHtml(subject) || 'None'}</p>
        <p><strong>Message:</strong></p>
        <p>${escapeHtml(message).replace(/\r?\n/g, '<br>')}</p>
      `,
    });
    if (error) throw new Error(error.message);
    return res.status(200).json({ success: true, id: data.id });
  } catch (error) {
    console.error('Resend failed:', error);
    return res.status(502).json({ error: 'The message could not be sent' });
  }
}
