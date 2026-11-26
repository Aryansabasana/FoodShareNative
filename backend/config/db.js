const mongoose = require('mongoose');

// Connects Express to MongoDB using the MONGO_URI environment variable.
async function connectDB() {
  const mongoUri = process.env.MONGO_URI;

  if (!mongoUri) {
    console.error('Missing MONGO_URI in backend/.env');
    process.exit(1);
  }

  try {
    const conn = await mongoose.connect(mongoUri);
    console.log(`MongoDB connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`MongoDB connection error: ${error.message}`);
    console.error(
      'Make sure MongoDB is running locally or update MONGO_URI in backend/.env.'
    );
    process.exit(1);
  }
}

module.exports = connectDB;
