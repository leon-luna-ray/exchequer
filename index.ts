import { MONGODB_URI } from './env.ts';
import mongoose from 'mongoose';
import app from './app.ts';

const PORT = process.env.PORT || 8090;

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(MONGODB_URI, {
      dbName: 'exchequer',
    });
    console.log(`📀 MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.log(error);
    process.exit(1);
  }
};

app.listen(PORT, () => {
  connectDB();
  console.log(`📡 Server is running on port: ${PORT}`);
});
