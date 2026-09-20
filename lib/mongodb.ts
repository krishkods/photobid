import mongoose from "mongoose";

declare global { var mongooseConnection: Promise<typeof mongoose> | undefined; }

export function connectDb() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("MONGODB_URI is not configured.");
  if (!global.mongooseConnection) {
    global.mongooseConnection = mongoose.connect(uri, { bufferCommands: false, serverSelectionTimeoutMS: 5_000 }).catch((error) => {
      global.mongooseConnection = undefined;
      throw error;
    });
  }
  return global.mongooseConnection;
}
