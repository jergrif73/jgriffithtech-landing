// Counts a visit's steps with the site's own page counter. No cookies, no names, and nothing at all off jgriffithtech.com.
const seen = new Set();
export function count(name) {
  try {
    if (!/(^|\.)jgriffithtech\.com$/.test(location.hostname) || navigator.doNotTrack === '1' || seen.has(name)) return;
    seen.add(name); // once per visit, so the numbers mean people and not taps
    const body = JSON.stringify({ p: '/fix-bench', e: name });
    if (navigator.sendBeacon) navigator.sendBeacon('/api/hit', new Blob([body], { type: 'application/json' }));
    else fetch('/api/hit', { method: 'POST', body, headers: { 'Content-Type': 'application/json' }, keepalive: true });
  } catch { /* counting never gets in the way */ }
}
