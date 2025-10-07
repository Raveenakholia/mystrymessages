/** @format */

import mongoose from 'mongoose';

type ConnectionObject = {
  isConnected?: number;
};
const connection: ConnectionObject = {};

async function dbConnect(): Promise<void> {
  if (connection.isConnected) {
    console.log('Already connected to database');
    return;
  }
  if (!process.env.MONGODB_URI) {
    console.error('MONGODB_URI is not defined in .env.local');
    throw new Error('Please define MONGODB_URI in .env.local file');
  }
  try {
    const db = await mongoose.connect(process.env.MONGODB_URI || '', {});
    connection.isConnected = db.connections[0].readyState;
    console.log('Connected to database');
    console.log('db is ' + db);
    console.log('db connections are  ' + db.connections);
  } catch (error) {
    console.error('Error connecting to database:', error);
    process.exit(1);
  }
}

export default dbConnect;
