import { useEffect, useState } from "react";
import { useScan } from "../lib/engine";

export default function ScanForm({ initial = "", onChange, autoFocus = true }) {
  const [url, setUrl] = useState(initial);
  const { scan, loading } = useScan();

  useEffect(() => {
    setUrl(initial);
  }, [initial]);

  const update = (v) => {
    setUrl(v);
    onChange?.(v);
  };

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        scan(url);
      }}
      className="w-full"
    >
      <label htmlFor="scan-url" className="label">
        url to scan
      </label>
      <div className="flex flex-col sm:flex-row border border-ink-600 focus-within:border-phos bg-ink-900 transition-colors">
        <div className="flex items-center flex-1 min-w-0">
          <span className="pl-4 font-mono text-sm text-phos select-none" aria-hidden="true">
            $
          </span>
          <input
            id="scan-url"
            type="text"
            inputMode="url"
            autoComplete="off"
            spellCheck="false"
            placeholder="http://paste-a-link.example/login"
            value={url}
            onChange={(e) => update(e.target.value)}
            autoFocus={autoFocus}
            className="flex-1 min-w-0 bg-transparent px-3 py-4 font-mono text-sm text-bone placeholder:text-bone-mute focus:outline-none"
          />
        </div>
        <button type="submit" disabled={loading} className="btn-go sm:px-7 relative overflow-hidden">
          {loading ? "scanning" : "scan"}
          {loading && <span className="absolute inset-0 bg-ink/20 animate-sweep" aria-hidden="true" />}
        </button>
      </div>
    </form>
  );
}
