// emailUtils.js
const nodemailer = require('nodemailer');
require('dotenv').config();

const sendEmail = async (to, subject, text, html) => {
    try {
        // Create a transporter object using SMTP transport
        const transporter = nodemailer.createTransport({
            service: 'gmail', // You can use any email provider here (like Gmail, SendGrid, etc.)
            auth: {
                user: process.env.EMAIL_USER, // Admin email from .env
                pass: process.env.EMAIL_PASS, // Password from .env
            },
        });

        const mailOptions = {
            from: process.env.EMAIL_USER,
            to,
            subject,
            text,
            html,
        };

        const info = await transporter.sendMail(mailOptions);
        console.log("Email sent: " + info.response);
    } catch (error) {
        console.error("Error sending email: ", error);
        throw error; // Rethrow to be handled by caller
    }
};

module.exports = { sendEmail };
