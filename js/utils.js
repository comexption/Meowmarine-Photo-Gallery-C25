export const debounce = (fn, wait = 150) => {
  let t = 0;
  return (...args) => {
    window.clearTimeout(t);
    t = window.setTimeout(() => fn(...args), wait);
  };
};

export const clamp = (n, a, b) => Math.max(a, Math.min(b, n));

export const unique = (arr) => {
  const s = new Set();
  for (const v of arr) s.add(String(v));
  return Array.from(s);
};

export const toISODate = (d) => {
  const s = String(d || "").trim();
  const isIso = new RegExp("^\\d{4}-\\d{2}-\\d{2}$");
  if (isIso.test(s)) return s;
  const dt = new Date(s);
  if (Number.isNaN(dt.getTime())) return "2025-01-01";
  const pad = (x) => String(x).padStart(2, "0");
  return `${dt.getFullYear()}-${pad(dt.getMonth() + 1)}-${pad(dt.getDate())}`;
};

export const formatDateCN = (iso) => {
  const m = new RegExp("^(\\d{4})-(\\d{2})-(\\d{2})$").exec(String(iso || ""));
  if (!m) return String(iso || "");
  return `${m[1]}/${m[2]}/${m[3]}`;
};

export const escapeRegExp = (s) => String(s).replace(new RegExp("[.*+?^${}()|[\\]\\\\]", "g"), "\\$&");

export const makeSearchRegExp = (query) => {
  const q = String(query || "").trim();
  if (!q) return null;
  const safe = escapeRegExp(q);
  return new RegExp(safe, "i");
};

export const setHidden = (el, hidden) => {
  if (!el) return;
  el.classList.toggle("hidden", Boolean(hidden));
};

export const on = (el, evt, fn, opts) => {
  if (!el) return () => {};
  el.addEventListener(evt, fn, opts);
  return () => el.removeEventListener(evt, fn, opts);
};
