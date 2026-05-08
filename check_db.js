require("dotenv").config();
const mongoose = require("mongoose");

const checkConnection = async () => {
  console.log("Checking MongoDB connection...");
  const uri = process.env.MONGO_URI;
  
  if (!uri) {
    console.error("❌ Error: MONGO_URI is not defined in .env");
    process.exit(1);
  }

  try {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
    console.log("✅ Successfully connected to MongoDB!");
    process.exit(0);
  } catch (error) {
    console.error("❌ MongoDB connection failed:", error.message);
    process.exit(1);
  }
};

checkConnection();
