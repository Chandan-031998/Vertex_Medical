import { z } from "zod";

export const demoInfoSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(190),
  phone: z.string().trim().min(5).max(30),
  address: z.string().trim().min(5).max(1000),
});
