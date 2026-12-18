"use client";

let cachedToken: string | null = null;
let tokenExpiresAt = 0;
const TOKEN_CACHE_DURATION_MS = 14 * 60 * 1000;

function getErrorMessage(payload: unknown): string | null {
  if (typeof payload !== "object" || payload === null) return null;
  if ("message" in payload && typeof payload.message === "string") {
    return payload.message;
  }
  if (
    "error" in payload &&
    typeof payload.error === "object" &&
    payload.error !== null &&
    "message" in payload.error &&
    typeof payload.error.message === "string"
  ) {
    return payload.error.message;
  }
  return null;
}

export function clearAuthToken(): void {
  cachedToken = null;
  tokenExpiresAt = 0;
}

export async function refreshAuthToken(signal?: AbortSignal): Promise<string> {
  clearAuthToken();
  const response = await fetch("/api/auth/token", {
    credentials: "include",
    cache: "no-store",
    signal,
  });

  let payload: unknown = null;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  if (!response.ok) {
    throw new Error(getErrorMessage(payload) ?? "Could not obtain an access token. Please sign in again.");
  }
  if (
    typeof payload !== "object" ||
    payload === null ||
    !("token" in payload) ||
    typeof payload.token !== "string" ||
    !payload.token
  ) {
    throw new Error("The authentication service returned an invalid access token.");
  }

  cachedToken = payload.token;
  tokenExpiresAt = Date.now() + TOKEN_CACHE_DURATION_MS;
  return cachedToken;
}

async function getAuthToken(signal?: AbortSignal): Promise<string> {
  if (cachedToken && Date.now() < tokenExpiresAt) return cachedToken;
  return refreshAuthToken(signal);
}

export async function authenticatedFetch(
  input: RequestInfo | URL,
  init: RequestInit = {},
): Promise<Response> {
  const token = await getAuthToken(init.signal ?? undefined);
  const headers = new Headers(init.headers);
  headers.set("Authorization", `Bearer ${token}`);
  return fetch(input, {
    ...init,
    headers,
    credentials: init.credentials ?? "include",
  });
}
