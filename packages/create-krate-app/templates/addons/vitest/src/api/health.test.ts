import { callRoute } from "@krate/runtime/testing";
import { describe, expect, it } from "vitest";
import * as route from "./health";

describe("GET /api/health", () => {
  it("reports ok", async () => {
    const res = await callRoute(route, "GET", "/api/health");
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ status: "ok" });
  });

  it("rejects other methods", async () => {
    expect((await callRoute(route, "POST", "/api/health")).status).toBe(405);
  });
});
