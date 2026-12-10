import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import ScanForm from "./ScanForm";
import { FeatureReadout, Legend, UrlStrip } from "./Dissector";

export default function Scanner() {
  const [params] = useSearchParams();
  const initial = params.get("url") || "";
  const [draft, setDraft] = useState(initial);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-16 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16">
      <div className="lg:col-span-5">
        <h1 className="text-4xl sm:text-5xl font-extrabold tracking-[-0.035em] leading-[1.05]">
          Paste it here, not in the address bar.
        </h1>
        <p className="mt-5 text-bone-dim leading-relaxed max-w-md">
          The readout on the right updates as you type: those are the exact numbers the
          model gets. Scan sends the URL to the engine and nothing else.
        </p>
        <div className="mt-10">
          <ScanForm initial={initial} onChange={setDraft} />
        </div>
        <p className="mt-6 text-sm text-bone-mute leading-relaxed max-w-md">
          Include the scheme. Without <span className="font-mono text-bone-dim">http://</span>{" "}
          the engine can’t find a host and rejects the URL as invalid.
        </p>
        <Link
          to="/report"
          className="mt-8 inline-flex items-center gap-2 font-mono text-sm text-bone-dim hover:text-phos"
        >
          already know it’s bad? report it <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      <section className="lg:col-span-7 border border-ink-700 bg-ink-900" aria-label="Feature readout">
        <div className="flex items-center justify-between px-4 sm:px-5 h-10 border-b border-ink-700 font-mono text-[11px] text-bone-mute">
          <span>model input</span>
          <span className="tabular">{draft.length} chars</span>
        </div>
        <div className="px-4 sm:px-5 pt-5 pb-4 min-h-[6rem]">
          <UrlStrip url={draft} />
          <div className="mt-3">
            <Legend />
          </div>
        </div>
        <div className="px-4 sm:px-5 pb-5">
          <FeatureReadout url={draft} />
        </div>
        <p className="px-4 sm:px-5 py-3 border-t border-ink-700 font-mono text-[11px] text-bone-mute">
          amber means the value leans the way phishing URLs usually do. It’s a hint about the
          input, not the model’s reasoning.
        </p>
      </section>
    </div>
  );
}
