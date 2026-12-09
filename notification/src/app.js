import express from 'express'
import morgan from 'morgan'
import { channel, QUEUE } from './config/mq.js';
import { sendMail } from './service/email.js';

const app = express()
app.use(morgan('dev'))

app.get("/_status/healthz", (req, res) => {
  res.status(200).send("OK")
});

app.get("/_status/readyz", (req, res) => {
  res.status(200).send("OK")
});

channel.consume(QUEUE, async (msg) => {
    if(msg !== null){
        const messageContent = msg.content.toString();
        try {
            const { userId, action, timestamp, email } = JSON.parse(messageContent);

            const eventDate = new Date(timestamp);
            const formattedTimestamp = Number.isNaN(eventDate.getTime())
                ? 'Time unavailable'
                : eventDate.toLocaleString('en-US', {
                    dateStyle: 'long',
                    timeStyle: 'short',
                    timeZone: 'Asia/Kolkata'
                });

            const actionLabel = action
                ? action.replaceAll('_', ' ').replace(/\b\w/g, (character) => character.toUpperCase())
                : 'Account Activity';

            const plainText = `Meld security notification

            Action: ${actionLabel}
            Time: ${formattedTimestamp}
            User ID: ${userId}

            If you do not recognize this activity, please secure your account immediately.`;

            await sendMail(
                email,
                `Meld security alert: ${actionLabel}`,
                plainText,
                `
                    <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #222; max-width: 600px">
                        <h2 style="color: #111827">${actionLabel}</h2>
                        <p>A new Meld account event was recorded.</p>
                        <table role="presentation" cellpadding="6" style="border-collapse: collapse">
                            <tr>
                                <td><strong>User ID</strong></td>
                                <td>${userId}</td>
                            </tr>
                            <tr>
                                <td><strong>Action</strong></td>
                                <td>${actionLabel}</td>
                            </tr>
                            <tr>
                                <td><strong>Time</strong></td>
                                <td>${formattedTimestamp}</td>
                            </tr>
                        </table>
                        <p>If you do not recognize this activity, please secure your account immediately.</p>
                        <p style="color: #6b7280; font-size: 12px">This is an automated security notification from Meld.</p>
                    </div>
                `
            );
            channel.ack(msg)
        } catch (err) {
            console.error('Error processing message: ', err)
        }
    } else {
        console.log('Received null message');
    }
})

export default app;