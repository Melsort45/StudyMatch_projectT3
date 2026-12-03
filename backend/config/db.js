/**
 * @fileoverview MongoDB Atlas Connection Configuration using Mongoose.
 * Establishes and verifies the connection to the cloud database cluster.
 */

const mongoose = require('mongoose');

/**
 * Connects the Express application to MongoDB Atlas using MONGO_URI.
 * This connection is shared by every model imported by the controllers.
 * Exits the process with failure code if the connection fails.
 */
const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI);
    console.log(`MongoDB Atlas Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`MongoDB Connection Error: ${error.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;