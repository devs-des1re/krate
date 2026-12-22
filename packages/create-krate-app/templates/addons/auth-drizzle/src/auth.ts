import { defineAuth, github } from "@krate/auth";
import { DrizzleAdapter } from "@krate/auth/drizzle";
import { db } from "./db";
import * as schema from "./db/schema";

export const auth = defineAuth({
  adapter: DrizzleAdapter(db, schema),
  providers: [github()],
  protect: [{ source: "/dashboard" }],
});
