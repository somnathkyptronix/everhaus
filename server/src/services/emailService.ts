import { Resend } from 'resend';
import { env } from '../config/env.js';

const resend = env.resendApiKey ? new Resend(env.resendApiKey) : null;

export interface EmailMessage {
  to: string;
  subject: string;
  html: string;
  text: string;
}

export async function sendEmailNotification(msg: EmailMessage): Promise<{
  deliveredVia: 'resend' | 'dev_log';
  id?: string;
}> {
  if (resend) {
    try {
      const response = await resend.emails.send({
        from: env.emailFrom,
        to: msg.to,
        subject: msg.subject,
        html: msg.html,
        text: msg.text,
      });
      return { deliveredVia: 'resend', id: response.data?.id };
    } catch (err) {
      console.error('[Email] Resend delivery failed, logging payload:', (err as Error).message);
    }
  }

  console.log(
    `[Email Dev Preview] To: ${msg.to} | Subject: ${msg.subject}\n${msg.text.slice(0, 320)}`
  );
  return { deliveredVia: 'dev_log' };
}

export function buildBrandedEmailHtml(title: string, bodyParagraphs: string[], refCode?: string): string {
  const refBlock = refCode
    ? `<div style="margin:24px 0;padding:16px;background:#F5F3EE;border-left:3px solid #C1AD91;font-family:monospace;font-size:14px;color:#182820;">Reference: <strong>${refCode}</strong></div>`
    : '';

  return `
  <div style="background:#F5F3EE;padding:40px 20px;font-family:'DM Sans',Arial,sans-serif;color:#242424;">
    <div style="max-width:600px;margin:0 auto;background:#FFFFFF;border:1px solid #E5E0D8;">
      <div style="background:#182820;padding:28px 32px;color:#F5F3EE;">
        <div style="letter-spacing:0.28em;font-size:18px;font-weight:600;">Passivhaus Micro Homes</div>
        <div style="font-size:11px;letter-spacing:0.16em;color:#C1AD91;margin-top:6px;">DESIGNED FOR LIFE. BUILT FOR TOMORROW.</div>
      </div>
      <div style="padding:32px;">
        <h2 style="margin:0 0 16px;color:#182820;font-weight:500;">${title}</h2>
        ${refBlock}
        ${bodyParagraphs.map((p) => `<p style="line-height:1.65;color:#242424;margin:0 0 14px;">${p}</p>`).join('')}
        <hr style="border:none;border-top:1px solid #E5E0D8;margin:28px 0;" />
        <p style="font-size:12px;color:#666;">Passivhaus Micro Homes Architectural Studio — Indicative enquiry confirmation.</p>
      </div>
    </div>
  </div>`;
}
