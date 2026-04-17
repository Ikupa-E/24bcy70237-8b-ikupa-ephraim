import mongoose from "mongoose";
import logger from "./logger.js";

const connectDB = async () => {
  try {
    const uri = process.env.MONGO_URI;
    if (!uri) throw new Error("MONGO_URI not set in environment");
    await mongoose.connect(uri);
    logger.info("MongoDB Connection Successful");
  } catch (error) {
    logger.error(`Database connection failed: ${error.message}`);
    process.exit(1);
  }
};

export default connectDB;
