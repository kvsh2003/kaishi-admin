import dns from "dns";
import mongoose, { Connection } from "mongoose";

const ACADEMY_URI =
  process.env.ACADEMY_DATABASE_URL ||
  "mongodb+srv://kaishilanguageacademy_db_user:Vishan2003%23%23%23@cluster0.cwo2iaz.mongodb.net/?retryWrites=true&w=majority";

const globalForAcademy = global as typeof globalThis & {
  academyConn?: Connection | null;
  academyConnPromise?: Promise<Connection> | null;
};

export async function connectAcademyDatabase(): Promise<Connection> {
  if (globalForAcademy.academyConn && globalForAcademy.academyConn.readyState === 1) {
    return globalForAcademy.academyConn.useDb("kaishi_language_academy", { useCache: true });
  }

  if (!globalForAcademy.academyConnPromise) {
    try {
      dns.setServers(["8.8.8.8", "1.1.1.1"]);
    } catch {
      // Ignore if already configured
    }

    const conn = mongoose.createConnection(ACADEMY_URI, {
      dbName: "kaishi_language_academy",
      bufferCommands: false,
      serverSelectionTimeoutMS: 10000,
      socketTimeoutMS: 45000,
    });

    globalForAcademy.academyConnPromise = conn.asPromise().then((connected) => {
      globalForAcademy.academyConn = connected;
      return connected;
    });
  }

  try {
    const connected = await globalForAcademy.academyConnPromise;
    return connected.useDb("kaishi_language_academy", { useCache: true });
  } catch (err) {
    globalForAcademy.academyConnPromise = null;
    globalForAcademy.academyConn = null;
    throw err;
  }
}

