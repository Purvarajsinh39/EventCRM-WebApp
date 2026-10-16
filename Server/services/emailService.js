import { logger } from "../utils/logger.js";

export const sendOtpEmail = async (email, otp, purpose) => {
    try {

        let subject = "Your EventCRM OTP";
        let title = "Your Verification Code";
        let messageText = `Here is your OTP for EventCRM: ${otp}. It will expire in ${process.env.OTP_EXPIRES_MINUTES || 10} minutes.`;

        if (purpose === 'registration') {
            subject = "EventCRM - Registration OTP";
            title = "Welcome to EventCRM";
            messageText = `Thank you for registering. Please use the verification code below to complete your registration. It will expire in ${process.env.OTP_EXPIRES_MINUTES || 10} minutes.`;
        } else if (purpose === 'password_reset') {
            subject = "EventCRM - Password Reset OTP";
            title = "Password Reset Request";
            messageText = `We received a request to reset your password. Use the verification code below to set up a new password. It will expire in ${process.env.OTP_EXPIRES_MINUTES || 10} minutes.`;
        }

        const htmlTemplate = `
        <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #0D1117; padding: 40px 20px; color: #E6EDF3; line-height: 1.6;">
            <div style="max-width: 600px; margin: 0 auto; background-color: #161B22; border: 1px solid #30363D; border-radius: 12px; overflow: hidden; box-shadow: 0 8px 24px rgba(0,0,0,0.2);">
                <div style="background-color: #1F2328; padding: 24px 32px; border-bottom: 1px solid #30363D; text-align: center;">
                    <h1 style="color: #F7A23B; margin: 0; font-size: 28px; letter-spacing: -0.5px;">EventCRM</h1>
                </div>
                <div style="padding: 32px;">
                    <h2 style="color: #FFFFFF; font-size: 22px; margin-top: 0; font-weight: 600;">${title}</h2>
                    <p style="color: #A1AAB3; font-size: 16px; margin-bottom: 32px;">${messageText}</p>
                    
                    <div style="text-align: center; margin: 32px 0;">
                        <span style="display: inline-block; background-color: rgba(247, 162, 59, 0.1); border: 1px solid rgba(247, 162, 59, 0.3); color: #F7A23B; font-size: 36px; font-weight: bold; letter-spacing: 8px; padding: 16px 32px; border-radius: 8px;">
                            ${otp}
                        </span>
                    </div>
                    
                    <p style="color: #A1AAB3; font-size: 14px; margin-bottom: 0;">
                        If you did not request this code, please ignore this email or contact support if you have concerns.
                    </p>
                </div>
                <div style="background-color: #0D1117; padding: 20px 32px; text-align: center; border-top: 1px solid #30363D;">
                    <p style="color: #8B949E; font-size: 13px; margin: 0;">
                        &copy; ${new Date().getFullYear()} EventCRM. All rights reserved.
                    </p>
                </div>
            </div>
        </div>
        `;

        logger.info("Email sending started", { module: 'EMAIL_SERVICE' });
        
        const response = await fetch('https://api.brevo.com/v3/smtp/email', {
            method: 'POST',
            headers: {
                'accept': 'application/json',
                'api-key': process.env.BREVO_API_KEY,
                'content-type': 'application/json'
            },
            body: JSON.stringify({
                sender: {
                    name: "EventCRM",
                    email: process.env.EMAIL_USER // This must be the email you verify on Brevo
                },
                to: [{ email: email }],
                subject: subject,
                htmlContent: htmlTemplate,
                textContent: messageText + ` Your OTP is: ${otp}`
            })
        });

        if (!response.ok) {
            const errorData = await response.text();
            throw new Error(`Brevo API Error: ${response.status} ${errorData}`);
        }

        logger.info("Email sending successfully completed", { module: 'EMAIL_SERVICE' });
    } catch (error) {
        logger.error("Email sending failed", { module: 'EMAIL_SERVICE', error: error.message });
        throw error;
    }
};

