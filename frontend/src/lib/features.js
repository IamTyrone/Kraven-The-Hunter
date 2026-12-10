// Mirror of engine/features/features.py. The API only returns a verdict, so
// the dashboard recomputes the same 14 inputs here to show what the model read.
// Keep the two in step: if a feature changes in Python, change it here too.

const SHORTENERS = [
  "bit.ly", "goo.gl", "shorte.st", "go2l.ink", "x.co", "ow.ly", "t.co",
  "tinyurl", "tr.im", "is.gd", "cli.gs", "yfrog.com", "migre.me", "ff.im",
  "tiny.cc", "url4.eu", "twit.ac", "su.pr", "twurl.nl", "snipurl.com",
  "short.to", "budurl.com", "ping.fm", "post.ly", "just.as", "bkite.com",
  "snipr.com", "fic.kr", "loopt.us", "doiop.com", "short.ie", "kl.am",
  "wp.me", "rubyurl.com", "om.ly", "to.ly", "bit.do", "lnkd.in", "db.tt",
  "qr.ae", "adf.ly", "bitly.com", "cur.lv", "tinyurl.com", "ity.im",
  "q.gs", "po.st", "bc.vc", "twitthis.com", "u.to", "j.mp", "buzurl.com",
  "cutt.us", "u.bb", "yourls.org", "prettylinkpro.com", "scrnch.me",
  "filoops.info", "vzturl.com", "qr.net", "1url.com", "tweez.me", "v.gd",
  "link.zip.net",
];

const SPECIAL = new Set("@?-=#%+$!*,.");
const IP = /^(?:\d{1,3}\.){3}\d{1,3}$/;

