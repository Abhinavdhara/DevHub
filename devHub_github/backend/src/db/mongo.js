// src/db/mongo.js
import mongoose from "mongoose";

export const connectMongo = async () => {
  try {
    const mongoUri = process.env.MONGO_URI;
    if (!mongoUri) {
      throw new Error("❌ MONGO_URI is missing in .env file");
    }

   await mongoose.connect(mongoUri, {
  dbName: "devhub_main", 
});



    console.log("✅ MongoDB Atlas connected successfully");
  } catch (error) {
    console.error("❌ MongoDB connection failed:", error.message);
    process.exit(1);
  }
};
