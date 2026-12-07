// SimMoa Automatic Multi-Language Support (ko / ja / en)
// Auto-detects Japanese/Overseas visitors via URL ?lang=, navigator.language, and /a/ping GeoIP.
window.SIMMOA_I18N = (function () {
  const COUNTRY_NAMES = {
    ja: {
      KR: "韓国(ソウル・釜山・済州)", JP: "日本", CN: "中国本土(VPN不要)", HK: "香港・マカオ", TW: "台湾",
      VN: "ベトナム", TH: "タイ", SG: "シンガポール", PH: "フィリピン", ID: "インドネシア(バリ)",
      MY: "マレーシア", IN: "インド", MN: "モンゴル", KH: "カンボジア",
      EU: "ヨーロッパ周遊(30+ヶ国)", FR: "フランス", IT: "イタリア", CH: "スイス", ES: "スペイン",
      GB: "イギリス", DE: "ドイツ", CZ: "チェコ", AT: "オーストリア", NL: "オランダ",
      PT: "ポルトガル", GR: "ギリシャ", HR: "クロアチア", HU: "ハンガリー", TR: "トルコ",
      US: "アメリカ・ハワイ", CA: "カナダ", MX: "メキシコ", GU: "グアム・サイパン",
      AU: "オーストラリア", NZ: "ニュージーランド", AE: "ドバイ(UAE)", EG: "エジプト",
    },
    en: {
      KR: "South Korea (Seoul·Busan·Jeju)", JP: "Japan", CN: "China (VPN Bypass)", HK: "Hong Kong & Macau", TW: "Taiwan",
      VN: "Vietnam", TH: "Thailand", SG: "Singapore", PH: "Philippines", ID: "Indonesia (Bali)",
      MY: "Malaysia", IN: "India", MN: "Mongolia", KH: "Cambodia",
      EU: "Europe Multi-Country (30+)", FR: "France", IT: "Italy", CH: "Switzerland", ES: "Spain",
      GB: "United Kingdom", DE: "Germany", CZ: "Czech Republic", AT: "Austria", NL: "Netherlands",
      PT: "Portugal", GR: "Greece", HR: "Croatia", HU: "Hungary", TR: "Turkey",
      US: "USA & Hawaii", CA: "Canada", MX: "Mexico", GU: "Guam & Saipan",
      AU: "Australia", NZ: "New Zealand", AE: "Dubai (UAE)", EG: "Egypt",
    },
  };

  const DICT = {
    ja: {
      brandSub: "韓国・海外旅行eSIM 最安値リアルタイム比較 · 完全無制限 vs 速度制限を1秒判別",
      btnCompat: "📱 対応機種チェック",
      btnShare: "🔗 結果をシェア",
      heroKicker: "3秒で最安値比較 · 広告なしで公式15社をリアルタイム集計",
      heroTitle: "韓国・海外旅行eSIM、<span>最安値プラン</span>をリアルタイム比較",
      step1: "<b>1</b> 渡航先を選ぶ (韓国・ソウル・釜山・台湾・欧州など)",
      step2: "<b>2</b> 旅行日数を選ぶ",
      step3: "<b>3</b> <b>🏆 最安値で購入</b>から公式決済へ直行！",
      guideToggleClosed: "プラン3種類の違いを見る ▼",
      guideToggleOpen: "プラン説明を閉じる ▲",
      lblCountry: "① どこへ旅行しますか？ (37ヶ国・都市名検索対応)",
      searchPlaceholder: "都市・国名で検索 (例: 韓国, ソウル, 釜山, 台湾, パリ...)",
      lblDays: "② 旅行日数",
      lblIncludeLonger: "指定日数以上の割安プランも含める",
      lblDataType: "③ データ方式 (完全無制限 vs 毎日高速+低速無制限)",
      typeAll: "すべて",
      typeTrue: "🔥 完全無制限 (速度制限なし)",
      typeDaily: "⚡ 毎日高速+低速無制限",
      typeTotal: "📦 総量プラン (1~30GB+)",
      advToggle: "⚙️ 詳細フィルター (ローカル回線 · 5G · VPN · 販売会社15社)",
      presetLabel: "💡 迷ったらワンクリックおすすめ:",
      presetValue: "🏆 コスパ最強 (毎日1GB+低速)",
      presetUnlim: "🔥 速度制限なし (完全無制限)",
      presetLocal: "⚡ 高速ローカル回線 + 5G",
      presetReset: "↺ リセット",
      topTitle: (c, d) => `⚡ ${c} ${d} · 3秒おすすめ TOP`,
      topSub: "迷わず選べる最安値・人気1位プランを自動ピックアップ",
      buyNow: "最安値で購入 ↗",
      buyGo: "公式サイトへ ↗",
      daysAll: "全期間",
      daysFmt: (d) => (d === 1 ? "1日間" : `${d - 1}泊${d}日 (${d}日)`),
      perDay: (p) => `1日あたり ${p}`,
      badgeValue: "🏆 コスパ1位",
      badgeDaily2: "⚡ 余裕の毎日2GB+",
      badgeUnlim: "🔥 速度制限なし完全無制限",
      reasonValue: "地図・LINE・検索に十分な最安値プラン",
      reasonDaily2: "SNS・写真アップロードも安心の大容量",
      reasonUnlim: "動画・テザリングもストレスなく無制限",
      tabDanawa: "🏆 スペック別最安値比較",
      tabList: "📋 全プラン最安値一覧",
      regionPopular: "🔥 人気TOP",
      regionAll: "🌍 すべて(37)",
      regionAsia: "🌏 アジア",
      regionEu: "🇪🇺 ヨーロッパ",
      regionUs: "🇺🇸 北米・オセアニア",
      regionMe: "🏜️ 中東・その他",
    },
    en: {
      brandSub: "Real-Time Travel eSIM Price Aggregator · 37 Countries · 15 Official Providers",
      btnCompat: "📱 Check Phone eSIM",
      btnShare: "🔗 Copy Link",
      heroKicker: "3-Second Price Comparison · Live Official Prices Updated 4x Daily",
      heroTitle: "Compare <span>Cheapest Travel eSIMs</span> Across 15 Official Providers",
      step1: "<b>1</b> Pick destination (South Korea, Japan, Europe, USA...)",
      step2: "<b>2</b> Choose trip days",
      step3: "<b>3</b> Click <b>🏆 Buy Best Price</b> for direct checkout!",
      guideToggleClosed: "Compare 3 Plan Types ▼",
      guideToggleOpen: "Hide Guide ▲",
      lblCountry: "① Destination (37 Countries · Search by City)",
      searchPlaceholder: "Search city or country (e.g. Seoul, Tokyo, Paris, Hawaii...)",
      lblDays: "② Trip Duration",
      lblIncludeLonger: "Include cheaper longer-validity plans",
      lblDataType: "③ Data Type (True Unlimited vs Daily High-Speed + Throttled)",
      typeAll: "All Plans",
      typeTrue: "🔥 True Unlimited (No Daily Cap)",
      typeDaily: "⚡ Daily High-Speed + Unlimited Slow",
      typeTotal: "📦 Fixed Total Data (1–30GB+)",
      advToggle: "⚙️ Advanced Filters (Local Net · 5G · China VPN · 15 Providers)",
      presetLabel: "💡 One-Click Picks:",
      presetValue: "🏆 Best Value (Daily 1GB)",
      presetUnlim: "🔥 True Unlimited Only",
      presetLocal: "⚡ Local Network + 5G",
      presetReset: "↺ Reset",
      topTitle: (c, d) => `⚡ ${c} ${d} · Instant Top Picks`,
      topSub: "Top verified lowest-price plans for your trip",
      buyNow: "Buy Best Price ↗",
      buyGo: "View Deal ↗",
      daysAll: "All Days",
      daysFmt: (d) => `${d} Days`,
      perDay: (p) => `${p}/day`,
      badgeValue: "🏆 Best Value #1",
      badgeDaily2: "⚡ Generous 2GB+/Day",
      badgeUnlim: "🔥 True Unlimited #1",
      reasonValue: "Cheapest verified plan for maps, messaging & browsing",
      reasonDaily2: "Great for Instagram, photo uploads & navigation",
      reasonUnlim: "No daily cap — stream video & use hotspot freely",
      tabDanawa: "🏆 Compare by Spec",
      tabList: "📋 All Plans (Cheapest)",
      regionPopular: "🔥 Popular",
      regionAll: "🌍 All (37)",
      regionAsia: "🌏 Asia",
      regionEu: "🇪🇺 Europe",
      regionUs: "🇺🇸 Americas & Oceania",
      regionMe: "🏜️ Middle East",
    },
  };

  function detectInitialLang() {
    const p = new URLSearchParams(location.search).get("lang");
    if (p && ["ko", "ja", "en"].includes(p)) return p;
    try {
      const saved = localStorage.getItem("simmoa_lang");
      if (saved && ["ko", "ja", "en"].includes(saved)) return saved;
    } catch (_) {}
    const nav = (navigator.language || "ko").toLowerCase();
    if (nav.startsWith("ja")) return "ja";
    if (nav.startsWith("ko")) return "ko";
    return "en";
  }

  let currentLang = detectInitialLang();

  function setLang(lang, persist = true) {
    if (!["ko", "ja", "en"].includes(lang)) return;
    currentLang = lang;
    document.documentElement.lang = lang;
    if (persist) {
      try { localStorage.setItem("simmoa_lang", lang); } catch (_) {}
    }
    applyStaticDOM();
    document.querySelectorAll(".lang-btn").forEach((b) => {
      b.classList.toggle("active", b.dataset.lang === lang);
    });
  }

  function applyStaticDOM() {
    if (currentLang === "ko") return; // Default HTML is Korean
    const t = DICT[currentLang];
    if (!t) return;
    const setTxt = (sel, val) => { const el = document.querySelector(sel); if (el) el.textContent = val; };
    const setHtml = (sel, val) => { const el = document.querySelector(sel); if (el) el.innerHTML = val; };

    setTxt(".brand-sub", t.brandSub);
    setTxt("#btn-compat", t.btnCompat);
    setTxt("#btn-share", t.btnShare);
    setTxt(".hero-kicker", t.heroKicker);
    setHtml(".hero-title", t.heroTitle);
    const steps = document.querySelectorAll(".hero-steps .step-pill");
    if (steps[0]) steps[0].innerHTML = t.step1;
    if (steps[1]) steps[1].innerHTML = t.step2;
    if (steps[2]) steps[2].innerHTML = t.step3;
    setTxt("#btn-toggle-guide", t.guideToggleClosed);

    const fls = document.querySelectorAll(".filter-label");
    if (fls[0]) fls[0].textContent = t.lblCountry;
    if (fls[1]) fls[1].textContent = t.lblDays;
    if (fls[2]) fls[2].textContent = t.lblDataType;
    const cs = document.getElementById("country-search");
    if (cs) cs.placeholder = t.searchPlaceholder;
    const il = document.querySelector(".inline-toggle span");
    if (il) il.textContent = t.lblIncludeLonger;

    const dtBtns = document.querySelectorAll("#datatype-chips .chip");
    if (dtBtns[0]) dtBtns[0].textContent = t.typeAll;
    if (dtBtns[1]) dtBtns[1].textContent = t.typeTrue;
    if (dtBtns[2]) dtBtns[2].textContent = t.typeDaily;
    if (dtBtns[3]) dtBtns[3].textContent = t.typeTotal;

    const advSpan = document.querySelector("#btn-toggle-adv span");
    if (advSpan) advSpan.textContent = t.advToggle;
    setTxt(".preset-label", t.presetLabel);
    setTxt("#preset-value", t.presetValue);
    setTxt("#preset-unlimited", t.presetUnlim);
    setTxt("#preset-local5g", t.presetLocal);
    setTxt("#preset-reset", t.presetReset);

    const rTabs = document.querySelectorAll("#region-tabs .region-tab");
    if (rTabs[0]) rTabs[0].textContent = t.regionPopular;
    if (rTabs[1]) rTabs[1].textContent = t.regionAll;
    if (rTabs[2]) rTabs[2].textContent = t.regionAsia;
    if (rTabs[3]) rTabs[3].textContent = t.regionEu;
    if (rTabs[4]) rTabs[4].textContent = t.regionUs;
    if (rTabs[5]) rTabs[5].textContent = t.regionMe;

    const vTabs = document.querySelectorAll(".view-tab");
    if (vTabs[0]) vTabs[0].textContent = t.tabDanawa;
    if (vTabs[1]) vTabs[1].textContent = t.tabList;
  }

  function countryName(c) {
    if (!c) return "";
    if (currentLang === "ko") return c.name;
    return (COUNTRY_NAMES[currentLang] && COUNTRY_NAMES[currentLang][c.code]) || c.name;
  }

  function formatPrice(krw, fx) {
    if (currentLang === "ja") {
      const jpyRate = (fx && fx.jpy_krw) || 8.3;
      const jpy = Math.max(10, Math.round(krw / jpyRate));
      return `¥${jpy.toLocaleString("ja-JP")}`;
    }
    if (currentLang === "en") {
      const usdRate = (fx && fx.usd_krw) || 1330;
      const usd = (krw / usdRate).toFixed(2);
      return `$${usd}`;
    }
    return `${Math.round(krw).toLocaleString("ko-KR")}원`;
  }

  // Also check Cloudflare GeoIP (/a/ping) when no explicit lang preference is saved
  async function refineByGeoIP(onAutoSwitch) {
    const p = new URLSearchParams(location.search).get("lang");
    let saved = null;
    try { saved = localStorage.getItem("simmoa_lang"); } catch (_) {}
    if (p || saved) return;
    try {
      const r = await fetch("/a/ping", { cache: "no-store" });
      if (!r.ok) return;
      const g = await r.json();
      const cc = (g.country || "").toUpperCase();
      let target = currentLang;
      if (cc === "JP") target = "ja";
      else if (cc === "KR") target = "ko";
      else if (cc && cc !== "XX") target = "en";
      if (target !== currentLang) {
        setLang(target, false);
        if (onAutoSwitch) onAutoSwitch(target, cc);
      }
    } catch (_) {}
  }

  return {
    get lang() { return currentLang; },
    dict: () => DICT[currentLang] || null,
    setLang,
    applyStaticDOM,
    countryName,
    formatPrice,
    refineByGeoIP,
  };
})();
