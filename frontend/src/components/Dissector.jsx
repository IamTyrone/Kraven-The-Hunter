import { extractFeatures, FEATURE_META, formatValue, tokenize } from "../lib/features";

const TOKEN_STYLE = {
  scheme: "text-bone-mute",
  user: "text-amber underline decoration-dotted underline-offset-4",
  at: "bg-blood text-ink px-0.5",
  host: "text-phos",
  ip: "bg-blood/20 text-blood",
  path: "text-bone",
  redir: "text-amber",
  query: "text-cyan",
};

const LEGEND = [
  ["host", "host"],
  ["path", "path"],
  ["query", "query"],
  ["at", "@ / ip"],
];

export function UrlStrip({ url, cursor = false, className = "" }) {
  const tokens = tokenize(url);
  return (
    <div className={`font-mono text-[15px] leading-7 break-all ${className}`}>
      {tokens.length === 0 && !cursor ? (
        <span className="text-bone-mute">nothing to read yet</span>
      ) : (
        tokens.map((tok, i) => (
          <span key={i} className={TOKEN_STYLE[tok.k]}>
            {tok.t}
          </span>
        ))
      )}
      {cursor && <span className="inline-block w-2.5 h-5 -mb-1 ml-0.5 bg-phos animate-blink" />}
    </div>
  );
}

export function Legend() {
  return (
    <div className="flex flex-wrap gap-x-4 gap-y-1 font-mono text-[11px] text-bone-mute">
      {LEGEND.map(([k, label]) => (
        <span key={k} className="inline-flex items-center gap-1.5">
          <span className={`inline-block w-2 h-2 ${k === "at" ? "bg-blood" : k === "host" ? "bg-phos" : k === "query" ? "bg-cyan" : "bg-bone"}`} />
          {label}
        </span>
      ))}
    </div>
  );
}

// The 14 model inputs as a dense two-column readout.
export function FeatureReadout({ url }) {
  const f = extractFeatures(url || "");
  const empty = !url;
  return (
    <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-8">
      {FEATURE_META.map(({ key, label, note, fmt, flag }) => {
        const v = f[key];
        const hot = !empty && flag(v);
        return (
          <div
            key={key}
            className="flex items-baseline justify-between gap-4 py-1.5 border-b border-ink-700"
            title={note}
          >
            <dt className="font-mono text-xs text-bone-dim truncate">{label}</dt>
            <dd
              className={`font-mono text-sm tabular text-right ${
                empty ? "text-ink-600" : hot ? "text-amber" : "text-bone"
              }`}
            >
              {empty ? "--" : formatValue(v, fmt)}
            </dd>
          </div>
        );
      })}
    </dl>
  );
}