// Close enough to Python's urlparse for these features: no scheme means no
// netloc, so "evil.com/login" has an empty hostname, exactly as the engine sees it.
export function parseUrl(url) {
  let rest = url;
  let scheme = "";
  const m = /^([a-zA-Z][a-zA-Z0-9+.-]*):/.exec(rest);
  if (m) {
    scheme = m[1].toLowerCase();
    rest = rest.slice(m[0].length);
  }
  let netloc = "";
  if (rest.startsWith("//")) {
    const end = rest.slice(2).search(/[/?#]/);
    netloc = end === -1 ? rest.slice(2) : rest.slice(2, 2 + end);
    rest = end === -1 ? "" : rest.slice(2 + end);
  }
  const path = rest.split(/[?#]/)[0];
  const hostPort = netloc.includes("@") ? netloc.slice(netloc.lastIndexOf("@") + 1) : netloc;
  const hostname = hostPort.replace(/:\d*$/, "").toLowerCase();
  return { scheme, netloc, hostname, path };
}

function entropy(s) {
  if (!s) return 0;
  const counts = {};
  for (const c of s) counts[c] = (counts[c] || 0) + 1;
  let h = 0;
  for (const n of Object.values(counts)) {
    const p = n / s.length;
    h -= p * Math.log2(p);
  }
  return h;
}

export function extractFeatures(url) {
  const { scheme, hostname, path } = parseUrl(url);
  const len = url.length;
  let digits = 0;
  let special = 0;
  for (const c of url) {
    if (c >= "0" && c <= "9") digits++;
    if (SPECIAL.has(c)) special++;
  }
  const lower = url.toLowerCase();
  return {
    url_length: len,
    digit_quantity: digits,
    numerical_percentage: len ? digits / len : 0,
    special_character_count: special,
    special_character_percentage: len ? special / len : 0,
    has_shortening_service: SHORTENERS.some((s) => lower.includes(s)) ? 1 : 0,
    url_entropy: entropy(url),
    has_ip_address: IP.test(hostname) ? 1 : 0,
    subdomain_count: hostname ? Math.max(hostname.split(".").length - 2, 0) : 0,
    path_depth: path.split("/").filter(Boolean).length,
    has_at_symbol: url.includes("@") ? 1 : 0,
    has_double_slash_redirect: path.includes("//") ? 1 : 0,
    domain_length: hostname.length,
    is_https: scheme === "https" ? 1 : 0,
  };
}

// Display metadata. `flag` marks the value a phishing URL tends to show, so the
// readout can tint it; it is a hint about the input, not the model's reasoning.
export const FEATURE_META = [
  { key: "url_length", label: "url_length", note: "characters in the whole URL", fmt: "int", flag: (v) => v > 75 },
  { key: "digit_quantity", label: "digit_quantity", note: "digits anywhere in it", fmt: "int", flag: (v) => v > 10 },
  { key: "numerical_percentage", label: "numerical_pct", note: "digits as a share of length", fmt: "pct", flag: (v) => v > 0.15 },
  { key: "special_character_count", label: "special_chars", note: "count of @ ? - = # % + $ ! * , .", fmt: "int", flag: (v) => v > 12 },
  { key: "special_character_percentage", label: "special_pct", note: "special characters as a share", fmt: "pct", flag: (v) => v > 0.15 },
  { key: "has_shortening_service", label: "shortener", note: "bit.ly, t.co, tinyurl and 60 others", fmt: "bool", flag: (v) => v === 1 },
  { key: "url_entropy", label: "url_entropy", note: "Shannon entropy, bits per char", fmt: "dec", flag: (v) => v > 4.5 },
  { key: "has_ip_address", label: "ip_host", note: "host is a bare IPv4 address", fmt: "bool", flag: (v) => v === 1 },
  { key: "subdomain_count", label: "subdomains", note: "dots in the host, minus one", fmt: "int", flag: (v) => v > 2 },
  { key: "path_depth", label: "path_depth", note: "non-empty path segments", fmt: "int", flag: (v) => v > 4 },
  { key: "has_at_symbol", label: "at_symbol", note: "an @ anywhere in the URL", fmt: "bool", flag: (v) => v === 1 },
  { key: "has_double_slash_redirect", label: "double_slash", note: "a // inside the path", fmt: "bool", flag: (v) => v === 1 },
  { key: "domain_length", label: "domain_length", note: "characters in the hostname", fmt: "int", flag: (v) => v > 30 },
  { key: "is_https", label: "is_https", note: "scheme is https", fmt: "bool", flag: () => false },
];

export function formatValue(v, fmt) {
  if (fmt === "pct") return `${(v * 100).toFixed(1)}%`;
  if (fmt === "dec") return v.toFixed(2);
  if (fmt === "bool") return v ? "yes" : "no";
  return String(v);
}

// Split a URL into coloured runs for the dissection strip.
export function tokenize(url) {
  const out = [];
  const m = /^([a-zA-Z][a-zA-Z0-9+.-]*:)(\/\/)?/.exec(url);
  let i = 0;
  if (m) {
    out.push({ t: m[0], k: "scheme" });
    i = m[0].length;
  }
  if (m && m[2]) {
    const tail = url.slice(i);
    const end = tail.search(/[/?#]/);
    const netloc = end === -1 ? tail : tail.slice(0, end);
    const at = netloc.lastIndexOf("@");
    if (at !== -1) {
      out.push({ t: netloc.slice(0, at), k: "user" });
      out.push({ t: "@", k: "at" });
    }
    const host = at === -1 ? netloc : netloc.slice(at + 1);
    out.push({ t: host, k: IP.test(host.replace(/:\d*$/, "")) ? "ip" : "host" });
    i += netloc.length;
  }
  const rest = url.slice(i);
  const q = rest.search(/[?#]/);
  const path = q === -1 ? rest : rest.slice(0, q);
  const query = q === -1 ? "" : rest.slice(q);
  if (path) out.push({ t: path, k: path.includes("//") ? "redir" : "path" });
  if (query) out.push({ t: query, k: "query" });
  return out;
}
