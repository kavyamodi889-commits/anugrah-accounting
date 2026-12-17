import nodemailer from 'nodemailer';
import { env } from '../config/env';
import { prisma } from '../lib/prisma';
import { AppError } from '../middleware/errorHandler';

export type EmailTemplateName =
  | 'REGISTRATION_OTP'
  | 'LOGIN_OTP'
  | 'WELCOME'
  | 'PASSWORD_RESET_OTP'
  | 'PASSWORD_CHANGED'
  | 'ENQUIRY_RECEIVED'
  | 'CONSULTATION_CONFIRMATION'
  | 'DOCUMENT_REQUEST'
  | 'STATUS_UPDATE';

interface SendEmailInput {
  to: string;
  subject: string;
  templateName: EmailTemplateName;
  html: string;
  text: string;
}

function wrapLuxuryTemplate(title: string, bodyHtml: string): string {
  return `
  <div style="background:#F8F6F1;padding:32px 16px;font-family:Inter,Arial,sans-serif;color:#29252D;">
    <div style="max-width:560px;margin:0 auto;background:#FFFFFF;border:1px solid #E8E3DA;border-radius:16px;overflow:hidden;">
      <div style="background:#F0ECE5;padding:24px 32px;border-bottom:1px solid #E8E3DA;">
        <div style="font-family:Georgia,serif;font-size:20px;font-weight:700;letter-spacing:0.12em;color:#29252D;">
          ANUGRAH ACCOUNTING
        </div>
        <div style="font-size:11px;letter-spacing:0.18em;text-transform:uppercase;color:#A8894F;margin-top:4px;">
          Clarity in Numbers. Confidence in Business.
        </div>
      </div>
      <div style="padding:32px;">
        <h2 style="font-family:Georgia,serif;font-size:22px;margin:0 0 16px;color:#29252D;">${title}</h2>
        ${bodyHtml}
      </div>
      <div style="background:#F8F6F1;padding:18px 32px;border-top:1px solid #E8E3DA;font-size:12px;color:#77717A;">
        Anugrah Accounting Service &bull; Opp. Tirupati Petroleum, Anand Sojitra Road, Karamsad, Gujarat - 388325<br/>
        Phone: +91 80006 87342 &bull; Email: anugrah0369@gmail.com
      </div>
    </div>
  </div>`;
}

export const emailTemplates = {
  otpVerification(name: string, otp: string, minutes: number) {
    return {
      subject: 'Verify Your Email — Anugrah Accounting',
      text: `Hello ${name},\n\nYour 6-digit verification code is: ${otp}\nThis code expires in ${minutes} minutes.`,
      html: wrapLuxuryTemplate(
        'Verify Your Email Address',
        `<p>Hello <strong>${name}</strong>,</p>
         <p>Thank you for registering with Anugrah Accounting Service. Use the verification code below to activate your account:</p>
         <div style="margin:24px 0;padding:18px;background:#F8F6F1;border:1px solid #C6A66B;border-radius:12px;text-align:center;font-size:30px;font-weight:700;letter-spacing:0.28em;color:#29252D;">
           ${otp}
         </div>
         <p style="font-size:13px;color:#77717A;">This code is valid for <strong>${minutes} minutes</strong> and can only be used once.</p>`
      ),
    };
  },
  loginOtp(name: string, otp: string, minutes: number) {
    return {
      subject: 'Your Login Verification Code — Anugrah Accounting',
      text: `Hello ${name},\n\nYour 6-digit login verification code is: ${otp}\nThis code expires in ${minutes} minutes.`,
      html: wrapLuxuryTemplate(
        'Sign In Verification Code',
        `<p>Hello <strong>${name}</strong>,</p>
         <p>Use the one-time verification code below to sign in to your Anugrah Accounting portal:</p>
         <div style="margin:24px 0;padding:18px;background:#F8F6F1;border:1px solid #C6A66B;border-radius:12px;text-align:center;font-size:30px;font-weight:700;letter-spacing:0.28em;color:#29252D;">
           ${otp}
         </div>
         <p style="font-size:13px;color:#77717A;">This code is valid for <strong>${minutes} minutes</strong> and can only be used once.</p>`
      ),
    };
  },
  welcome(name: string) {
    return {
      subject: 'Welcome to Anugrah Accounting Service',
      text: `Hello ${name},\n\nYour account is now verified and active. You can access your Client Portal anytime.`,
      html: wrapLuxuryTemplate(
        'Welcome to Anugrah Accounting',
        `<p>Hello <strong>${name}</strong>,</p>
         <p>Your email has been verified and your Client Portal account is now active. You can submit service enquiries, upload documents securely, and track your filings in real time.</p>`
      ),
    };
  },
  passwordResetOtp(name: string, otp: string, minutes: number) {
    return {
      subject: 'Password Reset Code — Anugrah Accounting',
      text: `Hello ${name},\n\nYour password reset OTP is: ${otp}\nValid for ${minutes} minutes.`,
      html: wrapLuxuryTemplate(
        'Password Reset Request',
        `<p>Hello <strong>${name}</strong>,</p>
         <p>We received a request to reset your password. Enter the OTP below:</p>
         <div style="margin:24px 0;padding:18px;background:#F8F6F1;border:1px solid #C6A66B;border-radius:12px;text-align:center;font-size:30px;font-weight:700;letter-spacing:0.28em;color:#29252D;">
           ${otp}
         </div>
         <p style="font-size:13px;color:#77717A;">This code expires in ${minutes} minutes. If you did not request this, please ignore this email.</p>`
      ),
    };
  },
  passwordChanged(name: string) {
    return {
      subject: 'Password Changed — Anugrah Accounting',
      text: `Hello ${name},\n\nYour Anugrah Accounting account password has been changed successfully.`,
      html: wrapLuxuryTemplate(
        'Password Updated',
        `<p>Hello <strong>${name}</strong>,</p>
         <p>Your account password was recently updated. All previous sessions have been signed out for your security.</p>`
      ),
    };
  },
  enquiryReceived(name: string, serviceName: string, referenceNo: string) {
    return {
      subject: `Enquiry Received (${referenceNo}) — Anugrah Accounting`,
      text: `Hello ${name},\n\nWe have received your enquiry (${referenceNo}) for ${serviceName}.`,
      html: wrapLuxuryTemplate(
        'Service Enquiry Received',
        `<p>Hello <strong>${name}</strong>,</p>
         <p>We have received your enquiry for <strong>${serviceName}</strong>.</p>
         <p>Reference Number: <strong>${referenceNo}</strong></p>
         <p>You can track updates and upload supporting documents from your Client Portal.</p>`
      ),
    };
  },
  statusUpdate(name: string, referenceNo: string, status: string) {
    return {
      subject: `Status Update (${referenceNo}) — Anugrah Accounting`,
      text: `Hello ${name},\n\nYour enquiry ${referenceNo} status is now: ${status}.`,
      html: wrapLuxuryTemplate(
        'Service Status Updated',
        `<p>Hello <strong>${name}</strong>,</p>
         <p>Your service request <strong>${referenceNo}</strong> has been updated to: <strong>${status}</strong>.</p>`
      ),
    };
  },
  consultationUpdate(name: string, dateStr: string, timeStr: string, status: string) {
    return {
      subject: `Consultation ${status} — Anugrah Accounting`,
      text: `Hello ${name},\n\nYour consultation for ${dateStr} at ${timeStr} is now ${status}.`,
      html: wrapLuxuryTemplate(
        `Consultation ${status}`,
        `<p>Hello <strong>${name}</strong>,</p>
         <p>Your consultation scheduled for <strong>${dateStr}</strong> at <strong>${timeStr}</strong> has been marked as <strong>${status}</strong>.</p>`
      ),
    };
  },
};

