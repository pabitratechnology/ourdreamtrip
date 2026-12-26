import nodemailer from 'nodemailer';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const logsDir = path.join(__dirname, '..', 'logs');
if (!fs.existsSync(logsDir)) {
  fs.mkdirSync(logsDir, { recursive: true });
}
const logFile = path.join(logsDir, 'email-notifications.log');

// Log email event to file
function logEmailToFile(type, details) {
  const timestamp = new Date().toISOString();
  const logEntry = `\n[${timestamp}] [${type.toUpperCase()}]\n${JSON.stringify(details, null, 2)}\n----------------------------------------\n`;
  try {
    fs.appendFileSync(logFile, logEntry, 'utf8');
  } catch (err) {
    console.error('Failed to write email log:', err);
  }
}

// Create Nodemailer Transporter
let transporter = null;

export function resetTransporter() {
  transporter = null;
}

function getTransporter() {
  if (transporter) return transporter;

  const host = process.env.SMTP_HOST || 'smtp.gmail.com';
  const port = Number(process.env.SMTP_PORT) || 587;
  const user = (process.env.SMTP_USER || 'ourdreamtrip1@gmail.com').trim();
  const pass = (process.env.SMTP_PASS || '').replace(/\s+/g, '').trim(); // Remove all spaces from 16-char app password!

  if (user && pass) {
    transporter = nodemailer.createTransport({
      host,
      port,
      secure: port === 465,
      auth: { user, pass }
    });
  } else {
    // Development fallback mock transporter
    transporter = {
      sendMail: async (mailOptions) => {
        console.log('----------------------------------------------------');
        console.log('📧 [MOCK EMAIL DISPATCHED TO MAILBOX]');
        console.log(`To: ${mailOptions.to}`);
        console.log(`Subject: ${mailOptions.subject}`);
        console.log('----------------------------------------------------');
        return { messageId: `mock-${Date.now()}` };
      }
    };
  }
  return transporter;
}

/**
 * Send Test Email to verify SMTP configuration
 */
export async function sendTestEmail(targetEmail) {
  const recipient = targetEmail || process.env.ADMIN_NOTIFICATION_EMAIL || 'ourdreamtrip1@gmail.com';
  const transport = getTransporter();

  const mailOptions = {
    from: `"Our Dream Trip Alerts" <${process.env.SMTP_USER || 'ourdreamtrip1@gmail.com'}>`,
    to: recipient,
    subject: `✅ [SMTP TEST] Email Notification System Connected Successfully!`,
    html: `
      <div style="font-family: sans-serif; padding: 20px; background: #f8fafc; border-radius: 12px; color: #1e293b;">
        <h2 style="color: #06245F;">🎉 Nodemailer SMTP Configuration Verified!</h2>
        <p>This is a live test notification from <strong>Our Dream Trip</strong> booking server.</p>
        <p>Your 16-character Google App Password is properly configured and operational.</p>
        <div style="background: #e0f2fe; padding: 12px 16px; border-radius: 8px; border-left: 4px solid #0284c7; margin: 16px 0;">
          <strong>Target Inbox:</strong> ${recipient}<br/>
          <strong>Dispatched At:</strong> ${new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })} (IST)
        </div>
        <p style="font-size: 13px; color: #64748b;">All future tour enquiries and customer bookings will now arrive directly here in real-time.</p>
      </div>
    `
  };

  try {
    const info = await transport.sendMail(mailOptions);
    logEmailToFile('test_email', { recipient, messageId: info.messageId });
    return { success: true, messageId: info.messageId, recipient };
  } catch (err) {
    logEmailToFile('test_email_error', { recipient, error: err.message });
    throw err;
  }
}

/**
 * Send Tour Booking / Hero Quick Enquiry Notification Email
 */
