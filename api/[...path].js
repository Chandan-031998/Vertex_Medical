// Vercel serverless entry point. The Express application already owns all
// /api/* routing, authentication, and error handling.
import app from "../../apps/api/src/app.js";

export default app;
