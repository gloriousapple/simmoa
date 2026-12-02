(function () {
  "use strict";
  const path = location.pathname || "/";
  // Never track owner-only admin/analytics dashboards
  if (path.startsWith("/owner") || path.startsWith("/traffic") || path.startsWith("/stats")) return;

  const ENDPOINT = "/a/collect";
  const startMs = Date.now();
  const sid = (Date.now().toString(36) + Math.random().toString(36).slice(2, 10)).slice(0, 24);
  const device = /Mobi|Android|iPhone|iPad|iPod/i.test(navigator.userAgent) || window.innerWidth < 768 ? "mobile" : "desktop";
  const isWebdriver = Boolean(navigator.webdriver);
  const utmSrc = new URLSearchParams(location.search).get("utm_source") || "";
  const ref = document.referrer || (utmSrc ? `https://utm.${utmSrc}/` : "");

  let interacted = false;
  let clicks = 0;
  let sentInitial = false;

  function markHuman() {
    interacted = true;
  }
  ["pointerdown", "mousemove", "touchstart", "scroll", "keydown"].forEach((ev) => {
    window.addEventListener(ev, markHuman, { passive: true, once: true });
  });

  function dwellSec() {
    return Math.max(0, Math.min(3600, Math.round((Date.now() - startMs) / 1000)));
  }

  function send(payload) {
    try {
      const body = JSON.stringify(payload);
      if (navigator.sendBeacon) {
        navigator.sendBeacon(ENDPOINT, new Blob([body], { type: "text/plain;charset=UTF-8" }));
      } else {
        fetch(ENDPOINT, { method: "POST", body, keepalive: true, headers: { "Content-Type": "text/plain" } }).catch(() => {});
      }
    } catch (_) {}
  }

  function sendHeartbeat() {
    sentInitial = true;
    send({
      ev: "pv",
      sid,
      path,
      ref,
      device,
      webdriver: isWebdriver,
      interacted,
      dwell: dwellSec(),
      clicks,
    });
  }

  // Expose helper for explicit buy-button click tracking
  window.simmoaTrackBuy = function (meta) {
    interacted = true;
    clicks += 1;
    send({
      ev: "buy",
      sid,
      path,
      ref,
      device,
      webdriver: isWebdriver,
      interacted: true,
      dwell: dwellSec(),
      clicks,
      seller: (meta && meta.seller) || "",
      target_country: (meta && meta.country) || "",
      price_krw: (meta && meta.price_krw) || 0,
      plan_type: (meta && meta.plan_type) || "",
    });
  };

  // Capture general clicks + buy button clicks across main table & SEO pages
  document.addEventListener(
    "click",
    function (e) {
      interacted = true;
      clicks += 1;
      const a = e.target && e.target.closest ? e.target.closest("a") : null;
      if (!a) return;
      if (
        a.classList.contains("buy-btn") ||
        a.classList.contains("btn-buy") ||
        a.classList.contains("top-pick-buy") ||
        a.classList.contains("ota-direct-item") ||
        a.classList.contains("cross-sell-item")
      ) {
        const ds = a.dataset || {};
        let seller = ds.seller || "";
        if (!seller && (a.classList.contains("cross-sell-item") || a.classList.contains("ota-direct-item"))) {
          const tEl = a.querySelector(".ota-partner-tag") || a.querySelector(".cs-item-title");
          seller = tEl ? tEl.textContent.trim().slice(0, 30) : "제휴카드";
        }
        if (!seller) {
          const tr = a.closest("tr");
          const strong = tr ? tr.querySelector("td strong") : null;
          if (strong) seller = strong.textContent.trim();
        }
        window.simmoaTrackBuy({
          seller: seller || "Unknown",
          country: ds.country || (path.startsWith("/esim/") ? path.split("/")[2] : ""),
          price_krw: Number(ds.price || 0),
          plan_type: ds.ptype || "",
        });
      }
    },
    true
  );

  // Initial send quickly + periodic dwell updates
  setTimeout(sendHeartbeat, 1500);
  setTimeout(() => { if (document.visibilityState === "visible") sendHeartbeat(); }, 10000);
  setTimeout(() => { if (document.visibilityState === "visible") sendHeartbeat(); }, 30000);

  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") sendHeartbeat();
  });
  window.addEventListener("pagehide", () => {
    if (!sentInitial || dwellSec() > 0) sendHeartbeat();
  });
})();
