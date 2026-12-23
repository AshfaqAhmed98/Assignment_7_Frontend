const backendOrigin = (
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000"
).replace(/\/+$/, "");
const retryDelaysMs = [250, 750];

function waitBeforeRetry(delayMs: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, delayMs));
}

export async function fetchPublicApi(path: string): Promise<Response> {
  for (let attempt = 0; attempt <= retryDelaysMs.length; attempt += 1) {
    try {
      const response = await fetch(`${backendOrigin}${path}`, {
        next: { revalidate: 30 },
        signal: AbortSignal.timeout(8_000),
      });

      if (
        attempt < retryDelaysMs.length &&
        (response.status === 429 || response.status >= 500)
      ) {
        await response.body?.cancel();
        await waitBeforeRetry(retryDelaysMs[attempt]);
        continue;
      }

      return response;
    } catch (error: unknown) {
      if (attempt === retryDelaysMs.length) throw error;
      await waitBeforeRetry(retryDelaysMs[attempt]);
    }
  }

  throw new Error("The public API retry limit was exceeded.");
}
