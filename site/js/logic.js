// Dates are local 'YYYY-MM-DD' keys. Counts are { key: number of beers }.
export const key = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const date = (k) => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };
export const back = (k, days) => { const d = date(k); return key(new Date(d.getFullYear(), d.getMonth(), d.getDate() - days)); };

// Keeps only real dates with a positive whole count, so a bad file can't break the app.
export function clean(raw) {
  const out = {};
  if (raw && typeof raw === 'object' && !Array.isArray(raw)) {
    for (const [k, v] of Object.entries(raw)) {
      if (/^\d{4}-\d\d-\d\d$/.test(k) && key(date(k)) === k && Number.isInteger(v) && v > 0) out[k] = v;
    }
  }
  return out;
}

export function add(counts, k, by) {
  const n = Math.max(0, (counts[k] || 0) + by), out = { ...counts };
  if (n) out[k] = n; else delete out[k];
  return out;
}
export const total = (counts) => Object.values(counts).reduce((s, n) => s + n, 0);
export const first = (counts) => Object.keys(counts).sort()[0];
