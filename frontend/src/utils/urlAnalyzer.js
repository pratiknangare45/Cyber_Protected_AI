// Rule-based URL risk analyzer.
// Runs fully client-side — no API key, no server.
// Each rule that fires adds weight to the risk score and a human-readable reason.

const SHORTENERS = [
  "bit.ly", "tinyurl.com", "t.co", "goo.gl", "ow.ly", "is.gd",
  "buff.ly", "adf.ly", "cutt.ly", "rebrand.ly", "shorte.st",
];

const SUSPICIOUS_TLDS = [
  ".xyz", ".top", ".club", ".work", ".click", ".loan", ".gq",
  ".tk", ".ml", ".cf", ".ga", ".info", ".biz", ".zip", ".mov",
];

const SUSPICIOUS_KEYWORDS = [
  "login", "verify", "secure", "account", "update", "confirm",
  "bank", "paypal", "signin", "billing", "password", "wallet",
  "gift", "free", "prize", "winner", "urgent", "suspended",
];

function normalizeUrl(input) {
  const trimmed = input.trim();
  const withScheme = /^https?:\/\//i.test(trimmed) ? trimmed : `http://${trimmed}`;
  return new URL(withScheme);
}

function isIpAddress(hostname) {
  return /^(\d{1,3}\.){3}\d{1,3}$/.test(hostname);
}

function shannonEntropy(str) {
  const freq = {};
  for (const ch of str) freq[ch] = (freq[ch] || 0) + 1;
  return Object.values(freq).reduce((entropy, count) => {
    const p = count / str.length;
    return entropy - p * Math.log2(p);
  }, 0);
}

export function analyzeUrl(rawInput) {
  let url;
  try {
    url = normalizeUrl(rawInput);
  } catch {
    return {
      valid: false,
      error: "That doesn't look like a valid URL. Try something like example.com or https://example.com/page",
    };
  }

  const hostname = url.hostname.toLowerCase();
  const reasons = [];
  let score = 0;

  // HTTPS check
  if (url.protocol !== "https:") {
    score += 15;
    reasons.push("Connection is not encrypted (no HTTPS)");
  }

  // IP address instead of domain
  if (isIpAddress(hostname)) {
    score += 30;
    reasons.push("Uses a raw IP address instead of a domain name");
  }

  // '@' symbol trick (browser ignores everything before @)
  if (rawInput.includes("@")) {
    score += 25;
    reasons.push("Contains an '@' symbol, often used to disguise the real destination");
  }

  // known shortener
  if (SHORTENERS.some((s) => hostname === s || hostname.endsWith(`.${s}`))) {
    score += 15;
    reasons.push("Uses a link-shortening service that hides the real destination");
  }

  // punycode / homograph attempt
  if (hostname.includes("xn--")) {
    score += 25;
    reasons.push("Domain uses punycode encoding, sometimes used to mimic trusted brands");
  }

  // suspicious TLD
  const tld = hostname.slice(hostname.lastIndexOf("."));
  if (SUSPICIOUS_TLDS.includes(tld)) {
    score += 15;
    reasons.push(`Uses a domain extension (${tld}) commonly abused for spam and phishing`);
  }

  // excessive subdomains
  const labelCount = hostname.split(".").length;
  if (labelCount > 4) {
    score += 15;
    reasons.push("Unusually high number of subdomains");
  }

  // hyphens in domain
  const hyphenCount = (hostname.match(/-/g) || []).length;
  if (hyphenCount >= 3) {
    score += 10;
    reasons.push("Domain contains multiple hyphens, a common phishing pattern");
  }

  // suspicious keywords in path/host combined with non-obvious domain
  const fullString = (hostname + url.pathname + url.search).toLowerCase();
  const matchedKeywords = SUSPICIOUS_KEYWORDS.filter((k) => fullString.includes(k));
  if (matchedKeywords.length >= 2) {
    score += 15;
    reasons.push(
      `Contains sensitive keywords (${matchedKeywords.slice(0, 3).join(", ")}) often used in phishing lures`
    );
  }

  // very long URL
  if (rawInput.length > 90) {
    score += 10;
    reasons.push("URL is unusually long, which can be used to hide the real target");
  }

  // high entropy domain (random-looking string)
  const domainLabel = hostname.split(".").slice(-2, -1)[0] || "";
  if (domainLabel.length > 8 && shannonEntropy(domainLabel) > 3.6) {
    score += 15;
    reasons.push("Domain name looks randomly generated rather than a real brand or word");
  }

  score = Math.min(100, score);

  let verdict = "Safe";
  if (score >= 60) verdict = "High Risk";
  else if (score >= 30) verdict = "Suspicious";

  if (reasons.length === 0) {
    reasons.push("No common red flags were detected in this URL's structure");
  }

  return {
    valid: true,
    hostname,
    fullUrl: url.toString(),
    score,
    verdict,
    reasons,
  };
}
