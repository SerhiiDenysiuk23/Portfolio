import 'server-only';
import mongoose from 'mongoose';

// Reuse one connection across hot reloads in dev and across requests in prod.
const globalForMongoose = globalThis as typeof globalThis & {
  mongooseConnection?: Promise<typeof mongoose>;
};

export function connectToDatabase(): Promise<typeof mongoose> {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error('MONGODB_URI is not set. Copy .env.example to .env.local and adjust it.');
  }

  globalForMongoose.mongooseConnection ??= mongoose
    // Small pool: on Netlify every function instance opens its own connections,
    // and the free Atlas tier allows ~500 in total.
    .connect(uri, { serverSelectionTimeoutMS: 10_000, maxPoolSize: 5 })
    .catch((error) => {
      // Don't cache a failed attempt, so the next request can retry.
      globalForMongoose.mongooseConnection = undefined;
      throw error;
    });

  return globalForMongoose.mongooseConnection;
}
