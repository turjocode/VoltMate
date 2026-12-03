import mongoose from "mongoose";

const connectDB = async (): Promise<void> => {
  const mongoURI = process.env.MONGODB_URI;

  if (!mongoURI) {
    throw new Error("MONGODB_URI is not defined in environment variables");
  }

  await mongoose.connect(mongoURI, {
  serverSelectionTimeoutMS: 15000,
  connectTimeoutMS: 10000,
});

  console.log("Connected database:", mongoose.connection.name);
  console.log("MongoDB connected successfully");
};

export default connectDB;