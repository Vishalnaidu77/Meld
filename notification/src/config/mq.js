import 'dotenv/config'
import amqplib from 'amqplib';

export const QUEUE = "meld_notification";

const connection = await amqplib.connect(process.env.QUEUE_URL);

export const channel = await connection.createChannel();
channel.assertQueue(QUEUE, { durable: true });