export async function sendTransactionalEmail(input: SendEmailInput): Promise<void> {
  let providerMsgId: string | undefined;

  try {
    if (env.EMAIL_PROVIDER === 'resend') {
      if (!env.RESEND_API_KEY) {
        throw new AppError('Email service (Resend) is not configured on the server.', 503, 'EMAIL_NOT_CONFIGURED');
      }
      const resp = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${env.RESEND_API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: env.EMAIL_FROM,
          to: [input.to],
          subject: input.subject,
          html: input.html,
          text: input.text,
        }),
      });
      const json = (await resp.json()) as { id?: string; message?: string };
      if (!resp.ok) {
        throw new Error(json.message || 'Resend API rejected email');
      }
      providerMsgId = json.id;
    } else if (env.EMAIL_PROVIDER === 'brevo') {
      if (!env.BREVO_API_KEY) {
        throw new AppError('Email service (Brevo) is not configured on the server.', 503, 'EMAIL_NOT_CONFIGURED');
      }
      const resp = await fetch('https://api.brevo.com/v3/smtp/email', {
        method: 'POST',
        headers: {
          'api-key': env.BREVO_API_KEY,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          sender: { name: 'Anugrah Accounting', email: 'anugrah0369@gmail.com' },
          to: [{ email: input.to }],
          subject: input.subject,
          htmlContent: input.html,
          textContent: input.text,
        }),
      });
      const json = (await resp.json()) as { messageId?: string; message?: string };
      if (!resp.ok) {
        throw new Error(json.message || 'Brevo API rejected email');
      }
      providerMsgId = json.messageId;
    } else {
      if (!env.SMTP_HOST || !env.SMTP_USER || !env.SMTP_PASS) {
        throw new AppError(
          'SMTP email credentials are not configured on the server. Please configure SMTP_HOST, SMTP_USER, and SMTP_PASS (or Resend/Brevo).',
          503,
          'EMAIL_NOT_CONFIGURED'
        );
      }
      const transporter = nodemailer.createTransport({
        host: env.SMTP_HOST,
        port: env.SMTP_PORT,
        secure: env.SMTP_SECURE === 'true',
        auth: { user: env.SMTP_USER, pass: env.SMTP_PASS },
      });
      const info = await transporter.sendMail({
        from: env.EMAIL_FROM,
        to: input.to,
        subject: input.subject,
        text: input.text,
        html: input.html,
      });
      providerMsgId = info.messageId;
    }

    await prisma.emailLog.create({
      data: {
        recipientEmail: input.to,
        subject: input.subject,
        templateName: input.templateName,
        provider: env.EMAIL_PROVIDER,
        status: 'SENT',
        providerMsgId,
      },
    });
  } catch (err) {
    const errMsg = err instanceof Error ? err.message : 'Email delivery error';
    await prisma.emailLog
      .create({
        data: {
          recipientEmail: input.to,
          subject: input.subject,
          templateName: input.templateName,
          provider: env.EMAIL_PROVIDER,
          status: 'FAILED',
          errorMessage: errMsg,
        },
      })
      .catch(() => {});

    if (err instanceof AppError) throw err;
    throw new AppError(`Failed to send email: ${errMsg}`, 502, 'EMAIL_DELIVERY_FAILED');
  }
}
