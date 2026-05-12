import { MongoClient } from "mongodb";

const uri = process.env.MONGODB_URI;
const dbName = process.env.MONGODB_DBNAME;

let db = null;

export const client = new MongoClient(uri);

export async function connect() {
  if (db) return db;

  await client.connect();
  db = client.db(dbName);

  return db;
}

export function getDB() {
  if (!db) {
    throw new Error("Database has not been Connected");
  }
  return db;
}
