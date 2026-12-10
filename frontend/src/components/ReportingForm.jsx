import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ChevronDown } from "lucide-react";
import axios from "axios";
import { toast } from "react-toastify";
import { API_URL } from "../config";

// "Typo Squating" is the value the engine already stores, typo and all.
const CATEGORIES = [
  { value: "Phishing", label: "Phishing" },
  { value: "Malicious", label: "Malware or other malicious" },
  { value: "Typo Squating", label: "Typosquatting" },
  { value: "Shopping", label: "Shopping" },
  { value: "Adult", label: "Adult" },
];

export default function ReportingForm() {
  const [params] = useSearchParams();
  const incoming = params.get("threat_category") || "";
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(null);
  const [form, setForm] = useState({
    url: params.get("url") || "",
    threat_category: CATEGORIES.some((c) => c.value === incoming) ? incoming : "",
    email: "",
  });

  const set = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = (e) => {
    e.preventDefault();
    if (!form.url.trim() || !form.threat_category) {
      toast.error("A URL and a category are both needed.");
      return;
    }
    setBusy(true);
    axios
      .post(`${API_URL}/reports`, { ...form, url: form.url.trim() })
      .then((r) => {
        setSent(r.data);
        setForm({ url: "", threat_category: "", email: "" });
      })
      .catch(() => toast.error("The engine didn’t take it. Try again in a moment."))
      .finally(() => setBusy(false));
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-16 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16">
      <div className="lg:col-span-5">
        <h1 className="text-4xl sm:text-5xl font-extrabold tracking-[-0.035em] leading-[1.05]">
          Report a link the model missed.
        </h1>
        <p className="mt-5 text-bone-dim leading-relaxed max-w-md">
          A report is an exact-match override. The next scan of that URL returns your
          category with full confidence, whatever the forest thinks.
        </p>
        <p className="mt-4 text-bone-dim leading-relaxed max-w-md">
          Every fifth report also exports the lot as training rows and queues a retrain, so
          the model learns the pattern and not just the one URL.
        </p>
      </div>

      <div className="lg:col-span-7">
        {sent && (
          <div className="mb-8 border border-phos/40 bg-phos-wash px-5 py-4 font-mono text-sm text-phos" role="status">
            report #{sent.id} logged. Scan{" "}
            <Link to={`/scan?url=${encodeURIComponent(sent.url)}`} className="underline underline-offset-4">
              {sent.url.length > 48 ? `${sent.url.slice(0, 48)}...` : sent.url}
            </Link>{" "}
            again to see it take effect.
          </div>
        )}

        <form onSubmit={submit} className="border border-ink-700 bg-ink-900 p-5 sm:p-8 space-y-6">
          <div>
            <label htmlFor="r-url" className="label">url</label>
            <input
              id="r-url"
              name="url"
              type="text"
              inputMode="url"
              autoComplete="off"
              spellCheck="false"
              placeholder="http://suspicious.example/verify"
              value={form.url}
              onChange={set}
              className="field"
              required
            />
          </div>

          <div>
            <label htmlFor="r-cat" className="label">category</label>
            <div className="relative">
              <select
                id="r-cat"
                name="threat_category"
                value={form.threat_category}
                onChange={set}
                className="field appearance-none pr-10 cursor-pointer"
                required
              >
                <option value="" disabled>
                  pick one
                </option>
                {CATEGORIES.map((c) => (
                  <option key={c.value} value={c.value}>
                    {c.label}
                  </option>
                ))}
              </select>
              <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-bone-mute pointer-events-none" />
            </div>
          </div>

          <div>
            <label htmlFor="r-email" className="label">
              email <span className="text-bone-mute">(optional, stored with the report, never emailed)</span>
            </label>
            <input
              id="r-email"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={form.email}
              onChange={set}
              className="field"
            />
          </div>

          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <button type="submit" disabled={busy} className="btn-kill sm:px-8">
              {busy ? "sending" : "submit report"}
            </button>
            <Link to="/scan" className="btn-line">
              scan instead
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}
