// Draws a shareable 1080x1080 hexagram card on a canvas. No dependencies.

const INK = "#0d1216";
const LINE_INK = "#ece6d8";
const DIM = "#8a929b";
const CINNABAR = "#bb3b2e";
const BRONZE = "#b08d57";
const SERIF = "Georgia, 'Songti SC', 'Noto Serif SC', serif";

function wrap(ctx, text, maxWidth) {
  const words = text.split(" ");
  const lines = [];
  let line = "";
  for (const w of words) {
    const test = line ? line + " " + w : w;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = w;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

export function drawCard(canvas, { lines, primary, relating, question, snippet }) {
  const S = 1080;
  canvas.width = S;
  canvas.height = S;
  const ctx = canvas.getContext("2d");

  ctx.fillStyle = INK;
  ctx.fillRect(0, 0, S, S);

  // hairline border
  ctx.strokeStyle = "#23303a";
  ctx.lineWidth = 2;
  ctx.strokeRect(40, 40, S - 80, S - 80);

  ctx.textAlign = "center";

  // masthead
  ctx.fillStyle = DIM;
  ctx.font = `28px ${SERIF}`;
  ctx.fillText("I  C H I N G   ·   T H E   B O O K   O F   C H A N G E S", S / 2, 130);

  // hexagram lines
  const barW = 300;
  const barH = 26;
  const gap = 30;
  const gapMid = 40;
  const startY = 210;
  // top line drawn first (top of figure), so iterate from index 5 down to 0
  for (let row = 0; row < 6; row++) {
    const idx = 5 - row;
    const l = lines[idx];
    const y = startY + row * (barH + gap);
    ctx.fillStyle = LINE_INK;
    if (l.yang) {
      ctx.fillRect(S / 2 - barW / 2, y, barW, barH);
    } else {
      const half = (barW - gapMid) / 2;
      ctx.fillRect(S / 2 - barW / 2, y, half, barH);
      ctx.fillRect(S / 2 + gapMid / 2, y, half, barH);
    }
    if (l.changing) {
      ctx.fillStyle = CINNABAR;
      ctx.beginPath();
      ctx.arc(S / 2 + barW / 2 + 34, y + barH / 2, 9, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  let y = startY + 6 * (barH + gap) + 30;

  // English name
  ctx.fillStyle = LINE_INK;
  ctx.font = `64px ${SERIF}`;
  const nameLines = wrap(ctx, primary.en, S - 200);
  for (const nl of nameLines) {
    ctx.fillText(nl, S / 2, y);
    y += 70;
  }

  // chinese + number + composition
  ctx.fillStyle = DIM;
  ctx.font = `34px ${SERIF}`;
  ctx.fillText(
    `${primary.cn} · No. ${primary.num} · ${primary.upper.nat} over ${primary.lower.nat}`,
    S / 2,
    y + 8
  );
  y += 56;

  if (relating) {
    ctx.fillStyle = "#d6604f";
    ctx.font = `30px ${SERIF}`;
    ctx.fillText(`changes into  ${relating.en} · ${relating.cn}`, S / 2, y + 8);
    y += 50;
  }

  // question
  if (question) {
    ctx.fillStyle = BRONZE;
    ctx.font = `italic 36px ${SERIF}`;
    const qLines = wrap(ctx, `“${question}”`, S - 240);
    y += 20;
    for (const ql of qLines.slice(0, 2)) {
      ctx.fillText(ql, S / 2, y);
      y += 48;
    }
  }

  // snippet
  if (snippet) {
    ctx.fillStyle = "#c9c2b4";
    ctx.font = `30px ${SERIF}`;
    const sLines = wrap(ctx, snippet, S - 220);
    y += 16;
    for (const sl of sLines.slice(0, 3)) {
      ctx.fillText(sl, S / 2, y);
      y += 42;
    }
  }

  // footer maker tag
  ctx.fillStyle = DIM;
  ctx.font = `26px ${SERIF}`;
  ctx.fillText("ask the oracle  ·  @Dam200_", S / 2, S - 80);
}

// Build a snippet from the interpretation (first sentence-ish).
export function makeSnippet(text, max = 140) {
  if (!text) return "";
  const clean = text.replace(/\s+/g, " ").trim();
  const cut = clean.slice(0, max);
  const lastStop = Math.max(cut.lastIndexOf("."), cut.lastIndexOf("!"), cut.lastIndexOf("?"));
  if (lastStop > 60) return cut.slice(0, lastStop + 1);
  return cut.length < clean.length ? cut.trim() + "…" : cut;
}

// Share the canvas as an image (Web Share on mobile, download elsewhere).
export async function shareCanvas(canvas, filename = "hexagram.png") {
  const blob = await new Promise((res) => canvas.toBlob(res, "image/png"));
  if (!blob) return;
  const file = new File([blob], filename, { type: "image/png" });

  if (navigator.canShare && navigator.canShare({ files: [file] })) {
    try {
      await navigator.share({
        files: [file],
        title: "My I Ching hexagram",
        text: "Asked the oracle.",
      });
      return;
    } catch (e) {
      // user cancelled or share failed — fall through to download
    }
  }
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
