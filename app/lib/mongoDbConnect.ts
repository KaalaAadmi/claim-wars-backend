import mongoose from "mongoose";

const MONGODB_URI = process.env.MONGO_URI;
const DB_NAME = process.env.DB_NAME;
const connectMongoDB = async () => {
  try {
    await mongoose.connect(MONGODB_URI!, {
      dbName: DB_NAME,
    });
    console.log("Connected to MongoDB.");
  } catch (error) {
    console.log("MongoDB connection error:", error);
  }
};

export default connectMongoDB;