export const sendTicketEmail = async (email, buyerName, eventTitle, bookingCode, quantity, ticketTypeName, totalAmount, ticketPdfBuffer, invoicePdfBuffer = null, invoiceNumber = null) => {
    try {
        const subject = `EventCRM Invoice & Tickets - ${eventTitle} [${bookingCode}]`;
        const messageText = `Hello ${buyerName},\n\nThank you for your payment. Your booking for "${eventTitle}" has been confirmed.\n\nBooking Code: ${bookingCode}\n${invoiceNumber ? `Invoice Number: ${invoiceNumber}\n` : ''}Tickets: ${quantity} × ${ticketTypeName}\nTotal Amount Paid: Rs. ${totalAmount}\n\nAttached to this email:\n1. Your event tickets PDF with entry QR codes.\n${invoicePdfBuffer ? '2. Your official payment receipt/invoice PDF.\n' : ''}\nPlease present the ticket QR code at the event entrance.\n\nRegards,\nEventCRM Team`;

        const htmlTemplate = `
        <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #0D1117; padding: 40px 20px; color: #E6EDF3; line-height: 1.6;">
            <div style="max-width: 600px; margin: 0 auto; background-color: #161B22; border: 1px solid #30363D; border-radius: 12px; overflow: hidden; box-shadow: 0 8px 24px rgba(0,0,0,0.2);">
                <div style="background-color: #1F2328; padding: 24px 32px; border-bottom: 1px solid #30363D; text-align: center;">
                    <h1 style="color: #F7A23B; margin: 0; font-size: 28px; letter-spacing: -0.5px;">EventCRM</h1>
                </div>
                <div style="padding: 32px;">
                    <h2 style="color: #FFFFFF; font-size: 22px; margin-top: 0; font-weight: 600;">Booking & Payment Confirmed!</h2>
                    <p style="color: #A1AAB3; font-size: 16px; margin-bottom: 20px;">Hello ${buyerName},</p>
                    <p style="color: #A1AAB3; font-size: 16px; margin-bottom: 20px;">Your payment was successful and your booking for <strong>${eventTitle}</strong> is now confirmed.</p>
                    
                    <div style="background-color: #1F2328; padding: 20px; border-radius: 8px; margin-bottom: 24px; border: 1px solid #30363D;">
                        <p style="color: #A1AAB3; margin: 0 0 10px 0;"><strong>Booking Code:</strong> <span style="color: #F7A23B;">${bookingCode}</span></p>
                        ${invoiceNumber ? `<p style="color: #A1AAB3; margin: 0 0 10px 0;"><strong>Invoice Number:</strong> <span style="color: #FFFFFF;">${invoiceNumber}</span></p>` : ''}
                        <p style="color: #A1AAB3; margin: 0 0 10px 0;"><strong>Tickets:</strong> ${quantity} × ${ticketTypeName}</p>
                        <p style="color: #A1AAB3; margin: 0;"><strong>Total Paid:</strong> ₹${totalAmount}</p>
                    </div>
                    
                    <p style="color: #A1AAB3; font-size: 15px; margin-bottom: 16px;">Attached to this email, you will find:</p>
                    <ul style="color: #A1AAB3; font-size: 14px; margin-bottom: 24px; padding-left: 20px;">
                        <li><strong>Ticket PDF:</strong> Contains your unique entrance QR code${quantity > 1 ? 's' : ''}.</li>
                        ${invoicePdfBuffer ? `<li><strong>Payment Invoice:</strong> Official receipt for your records (${invoiceNumber || 'Invoice'}).</li>` : ''}
                    </ul>

                    <p style="color: #A1AAB3; font-size: 15px; margin-bottom: 32px;">Please present your ticket QR code at the entrance.</p>
                    <p style="color: #A1AAB3; font-size: 14px; margin-bottom: 0;">Regards,<br>EventCRM</p>
                </div>
                <div style="background-color: #0D1117; padding: 20px 32px; text-align: center; border-top: 1px solid #30363D;">
                    <p style="color: #8B949E; font-size: 13px; margin: 0;">
                        &copy; ${new Date().getFullYear()} EventCRM. All rights reserved.
                    </p>
                </div>
            </div>
        </div>
        `;

        logger.info("Ticket & invoice email sending started", { module: 'EMAIL_SERVICE', bookingCode, hasInvoice: !!invoicePdfBuffer });
        
        const attachments = [
            {
                content: ticketPdfBuffer.toString('base64'),
                name: `eventcrm-tickets-${bookingCode}.pdf`
            }
        ];

        if (invoicePdfBuffer) {
            attachments.push({
                content: invoicePdfBuffer.toString('base64'),
                name: `EventCRM-Ticket-Invoice-${invoiceNumber || bookingCode}.pdf`
            });
        }

        const response = await fetch('https://api.brevo.com/v3/smtp/email', {
            method: 'POST',
            headers: {
                'accept': 'application/json',
                'api-key': process.env.BREVO_API_KEY,
                'content-type': 'application/json'
            },
            body: JSON.stringify({
                sender: {
                    name: "EventCRM",
                    email: process.env.EMAIL_USER
                },
                to: [{ email: email, name: buyerName }],
                subject: subject,
                htmlContent: htmlTemplate,
                textContent: messageText,
                attachment: attachments
            })
        });

        if (!response.ok) {
            const errorData = await response.text();
            throw new Error(`Brevo API Error: ${response.status} ${errorData}`);
        }

        logger.info("Ticket and invoice email successfully delivered", { module: 'EMAIL_SERVICE', bookingCode });
    } catch (error) {
        logger.error("Ticket email sending failed", { module: 'EMAIL_SERVICE', bookingCode, error: error.message });
        throw error;
    }
};

