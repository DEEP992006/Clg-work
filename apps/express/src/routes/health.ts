import { Router } from "express";
import { config } from "../config";
import { pingDb } from "../db/client";

export const healthRouter = Router();

/** Liveness: process is up. Never touches the DB. */
healthRouter.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

/** Readiness: DB reachable. 503 (not a crash) when it is not. */
healthRouter.get("/ready", async (_req, res) => {
  const dbOk = await pingDb();
  if (dbOk) {
    res.json({ status: "ready", db: "ok" });
  } else {
    res.status(503).json({ status: "not_ready", db: "unreachable" });
  }
});

/** Build identity for deploy verification. */
healthRouter.get("/version", (_req, res) => {
  res.json({ name: "@placepath/express", version: config.version, env: config.NODE_ENV });
});
