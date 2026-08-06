import mongoose from 'mongoose';
import { env } from './env.js';

/**
 * Connects to MongoDB Atlas / Local MongoDB instance using Mongoose.
 */
export async function connectDB() {
  try {
    const conn = await mongoose.connect(env.MONGO_URI);
    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`❌ MongoDB Connection Error: ${error.message}`);
    // Do not crash server in test or dev if DB is absent; allow grace
    if (env.NODE_ENV === 'production') {
      process.exit(1);
    }
  }
}
