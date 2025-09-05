import mongoose, { Connection } from "mongoose";

const MONGODB_URL = process.env.MONGODB_URI as string;

interface MongooseCache {
  connection: Connection | null;
  promise: Promise<Connection> | null;
}

// Extend globalThis to include our cache
declare global {
  var mongoose: MongooseCache | undefined;
}

let cached: MongooseCache;

if (!global.mongoose) {
  global.mongoose = {
    connection: null,
    promise: null,
  };
}

cached = global.mongoose;

export const ConnectDb = async (): Promise<Connection> => {
  if (cached.connection) return cached.connection;

  if (!cached.promise) {
    cached.promise = mongoose.connect(MONGODB_URL, {
      dbName: "Nextjs_E_commerce",
      bufferCommands: false,
    }).then(() => mongoose.connection); // ✅ Fixed here
  }

  cached.connection = await cached.promise;

  return cached.connection;
};
