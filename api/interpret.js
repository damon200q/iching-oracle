// Vercel serverless function. Lives at /api/interpret.
// Holds the Anthropic key server-side so it is never shipped to the browser.

const MODEL = "claude-sonnet-4-6"; // swap to "claude-haiku-4-5-20251001" to cut cost

const SYSTEM = [
  "You are a seasoned I Ching reader who gives plain-language, direct interpretations.",
  "No jargon, no mysticism for its own sake. Draw on the classical judgment and the",
  "changing-line texts, but speak in everyday language and tie everything to the person's",
  "actual question. Voice: a clear-eyed, warm elder — grounded, honest, a little wry.",
  "Structure: open with the core image of the hexagram in one line, then read it against",
  "their situation, then leave one or two concrete, doable things to consider. Make clear",
  "this is a mirror for thinking a situation through — not a prediction of the future.",
  "250-400 words, natural paragraphs, no lists.",
].join(" ");

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) {
    return res.status(500).json({ error: "Server is missing ANTHROPIC_API_KEY." });
  }

  try {
    const { question, primary, changeDesc, relatingDesc } = req.body || {};
    const userMsg =
      `The question: ${question || "(none stated — give direction from the hexagram itself)"}\n` +
      `Primary hexagram: ${primary}.\n` +
      `${changeDesc}\n${relatingDesc}\nGive a direct interpretation.`;

    const r = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-api-key": key,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: MODEL,
        max_tokens: 1024,
        system: SYSTEM,
        messages: [{ role: "user", content: userMsg }],
      }),
    });

    if (!r.ok) {
      const detail = await r.text();
      return res.status(502).json({ error: "Upstream error", detail });
    }

    const data = await r.json();
    const text = (data.content || [])
      .map((b) => (b.type === "text" ? b.text : ""))
      .filter(Boolean)
      .join("\n")
      .trim();

    if (!text) return res.status(502).json({ error: "Empty reading." });
    return res.status(200).json({ text });
  } catch (e) {
    return res.status(500).json({ error: "Reading failed.", detail: String(e) });
  }
}
