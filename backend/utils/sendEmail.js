import sgMail from "@sendgrid/mail";
import dotenv from "dotenv";

dotenv.config();

sgMail.setApiKey(process.env.SENDGRID_API_KEY);

export const sendEmail = async ({ to, subject, html }) => {
    const msg = {
        to,
        from: "srivarshitasunkara@gmail.com", // Verified sender
        subject,
        html,
    };

    try {
        await sgMail.send(msg);
        console.log(`[SendGrid] Email sent to ${to}`);
    } catch (error) {
        console.error(`[SendGrid] Error sending to ${to}:`, error.message);
        if (error.response) {
            console.error("SendGrid Response Error:", error.response.body);
        }
        // We throw the error so the controller receives it and handles the 500 response
        throw error;
    }
};
