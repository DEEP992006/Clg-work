import pino from "pino";
import { config } from "../config";

export const logger = pino({
  level: config.isTest ? "silent" : config.isProduction ? "info" : "debug",
  redact: {
    paths: ["req.headers.authorization", "req.headers.cookie"],
    censor: "[redacted]",
  },
});
