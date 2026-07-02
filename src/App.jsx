import React, { useState, useRef } from "react";
import { Analytics, track } from "@vercel/analytics/react";
import { castLine, resolve, ORD } from "./iching.js";
import { drawCard, makeSnippet, shareCanvas } from "./card.js";

const C = {
  bg: "#0d1216", panel: "#141b20", line: "#23303a",
  ink: "#ece6d8", inkDim: "#7e8893",
  cinnabar: "#bb3b2e", cinnabarSoft: "#d6604f", bronze: "#b08d57",
  paper: "#ece4d2", paperInk: "#2a2620",
};
const SERIF = "'Songti SC','STSong','Noto Serif SC',Georgia,serif";

function Yao({ line, show }) {
  const h = 13;
  const bar = (s) => (
    <div style={{ height: h, width: "100%", background: C.ink, borderRadius: 2, ...s }} />
  );
  return (
    <div style={{
      display: "flex", alignItems: "center", gap: 12, width: 140,
      opacity: show ? 1 : 0,
      transform: show ? "translateY(0)" : "translateY(8px)",
      transition: "opacity .5s ease, transform .5s ease",
    }}>
      {line.yang ? bar({}) : (
        <div style={{ display: "flex", gap: 16, width: "100%" }}>{bar({})}{bar({})}</div>
      )}
      <div style={{ width: 14, flexShrink: 0 }}>
        {line.changing && (
          <div style={{ width: 9, height: 9, borderRadius: "50%", background: C.cinnabar, boxShadow: `0 0 8px ${C.cinnabarSoft}` }} />
        )}
      </div>
    </div>
  );
}

