const PYTHON_API_URL = process.env.PYTHON_API_URL || "http://localhost:5001";

export default async function handler(_req: any, res: any) {
  try {
    await fetch(`${PYTHON_API_URL}/health`, { signal: AbortSignal.timeout(8000) });
  } catch {
    // Ignore — the point is just to send a TCP connection to wake the service
  }
  res.status(200).end();
}
