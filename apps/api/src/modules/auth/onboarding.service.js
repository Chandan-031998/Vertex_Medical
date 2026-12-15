import nodemailer from "nodemailer";
import { env } from "../../config/env.js";

function mailConfigured() {
  return !!(env.SMTP_HOST && env.SMTP_USER && env.SMTP_PASS && env.SMTP_FROM && env.DEMO_INFO_RECIPIENT);
}

async function sendDemoInfo(profile) {
  if (!mailConfigured()) {
    const err = new Error("Demo information email is not configured");
    err.status = 503;
    throw err;
  }

  const transport = nodemailer.createTransport({
    host: env.SMTP_HOST,
    port: env.SMTP_PORT,
    secure: String(env.SMTP_SECURE).toLowerCase() === "true",
    auth: { user: env.SMTP_USER, pass: env.SMTP_PASS },
  });

  await transport.sendMail({
    from: env.SMTP_FROM,
    to: env.DEMO_INFO_RECIPIENT,
    subject: "Vertex Medical demo user information",
    text: [
      "A demo user submitted their information.",
      `Name: ${profile.name}`,
      `Email: ${profile.email}`,
      `Phone: ${profile.phone}`,
      `Address: ${profile.address}`,
    ].join("\n"),
  });
}

export async function submit(input) {
  await sendDemoInfo(input);
  return { ok: true };
}
