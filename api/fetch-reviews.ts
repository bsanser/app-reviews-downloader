const PYTHON_API_URL = process.env.PYTHON_API_URL || "http://localhost:5001";

export default async function handler(req: any, res: any) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const apps = req.body?.apps;
  if (!apps || !Array.isArray(apps)) {
    return res.status(400).json({ error: "Missing apps array" });
  }

  try {
    const response = await fetch(`${PYTHON_API_URL}/fetch-reviews`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ apps }),
    });

    if (!response.ok) {
      const err = await response.json().catch(() => null);
      if (!err) {
        return res.status(503).json({ error: "backend_sleeping" });
      }
      return res.status(response.status).json({ error: err.error || "Review fetch failed" });
    }

    const summaries = response.headers.get("X-Review-Summaries") || "[]";
    const buffer = await response.arrayBuffer();

    res.setHeader("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
    res.setHeader("X-Review-Summaries", summaries);
    res.send(Buffer.from(buffer));
  } catch (err) {
    console.error("Error contacting Python backend:", err);
    res.status(503).json({ error: "backend_sleeping" });
  }
}
