import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import ScanForm from "./ScanForm";
import { FeatureReadout, Legend, UrlStrip } from "./Dissector";
import { FEATURE_META } from "../lib/features";
import { predict } from "../lib/engine";

// Rows from engine/features/data/phishing.csv, all labelled bad. The dataset
// stores most URLs without a scheme, and the engine rejects those as invalid,
// so http:// is added and the strip says so. The last one is a real miss, kept
// on purpose. The GitHub link is the benign control and is not in the dataset.
const SPECIMENS = [
  { url: "http://paypal.com.us.cgi.bin.webscr.cmd.login.submit.bx3digitallp.com/Review/3a3e3c4dba5e5cc4407a5694adf1aa8e/", origin: "phishing.csv, http:// added", label: "bad" },
  { url: "https://github.com/IamTyrone/Kraven-The-Hunter", origin: "benign control", label: "good" },
  { url: "http://217.23.8.91/5a7a3b7c0b/8ae39e3102/upload/b5h.exe", origin: "phishing.csv, http:// added", label: "bad" },
  { url: "http://runescape.com-ws.gq/m=forum/forums.ws247,39,5329,654547/", origin: "phishing.csv", label: "bad" },
];

const reduced =
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function Specimen() {
  const [idx, setIdx] = useState(0);
  const [typed, setTyped] = useState(reduced ? SPECIMENS[0].url : "");
  const [verdicts, setVerdicts] = useState({});
  const spec = SPECIMENS[idx];
  const done = typed.length === spec.url.length;

  useEffect(() => {
    SPECIMENS.forEach((s) =>
      predict(s.url)
        .then((d) => setVerdicts((v) => ({ ...v, [s.url]: d })))
        .catch(() => setVerdicts((v) => ({ ...v, [s.url]: null }))),
    );
  }, []);

  useEffect(() => {
    if (reduced) return undefined;
    if (!done) {
      const t = setTimeout(() => setTyped(spec.url.slice(0, typed.length + 1)), 28);
      return () => clearTimeout(t);
    }
    const t = setTimeout(() => {
      setIdx((idx + 1) % SPECIMENS.length);
      setTyped("");
    }, 5200);
    return () => clearTimeout(t);
  }, [typed, done, idx, spec.url]);

  const v = verdicts[spec.url];
  const settled = done && v;
  const bad = settled && v.status;
  const missed = settled && spec.label === "bad" && !v.status;

  return (
    <div className="border border-ink-700 bg-ink-900">
      <div className="flex items-center justify-between gap-4 px-4 sm:px-5 h-10 border-b border-ink-700 font-mono text-[11px] text-bone-mute">
        <span className="truncate">
          specimen {idx + 1}/{SPECIMENS.length}, {spec.origin}
          {spec.label === "bad" && <>, labelled bad</>}
        </span>
        <div className="flex gap-1.5 shrink-0" aria-hidden="true">
          {SPECIMENS.map((s, i) => (
            <span key={s.url} className={`w-4 h-1 ${i === idx ? "bg-phos" : "bg-ink-600"}`} />
          ))}
        </div>
      </div>

      <div className="px-4 sm:px-5 pt-5 pb-4 min-h-[7.5rem]">
        <UrlStrip url={typed} cursor={!done} />
        <div className="mt-3">
          <Legend />
        </div>
      </div>

      <div className="px-4 sm:px-5 pb-5">
        <FeatureReadout url={typed} />
      </div>

      <div
        className={`flex items-center justify-between gap-4 px-4 sm:px-5 py-4 border-t font-mono transition-colors duration-300 ${
          !settled
            ? "border-ink-700 text-bone-mute"
            : missed
              ? "border-amber/50 bg-amber-wash text-amber"
              : bad
              ? "border-blood/50 bg-blood-wash text-blood"
              : "border-phos/40 bg-phos-wash text-phos"
        }`}
      >
        <span className="text-xs">live verdict, /api/prediction</span>
        <span className="text-sm font-bold tabular">
          {!done
            ? "reading..."
            : v === undefined
              ? "waiting on engine"
              : v === null
                ? "engine offline"
                : `${v.category.toLowerCase()} ${(v.confidence * 100).toFixed(0)}%${missed ? ", a miss" : ""}`}
        </span>
      </div>
    </div>
  );
}

const CHECKS = [
  {
    name: "validation",
    when: "No scheme or no host.",
    result: "Rejected as invalid before anything else runs.",
  },
  {
    name: "shopping_list",
    when: "Exact match in myshopping.txt.",
    result: "Returned as Shopping, confidence 1.0.",
  },
  {
    name: "community_report",
    when: "Someone has reported this exact URL.",
    result: "Their category wins, confidence 1.0.",
  },
  {
    name: "ml_model",
    when: "Everything else.",
    result: "14 features into the forest. You get the verdict and the winning class’s probability.",
  },
];

const DATA = [
  { file: "phishing.csv", good: 392924, bad: 156422 },
  { file: "Malware.csv", good: 344821, bad: 75643 },
];
const MAX = Math.max(...DATA.map((d) => d.good + d.bad));
const fmt = (n) => n.toLocaleString("en-US");

