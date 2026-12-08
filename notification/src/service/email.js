import 'dotenv/config';
import nodemailer from 'nodemailer';

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    type: 'OAuth2',
    user: process.env.EMAIL_USER,
    clientId: process.env.GOOGLE_CLIENT_ID,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    refreshToken: process.env.REFRESH_TOKEN,
  }
});

transporter.verify((error, success) => {
    if(error){
        console.log(`Error connecting to email service: ${error}`);
    } else{
        console.log(`Email service is ready to send email`);
    }
})

export const sendMail = async(to, subject, text, html) => {
    try {
        const info = await transporter.sendMail({
            from: `"Vishal Naidu" <${process.env.EMAIL_USER}>`,
            to,
            subject,
            text,
            html
        })

        console.log('Message sent: %s', info.messageId);
        console.log('Preview URL: %s', nodemailer.getTestMessageUrl(info));

        return info

    } catch (err) {
        console.error('Error sending email:', err);
    }
}