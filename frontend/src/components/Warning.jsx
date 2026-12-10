import { Link, useSearchParams } from "react-router-dom";
import { FeatureReadout, Legend, UrlStrip } from "./Dissector";

const SOURCES = {
  ml_model: "the model",
  community_report: "a community report",
  shopping_list: "the shopping list",
  validation: "validation",
};

function tone(category) {
  if (category === "Benign") {
    return {
      word: "benign",
      band: "bg-phos text-ink",
      bar: "bg-ink",
      line: "Nothing in the string looks like the phishing URLs it was trained on. That’s not a guarantee the page is safe.",
    };
  }
  if (category === "Shopping") {
    return {
      word: "shopping",
      band: "bg-amber text-ink",
      bar: "bg-ink",
      line: "On the shopping list, so it’s flagged for a second look rather than called malicious.",
    };
  }
  return {
    word: category.toLowerCase(),
    band: "bg-blood text-ink",
    bar: "bg-ink",
    line: "Don’t open it. If you already have, don’t type a password into it.",
  };
}

export default function Warning() {
  const [params] = useSearchParams();
  const category = params.get("category") || "Unknown";
  const url = params.get("url") || "";
  const confidence = parseFloat(params.get("confidence")) || 0;
  const source = params.get("source") || "ml_model";
  const t = tone(category);
  const pct = Math.round(confidence * 100);
  const fromModel = source === "ml_model";

  return (
    <div>
      <section className={t.band}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-16 grid grid-cols-1 lg:grid-cols-12 gap-10 items-end">
          <div className="lg:col-span-8">
            <p className="font-mono text-sm opacity-75">verdict from {SOURCES[source] || source}</p>
            <h1 className="mt-2 text-6xl sm:text-8xl font-extrabold tracking-[-0.04em] leading-[0.9] break-words">
              {t.word}
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed opacity-85">{t.line}</p>
          </div>
          <div className="lg:col-span-4 font-mono">
            <div className="flex items-baseline justify-between">
              <span className="text-sm opacity-75">confidence</span>
              <span className="text-4xl font-bold tabular">{pct}%</span>
            </div>
            <div className="mt-3 h-2 bg-ink/20" role="meter" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="confidence">
              <div className={`h-full ${t.bar}`} style={{ width: `${pct}%` }} />
            </div>
            <p className="mt-3 text-xs opacity-75 leading-relaxed">
              {fromModel
                ? "Probability of the winning class across 100 trees."
                : "Lists and reports are exact matches, so they always report 100%."}
            </p>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 grid grid-cols-1 lg:grid-cols-12 gap-12">
        <section className="lg:col-span-7 border border-ink-700 bg-ink-900" aria-label="Scanned URL">
          <div className="flex items-center justify-between px-4 sm:px-5 h-10 border-b border-ink-700 font-mono text-[11px] text-bone-mute">
            <span>{fromModel ? "what the model read" : "inputs (the model wasn’t consulted)"}</span>
            <span className="tabular">{url.length} chars</span>
          </div>
          <div className="px-4 sm:px-5 pt-5 pb-4">
            <UrlStrip url={url} />
            <div className="mt-3">
              <Legend />
            </div>
          </div>
          <div className="px-4 sm:px-5 pb-5">
            <FeatureReadout url={url} />
          </div>
        </section>

        <aside className="lg:col-span-5 flex flex-col gap-4">
          <h2 className="text-2xl font-bold tracking-[-0.03em]">Think it’s wrong?</h2>
          <p className="text-bone-dim leading-relaxed">
            A report overrides the model for this exact URL from the next scan on, and every
            fifth report retrains it.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 mt-2">
            <Link
              to={`/report?${new URLSearchParams({ url, threat_category: category === "Benign" ? "" : category })}`}
              className="btn-kill"
            >
              report this url
            </Link>
            <Link to="/scan" className="btn-line">
              scan another
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
