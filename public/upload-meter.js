// Upload meter (TOOL-143): counts what this page sends, so "Uploaded 0 bytes" is a measurement, not a promise.
// Loaded first in <head> with defer, so it runs before every module script (tools, libraries) keeps its own copy of fetch.
// Counted: the body of every fetch, XMLHttpRequest, sendBeacon and WebSocket message, plus the query
// string of requests to other sites. Not counted: the anonymous visit counter named on the Privacy page.
// Plain JS on purpose: served as is from public/.
(() => {
  if (window.__tbSent) return;
  const state = (window.__tbSent = { bytes: 0, requests: 0 });
  const enc = new TextEncoder();
  const ANALYTICS = /(^|\.)cloudflareinsights\.com$/;

  const add = (n) => {
    state.bytes += n;
    state.requests += 1;
    window.dispatchEvent(new CustomEvent('tb:sent', { detail: { ...state } }));
  };

  const sizeOf = (body) => {
    if (body == null) return 0;
    if (typeof body === 'string') return enc.encode(body).length;
    if (body instanceof Blob) return body.size;
    if (body instanceof ArrayBuffer) return body.byteLength;
    if (ArrayBuffer.isView(body)) return body.byteLength;
    if (body instanceof URLSearchParams) return enc.encode(body.toString()).length;
    if (body instanceof FormData) {
      let n = 0;
      for (const [k, v] of body) n += enc.encode(k).length + (typeof v === 'string' ? enc.encode(v).length : v.size);
      return n;
    }
    return 0; // a stream: its size isn't known up front
  };

  // Returns the bytes a URL itself carries off the site (its query string), or -1 for the analytics beacon.
  const urlBytes = (raw) => {
    try {
      const u = new URL(raw, location.href);
      if (ANALYTICS.test(u.hostname)) return -1;
      return u.origin === location.origin ? 0 : enc.encode(u.search).length;
    } catch {
      return 0;
    }
  };

  const note = (url, body) => {
    const q = urlBytes(url);
    if (q < 0) return;
    const n = q + sizeOf(body);
    if (n > 0) add(n);
  };

  const fetch0 = window.fetch;
  if (fetch0) {
    window.fetch = function (input, init) {
      try {
        const url = input instanceof Request ? input.url : String(input);
        if (init && init.body != null) note(url, init.body);
        else if (input instanceof Request && input.body) {
          const q = urlBytes(url);
          if (q >= 0) input.clone().arrayBuffer().then((b) => add(q + b.byteLength), () => {});
        } else note(url, null);
      } catch {}
      return fetch0.apply(this, arguments);
    };
  }

  const open0 = XMLHttpRequest.prototype.open;
  const send0 = XMLHttpRequest.prototype.send;
  XMLHttpRequest.prototype.open = function (method, url) {
    this.__tbUrl = url;
    return open0.apply(this, arguments);
  };
  XMLHttpRequest.prototype.send = function (body) {
    try { note(this.__tbUrl, body); } catch {}
    return send0.apply(this, arguments);
  };

  if (navigator.sendBeacon) {
    const beacon0 = navigator.sendBeacon.bind(navigator);
    navigator.sendBeacon = (url, data) => {
      try { note(url, data); } catch {}
      return beacon0(url, data);
    };
  }

  if (window.WebSocket) {
    const wsSend0 = WebSocket.prototype.send;
    WebSocket.prototype.send = function (data) {
      try { note(this.url, data); } catch {}
      return wsSend0.apply(this, arguments);
    };
  }

  // Every [data-tb-sent] shows the count; every [data-tb-online] shows the connection.
  // In the page's language, if it isn't English (src/i18n/en/scripts.ts, #tb-page).
  const own = JSON.parse(document.getElementById('tb-page')?.textContent || '{}').messages?.scripts ?? {};
  const s = (key, english) => own[key] ?? english;
  const one = (n) => n.toLocaleString(document.documentElement.lang, { minimumFractionDigits: 1, maximumFractionDigits: 1, useGrouping: false });
  const fmt = (n) => (n < 1000 ? `${n} ${n === 1 ? s('bytesOne', 'byte') : s('bytesOther', 'bytes')}` : n < 1e6 ? `${one(n / 1e3)} KB` : `${one(n / 1e6)} MB`);
  const paint = () => {
    document.querySelectorAll('[data-tb-sent]').forEach((el) => {
      if (state.bytes) el.textContent = fmt(state.bytes); // until then, the page's own "0 bytes": its grammar differs by language
      el.closest('[data-tb-meter]')?.toggleAttribute('data-sent', state.bytes > 0);
    });
    document.querySelectorAll('[data-tb-online]').forEach((el) => {
      el.textContent = navigator.onLine ? s('online', 'Online') : s('offline', 'Offline, still working');
      el.closest('[data-tb-meter]')?.toggleAttribute('data-offline', !navigator.onLine);
    });
  };
  window.addEventListener('tb:sent', paint);
  window.addEventListener('online', paint);
  window.addEventListener('offline', paint);
  document.addEventListener('DOMContentLoaded', paint);
})();
