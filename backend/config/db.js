const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

let memoryServer = null;

const connectDB = async () => {
  if (mongoose.connection.readyState === 1) {
    return { inMemory: Boolean(memoryServer) };
  }

  const uri = process.env.MONGO_URI;

  try {
    if (!uri) {
      throw new Error('MONGO_URI is not defined');
    }
    const conn = await mongoose.connect(uri);
    console.log(`✅ MongoDB connected: ${conn.connection.host}`);
    return { inMemory: false };
  } catch (error) {
    console.warn(`⚠️  Could not connect using MONGO_URI (${error.message}). Starting in-memory MongoDB...`);
    memoryServer = await MongoMemoryServer.create();
    const memUri = memoryServer.getUri();
    const conn = await mongoose.connect(memUri);
    console.log('✅ MongoDB in-memory instance ready');
    return { inMemory: true };
  }
};

const stopDB = async () => {
  await mongoose.disconnect();
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
};

connectDB.stop = stopDB;
connectDB.isUsingMemory = () => Boolean(memoryServer);

module.exports = connectDB;
