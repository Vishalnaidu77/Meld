import amqplib from 'amqplib'
import CONFIG from './config.js';

const QUEUE = "meld_notification";

const connection = await amqplib.connect(CONFIG.QUEUE_URL);

const channel = await connection.createChannel();
channel.assertQueue(QUEUE, { durable: true });

export async function sendAuthNotification(message) {
    channel.sendToQueue(
        QUEUE,
        Buffer.from(JSON.stringify(message)),
        { persistent : true }
    )
}