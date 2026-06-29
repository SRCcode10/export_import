import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema/index.js";

export function createDatabase(databaseUrl: string) {
  const client = postgres(databaseUrl, {
    max: process.env.NODE_ENV === "test" ? 1 : 10,
    prepare: false,
  });

  return {
    client,
    db: drizzle(client, { schema }),
  };
}

export type Database = ReturnType<typeof createDatabase>["db"];
export { schema };
