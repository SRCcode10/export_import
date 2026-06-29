import { resolve } from "node:path";
import { config } from "dotenv";
import { migrate } from "drizzle-orm/postgres-js/migrator";
import { createDatabase } from "./index.js";

config({
  path: [resolve(process.cwd(), ".env"), resolve(process.cwd(), "../../.env")],
  quiet: true,
});

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  throw new Error("DATABASE_URL is required to run migrations.");
}

const { db, client } = createDatabase(databaseUrl);

try {
  await migrate(db, { migrationsFolder: "./drizzle" });
  console.info("Database migrations completed.");
} finally {
  await client.end();
}
