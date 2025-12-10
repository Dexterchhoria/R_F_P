import nodemailer from 'nodemailer';
import Imap from 'imap';
import { simpleParser } from 'mailparser';
import dotenv from 'dotenv';

dotenv.config();

/**
 * Create email transporter for sending emails
 */
const createTransporter = () => {
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: process.env.SMTP_PORT,
    secure: false, // true for 465, false for other ports
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASSWORD,
    },
  });
};

/**
 * Send RFP to a vendor via email
 */
export const sendRFPToVendor = async (vendorEmail, vendorName, rfpData) => {
  try {
    const transporter = createTransporter();
    
    // Generate email body from RFP data
    const emailBody = generateRFPEmailBody(rfpData);
    
    const mailOptions = {
      from: process.env.SMTP_USER,
      to: vendorEmail,
      subject: `RFP: ${rfpData.title}`,
      html: emailBody,
    };
    
    const info = await transporter.sendMail(mailOptions);
    console.log(`RFP sent to ${vendorEmail}: ${info.messageId}`);
    
    return {
      success: true,
      messageId: info.messageId,
      sentAt: new Date(),
    };
  } catch (error) {
    console.error(`Error sending RFP to ${vendorEmail}:`, error);
    throw new Error(`Failed to send email to ${vendorEmail}`);
  }
};

/**
 * Generate HTML email body for RFP
 */
const generateRFPEmailBody = (rfpData) => {
  const items = rfpData.structured_data.items || [];
  const itemsList = items.map(item => 
    `<li><strong>${item.name}</strong>: Quantity ${item.quantity}${item.specifications ? ` - ${item.specifications}` : ''}</li>`
  ).join('');
  
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background-color: #4CAF50; color: white; padding: 20px; text-align: center; }
        .content { padding: 20px; background-color: #f9f9f9; }
        .section { margin-bottom: 20px; }
        .label { font-weight: bold; color: #555; }
        ul { margin: 10px 0; }
        .footer { margin-top: 30px; padding: 15px; background-color: #e9e9e9; font-size: 12px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>Request for Proposal</h1>
        </div>
        <div class="content">
          <div class="section">
            <p class="label">RFP Title:</p>
            <p>${rfpData.title}</p>
          </div>
          
          <div class="section">
            <p class="label">Description:</p>
            <p>${rfpData.description}</p>
          </div>
          
          ${rfpData.budget ? `
          <div class="section">
            <p class="label">Budget:</p>
            <p>$${Number(rfpData.budget).toLocaleString()}</p>
          </div>
          ` : ''}
          
          ${rfpData.delivery_deadline ? `
          <div class="section">
            <p class="label">Delivery Deadline:</p>
            <p>${new Date(rfpData.delivery_deadline).toLocaleDateString()}</p>
          </div>
          ` : ''}
          
          ${items.length > 0 ? `
          <div class="section">
            <p class="label">Items Required:</p>
            <ul>${itemsList}</ul>
          </div>
          ` : ''}
          
          ${rfpData.payment_terms ? `
          <div class="section">
            <p class="label">Payment Terms:</p>
            <p>${rfpData.payment_terms}</p>
          </div>
          ` : ''}
          
          ${rfpData.warranty_requirements ? `
          <div class="section">
            <p class="label">Warranty Requirements:</p>
            <p>${rfpData.warranty_requirements}</p>
          </div>
          ` : ''}
          
          <div class="section">
            <p class="label">How to Respond:</p>
            <p>Please reply to this email with your proposal including:</p>
            <ul>
              <li>Detailed pricing for each item</li>
              <li>Delivery timeline</li>
              <li>Payment terms you can offer</li>
              <li>Warranty information</li>
              <li>Any additional terms and conditions</li>
            </ul>
          </div>
        </div>
        <div class="footer">
          <p>This is an automated RFP from our procurement system. Please respond directly to this email with your proposal.</p>
        </div>
      </div>
    </body>
    </html>
  `;
};

/**
 * Check for new emails and parse vendor responses
 */
export const checkForVendorResponses = async (onNewResponse) => {
  return new Promise((resolve, reject) => {
    const imap = new Imap({
      user: process.env.IMAP_USER,
      password: process.env.IMAP_PASSWORD,
      host: process.env.IMAP_HOST,
      port: process.env.IMAP_PORT,
      tls: true,
      tlsOptions: { rejectUnauthorized: false }
    });

    const processedEmails = [];

    imap.once('ready', () => {
      imap.openBox('INBOX', false, (err, box) => {
        if (err) {
          reject(err);
          return;
        }

        // Search for unseen emails
        imap.search(['UNSEEN'], (err, results) => {
          if (err) {
            reject(err);
            return;
          }

          if (!results || results.length === 0) {
            console.log('No new emails found');
            imap.end();
            resolve([]);
            return;
          }

          console.log(`Found ${results.length} new emails`);
          const fetch = imap.fetch(results, { bodies: '', markSeen: true });

          fetch.on('message', (msg, seqno) => {
            msg.on('body', (stream, info) => {
              simpleParser(stream, async (err, parsed) => {
                if (err) {
                  console.error('Error parsing email:', err);
                  return;
                }

                const emailData = {
                  from: parsed.from.text,
                  subject: parsed.subject,
                  text: parsed.text,
                  html: parsed.html,
                  date: parsed.date,
                  messageId: parsed.messageId,
                };

                processedEmails.push(emailData);

                // Call the callback for each new response
                if (onNewResponse) {
                  try {
                    await onNewResponse(emailData);
                  } catch (error) {
                    console.error('Error in onNewResponse callback:', error);
                  }
                }
              });
            });
          });

          fetch.once('end', () => {
            console.log('Finished processing emails');
            imap.end();
            resolve(processedEmails);
          });

          fetch.once('error', (err) => {
            console.error('Fetch error:', err);
            reject(err);
          });
        });
      });
    });

    imap.once('error', (err) => {
      console.error('IMAP connection error:', err);
      reject(err);
    });

    imap.once('end', () => {
      console.log('IMAP connection ended');
    });

    imap.connect();
  });
};

/**
 * Extract vendor email from email address string
 */
export const extractEmail = (emailString) => {
  const match = emailString.match(/<(.+?)>/);
  return match ? match[1] : emailString;
};

export default {
  sendRFPToVendor,
  checkForVendorResponses,
  extractEmail,
};
