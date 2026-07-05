import { auth } from "@/lib/auth"; // Assuming auth is exported from src/lib/auth.ts
import { toNextJsHandler } from "better-auth/next-js";

export const { GET, POST } = toNextJsHandler(auth);
