import { createSqliteSchema } from "@krate/auth/drizzle/sqlite";
import { sql } from "drizzle-orm";
import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const posts = sqliteTable("posts", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  title: text("title").notNull(),
  createdAt: text("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
});

export const { users, accounts, sessions, verificationTokens, authenticators, twoFactors } = createSqliteSchema();
