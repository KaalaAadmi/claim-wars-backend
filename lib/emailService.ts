// filepath: /Users/arnavbhattacharya/Documents/CODES/claimwars-backend/lib/emailService.ts
import nodemailer from "nodemailer";

// Define a type for the email options
type MailOptions = {
  to: string;
  subject: string;
  text: string;
  html: string;
  attachments?: {
    filename: string;
    content: Buffer;
    contentType: string;
  }[];
};

// Create a transporter object using SMTP transport.
// You must configure these environment variables with your email provider's details.
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST, // e.g., 'smtp.gmail.com'
  port: Number(process.env.SMTP_PORT), // e.g., 587
  secure: process.env.SMTP_SECURE === "true", // true for 465, false for other ports
  auth: {
    user: process.env.SMTP_USER, // Your email address
    pass: process.env.SMTP_PASS, // Your email password or app-specific password
  },
});

/**
 * Sends an email with the specified options.
 * @param mailOptions The options for the email.
 * @returns A Promise that resolves when the email is sent.
 */
export const sendEmail = async (mailOptions: MailOptions) => {
  try {
    const info = await transporter.sendMail(mailOptions);
    console.log("Email sent successfully:", info.messageId);
    return info;
  } catch (error) {
    console.error("Error sending email:", error);
    throw new Error("Failed to send email.");
  }
};