export default function App() {
  const [question, setQuestion] = useState("");
  const [lines, setLines] = useState(null);
  const [shown, setShown] = useState(0);
  const [casting, setCasting] = useState(false);
  const [interp, setInterp] = useState("");
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");
  const timers = useRef([]);
  const canvasRef = useRef(null);

  const reduce = typeof window !== "undefined" && window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const ready = lines && shown === 6;
  const { primary, relating, changingIdx } = ready
    ? resolve(lines)
    : { primary: null, relating: null, changingIdx: [] };

  function reset() {
    timers.current.forEach(clearTimeout); timers.current = [];
    setLines(null); setShown(0); setInterp(""); setErr(""); setCasting(false);
  }

  function cast() {
    if (casting) return;
    setInterp(""); setErr("");
    const six = Array.from({ length: 6 }, castLine);
    setLines(six); setShown(0); setCasting(true);
    track("cast");
    const step = reduce ? 0 : 480;
    for (let i = 1; i <= 6; i++) {
      timers.current.push(setTimeout(() => {
        setShown(i);
        if (i === 6) setCasting(false);
      }, step * i));
    }
  }

  async function interpret() {
    if (!primary) return;
    setLoading(true); setErr(""); setInterp("");
    track("read");
    const changeDesc = changingIdx.length
      ? "Changing lines: " + changingIdx.map((i) => `${ORD[i]} line (${lines[i].yang ? "yang" : "yin"})`).join(", ")
      : "No changing lines (a still hexagram). Read the primary hexagram's judgment only.";
    const relatingDesc = relating
      ? `It transforms into Hexagram ${relating.num}, ${relating.cn} ${relating.en}.`
      : "No transformation.";
    const primaryDesc = `${primary.num}, ${primary.cn} ${primary.en} — ${primary.upper.nat} over ${primary.lower.nat}`;

    try {
      const res = await fetch("/api/interpret", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question, primary: primaryDesc, changeDesc, relatingDesc }),
      });
      const data = await res.json();
      if (!res.ok || !data.text) throw new Error(data.error || "empty");
      setInterp(data.text);
    } catch (e) {
      setErr("The reading didn't come through. Check your connection and try again.");
    } finally {
      setLoading(false);
    }
  }

  async function share() {
    if (!canvasRef.current || !primary) return;
    track("share");
    drawCard(canvasRef.current, {
      lines, primary, relating, question,
      snippet: makeSnippet(interp),
    });
    await shareCanvas(canvasRef.current, `iching-${primary.num}.png`);
  }

  const btn = (label, onClick, isPrimary, disabled) => (
    <button onClick={onClick} disabled={disabled} style={{
      fontFamily: SERIF, fontSize: 15, letterSpacing: 1.5,
      padding: "11px 28px", borderRadius: 2, cursor: disabled ? "default" : "pointer",
      color: isPrimary ? C.bg : C.ink,
      background: isPrimary ? C.cinnabar : "transparent",
      border: `1px solid ${isPrimary ? C.cinnabar : C.line}`,
      opacity: disabled ? 0.45 : 1, transition: "opacity .2s",
    }}>{label}</button>
  );

  return (
    <div style={{
      minHeight: "100%", background: C.bg, color: C.ink,
      padding: "44px 20px 40px", display: "flex", flexDirection: "column",
      alignItems: "center", fontFamily: "system-ui, sans-serif",
    }}>
      <canvas ref={canvasRef} style={{ display: "none" }} />

      <div style={{ textAlign: "center", marginBottom: 26 }}>
        <div style={{ fontSize: 26, letterSpacing: 8, marginBottom: 6, color: C.bronze }}>☷ ☰</div>
        <div style={{ fontFamily: SERIF, fontSize: 34, letterSpacing: 3 }}>I&nbsp;Ching</div>
        <div style={{ fontSize: 12, letterSpacing: 3, color: C.inkDim, marginTop: 4 }}>
          THE BOOK OF CHANGES · AN ORACLE
        </div>
      </div>

      {!lines && (
        <div style={{ width: "100%", maxWidth: 430, textAlign: "center" }}>
          <p style={{ color: C.inkDim, fontSize: 14, lineHeight: 1.85, marginBottom: 18 }}>
            A 3,000-year-old Chinese oracle. Hold a real question in mind,
            cast the coins, and read what the hexagram reflects back to you.
          </p>
          <textarea
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="e.g. Should I take this new job?"
            rows={3}
            style={{
              width: "100%", background: C.panel, color: C.ink,
              border: `1px solid ${C.line}`, borderRadius: 3, padding: 14,
              fontSize: 15, lineHeight: 1.6, resize: "none", outline: "none",
              fontFamily: "inherit", marginBottom: 22, boxSizing: "border-box",
            }}
          />
          <div>{btn("Cast the coins", cast, true)}</div>
        </div>
      )}

      {lines && (
        <div style={{ width: "100%", maxWidth: 470, display: "flex", flexDirection: "column", alignItems: "center" }}>
          {question && (
            <div style={{ fontFamily: SERIF, fontSize: 16, color: C.bronze, marginBottom: 22, textAlign: "center" }}>
              “{question}”
            </div>
          )}

          <div style={{ display: "flex", flexDirection: "column-reverse", gap: 11, marginBottom: 26 }}>
            {lines.map((l, i) => <Yao key={i} line={l} show={i < shown} />)}
          </div>

          {primary && (
            <>
              <div style={{ textAlign: "center" }}>
                <div style={{ fontSize: 11, letterSpacing: 3, color: C.inkDim }}>PRIMARY HEXAGRAM</div>
                <div style={{ fontFamily: SERIF, fontSize: 27, marginTop: 6 }}>{primary.en}</div>
                <div style={{ fontFamily: SERIF, fontSize: 17, color: C.inkDim, marginTop: 2 }}>
                  {primary.cn} · No. {primary.num} · {primary.upper.nat} over {primary.lower.nat}
                </div>
              </div>

              {relating && (
                <div style={{ textAlign: "center", marginTop: 16 }}>
                  <div style={{ fontSize: 11, letterSpacing: 3, color: C.cinnabarSoft }}>CHANGES INTO</div>
                  <div style={{ fontFamily: SERIF, fontSize: 18, marginTop: 3 }}>
                    {relating.en} <span style={{ color: C.inkDim }}>· {relating.cn} · No. {relating.num}</span>
                  </div>
                </div>
              )}

              {!interp && !loading && (
                <div style={{ display: "flex", gap: 12, marginTop: 28, flexWrap: "wrap", justifyContent: "center" }}>
                  {btn("Read this hexagram", interpret, true, casting)}
                  {btn("Ask again", reset, false)}
                </div>
              )}
            </>
          )}

          {loading && (
            <div style={{ marginTop: 30, color: C.inkDim, fontFamily: SERIF, letterSpacing: 2, fontSize: 15 }}>
              Reading the hexagram…
            </div>
          )}
          {err && (
            <div style={{ marginTop: 24, textAlign: "center" }}>
              <p style={{ color: C.cinnabarSoft, fontSize: 14, marginBottom: 14 }}>{err}</p>
              {btn("Try again", interpret, true)}
            </div>
          )}

          {interp && (
            <div style={{ width: "100%", marginTop: 30 }}>
              <div style={{
                background: C.paper, color: C.paperInk, borderRadius: 3,
                padding: "26px 26px 28px", fontFamily: SERIF, fontSize: 16.5,
                lineHeight: 1.95, letterSpacing: 0.2,
                boxShadow: "0 1px 0 rgba(0,0,0,.4)", whiteSpace: "pre-wrap",
              }}>{interp}</div>
              <div style={{ display: "flex", gap: 12, marginTop: 24, justifyContent: "center", flexWrap: "wrap" }}>
                {btn("Share this hexagram", share, true)}
                {btn("Ask again", reset, false)}
              </div>
            </div>
          )}
        </div>
      )}

      <div style={{ marginTop: 42, textAlign: "center", maxWidth: 360 }}>
        <p style={{ fontSize: 11, color: C.inkDim, lineHeight: 1.8 }}>
          A mirror for thinking a question through — not a prediction of the future.
        </p>
        <p style={{ fontSize: 11, color: C.inkDim, marginTop: 14, letterSpacing: 0.5 }}>
          A vibe-coded experiment by <span style={{ color: C.bronze }}>@Dam200_</span>
        </p>
      </div>

      <Analytics />
    </div>
  );
}
