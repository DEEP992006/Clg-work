import request from "supertest";
import { describe, expect, it } from "vitest";
import { app } from "./app";

describe("health endpoints", () => {
  it("GET /health returns ok", async () => {
    const res = await request(app).get("/health");
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: "ok" });
    expect(res.headers["x-request-id"]).toBeTruthy();
  });

  it("GET /version returns build identity", async () => {
    const res = await request(app).get("/version");
    expect(res.status).toBe(200);
    expect(res.body.name).toBe("@placepath/express");
  });

  it("unknown routes return the standard error shape", async () => {
    const res = await request(app).get("/no-such-route");
    expect(res.status).toBe(404);
    expect(res.body.error.code).toBe("NOT_FOUND");
    expect(res.body.error.request_id).toBeTruthy();
  });

  it("GET /ready answers 200 or 503, never crashes", async () => {
    const res = await request(app).get("/ready");
    expect([200, 503]).toContain(res.status);
  });
});
