const mongoose = require("mongoose");

const connectDB = async () => {
    try {
      await mongoose.connect("mongodb://localhost:27017/systeminfo", { serverSelectionTimeoutMS: 1000 });
      console.log("Connected to MongoDB");
    } catch (err) {
      console.error("MongoDB connection error (continuing without DB):", err.message);
      // do not exit; the app can serve live metrics without DB
    }
  };
  
  module.exports = connectDB;