export async function sendBookingEmail(booking) {
  const adminEmail = process.env.ADMIN_NOTIFICATION_EMAIL || 'ourdreamtrip1@gmail.com';
  const cleanPhone = (booking.guestPhone || '').replace(/[^0-9]/g, '');
  const waLink = cleanPhone ? `https://wa.me/${cleanPhone.startsWith('91') ? cleanPhone : '91' + cleanPhone}` : null;

  const htmlContent = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <style>
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #f8fafc; color: #1e293b; margin: 0; padding: 24px; }
        .card { max-width: 600px; margin: 0 auto; background: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 20px rgba(0,0,0,0.08); border: 1px solid #e2e8f0; }
        .header { background: linear-gradient(135deg, #0A1E42 0%, #173874 100%); padding: 28px; color: #ffffff; text-align: center; }
        .header h1 { margin: 0 0 6px; font-size: 22px; font-weight: 800; color: #F59E0B; }
        .header p { margin: 0; font-size: 14px; color: #cbd5e1; }
        .badge { display: inline-block; background: #F59E0B; color: #ffffff; font-weight: 700; font-size: 12px; padding: 4px 12px; border-radius: 999px; margin-top: 10px; }
        .content { padding: 28px; }
        .info-table { width: 100%; border-collapse: collapse; margin-top: 16px; margin-bottom: 24px; }
        .info-table th, .info-table td { padding: 12px 14px; text-align: left; border-bottom: 1px solid #f1f5f9; font-size: 14px; }
        .info-table th { color: #64748b; font-weight: 600; width: 35%; background: #f8fafc; }
        .info-table td { color: #0f172a; font-weight: 700; }
        .highlight-row td { color: #0284c7 !important; font-size: 16px; }
        .wa-btn { display: inline-block; background: #25D366; color: #ffffff; text-decoration: none; padding: 12px 24px; border-radius: 8px; font-weight: 700; font-size: 14px; margin-right: 8px; }
        .call-btn { display: inline-block; background: #0A1E42; color: #ffffff; text-decoration: none; padding: 12px 24px; border-radius: 8px; font-weight: 700; font-size: 14px; }
        .footer { background: #f8fafc; padding: 16px 28px; text-align: center; font-size: 12px; color: #94a3b8; border-top: 1px solid #e2e8f0; }
      </style>
    </head>
    <body>
      <div class="card">
        <div class="header">
          <h1>🚨 New Tour Booking Received!</h1>
          <p>Our Dream Trip - Holiday Booking Desk</p>
          <span class="badge">Reference ID: ${booking.id}</span>
        </div>

        <div class="content">
          <p style="font-size: 15px; line-height: 1.5; color: #334155;">
            A new traveler has submitted a booking / trip enquiry through the <strong>${booking.source || 'Website'}</strong>.
          </p>

          <table class="info-table">
            <tr>
              <th>Booking ID</th>
              <td>${booking.id}</td>
            </tr>
            <tr class="highlight-row">
              <th>Destination</th>
              <td>${booking.destination || 'Not Specified'}</td>
            </tr>
            <tr>
              <th>Travel Date</th>
              <td>${booking.travelDate || 'Flexible'}</td>
            </tr>
            <tr>
              <th>Travellers / Guests</th>
              <td>${booking.travellers || 2} Person(s)</td>
            </tr>
            <tr>
              <th>Customer Name</th>
              <td>${booking.guestName || 'Guest'}</td>
            </tr>
            <tr>
              <th>WhatsApp / Mobile</th>
              <td>${booking.guestPhone || 'Direct Web Inquiry'}</td>
            </tr>
            <tr>
              <th>Customer Email</th>
              <td>${booking.guestEmail || 'Not Provided'}</td>
            </tr>
            ${booking.packageTitle ? `
            <tr>
              <th>Package Selected</th>
              <td>${booking.packageTitle}</td>
            </tr>
            ` : ''}
            ${booking.estimatedCost ? `
            <tr>
              <th>Estimated Total</th>
              <td style="color: #059669; font-size: 16px;">₹${Number(booking.estimatedCost).toLocaleString('en-IN')}</td>
            </tr>
            ` : ''}
            ${booking.notes ? `
            <tr>
              <th>Special Message / Notes</th>
              <td>${booking.notes}</td>
            </tr>
            ` : ''}
            <tr>
              <th>Submission Time</th>
              <td>${new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })} IST</td>
            </tr>
          </table>

          <div style="text-align: center; margin-top: 24px;">
            ${waLink ? `<a href="${waLink}" class="wa-btn" target="_blank">📱 Chat on WhatsApp</a>` : ''}
            <a href="tel:${booking.guestPhone}" class="call-btn">📞 Call Customer</a>
          </div>
        </div>

        <div class="footer">
          Our Dream Trip (ourdreamtrip.com) · 1850, Jaishpatna, Plot No. 478, Near Paat Sahanipur Toll Plaza, Patasahanipur, Odisha 752104<br>
          Automated Booking Dispatcher · 24x7 Customer Support Desk
        </div>
      </div>
    </body>
    </html>
  `;

  const mailOptions = {
    from: `"Our Dream Trip Desk" <${process.env.SMTP_USER || 'ourdreamtrip1@gmail.com'}>`,
    to: adminEmail,
    subject: `🚨 [NEW TOUR BOOKING] ${booking.id} - ${booking.destination} (${booking.guestName || booking.guestPhone || 'Guest'})`,
    html: htmlContent
  };

  try {
    const t = getTransporter();
    const info = await t.sendMail(mailOptions);
    logEmailToFile('booking_success', { bookingId: booking.id, to: adminEmail, info });
    return { success: true, messageId: info.messageId };
  } catch (err) {
    console.error('Error sending booking email:', err);
    logEmailToFile('booking_error', { bookingId: booking.id, error: err.message });
    return { success: false, error: err.message };
  }
}

/**
 * Send Contact Us Inquiry Email
 */
export async function sendContactEmail(contact) {
  const adminEmail = process.env.ADMIN_NOTIFICATION_EMAIL || 'ourdreamtrip1@gmail.com';

  const htmlContent = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <style>
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background-color: #f8fafc; padding: 24px; color: #1e293b; }
        .card { max-width: 580px; margin: 0 auto; background: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 20px rgba(0,0,0,0.08); border: 1px solid #e2e8f0; }
        .header { background: #0A1E42; padding: 24px; color: #ffffff; text-align: center; }
        .content { padding: 28px; }
        .msg-box { background: #f1f5f9; padding: 16px; border-radius: 8px; border-left: 4px solid #F59E0B; margin: 16px 0; }
      </style>
    </head>
    <body>
      <div class="card">
        <div class="header">
          <h2 style="margin:0; color:#F59E0B;">📩 New Contact Inquiry Received</h2>
          <p style="margin:4px 0 0; font-size:13px; color:#cbd5e1;">Reference: ${contact.id}</p>
        </div>
        <div class="content">
          <p><strong>From:</strong> ${contact.name} (${contact.email})</p>
          <p><strong>Phone:</strong> ${contact.phone || 'N/A'}</p>
          <p><strong>Subject:</strong> ${contact.subject || 'General Inquiry'}</p>
          <div class="msg-box">
            <strong>Message:</strong><br>
            ${contact.message}
          </div>
          <p style="font-size:12px; color:#64748b;">Received at: ${new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })} IST</p>
        </div>
      </div>
    </body>
    </html>
  `;

  const mailOptions = {
    from: `"Our Dream Trip Contact" <${process.env.SMTP_USER || 'ourdreamtrip1@gmail.com'}>`,
    to: adminEmail,
    subject: `📩 [CONTACT MESSAGE] ${contact.subject || 'Inquiry'} from ${contact.name}`,
    html: htmlContent
  };

  try {
    const t = getTransporter();
    const info = await t.sendMail(mailOptions);
    logEmailToFile('contact_success', { contactId: contact.id, to: adminEmail, info });
    return { success: true, messageId: info.messageId };
  } catch (err) {
    console.error('Error sending contact email:', err);
    logEmailToFile('contact_error', { contactId: contact.id, error: err.message });
    return { success: false, error: err.message };
  }
}

/**
 * Safely parse JSON array fields stored as string or array
 */
function safeParseArray(val) {
  if (Array.isArray(val)) return val;
  if (typeof val === 'string') {
    try {
      const parsed = JSON.parse(val);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }
  return [];
}

/**
 * Compute full quotation & GST totals matching QuotationPreview.tsx
 */
function computeQuotationTotals(q) {
  const rates = safeParseArray(q.rates);
  const computedSubtotal = rates.length > 0
    ? rates.reduce((sum, r) => sum + (Number(r.qty) || 1) * (Number(r.rate) || 0), 0)
    : (Number(q.baseAmount) || Number(q.totalAmount) || 0);

  const subtotal = q.manualSubtotalOverride !== undefined && q.manualSubtotalOverride !== ''
    ? Number(q.manualSubtotalOverride)
    : computedSubtotal;

  const autoDiscount = q.discountType === 'percent'
    ? Math.round((subtotal * (Number(q.discountValue) || 0)) / 100)
    : (q.discountType === 'flat' ? (Number(q.discountValue) || 0) : 0);

  const discount = q.manualDiscountOverride !== undefined && q.manualDiscountOverride !== ''
    ? Number(q.manualDiscountOverride)
    : autoDiscount;

  const taxable = Math.max(0, subtotal - discount);
  const gstRate = Number(q.gstRate ?? 5);
  const gstAmount = q.manualTaxOverride !== undefined && q.manualTaxOverride !== ''
    ? Number(q.manualTaxOverride)
    : Math.round((taxable * gstRate) / 100);
  const cgstAmount = Math.round(gstAmount / 2);
  const sgstAmount = gstAmount - cgstAmount;
  const grandTotal = taxable + gstAmount;
  const advanceRequired = Number(q.advancePaid) > 0
    ? Number(q.advancePaid)
    : Math.round((grandTotal * (Number(q.advancePercent) || 35)) / 100);
  const balanceDue = Math.max(0, grandTotal - advanceRequired);

  return { rates, subtotal, discount, taxable, gstRate, gstAmount, cgstAmount, sgstAmount, grandTotal, advanceRequired, balanceDue };
}

/**
 * Build a clean, valid single-page A4 PDF summary buffer (zero external deps)
 */
function buildQuotationPdfBuffer(q, totals) {
  const esc = (s) => String(s || '').replace(/[^\x20-\x7E]/g, ' ').replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');
  const displayId = q.quoteNo || q.id;
  const lines = [
    { text: 'OUR DREAM TRIP - HOLIDAYS & TOURS (GST QUOTATION SUMMARY)', size: 13, bold: true },
    { text: `Quotation Ref: ${displayId}   |   Date: ${new Date(q.createdAt || Date.now()).toLocaleDateString('en-IN')}`, size: 10 },
    { text: `Status: ${(q.status || 'draft').toUpperCase()}   |   Accounts & GST: ourdreamtrip1@gmail.com`, size: 10 },
    { text: '--------------------------------------------------------------------------', size: 10 },
    { text: `Guest Name: ${q.guestName || 'Valued Guest'}   |   Phone: ${q.guestPhone || 'N/A'}`, size: 10 },
    { text: `Guest Email: ${q.guestEmail || 'N/A'}   |   Guest GSTIN: ${q.gstin || 'N/A'}`, size: 10 },
    { text: `Package / Trip: ${q.packageTitle || q.destination || 'Custom Odisha Tour'} (${q.durationDays || 1} Days, ${q.paxCount || 2} Pax)`, size: 10 },
    { text: `Pickup: ${q.pickupAddress || 'Bhubaneswar / Puri'} (${q.pickupDate || 'Flexible'})`, size: 10 },
    { text: `Drop: ${q.returnAddress || 'Bhubaneswar / Puri'} (${q.returnDate || 'As per schedule'})`, size: 10 },
    { text: '--------------------------------------------------------------------------', size: 10 },
    { text: 'LINE ITEMS & RATES:', size: 11, bold: true },
    ...(totals.rates.length > 0
      ? totals.rates.map((r, i) => {
          const qty = Number(r.qty) || 1;
          const rate = Number(r.rate) || 0;
          return { text: `${i + 1}. ${r.cabName || 'Service'} | Qty: ${qty} x Rs.${rate.toLocaleString('en-IN')} = Rs.${(qty * rate).toLocaleString('en-IN')}`, size: 9.5 };
        })
      : [{ text: `1. Tour / Cab Package Base: Rs.${totals.subtotal.toLocaleString('en-IN')}`, size: 9.5 }]),
    { text: '--------------------------------------------------------------------------', size: 10 },
    { text: `Subtotal: Rs.${totals.subtotal.toLocaleString('en-IN')}.00   |   Discount: Rs.${totals.discount.toLocaleString('en-IN')}.00`, size: 10 },
    { text: `Taxable Value: Rs.${totals.taxable.toLocaleString('en-IN')}.00`, size: 10 },
    { text: `CGST (${totals.gstRate / 2}%): Rs.${totals.cgstAmount.toLocaleString('en-IN')}.00   |   SGST (${totals.gstRate / 2}%): Rs.${totals.sgstAmount.toLocaleString('en-IN')}.00`, size: 10 },
    { text: `TOTAL INCL. GST: Rs.${totals.grandTotal.toLocaleString('en-IN')}.00`, size: 12, bold: true },
    { text: `Advance Required: Rs.${totals.advanceRequired.toLocaleString('en-IN')}.00   |   Balance Due: Rs.${totals.balanceDue.toLocaleString('en-IN')}.00`, size: 10 },
    { text: '--------------------------------------------------------------------------', size: 10 },
    { text: 'OFFICIAL BANK: SBI A/C 37654448875 | Name: Priti Ranjan Behera | IFSC: SBIN0009629 | BHARATIPUR', size: 9 },
    { text: 'UPI: prb777@ybl | PhonePe/GPay: 8455835331 | Helpline: +91 77900 08877', size: 9 },
    { text: `Full Online PDF Proposal: https://www.ourdreamtrip.com/proposal/${displayId}`, size: 9 }
  ];

  let y = 790;
  const streamOps = ['BT'];
  for (const item of lines) {
    streamOps.push(`${item.bold ? '/F2' : '/F1'} ${item.size} Tf`);
    streamOps.push(`1 0 0 1 42 ${y} Tm`);
    streamOps.push(`(${esc(item.text)}) Tj`);
    y -= item.size + 8;
    if (y < 45) break;
  }
  streamOps.push('ET');
  const streamStr = streamOps.join('\n');

  const objects = [
    '1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj\n',
    '2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj\n',
    '3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 4 0 R /Resources << /Font << /F1 5 0 R /F2 6 0 R >> >> >> endobj\n',
    `4 0 obj << /Length ${Buffer.byteLength(streamStr, 'utf8')} >> stream\n${streamStr}\nendstream endobj\n`,
    '5 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj\n',
    '6 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >> endobj\n'
  ];

  let pdf = '%PDF-1.4\n';
  const offsets = [0];
  for (const obj of objects) {
    offsets.push(Buffer.byteLength(pdf, 'utf8'));
    pdf += obj;
  }
  const xrefPos = Buffer.byteLength(pdf, 'utf8');
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (let i = 1; i < offsets.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer << /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefPos}\n%%EOF`;
  return Buffer.from(pdf, 'utf8');
}

/**
 * Send Quotation / GST Accounts Filing Email (exclusively routes accounts/GST copy to ourdreamtrip1@gmail.com)
 */
export async function sendQuotationEmail(quotation, options = {}) {
  const accountsEmail = 'ourdreamtrip1@gmail.com';
  const isGstSend = Boolean(options.isGstSend);
  const displayId = quotation.quoteNo || quotation.id;
  const recipient = isGstSend ? accountsEmail : (options.email || quotation.guestEmail || accountsEmail);
  const totals = computeQuotationTotals(quotation);
  const hotels = safeParseArray(quotation.hotelDetails);
  const proposalUrl = `https://www.ourdreamtrip.com/proposal/${encodeURIComponent(displayId)}`;
  const corporatePdfUrl = `${proposalUrl}?template=corporate_3page`;

  const rateRowsHtml = totals.rates.length > 0
    ? totals.rates.map((r, idx) => {
        const qty = Number(r.qty) || 1;
        const rate = Number(r.rate) || 0;
        return `
          <tr>
            <td style="padding:8px 10px; border-bottom:1px solid #e2e8f0;">${idx + 1}</td>
            <td style="padding:8px 10px; border-bottom:1px solid #e2e8f0; font-weight:bold;">${r.cabName || 'Tour / Cab Service'}</td>
            <td style="padding:8px 10px; border-bottom:1px solid #e2e8f0; text-align:center;">${qty}</td>
            <td style="padding:8px 10px; border-bottom:1px solid #e2e8f0; text-align:right;">₹${rate.toLocaleString('en-IN')}.00</td>
            <td style="padding:8px 10px; border-bottom:1px solid #e2e8f0; text-align:right; font-weight:bold;">₹${(qty * rate).toLocaleString('en-IN')}.00</td>
          </tr>
        `;
      }).join('')
    : `
      <tr>
        <td style="padding:8px 10px; border-bottom:1px solid #e2e8f0;">1</td>
        <td style="padding:8px 10px; border-bottom:1px solid #e2e8f0; font-weight:bold;">${quotation.packageTitle || quotation.destination || 'Customized Odisha Package'}</td>
        <td style="padding:8px 10px; border-bottom:1px solid #e2e8f0; text-align:center;">1</td>
        <td style="padding:8px 10px; border-bottom:1px solid #e2e8f0; text-align:right;">₹${totals.subtotal.toLocaleString('en-IN')}.00</td>
        <td style="padding:8px 10px; border-bottom:1px solid #e2e8f0; text-align:right; font-weight:bold;">₹${totals.subtotal.toLocaleString('en-IN')}.00</td>
      </tr>
    `;

  const hotelsHtml = hotels.length > 0
    ? `<p style="margin:12px 0 6px;"><strong>Proposed Hotels:</strong> ${hotels.map(h => `${h.hotelName || 'Hotel'} (${h.nights || 1}N, ${h.mealPlan || 'CP'})`).join(' • ')}</p>`
    : '';

  const htmlContent = `
    <!DOCTYPE html>
    <html>
    <body style="font-family: Arial, sans-serif; color: #1e293b; background: #f1f5f9; padding: 20px;">
      <div style="max-width: 680px; margin: 0 auto; background: #ffffff; border-radius: 14px; border: 1px solid #cbd5e1; overflow: hidden;">
        <div style="background: #06245f; color: #ffffff; padding: 22px 24px; border-bottom: 4px solid #f59e0b;">
          <h2 style="margin: 0; font-size: 19px; color: #fbbf24;">${isGstSend ? '🧾 GST Accounts Quotation & Tax Summary' : '✈️ Our Dream Trip — Official Tour Quotation'}</h2>
          <p style="margin: 5px 0 0; font-size: 12px; color: #e2e8f0;">
            Quotation Ref: <strong>${displayId}</strong> &nbsp;|&nbsp; Status: <strong>${(quotation.status || 'draft').toUpperCase()}</strong> &nbsp;|&nbsp; Accounts: ${accountsEmail}
          </p>
        </div>

        <div style="padding: 22px 24px; font-size: 13px; line-height: 1.6;">
          <table style="width:100%; border-collapse:collapse; margin-bottom:16px; background:#f8fafc; border:1px solid #e2e8f0;">
            <tr>
              <td style="padding:10px 12px; width:50%; vertical-align:top;">
                <strong style="color:#06245f; font-size:11px; text-transform:uppercase;">Guest Details</strong><br/>
                <strong>${quotation.guestName || 'Valued Guest'}</strong><br/>
                Phone: ${quotation.guestPhone || 'N/A'}<br/>
                Email: ${quotation.guestEmail || 'N/A'}<br/>
                Guest GSTIN: <strong>${quotation.gstin || 'N/A'}</strong>
              </td>
              <td style="padding:10px 12px; width:50%; vertical-align:top; border-left:1px solid #e2e8f0;">
                <strong style="color:#06245f; font-size:11px; text-transform:uppercase;">Trip &amp; Schedule</strong><br/>
                <strong>${quotation.packageTitle || quotation.destination || 'Custom Odisha Tour'}</strong><br/>
                Duration: ${quotation.durationDays || 1} Days · ${quotation.paxCount || 2} Pax<br/>
                Pickup: ${quotation.pickupAddress || 'Bhubaneswar / Puri'} (${quotation.pickupDate || 'Flexible'})<br/>
                Drop: ${quotation.returnAddress || 'Bhubaneswar / Puri'} (${quotation.returnDate || 'As per schedule'})
              </td>
            </tr>
          </table>

          ${hotelsHtml}

          <table style="width:100%; border-collapse:collapse; margin:14px 0; font-size:12px;">
            <thead>
              <tr style="background:#06245f; color:#ffffff;">
                <th style="padding:8px 10px; text-align:left;">#</th>
                <th style="padding:8px 10px; text-align:left;">Service / Vehicle</th>
                <th style="padding:8px 10px; text-align:center;">Qty</th>
                <th style="padding:8px 10px; text-align:right;">Rate</th>
                <th style="padding:8px 10px; text-align:right;">Amount</th>
              </tr>
            </thead>
            <tbody>
              ${rateRowsHtml}
            </tbody>
          </table>

          <table style="width:100%; border-collapse:collapse; margin:12px 0 18px; font-size:12.5px; background:#fffbeb; border:1px solid #fde68a;">
            <tr><td style="padding:7px 12px;">Package Subtotal</td><td style="padding:7px 12px; text-align:right; font-weight:bold;">₹${totals.subtotal.toLocaleString('en-IN')}.00</td></tr>
            ${totals.discount > 0 ? `<tr><td style="padding:7px 12px; color:#047857;">Discount</td><td style="padding:7px 12px; text-align:right; color:#047857; font-weight:bold;">- ₹${totals.discount.toLocaleString('en-IN')}.00</td></tr>` : ''}
            <tr><td style="padding:7px 12px;">Taxable Base Value</td><td style="padding:7px 12px; text-align:right; font-weight:bold;">₹${totals.taxable.toLocaleString('en-IN')}.00</td></tr>
            <tr><td style="padding:7px 12px;">CGST (${totals.gstRate / 2}%)</td><td style="padding:7px 12px; text-align:right;">₹${totals.cgstAmount.toLocaleString('en-IN')}.00</td></tr>
            <tr><td style="padding:7px 12px;">SGST (${totals.gstRate / 2}%)</td><td style="padding:7px 12px; text-align:right;">₹${totals.sgstAmount.toLocaleString('en-IN')}.00</td></tr>
            <tr style="background:#06245f; color:#fbbf24; font-size:14px;"><td style="padding:10px 12px; font-weight:bold;">TOTAL INCL. GST</td><td style="padding:10px 12px; text-align:right; font-weight:bold;">₹${totals.grandTotal.toLocaleString('en-IN')}.00</td></tr>
            <tr><td style="padding:7px 12px; color:#047857; font-weight:bold;">Advance Required / Paid</td><td style="padding:7px 12px; text-align:right; color:#047857; font-weight:bold;">₹${totals.advanceRequired.toLocaleString('en-IN')}.00</td></tr>
            <tr><td style="padding:7px 12px; color:#1d4ed8; font-weight:bold;">Balance Due on Arrival</td><td style="padding:7px 12px; text-align:right; color:#1d4ed8; font-weight:bold;">₹${totals.balanceDue.toLocaleString('en-IN')}.00</td></tr>
          </table>

          <div style="text-align:center; margin: 20px 0;">
            <a href="${proposalUrl}" style="display:inline-block; background:#f59e0b; color:#0f172a; text-decoration:none; font-weight:bold; padding:11px 20px; border-radius:8px; margin:4px;">
              📄 Open Full Proposal &amp; PDF
            </a>
            <a href="${corporatePdfUrl}" style="display:inline-block; background:#5b2314; color:#ffffff; text-decoration:none; font-weight:bold; padding:11px 20px; border-radius:8px; margin:4px;">
              🧾 Open Corporate 3-Page PDF
            </a>
          </div>

          <div style="background:#f8fafc; border:1px solid #e2e8f0; border-radius:8px; padding:12px 14px; font-size:11.5px;">
            <strong>Official Bank &amp; UPI (Our Dream Trip):</strong><br/>
            SBI A/C: <strong>37654448875</strong> | Name: <strong>Priti Ranjan Behera</strong> | IFSC: <strong>SBIN0009629</strong> | Branch: <strong>BHARATIPUR</strong><br/>
            UPI ID: <strong>prb777@ybl</strong> | PhonePe / GPay / Paytm: <strong>8455835331</strong>
          </div>

          <p style="font-size: 11px; color: #64748b; margin: 14px 0 0; text-align:center;">
            Our Dream Trip — Holidays &amp; Tours · Regd: DOT/ODISHA/TOUR/2016-8941 · Helpline: +91 77900 08877 · Accounts: ${accountsEmail}
          </p>
        </div>
      </div>
    </body>
    </html>
  `;

  const pdfBuffer = options.pdfBase64
    ? Buffer.from(String(options.pdfBase64).replace(/^data:application\/pdf;base64,/, ''), 'base64')
    : buildQuotationPdfBuffer(quotation, totals);

  const mailOptions = {
    from: `"Our Dream Trip Accounts" <${process.env.SMTP_USER || accountsEmail}>`,
    to: recipient,
    bcc: recipient.toLowerCase() === accountsEmail ? undefined : accountsEmail,
    subject: isGstSend
      ? `🧾 [GST ACCOUNTS] Quotation ${displayId} — ₹${totals.grandTotal.toLocaleString('en-IN')} (${quotation.guestName || 'Guest'})`
      : `✈️ Our Dream Trip Quotation ${displayId} — ${quotation.guestName || 'Guest'}`,
    html: htmlContent,
    attachments: [
      {
        filename: `Our_Dream_Trip_${isGstSend ? 'GST_' : ''}Quotation_${displayId}.pdf`,
        content: pdfBuffer,
        contentType: 'application/pdf'
      }
    ]
  };

  try {
    const t = getTransporter();
    const info = await t.sendMail(mailOptions);
    logEmailToFile(isGstSend ? 'gst_quotation_sent' : 'quotation_sent', { quotationId: quotation.id, quoteNo: displayId, to: recipient, bcc: accountsEmail, grandTotal: totals.grandTotal, info });
    return { success: true, messageId: info.messageId, to: recipient };
  } catch (err) {
    console.error('Error sending quotation email:', err);
    logEmailToFile('quotation_send_error', { quotationId: quotation.id, error: err.message });
    return { success: false, error: err.message };
  }
}