/**
 * Send subscription purchase invoice email to organizer
 */
export const sendSubscriptionInvoiceEmail = async (email, organizerName, invoiceNumber, additionalEvents, pricePerEvent, totalAmount, invoicePdfBuffer) => {
    try {
        const subject = `EventCRM Invoice – Additional Event Capacity Purchase [${invoiceNumber}]`;
        const messageText = `Hello ${organizerName},\n\nThank you for your purchase. We have successfully increased your event-creation capacity by ${additionalEvents} event(s).\n\nInvoice Number: ${invoiceNumber}\nAdditional Events: ${additionalEvents}\nPrice per Event: Rs. ${pricePerEvent}\nTotal Amount Paid: Rs. ${totalAmount}\n\nYour official payment receipt/invoice is attached to this email.\n\nRegards,\nEventCRM Team`;

        const htmlTemplate = `
        <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #0D1117; padding: 40px 20px; color: #E6EDF3; line-height: 1.6;">
            <div style="max-width: 600px; margin: 0 auto; background-color: #161B22; border: 1px solid #30363D; border-radius: 12px; overflow: hidden; box-shadow: 0 8px 24px rgba(0,0,0,0.2);">
                <div style="background-color: #1F2328; padding: 24px 32px; border-bottom: 1px solid #30363D; text-align: center;">
                    <h1 style="color: #F7A23B; margin: 0; font-size: 28px; letter-spacing: -0.5px;">EventCRM</h1>
                </div>
                <div style="padding: 32px;">
                    <h2 style="color: #FFFFFF; font-size: 22px; margin-top: 0; font-weight: 600;">Payment Confirmed!</h2>
                    <p style="color: #A1AAB3; font-size: 16px; margin-bottom: 20px;">Hello ${organizerName},</p>
                    <p style="color: #A1AAB3; font-size: 16px; margin-bottom: 20px;">Your purchase of <strong>${additionalEvents} additional event slot${additionalEvents > 1 ? 's' : ''}</strong> was successful. Your account limit has been updated immediately.</p>
                    
                    <div style="background-color: #1F2328; padding: 20px; border-radius: 8px; margin-bottom: 24px; border: 1px solid #30363D;">
                        <p style="color: #A1AAB3; margin: 0 0 10px 0;"><strong>Invoice Number:</strong> <span style="color: #F7A23B;">${invoiceNumber}</span></p>
                        <p style="color: #A1AAB3; margin: 0 0 10px 0;"><strong>Additional Slots:</strong> +${additionalEvents}</p>
                        <p style="color: #A1AAB3; margin: 0 0 10px 0;"><strong>Price per Event:</strong> ₹${pricePerEvent}</p>
                        <p style="color: #A1AAB3; margin: 0;"><strong>Total Paid:</strong> ₹${totalAmount}</p>
                    </div>
                    
                    <p style="color: #A1AAB3; font-size: 15px; margin-bottom: 32px;">Your official payment invoice PDF is attached to this email for your accounting records.</p>
                    <p style="color: #A1AAB3; font-size: 14px; margin-bottom: 0;">Regards,<br>EventCRM Team</p>
                </div>
                <div style="background-color: #0D1117; padding: 20px 32px; text-align: center; border-top: 1px solid #30363D;">
                    <p style="color: #8B949E; font-size: 13px; margin: 0;">
                        &copy; ${new Date().getFullYear()} EventCRM. All rights reserved.
                    </p>
                </div>
            </div>
        </div>
        `;

        logger.info("Subscription invoice email sending started", { module: 'EMAIL_SERVICE', invoiceNumber, email });

        const response = await fetch('https://api.brevo.com/v3/smtp/email', {
            method: 'POST',
            headers: {
                'accept': 'application/json',
                'api-key': process.env.BREVO_API_KEY,
                'content-type': 'application/json'
            },
            body: JSON.stringify({
                sender: {
                    name: "EventCRM",
                    email: process.env.EMAIL_USER
                },
                to: [{ email: email, name: organizerName }],
                subject: subject,
                htmlContent: htmlTemplate,
                textContent: messageText,
                attachment: [
                    {
                        content: invoicePdfBuffer.toString('base64'),
                        name: `EventCRM-Invoice-${invoiceNumber}.pdf`
                    }
                ]
            })
        });

        if (!response.ok) {
            const errorData = await response.text();
            throw new Error(`Brevo API Error: ${response.status} ${errorData}`);
        }

        logger.info("Subscription invoice email successfully delivered", { module: 'EMAIL_SERVICE', invoiceNumber });
    } catch (error) {
        logger.error("Subscription invoice email sending failed", { module: 'EMAIL_SERVICE', invoiceNumber, error: error.message });
        throw error;
    }
};

