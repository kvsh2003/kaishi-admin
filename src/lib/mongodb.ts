import mongoose from "mongoose";
import dns from "dns";

const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
  throw new Error("Please define the MONGODB_URI environment variable inside .env.local");
}

interface MongooseCache {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
}

declare global {
  var mongooseCache: MongooseCache | undefined;
  var dnsFallbackPatched: boolean | undefined;
}

/**
 * Patches dns.lookup once so that if the local OS DNS resolver fails
 * (e.g. ENOTFOUND on Atlas shard hosts), it falls back to public DNS
 * (8.8.8.8 / 1.1.1.1) before failing the connection.
 */
function ensureDnsFallback() {
  if (global.dnsFallbackPatched) return;
  global.dnsFallbackPatched = true;

  const origLookup = dns.lookup;
  const resolver = new dns.Resolver();
  resolver.setServers(["8.8.8.8", "1.1.1.1"]);

  (dns as any).lookup = function patchedLookup(
    hostname: string,
    options: any,
    callback?: any
  ) {
    let opts = options;
    let cb = callback;
    if (typeof opts === "function") {
      cb = opts;
      opts = {};
    } else if (typeof opts === "number") {
      opts = { family: opts };
    }

    return (origLookup as any).call(
      dns,
      hostname,
      opts,
      (err: NodeJS.ErrnoException | null, address: any, family?: number) => {
        if (!err) {
          return cb(null, address, family);
        }

        resolver.resolve4(hostname, (rErr, addrs) => {
          if (rErr || !addrs || addrs.length === 0) {
            return cb(err);
          }
          if (opts && opts.all) {
            return cb(
              null,
              addrs.map((a) => ({ address: a, family: 4 }))
            );
          }
          return cb(null, addrs[0], 4);
        });
      }
    );
  };
}

let cached: MongooseCache = global.mongooseCache || { conn: null, promise: null };

if (!global.mongooseCache) {
  global.mongooseCache = cached;
}

export async function connectToDatabase() {
  ensureDnsFallback();

  if (cached.conn) {
    return cached.conn;
  }

  if (!cached.promise) {
    const opts = {
      bufferCommands: false,
      maxPoolSize: 10,
      maxIdleTimeMS: 10000,
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000,
    };

    cached.promise = mongoose.connect(MONGODB_URI!, opts).then((m) => {
      return m;
    });
  }

  try {
    cached.conn = await cached.promise;
  } catch (e) {
    cached.promise = null;
    throw e;
  }

  return cached.conn;
}
