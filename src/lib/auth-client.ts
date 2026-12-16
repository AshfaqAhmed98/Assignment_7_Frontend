"use client";

import { dashClient } from "@better-auth/infra/client";
import { createAuthClient } from "better-auth/client";

export const authClient = createAuthClient({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
  plugins: [dashClient()],
});
