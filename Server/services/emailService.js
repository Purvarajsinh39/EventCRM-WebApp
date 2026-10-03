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
