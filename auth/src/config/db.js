import mongoose from "mongoose";
import CONFIG from "./config.js";
import dns from "dns";

const connectDB = async () => {
    try {
        dns.setServers(['8.8.8.8', '1.1.1.1']);
        await mongoose.connect(CONFIG.MONGO_URI);
        console.log("MongoDB connected successfully");
    } catch (error) {
        console.error("MongoDB connection error:", error);
        process.exit(1); // Exit the process with failure
    } 
};

export default connectDB;