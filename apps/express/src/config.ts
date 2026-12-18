import "dotenv/config";
import { z } from "zod";

/**
 * Single config module. Env is validated at startup — the process refuses
 * to boot on invalid config. Development gets safe local defaults; in
 * production every secret must be present and strong.
 */
const EnvSchema = z
  .object({
    NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
    PORT: z.coerce.number().int().positive().default(8080),

    DATABASE_URL: z
      .string()
      .url()
      .default("postgresql://placepath:placepath@localhost:5432/placepath"),
    DATABASE_URL_DIRECT: z.string().url().optional(),

    JWT_SECRET: z.string().default("dev-only-jwt-secret-change-me-32bytes!!"),
    REFRESH_TOKEN_SECRET: z.string().default("dev-only-refresh-secret-change-me-32b!!"),

    RESEND_API_KEY: z.string().optional(),
    MAIL_FROM: z.string().default("PlacePath <no-reply@example.com>"),

    IMAGEKIT_PUBLIC_KEY: z.string().optional(),
    IMAGEKIT_PRIVATE_KEY: z.string().optional(),
    IMAGEKIT_URL_ENDPOINT: z.string().url().optional(),

    INNGEST_EVENT_KEY: z.string().optional(),
    INNGEST_SIGNING_KEY: z.string().optional(),

    SENTRY_DSN: z.string().optional(),
    LLM_API_KEY: z.string().optional(),

    CORS_ORIGINS: z.string().default("http://localhost:3000"),
    APP_URL: z.string().url().default("http://localhost:3000"),
    COOKIE_DOMAIN: z.string().default("localhost"),
  })
  .superRefine((env, ctx) => {
    if (env.NODE_ENV !== "production") return;
    const required: Array<[string, string | undefined, number]> = [
      ["JWT_SECRET", env.JWT_SECRET, 32],
      ["REFRESH_TOKEN_SECRET", env.REFRESH_TOKEN_SECRET, 32],
      ["DATABASE_URL_DIRECT", env.DATABASE_URL_DIRECT, 1],
      ["RESEND_API_KEY", env.RESEND_API_KEY, 1],
      ["IMAGEKIT_PRIVATE_KEY", env.IMAGEKIT_PRIVATE_KEY, 1],
      ["INNGEST_SIGNING_KEY", env.INNGEST_SIGNING_KEY, 1],
    ];
    for (const [name, value, min] of required) {
      if (!value || value.length < min || value.startsWith("dev-only")) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: [name],
          message: `${name} must be set (min ${min} chars) in production`,
        });
      }
    }
  });

const parsed = EnvSchema.safeParse(process.env);
if (!parsed.success) {
  console.error("Invalid environment configuration:");
  console.error(JSON.stringify(parsed.error.flatten().fieldErrors, null, 2));
  process.exit(1);
}

export const config = {
  ...parsed.data,
  corsOrigins: parsed.data.CORS_ORIGINS.split(",").map((s) => s.trim()).filter(Boolean),
  isProduction: parsed.data.NODE_ENV === "production",
  isTest: parsed.data.NODE_ENV === "test",
  version: process.env.npm_package_version ?? "0.1.0",
};
