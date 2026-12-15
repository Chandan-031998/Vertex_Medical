import dotenv from "dotenv";
import os from "os";
import path from "path";
import { z } from "zod";

dotenv.config();

const runtimeEnv = { ...process.env };
// A relative UPLOAD_DIR (for example, "uploads") resolves under /var/task on
// Vercel, which is read-only. Keep local paths unchanged but make Vercel use
// its invocation-local writable temporary directory.
if (runtimeEnv.VERCEL && (!runtimeEnv.UPLOAD_DIR || !path.isAbsolute(runtimeEnv.UPLOAD_DIR))) {
  runtimeEnv.UPLOAD_DIR = path.join(os.tmpdir(), runtimeEnv.UPLOAD_DIR || "vertex-medical-uploads");
}

const EnvSchema = z.object({
  NODE_ENV: z.string().default("development"),
  PORT: z.coerce.number().default(4000),

  TRUST_PROXY: z.string().default("0"),

  DB_HOST: z.string(),
  DB_PORT: z.coerce.number().default(3306),
  DB_USER: z.string(),
  DB_PASSWORD: z.string(),
  DB_NAME: z.string(),

  JWT_ACCESS_SECRET: z.string().min(16, "JWT_ACCESS_SECRET must be at least 16 chars"),
  JWT_REFRESH_SECRET: z.string().min(16, "JWT_REFRESH_SECRET must be at least 16 chars"),
  ACCESS_TOKEN_TTL: z.string().default("15m"),
  REFRESH_TOKEN_TTL_DAYS: z.coerce.number().default(14),

  CORS_ORIGINS: z.string().default(""),
  // Vercel functions have a read-only deployment filesystem. /tmp is the
  // only writable location available while an invocation is running.
  UPLOAD_DIR: z.string().default(
    process.env.VERCEL ? path.join(os.tmpdir(), "vertex-medical-uploads") : "uploads"
  ),
  PUBLIC_APP_URL: z.string().default("http://localhost:5173"),

  SMTP_HOST: z.string().min(1).optional(),
  SMTP_PORT: z.coerce.number().default(587),
  SMTP_SECURE: z.string().default("false"),
  SMTP_USER: z.string().min(1).optional(),
  SMTP_PASS: z.string().min(1).optional(),
  SMTP_FROM: z.string().email().optional(),
  DEMO_INFO_RECIPIENT: z.string().email().optional(),
});

export const env = EnvSchema.parse(runtimeEnv);
