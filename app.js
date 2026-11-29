(() => {
  const state = {
    data: null,
    region: "popular", // "popular" | "all" | "아시아" | "유럽" | "미주·대양주" | "중동·기타"
    country: "JP",
    countrySearch: "",
    days: 5,
    includeLonger: true,
    planType: "all", // "all" | "true_unlimited" | "daily_qos" | "total"
    subTier: "all",  // e.g. "daily_1gb", "daily_2gb", "total_10gb"...
    onlyLocal: false,
    only5G: false,
    onlyVpn: false,
    onlyKrCs: false,
    onlyTether: false,
    onlyDirectSku: false,
    selectedSellers: new Set(),
    viewMode: "danawa",
    sortBy: "price_asc",
    expandedGroups: new Set(),
  };

  const SUBTIERS = {
    daily_qos: [
      { key: "all", label: "매일 전체" },
      { key: "daily_500mb", label: "매일 500MB + 저속" },
      { key: "daily_1gb", label: "매일 1GB + 저속" },
      { key: "daily_2gb", label: "매일 2GB + 저속" },
      { key: "daily_3gb", label: "매일 3GB + 저속" },
      { key: "daily_5gb", label: "매일 5GB+ + 저속" },
    ],
    total: [
      { key: "all", label: "총량 전체" },
      { key: "total_1gb", label: "1GB" },
      { key: "total_3gb", label: "2~3GB" },
      { key: "total_5gb", label: "5GB" },
      { key: "total_10gb", label: "10GB" },
      { key: "total_20gb", label: "15~20GB" },
      { key: "total_30gb_plus", label: "30GB+" },
    ],
  };

  const els = {
    liveStatusText: document.getElementById("live-status-text"),
    btnRefresh: document.getElementById("btn-refresh"),
    regionTabs: document.getElementById("region-tabs"),
    countrySearch: document.getElementById("country-search"),
    countryChips: document.getElementById("country-chips"),
    durationChips: document.getElementById("duration-chips"),
    customDays: document.getElementById("custom-days"),
    toggleIncludeLonger: document.getElementById("toggle-include-longer"),
    daysHint: document.getElementById("days-hint"),
    datatypeChips: document.getElementById("datatype-chips"),
    subtierRow: document.getElementById("subtier-row"),
    chkLocal: document.getElementById("chk-local"),
    chk5g: document.getElementById("chk-5g"),
    chkVpn: document.getElementById("chk-vpn"),
    vpnPill: document.getElementById("vpn-pill"),
    cnVpnNotice: document.getElementById("cn-vpn-notice"),
    chkKrCs: document.getElementById("chk-krcs"),
    chkTether: document.getElementById("chk-tether"),
    chkDirectSku: document.getElementById("chk-direct-sku"),
    sellerChips: document.getElementById("seller-chips"),
    btnSellersAll: document.getElementById("btn-sellers-all"),
    btnSellersKr: document.getElementById("btn-sellers-kr"),
    btnSellersGlobal: document.getElementById("btn-sellers-global"),
    savingsHeadline: document.getElementById("savings-headline"),
    savingsSub: document.getElementById("savings-sub"),
    savingsCards: document.getElementById("savings-cards"),
    resultsTitle: document.getElementById("results-title"),
    resultsCount: document.getElementById("results-count"),
    sortSelect: document.getElementById("sort-select"),
    resultsContainer: document.getElementById("results-container"),
    crossSellCard: document.getElementById("cross-sell-card"),
    adsenseBottom: document.getElementById("adsense-bottom"),
    footerFx: document.getElementById("footer-fx"),
    toast: document.getElementById("toast"),
  };

  const fmtKRW = (n) => `${Math.round(n).toLocaleString("ko-KR")}원`;

  function showToast(msg) {
    els.toast.textContent = msg;
    els.toast.classList.add("show");
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => els.toast.classList.remove("show"), 2200);
  }

  function daysLabel(d) {
    if (!d) return "전체 기간";
    if (d === 1) return "당일(1일)";
    return `${d - 1}박${d}일 (${d}일)`;
  }

  function initAdSenseScript(adsenseCfg) {
    if (!adsenseCfg || !adsenseCfg.enabled || !adsenseCfg.client_id || adsenseCfg.client_id.includes("XXXX")) return;
    if (document.getElementById("adsense-loader")) return;
    const sc = document.createElement("script");
    sc.id = "adsense-loader";
    sc.async = true;
    sc.crossOrigin = "anonymous";
    sc.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(adsenseCfg.client_id)}`;
    document.head.appendChild(sc);
  }

  function renderAdSlotHtml(slotKey, label) {
    const ad = (state.data && state.data.adsense) || {};
    if (ad.enabled && ad.client_id && !ad.client_id.includes("XXXX") && ad[slotKey]) {
      return `<div class="adsense-slot adsense-live">
        <span class="ad-label">AD</span>
        <ins class="adsbygoogle" style="display:block;width:100%" data-ad-client="${ad.client_id}" data-ad-slot="${ad[slotKey]}" data-ad-format="auto" data-full-width-responsive="true"></ins>
      </div>`;
    }
    // When Auto Ads script is active on simmoa.com without manual slot IDs yet, hide placeholder cleanly in production
    if (ad.enabled && ad.client_id && !ad.client_id.includes("XXXX")) {
      return "";
    }
    return `<div class="adsense-slot">
      <span class="ad-label">GOOGLE ADSENSE SLOT · ${label}</span>
      <div class="ad-placeholder-text">Google AdSense 승인 후 affiliate_config.json에 ca-pub ID를 입력하면 자동 광고가 노출됩니다</div>
    </div>`;
  }

  function pushAdSenseUnits() {
    const ad = (state.data && state.data.adsense) || {};
    if (!ad.enabled || !ad.client_id || ad.client_id.includes("XXXX")) return;
    document.querySelectorAll("ins.adsbygoogle:not([data-adsbygoogle-status])").forEach(() => {
      try { (window.adsbygoogle = window.adsbygoogle || []).push({}); } catch (_) {}
    });
  }

  const countryCache = new Map();

  async function fetchCountryPlans(code) {
    if (countryCache.has(code)) return countryCache.get(code);
    const res = await fetch(`./data/countries/${code}.json?t=${encodeURIComponent(state.data.updated_at || "")}`);
    const list = await res.json();
    countryCache.set(code, list);
    return list;
  }

  async function loadData() {
    countryCache.clear();
    const res = await fetch(`./data/meta.json?t=${Date.now()}`);
    const meta = await res.json();
    // Hide local refresh button when hosted statically (e.g. Cloudflare Pages)
    if (window.location.hostname !== "127.0.0.1" && window.location.hostname !== "localhost") {
      if (els.btnRefresh) els.btnRefresh.style.display = "none";
    }
    state.data = { ...meta, plans: [] };
    initAdSenseScript(meta.adsense);

    // Support shareable deep-links like ?country=CN&days=9 or ?country=EU&days=10
    const params = new URLSearchParams(window.location.search);
    const pCountry = (params.get("country") || "").toUpperCase();
    if (pCountry && meta.countries.some((c) => c.code === pCountry)) {
      state.country = pCountry;
      if (pCountry === "CN") {
        state.onlyVpn = true;
        els.chkVpn.checked = true;
      }
    }
    const pDays = parseInt(params.get("days") || "", 10);
    if (Number.isFinite(pDays) && pDays >= 0 && pDays <= 90) {
      state.days = pDays;
      els.customDays.value = pDays || "";
      els.durationChips.querySelectorAll(".chip").forEach((b) => {
        b.classList.toggle("active", parseInt(b.dataset.days, 10) === pDays);
      });
    }

    if (state.selectedSellers.size === 0) {
      Object.keys(meta.sellers).forEach((s) => state.selectedSellers.add(s));
    }
    const activeSellerCount = Object.keys(meta.seller_counts || {}).length;
    const countryCnt = Object.keys(meta.country_counts || {}).length;
    els.liveStatusText.textContent =
      `실시간 수집 완료 (${meta.updated_at.slice(11, 16)}) · ${countryCnt}개국 ${meta.total_plans.toLocaleString()}개 요금제 · ${activeSellerCount}개 판매처 · 1 USD = ${meta.usd_krw.toLocaleString()}원`;
    els.footerFx.textContent = meta.usd_krw.toLocaleString();

    state.data.plans = await fetchCountryPlans(state.country);
    renderCountries();
    renderSubTiers();
    renderSellers();
    renderAll();
  }

  function renderCountries() {
    if (!state.data) return;
    const q = state.countrySearch.trim().toLowerCase();
    const counts = state.data.country_counts || {};
    const list = state.data.countries.filter((c) => {
      if (q) {
        return c.name.toLowerCase().includes(q) || c.code.toLowerCase().includes(q) || c.region.includes(q);
      }
      if (state.region === "all") return true;
      if (state.region === "popular") return Boolean(c.popular) || c.code === state.country;
      return c.region === state.region || c.code === state.country;
    });

    els.countryChips.innerHTML = list
      .map((c) => {
        const cnt = counts[c.code] || 0;
        const active = c.code === state.country ? "active" : "";
        return `<button class="country-chip ${active}" data-code="${c.code}">
          <span>${c.flag} ${c.name}</span>
          <span class="cnt">${cnt}</span>
        </button>`;
      })
      .join("");

    els.countryChips.querySelectorAll(".country-chip").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const nextCode = btn.dataset.code;
        state.country = nextCode;
        state.expandedGroups.clear();

        // Auto-enable China VPN bypass by default when China is selected; user can uncheck anytime!
        if (nextCode === "CN") {
          state.onlyVpn = true;
          els.chkVpn.checked = true;
          showToast("🇨🇳 중국은 카톡·구글 접속을 위해 'VPN 우회'가 기본 체크되었습니다.");
        } else {
          state.onlyVpn = false;
          els.chkVpn.checked = false;
        }

        state.data.plans = await fetchCountryPlans(nextCode);
        renderCountries();
        renderSellers();
        renderAll();
      });
    });
  }

  function renderSubTiers() {
    const tiers = SUBTIERS[state.planType];
    if (!tiers) {
      els.subtierRow.style.display = "none";
      state.subTier = "all";
      return;
    }
    const label = state.planType === "daily_qos" ? "일일 고속 용량 세부 선택:" : "총량 세부 선택:";
    els.subtierRow.style.display = "flex";
    els.subtierRow.innerHTML =
      `<span class="subtier-label">${label}</span>` +
      tiers
        .map(
          (t) =>
            `<button class="subtier-chip ${state.subTier === t.key ? "active" : ""}" data-tier="${t.key}">${t.label}</button>`
        )
        .join("");

    els.subtierRow.querySelectorAll(".subtier-chip").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.subTier = btn.dataset.tier;
        renderSubTiers();
        renderAll();
      });
    });
  }

  function renderSellers() {
    if (!state.data) return;
    const countryPlans = state.data.plans.filter((p) => p.country === state.country);
    const bySeller = {};
    countryPlans.forEach((p) => {
      bySeller[p.seller] = (bySeller[p.seller] || 0) + 1;
    });

    els.sellerChips.innerHTML = Object.entries(state.data.sellers)
      .map(([name, meta]) => {
        const checked = state.selectedSellers.has(name) ? "checked" : "";
        const cnt = bySeller[name] || 0;
        return `<label class="seller-check">
          <input type="checkbox" data-seller="${name}" ${checked} />
          <span class="seller-dot" style="background:${meta.color}"></span>
          <span>${name}</span>
          <span class="seller-tag">${meta.badge} · ${cnt}</span>
        </label>`;
      })
      .join("");

    els.sellerChips.querySelectorAll("input[type=checkbox]").forEach((inp) => {
      inp.addEventListener("change", () => {
        if (inp.checked) state.selectedSellers.add(inp.dataset.seller);
        else state.selectedSellers.delete(inp.dataset.seller);
        renderAll();
      });
    });
  }

  function getFilteredPlans() {
    if (!state.data) return [];
    const d = state.days;
    return state.data.plans.filter((p) => {
      if (p.country !== state.country) return false;
      if (!state.selectedSellers.has(p.seller)) return false;

      if (d > 0) {
        if (state.includeLonger) {
          if (p.days < d) return false;
          if (d <= 7 && p.days > 30) return false;
        } else {
          if (p.days !== d) return false;
        }
      }

      if (state.planType !== "all" && p.plan_type !== state.planType) return false;
      if (state.subTier !== "all" && p.spec_group_key !== state.subTier) return false;
      if (state.onlyLocal && !p.is_local_net) return false;
      if (state.only5G && !p.is_5g) return false;
      if (state.onlyVpn && !p.china_vpn_bypass) return false;
      if (state.onlyKrCs && !p.korean_cs) return false;
      if (state.onlyTether && !p.tethering) return false;
      if (state.onlyDirectSku && !p.direct_sku) return false;
      return true;
    });
  }

  function sortPlans(list) {
    const arr = [...list];
    if (state.sortBy === "price_asc") {
      arr.sort((a, b) => a.price_krw - b.price_krw || a.days - b.days);
    } else if (state.sortBy === "per_day_asc") {
      arr.sort((a, b) => a.price_per_day - b.price_per_day || a.price_krw - b.price_krw);
    } else if (state.sortBy === "per_gb_asc") {
      const score = (p) => (p.plan_type === "true_unlimited" ? 1 : (p.price_per_gb ?? 999999));
      arr.sort((a, b) => score(a) - score(b) || a.price_krw - b.price_krw);
    } else if (state.sortBy === "discount_desc") {
      arr.sort((a, b) => b.discount_pct - a.discount_pct || a.price_krw - b.price_krw);
    }
    return arr;
  }

  function renderSavings(filtered) {
    const countryObj = state.data.countries.find((c) => c.code === state.country);
    const cname = countryObj ? `${countryObj.flag} ${countryObj.name}` : state.country;
    if (!filtered.length) {
      els.savingsHeadline.innerHTML = `${cname} 조건에 맞는 eSIM 상품이 없습니다`;
      els.savingsSub.textContent = "필터를 조금 완화해 보세요 (예: '선택 일수 이상 포함' 켜기 또는 판매처 전체 선택).";
      els.savingsCards.innerHTML = "";
      return;
    }

    const cheapest = [...filtered].sort((a, b) => a.price_krw - b.price_krw)[0];
    const refPlans = [
      { name: "SKT baro 6GB", price: 39000 },
      { name: "KT 함께ON 4GB", price: 33000 },
      { name: "LGU+ 로밍패스 3GB", price: 29000 },
    ];
    const sktSave = Math.max(0, 39000 - cheapest.price_krw);
    const sktPct = Math.round((sktSave / 39000) * 100);

    els.savingsHeadline.innerHTML =
      `${cname} ${daysLabel(state.days)} 심모아 최저가 <span class="money-accent">${fmtKRW(cheapest.price_krw)}</span> (${cheapest.seller})`;
    els.savingsSub.textContent =
      `SKT baro 6GB(39,000원) 대비 최대 ${fmtKRW(sktSave)} (${sktPct}%) 절약 · 지금 비교된 ${filtered.length}개 실시간 상품 중 최저가`;

    els.savingsCards.innerHTML = refPlans
      .map((r) => {
        const diff = r.price - cheapest.price_krw;
        const pct = Math.max(0, Math.round((diff / r.price) * 100));
        return `<div class="roam-mini-card">
          <div class="roam-mini-name">${r.name}</div>
          <div class="roam-mini-price">${fmtKRW(r.price)}</div>
          <div class="roam-mini-save">${diff > 0 ? `▼ ${fmtKRW(diff)} (${pct}% 절약)` : "로밍과 유사"}</div>
        </div>`;
      })
      .join("");
  }

  function renderOfferRow(p, idx, isLowest) {
    const meta = state.data.sellers[p.seller] || { color: "#475569", badge: "" };
    const extraDays = state.days > 0 && p.days > state.days ? p.days - state.days : 0;
    const rawUsdNote = p.currency_src === "USD" ? ` ($${p.raw_price})` : "";
    const perGbNote = p.plan_type === "true_unlimited"
      ? " · 속도제한 X"
      : (p.price_per_gb ? ` · GB당 ${fmtKRW(p.price_per_gb)}` : "");

    const tags = [];
    if (p.plan_type === "true_unlimited") {
      tags.push(`<span class="mini-tag qos-true">🔥 찐 무제한 (속도제한 X)</span>`);
    } else if (p.plan_type === "daily_qos") {
      tags.push(`<span class="mini-tag qos-limit">⚡ ${p.qos_note}</span>`);
    } else {
      tags.push(`<span class="mini-tag">📦 ${p.qos_note}</span>`);
    }
    tags.push(`<span class="mini-tag">${p.days}일</span>`);
    if (extraDays > 0) tags.push(`<span class="mini-tag extra-days">여유 +${extraDays}일</span>`);
    if (p.carrier) tags.push(`<span class="mini-tag">📡 ${p.carrier}</span>`);
    if (p.is_local_net) tags.push(`<span class="mini-tag local">⚡ 로컬 직망</span>`);
    if (p.is_5g) tags.push(`<span class="mini-tag">5G</span>`);
    if (p.china_vpn_bypass) tags.push(`<span class="mini-tag vpn">🔓 중국 VPN 우회</span>`);
    if (p.korean_cs) tags.push(`<span class="mini-tag">🇰🇷 한국어 CS</span>`);
    if (p.direct_sku) tags.push(`<span class="mini-tag vpn">🎯 옵션 자동선택 직결제</span>`);
    if (p.coupon_code) {
      tags.push(
        `<span class="mini-tag coupon" data-coupon="${p.coupon_code}" title="클릭해서 할인코드 복사">🎟️ 코드 ${p.coupon_code}</span>`
      );
    }

    const origHtml =
      p.discount_pct > 0
        ? `<div><span class="price-orig">${fmtKRW(p.original_price_krw)}</span><span class="price-disc">-${p.discount_pct}%</span></div>`
        : "";

    return `<tr class="offer-row ${isLowest ? "is-lowest" : ""}">
      <td class="col-rank">
        <span class="rank-pill ${isLowest ? "r1" : "r-other"}">${isLowest ? "🏆 최저가" : `${idx + 1}위`}</span>
      </td>
      <td class="col-seller">
        <span class="seller-name"><span class="seller-dot" style="background:${meta.color}"></span>${p.seller}</span>
        <span class="seller-origin">${meta.badge}</span>
      </td>
      <td class="col-detail">
        <div class="offer-title">${p.title}</div>
        <div class="offer-tags">${tags.join("")}</div>
      </td>
      <td class="col-price">
        ${origHtml}
        <div class="price-main">${fmtKRW(p.price_krw)}</div>
        <div class="price-sub">1일 ${fmtKRW(p.price_per_day)}${perGbNote}${rawUsdNote}</div>
      </td>
      <td class="col-action">
        <a class="btn-buy" href="${p.buy_url}" target="_blank" rel="noopener noreferrer">
          ${isLowest ? "최저가 구매 ↗" : "바로가기 ↗"}
        </a>
      </td>
    </tr>`;
  }

  function renderDanawaView(filtered) {
    const groupsMap = new Map();
    filtered.forEach((p) => {
      if (!groupsMap.has(p.spec_group_key)) {
        groupsMap.set(p.spec_group_key, {
          key: p.spec_group_key,
          label: p.spec_group_label,
          plan_type: p.plan_type,
          items: [],
        });
      }
      groupsMap.get(p.spec_group_key).items.push(p);
    });

    const groups = Array.from(groupsMap.values()).map((g) => {
      g.items = sortPlans(g.items);
      g.best = g.items[0];
      g.sellerCount = new Set(g.items.map((x) => x.seller)).size;
      return g;
    });

    const typePriority = { true_unlimited: 0, daily_qos: 1, total: 2 };
    groups.sort((a, b) => typePriority[a.plan_type] - typePriority[b.plan_type] || a.best.price_krw - b.best.price_krw);

    const badgeText = {
      true_unlimited: "🔥 찐 무제한 (속도제한 X)",
      daily_qos: "⚡ 매일 고속 + 저속 무제한",
      total: "📦 총량 정액형",
    };

    els.resultsContainer.innerHTML = groups
      .map((g, gIdx) => {
        const expanded = state.expandedGroups.has(g.key);
        const visible = expanded ? g.items : g.items.slice(0, 5);
        const remain = g.items.length - visible.length;
        const second = g.items.find((x) => x.seller !== g.best.seller);
        const diffNote =
          second && second.price_krw > g.best.price_krw
            ? `${second.seller} 대비 ${fmtKRW(second.price_krw - g.best.price_krw)} 저렴`
            : `1일 평균 ${fmtKRW(g.best.price_per_day)}`;

        const cardHtml = `<article class="danawa-card">
          <div class="danawa-card-head">
            <div class="spec-title-wrap">
              <span class="spec-badge ${g.plan_type}">${badgeText[g.plan_type] || "요금제"}</span>
              <span class="spec-name">${g.label}</span>
              <span class="spec-meta">판매처 ${g.sellerCount}곳 · 총 ${g.items.length}개 옵션</span>
            </div>
            <div class="spec-best-price">
              <div class="best-price-label">심모아 최저가 (${g.best.seller})</div>
              <div class="best-price-num">${fmtKRW(g.best.price_krw)}</div>
              <div class="best-price-sub">${diffNote}</div>
            </div>
          </div>
          <table class="offer-table">
            <tbody>
              ${visible.map((p, i) => renderOfferRow(p, i, i === 0)).join("")}
            </tbody>
          </table>
          ${
            remain > 0 || expanded
              ? `<div class="expand-bar">
                  <button class="expand-btn" data-group="${g.key}">
                    ${expanded ? "▲ 접기" : `▼ 나머지 ${remain}개 판매처·옵션 더보기`}
                  </button>
                </div>`
              : ""
          }
        </article>`;

        // Insert responsive mid-feed Google AdSense slot after the 2nd spec card
        return gIdx === 1 ? cardHtml + renderAdSlotHtml("slot_mid", "중단 배너") : cardHtml;
      })
      .join("");

    els.resultsContainer.querySelectorAll(".expand-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const k = btn.dataset.group;
        if (state.expandedGroups.has(k)) state.expandedGroups.delete(k);
        else state.expandedGroups.add(k);
        renderAll();
      });
    });
  }

  function renderFlatListView(filtered) {
    const sorted = sortPlans(filtered);
    els.resultsContainer.innerHTML = `<div class="flat-list-card">
      <table class="offer-table">
        <tbody>
          ${sorted.slice(0, 120).map((p, i) => renderOfferRow(p, i, i === 0)).join("")}
        </tbody>
      </table>
    </div>`;
  }

  function bindCouponClicks() {
    els.resultsContainer.querySelectorAll("[data-coupon]").forEach((el) => {
      el.addEventListener("click", () => {
        const code = el.dataset.coupon;
        navigator.clipboard?.writeText(code).catch(() => {});
        showToast(`할인코드 '${code}' 복사 완료! 결제창에 붙여넣기 하세요.`);
      });
    });
  }

  function renderCrossSellAndAds(countryObj) {
    const cname = countryObj ? countryObj.name.split("(")[0] : state.country;
    const flag = countryObj ? countryObj.flag : "✈️";
    const q = encodeURIComponent(cname);
    const aff = (state.data && state.data.affiliates) || {};

    const usimsaUrl = (aff.usimsa && aff.usimsa.short_url) || "https://www.usimsa.com/";
    const tripHotel = (aff.trip && aff.trip.short_url) || `https://kr.trip.com/hotels/list?keyword=${q}`;
    const klookAct = (aff.klook && aff.klook.short_url) || `https://www.klook.com/ko/search/result/?query=${q}`;
    const mrtTour = (aff.myrealtrip && aff.myrealtrip.short_url) || `https://www.myrealtrip.com/search?q=${q}`;

    if (els.crossSellCard) {
      els.crossSellCard.innerHTML = `
        <div class="cross-sell-head">
          <div class="cross-sell-title">${flag} ${cname} 여행 준비, 심모아 제휴 특가로 한 번에 챙기기</div>
          <div class="cross-sell-sub">유심사 20% 전용 할인 · 호텔 · 공항철도 · 현지 투어</div>
        </div>
        <div class="cross-sell-grid">
          <a class="cross-sell-item" href="${usimsaUrl}" target="_blank" rel="noopener noreferrer">
            <div>
              <div class="cs-item-title">⚡ 유심사(USIMSA) 20% 전용 할인</div>
              <div class="cs-item-desc">심모아 전용 프로모션 링크 · 알림톡 즉시 발송</div>
            </div>
            <span class="cs-item-go">20% 할인 ↗</span>
          </a>
          <a class="cross-sell-item" href="${tripHotel}" target="_blank" rel="noopener noreferrer">
            <div>
              <div class="cs-item-title">🏨 트립닷컴 ${cname} 호텔 최저가</div>
              <div class="cs-item-desc">회원 전용 시크릿 특가 · 무료취소 숙소</div>
            </div>
            <span class="cs-item-go">보러가기 ↗</span>
          </a>
          <a class="cross-sell-item" href="${klookAct}" target="_blank" rel="noopener noreferrer">
            <div>
              <div class="cs-item-title">🎟️ 클룩 공항철도·패스·입장권</div>
              <div class="cs-item-desc">현장 대기 없이 QR 즉시 입장 · 묶음 할인</div>
            </div>
            <span class="cs-item-go">보러가기 ↗</span>
          </a>
          <a class="cross-sell-item" href="${mrtTour}" target="_blank" rel="noopener noreferrer">
            <div>
              <div class="cs-item-title">🧭 마이리얼트립 eSIM·한국인 투어</div>
              <div class="cs-item-desc">한국어 고객센터 · 베스트 eSIM & 현지 투어</div>
            </div>
            <span class="cs-item-go">보러가기 ↗</span>
          </a>
        </div>`;
    }

    if (els.adsenseBottom) {
      els.adsenseBottom.outerHTML = `<section id="adsense-bottom">${renderAdSlotHtml("slot_bottom", "하단 배너")}</section>`;
      els.adsenseBottom = document.getElementById("adsense-bottom");
    }
    pushAdSenseUnits();
  }

  function renderAll() {
    if (!state.data) return;
    const countryObj = state.data.countries.find((c) => c.code === state.country);
    const isCN = state.country === "CN";
    els.vpnPill.classList.toggle("highlight-cn", isCN);
    if (els.cnVpnNotice) {
      els.cnVpnNotice.style.display = isCN && state.onlyVpn ? "block" : "none";
    }

    els.daysHint.textContent =
      state.days === 0
        ? "모든 기간의 eSIM 요금제를 한꺼번에 비교합니다"
        : state.includeLonger
        ? `${state.days}일 이상 사용 가능한 모든 상품 중 최저가를 놓치지 않고 탐색합니다`
        : `정확히 ${state.days}일짜리 상품만 필터링합니다`;

    const filtered = getFilteredPlans();
    renderSavings(filtered);

    const cname = countryObj ? `${countryObj.flag} ${countryObj.name}` : state.country;
    els.resultsTitle.textContent = `${cname} · ${daysLabel(state.days)} eSIM 최저가 비교`;
    els.resultsCount.textContent = `총 ${filtered.length.toLocaleString()}개 상품`;

    if (!filtered.length) {
      els.resultsContainer.innerHTML = `<div class="empty-state">
        <h3>조건에 맞는 상품이 없습니다</h3>
        <p>'선택 일수 이상 가성비 상품 포함'을 켜거나 상세 필터를 완화해 보세요.</p>
      </div>`;
      renderCrossSellAndAds(countryObj);
      return;
    }

    if (state.viewMode === "danawa") renderDanawaView(filtered);
    else renderFlatListView(filtered);

    renderCrossSellAndAds(countryObj);
    bindCouponClicks();
  }

  // Event bindings
  els.regionTabs.querySelectorAll(".region-tab").forEach((btn) => {
    btn.addEventListener("click", () => {
      els.regionTabs.querySelectorAll(".region-tab").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      state.region = btn.dataset.region;
      state.countrySearch = "";
      els.countrySearch.value = "";
      renderCountries();
    });
  });

  els.countrySearch.addEventListener("input", (e) => {
    state.countrySearch = e.target.value;
    renderCountries();
  });

  els.durationChips.querySelectorAll(".chip").forEach((btn) => {
    btn.addEventListener("click", () => {
      els.durationChips.querySelectorAll(".chip").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      state.days = parseInt(btn.dataset.days, 10);
      els.customDays.value = state.days || "";
      renderAll();
    });
  });

  els.customDays.addEventListener("input", () => {
    const v = parseInt(els.customDays.value, 10);
    state.days = Number.isFinite(v) && v > 0 ? v : 0;
    els.durationChips.querySelectorAll(".chip").forEach((b) => {
      b.classList.toggle("active", parseInt(b.dataset.days, 10) === state.days);
    });
    renderAll();
  });

  els.toggleIncludeLonger.addEventListener("change", () => {
    state.includeLonger = els.toggleIncludeLonger.checked;
    renderAll();
  });

  els.datatypeChips.querySelectorAll(".chip").forEach((btn) => {
    btn.addEventListener("click", () => {
      els.datatypeChips.querySelectorAll(".chip").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      state.planType = btn.dataset.type;
      state.subTier = "all";
      renderSubTiers();
      renderAll();
    });
  });

  els.chkLocal.addEventListener("change", () => { state.onlyLocal = els.chkLocal.checked; renderAll(); });
  els.chk5g.addEventListener("change", () => { state.only5G = els.chk5g.checked; renderAll(); });
  els.chkVpn.addEventListener("change", () => { state.onlyVpn = els.chkVpn.checked; renderAll(); });
  els.chkKrCs.addEventListener("change", () => { state.onlyKrCs = els.chkKrCs.checked; renderAll(); });
  els.chkTether.addEventListener("change", () => { state.onlyTether = els.chkTether.checked; renderAll(); });
  els.chkDirectSku.addEventListener("change", () => { state.onlyDirectSku = els.chkDirectSku.checked; renderAll(); });

  els.btnSellersAll.addEventListener("click", () => {
    Object.keys(state.data.sellers).forEach((s) => state.selectedSellers.add(s));
    renderSellers();
    renderAll();
  });
  els.btnSellersKr.addEventListener("click", () => {
    state.selectedSellers = new Set(
      Object.entries(state.data.sellers).filter(([, m]) => m.type === "KR" || m.type === "OTA").map(([k]) => k)
    );
    renderSellers();
    renderAll();
  });
  els.btnSellersGlobal.addEventListener("click", () => {
    state.selectedSellers = new Set(
      Object.entries(state.data.sellers).filter(([, m]) => m.type === "GLOBAL").map(([k]) => k)
    );
    renderSellers();
    renderAll();
  });

  document.querySelectorAll(".view-tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      document.querySelectorAll(".view-tab").forEach((t) => t.classList.remove("active"));
      tab.classList.add("active");
      state.viewMode = tab.dataset.view;
      renderAll();
    });
  });

  els.sortSelect.addEventListener("change", () => {
    state.sortBy = els.sortSelect.value;
    renderAll();
  });

  els.btnRefresh.addEventListener("click", async () => {
    els.btnRefresh.disabled = true;
    els.btnRefresh.textContent = "⏳ 실시간 크롤링 중...";
    try {
      const res = await fetch("/api/refresh", { method: "POST" });
      const r = await res.json();
      if (r.ok) {
        showToast(`실시간 재수집 완료! 총 ${r.total_plans.toLocaleString()}개 요금제 갱신 (${r.elapsed_sec}초)`);
        await loadData();
      } else {
        showToast(`재수집 알림: ${r.message}`);
      }
    } catch (e) {
      showToast("재수집 요청 중 오류가 발생했습니다.");
    } finally {
      els.btnRefresh.disabled = false;
      els.btnRefresh.textContent = "🔄 실시간 재수집";
    }
  });

  loadData();
})();