export const sendAnnouncementEmail = async (emails, title, messageText, eventTitle, priority, audienceType = 'scanners') => {
    try {
        if (!emails || emails.length === 0) return;
        
        const subject = priority === 'high' ? `URGENT: ${title} - ${eventTitle}` : `${title} - ${eventTitle}`;
        const priorityLabel = priority === 'high' ? 'Urgent' : priority === 'medium' ? 'Important' : 'Standard';
        const priorityColor = priority === 'high' ? '#EF4444' : priority === 'medium' ? '#F7A23B' : '#3B82F6';

        const footerNote = audienceType === 'attendees'
            ? 'This update was sent by the event organizer for ticket holders of this event.'
            : 'Please check your scanner app dashboard for operational details.';

        const htmlTemplate = `
        <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #0D1117; padding: 40px 20px; color: #E6EDF3; line-height: 1.6;">
            <div style="max-width: 600px; margin: 0 auto; background-color: #161B22; border: 1px solid #30363D; border-radius: 12px; overflow: hidden; box-shadow: 0 8px 24px rgba(0,0,0,0.2);">
                <div style="background-color: #1F2328; padding: 24px 32px; border-bottom: 1px solid #30363D; text-align: center;">
                    <h1 style="color: #F7A23B; margin: 0; font-size: 28px; letter-spacing: -0.5px;">EventCRM</h1>
                </div>
                <div style="padding: 32px;">
                    <div style="display: inline-block; padding: 4px 12px; background-color: ${priorityColor}20; color: ${priorityColor}; border: 1px solid ${priorityColor}40; border-radius: 16px; font-size: 12px; font-weight: bold; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 16px;">
                        ${priorityLabel} Announcement
                    </div>
                    
                    <h2 style="color: #FFFFFF; font-size: 22px; margin-top: 0; font-weight: 600;">${title}</h2>
                    <p style="color: #8B949E; font-size: 14px; margin-bottom: 24px;">For Event: <strong>${eventTitle}</strong></p>
                    
                    <div style="background-color: #1F2328; padding: 24px; border-radius: 8px; margin-bottom: 32px; border: 1px solid #30363D; color: #E6EDF3; font-size: 16px; white-space: pre-wrap;">${messageText}</div>
                    
                    <p style="color: #A1AAB3; font-size: 14px; margin-bottom: 0;">${footerNote}</p>
                </div>
                <div style="background-color: #0D1117; padding: 20px 32px; text-align: center; border-top: 1px solid #30363D;">
                    <p style="color: #8B949E; font-size: 13px; margin: 0;">
                        &copy; ${new Date().getFullYear()} EventCRM. All rights reserved.
                    </p>
                </div>
            </div>
        </div>
        `;

        const { logger: localLogger } = await import('../utils/logger.js');
        localLogger.info("Announcement email sending started", { module: 'EMAIL_SERVICE', recipientCount: emails.length, audienceType });
        
        const toList = emails.map(email => ({ email }));

        const response = await fetch('https://api.brevo.com/v3/smtp/email', {
            method: 'POST',
            headers: {
                'accept': 'application/json',
                'api-key': process.env.BREVO_API_KEY,
                'content-type': 'application/json'
            },
            body: JSON.stringify({
                sender: {
                    name: "EventCRM Organizer",
                    email: process.env.EMAIL_USER
                },
                to: toList,
                subject: subject,
                htmlContent: htmlTemplate,
                textContent: messageText
            })
        });

        if (!response.ok) {
            const errorData = await response.text();
            throw new Error(`Brevo API Error: ${response.status} ${errorData}`);
        }

        localLogger.info("Announcement email sending successfully completed", { module: 'EMAIL_SERVICE' });
    } catch (error) {
        const { logger: localLogger } = await import('../utils/logger.js');
        localLogger.error("Announcement email sending failed", { module: 'EMAIL_SERVICE', error: error.message });
    }
};