export default function Landing() {
  return (
    <>
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-12 sm:pt-20 pb-20 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
        <div className="lg:col-span-5 lg:pt-6 min-w-0">
          <h1 className="text-[2.6rem] sm:text-6xl font-extrabold leading-[1.02] tracking-[-0.035em] text-bone">
            Reads the link before you open it.
          </h1>
          <p className="mt-6 text-lg text-bone-dim leading-relaxed max-w-[34rem]">
            Kraven never loads the page. It measures the URL string itself (length, entropy,
            a bare IP for a host, an @ hiding the real domain) and a random forest of 100
            trees calls it benign or malicious.
          </p>
          <div className="mt-10">
            <ScanForm autoFocus={false} />
          </div>
          <Link
            to="/report"
            className="mt-5 inline-flex items-center gap-2 font-mono text-sm text-bone-dim hover:text-phos"
          >
            seen a bad link? report it <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
        <div className="lg:col-span-7 min-w-0">
          <Specimen />
        </div>
      </section>

      <section className="border-t border-ink-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-20">
          <h2 className="text-3xl sm:text-4xl font-bold tracking-[-0.03em] max-w-xl">
            Four checks, first match wins.
          </h2>
          <p className="mt-4 text-bone-dim max-w-2xl leading-relaxed">
            The model is the last resort, not the first. The response carries a{" "}
            <code className="font-mono text-sm text-bone">source</code> field so you can
            tell which one answered.
          </p>
          <ol className="mt-12 grid sm:grid-cols-2 lg:grid-cols-4 border-l border-t border-ink-700">
            {CHECKS.map((c, i) => (
              <li key={c.name} className="border-r border-b border-ink-700 p-6 flex flex-col gap-4">
                <div className="flex items-baseline justify-between font-mono">
                  <span className="text-phos text-sm">{c.name}</span>
                  <span className="text-bone-mute text-xs tabular">{i + 1}/4</span>
                </div>
                <p className="text-bone font-medium">{c.when}</p>
                <p className="text-sm text-bone-dim leading-relaxed mt-auto">{c.result}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="border-t border-ink-700 bg-ink-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-20 grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-4">
            <h2 className="text-3xl sm:text-4xl font-bold tracking-[-0.03em]">
              Fourteen numbers. That’s the whole input.
            </h2>
            <p className="mt-4 text-bone-dim leading-relaxed">
              No WHOIS, no screenshot, no reputation feed. Everything the model sees can be
              computed from the string, which is why it answers in milliseconds and why a
              clean-looking URL on a fresh domain can slip past it.
            </p>
          </div>
          <div className="lg:col-span-8 min-w-0 overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="font-mono text-[11px] text-bone-mute border-b border-ink-600">
                  <th className="py-2 pr-4 font-normal">feature</th>
                  <th className="py-2 font-normal">what it counts</th>
                </tr>
              </thead>
              <tbody>
                {FEATURE_META.map((f) => (
                  <tr key={f.key} className="border-b border-ink-700">
                    <td className="py-2.5 pr-4 font-mono text-sm text-phos whitespace-nowrap">{f.label}</td>
                    <td className="py-2.5 text-sm text-bone-dim">{f.note}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="border-t border-ink-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-20">
          <h2 className="text-3xl sm:text-4xl font-bold tracking-[-0.03em] max-w-2xl">
            Trained on 969,810 labelled URLs.
          </h2>
          <p className="mt-4 text-bone-dim max-w-2xl leading-relaxed">
            Two public datasets, merged and deduplicated, then split 80/20 with the classes
            stratified. Every fifth community report exports the reports to CSV and a Celery
            worker retrains the forest in the background. There’s no accuracy figure on this
            page because no logged run backs one yet.
          </p>

          <div className="mt-12 space-y-8">
            {DATA.map((d) => {
              const total = d.good + d.bad;
              return (
                <div key={d.file}>
                  <div className="flex flex-wrap items-baseline justify-between gap-2 font-mono text-xs mb-2">
                    <span className="text-bone">{d.file}</span>
                    <span className="tabular">
                      <span className="text-phos">{fmt(d.good)} good</span>
                      <span className="text-bone-mute"> / </span>
                      <span className="text-blood">{fmt(d.bad)} bad</span>
                    </span>
                  </div>
                  <div className="h-8 flex" style={{ width: `${(total / MAX) * 100}%` }}>
                    <div className="bg-phos/80" style={{ width: `${(d.good / total) * 100}%` }} />
                    <div className="bg-blood" style={{ width: `${(d.bad / total) * 100}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
          <p className="mt-4 font-mono text-[11px] text-bone-mute">row counts before deduplication</p>
        </div>
      </section>

      <section className="bg-phos text-ink">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16 grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
          <div className="lg:col-span-8">
            <h2 className="text-3xl sm:text-5xl font-extrabold tracking-[-0.035em] leading-[1.05]">
              The extension asks before the tab loads.
            </h2>
            <p className="mt-4 max-w-xl text-ink/80 leading-relaxed">
              A Manifest V3 Chrome extension sends each tab’s URL to the same endpoint and
              opens the verdict page when it trips. It isn’t on the Web Store, so it loads
              unpacked from the repo.
            </p>
          </div>
          <div className="lg:col-span-4 flex lg:justify-end">
            <a
              href="https://github.com/IamTyrone/Kraven-The-Hunter/tree/main/extension"
              target="_blank"
              rel="noreferrer"
              className="btn bg-ink text-phos hover:bg-ink-800"
            >
              get the extension <ArrowUpRight className="w-4 h-4" />
            </a>
          </div>
        </div>
      </section>

      <footer className="border-t border-ink-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 flex flex-col sm:flex-row gap-3 sm:items-center justify-between font-mono text-xs text-bone-mute">
          <span>kraven/hunter. Verdicts are probabilistic, so treat one as a second opinion.</span>
          <a
            href="https://github.com/IamTyrone/Kraven-The-Hunter"
            target="_blank"
            rel="noreferrer"
            className="hover:text-bone"
          >
            github.com/IamTyrone/Kraven-The-Hunter
          </a>
        </div>
      </footer>
    </>
  );
}
