import 'dotenv/config';
import mongoose from "mongoose";
import dns from 'dns'

const connectToDb = async () => {
    try {
        dns.setServers(['8.8.8.8', '1.1.1.1'])
        await mongoose.connect(process.env.SANDBOX);
        console.log(`DB Connected successfully`);
    } catch (err) {
        console.error(`Error connecting DB: ${err.message}`);
        process.exit(1)
    }
}

export default connectToDb;