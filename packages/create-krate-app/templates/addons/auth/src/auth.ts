import { defineAuth, github } from "@krate/auth";

export const auth = defineAuth({
  providers: [github()],
  protect: [{ source: "/dashboard" }],
});
