const dns = require("dns").promises;

const EMAIL_PATTERN = /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)*\.[a-z]{2,}$/;
const DNS_TIMEOUT_MS = 5000;
const CACHE_MS = 60 * 60 * 1000;

const POPULAR_DOMAINS = [
  "gmail.com",
  "outlook.com",
  "hotmail.com",
  "live.com",
  "yahoo.com",
  "icloud.com",
  "proton.me",
  "protonmail.com",
  "wp.pl",
  "o2.pl",
  "onet.pl",
  "interia.pl",
  "op.pl",
  "gazeta.pl",
  "tlen.pl",
];

const NOT_FOUND_CODES = ["ENOTFOUND", "ENODATA", "ENONAME", "NXDOMAIN"];
const PUBLIC_DNS = ["1.1.1.1", "8.8.8.8"];

const publicResolver = new dns.Resolver({ timeout: DNS_TIMEOUT_MS, tries: 2 });
publicResolver.setServers(PUBLIC_DNS);

const domainCache = new Map();

const normalizeEmail = (email) => (typeof email === "string" ? email.trim().toLowerCase() : "");

const distance = (a, b) => {
  const row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let previous = row[0];
    row[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const current = row[j];
      row[j] = Math.min(row[j] + 1, row[j - 1] + 1, previous + (a[i - 1] === b[j - 1] ? 0 : 1));
      previous = current;
    }
  }
  return row[b.length];
};

const suggestDomain = (domain) =>
  POPULAR_DOMAINS.find((popular) => popular !== domain && distance(domain, popular) <= 2) || null;

const withTimeout = (promise) =>
  Promise.race([
    promise,
    new Promise((_, reject) =>
      setTimeout(() => reject(Object.assign(new Error("DNS timeout"), { code: "ETIMEOUT" })), DNS_TIMEOUT_MS),
    ),
  ]);

async function lookupMx(domain) {
  for (const resolve of [(name) => dns.resolveMx(name), (name) => publicResolver.resolveMx(name)]) {
    try {
      const records = await withTimeout(resolve(domain));
      return records.some((record) => record.exchange && record.exchange !== ".");
    } catch (error) {
      if (NOT_FOUND_CODES.includes(error.code)) return false;
    }
  }
  return null;
}

async function domainAcceptsMail(domain) {
  const cached = domainCache.get(domain);
  if (cached && Date.now() - cached.at < CACHE_MS) return cached.result;

  const result = await lookupMx(domain);
  if (result === null) return null;

  domainCache.set(domain, { result, at: Date.now() });
  return result;
}

async function checkEmail(rawEmail) {
  const email = normalizeEmail(rawEmail);

  if (!email || email.length > 254 || !EMAIL_PATTERN.test(email) || email.split("@")[0].length > 64) {
    return { ok: false, email, message: "Enter a valid email address, for example name@gmail.com" };
  }

  const [localPart, domain] = email.split("@");
  const suggestedDomain = suggestDomain(domain);
  const suggestion = suggestedDomain ? `${localPart}@${suggestedDomain}` : "";
  const acceptsMail = await domainAcceptsMail(domain);

  if (acceptsMail === false) {
    return {
      ok: false,
      email,
      suggestion,
      message: suggestion
        ? `The domain "${domain}" does not exist. Did you mean ${suggestion}?`
        : `The domain "${domain}" does not exist or cannot receive emails`,
    };
  }

  return { ok: true, email, suggestion };
}

module.exports = { checkEmail, normalizeEmail };
