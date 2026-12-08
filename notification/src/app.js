import express from 'express'
import morgan from 'morgan'
import { channel, QUEUE } from './config/mq.js';
import { sendMail } from './service/email.js';

const app = express()
app.use(morgan('dev'))

app.get("/_status/health", (req, res) => {
  res.status(200).send("OK")
});

channel.consume(QUEUE, async (msg) => {
    if(msg !== null){
        const messageContent = msg.content.toString();
        try {
            const { userId, action, timestamp, email } = JSON.parse(messageContent);
            await sendMail(
                messageContent,
                'Authenticate your account',
                `
                    <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #222;">
                        <h2>Confirm your identity</h2>
                        <p>We received a request to authenticate your account.</p>
                        <p>Use the verification link below to continue:</p>
                        <p><a href="{{verificationLink}}">Authenticate your account</a></p>
                        <p>If you did not request this, you can safely ignore this email.</p>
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