(() => {
  // 150+ popular Korean travel cities & aliases -> country code(s)
  const CITY_ALIASES = {
    KR: ["한국", "서울", "부산", "제주", "인천", "명동", "홍대", "강남", "경주", "韓国", "ソウル", "釜山", "済州", "seoul", "busan", "jeju", "korea", "south korea"],
    JP: ["도쿄", "오사카", "후쿠오카", "삿포로", "오키나와", "교토", "나고야", "고베", "나라", "유후인", "벳푸", "나가사키", "다카마쓰", "마쓰야마", "히로시마", "센다이", "니가타", "가나자와", "하코네", "시즈오카", "구마모토", "가고시마", "미야코지마", "이시가키", "tokyo", "osaka", "fukuoka", "sapporo", "okinawa", "kyoto"],
    CN: ["심천", "선전", "상하이", "상해", "베이징", "북경", "칭다오", "청도", "광저우", "장가계", "시안", "서안", "충칭", "청두", "항저우", "항주", "난징", "하얼빈", "다롄", "대련", "샤먼", "쿤밍", "하이난", "싼야", "웨이하이", "옌타이", "쑤저우", "shenzhen", "shanghai", "beijing", "qingdao", "guangzhou"],
    HK: ["홍콩", "마카오", "침사추이", "센트럴", "코즈웨이베이", "란타우", "타이파", "hongkong", "macau"],
    TW: ["타이베이", "타이페이", "가오슝", "타이중", "지우펀", "단수이", "화련", "컨딩", "타이난", "taipei", "kaohsiung"],
    VN: ["다낭", "나트랑", "냐짱", "푸꾸옥", "하노이", "호치민", "달랏", "사파", "호이안", "무이네", "하이퐁", "하롱베이", "danang", "nhatrang", "phuquoc", "hanoi", "hochiminh"],
    TH: ["방콕", "치앙마이", "푸켓", "파타야", "끄라비", "코사무이", "후아힌", "치앙라이", "아유타야", "bangkok", "chiangmai", "phuket", "pattaya"],
    SG: ["싱가포르", "싱가폴", "센토사", "마리나베이", "창이", "singapore"],
    PH: ["세부", "보홀", "보라카이", "마닐라", "클락", "팔라완", "엘니도", "수빅", "cebu", "bohol", "boracay", "manila"],
    ID: ["발리", "우붓", "스미냑", "꾸따", "짱구", "자카르타", "롬복", "누사페니다", "족자카르타", "bali", "ubud", "jakarta"],
    MY: ["코타키나발루", "쿠알라룸푸르", "페낭", "랑카위", "조호르바루", "말라카", "kotakinabalu", "kualalumpur"],
    IN: ["뉴델리", "델리", "뭄바이", "벵갈루루", "아그라", "자이푸르", "고아", "바라나시", "delhi", "mumbai"],
    MN: ["울란바토르", "테를지", "고비사막", "홉스골", "ulaanbaatar"],
    KH: ["씨엠립", "시엠립", "앙코르와트", "프놈펜", "siemreap"],
    EU: ["유럽", "서유럽", "동유럽", "북유럽", "솅겐", "파리", "로마", "취리히", "인터라켄", "바르셀로나", "마드리드", "런던", "프라하", "빈", "비엔나", "부다페스트", "베를린", "뮌헨", "프랑크푸르트", "암스테르담", "리스본", "포르투", "아테네", "산토리니", "두브로브니크", "밀라노", "피렌체", "베네치아", "베니스", "니스", "잘츠부르크", "할슈타트", "europe"],
    FR: ["파리", "니스", "리옹", "마르세유", "스트라스부르", "몽생미셸", "보르도", "칸", "샤모니", "paris", "nice"],
    IT: ["로마", "밀라노", "피렌체", "베네치아", "베니스", "나폴리", "포지타노", "아말피", "돌로미티", "시칠리아", "볼로냐", "베로나", "rome", "milan", "florence", "venice"],
    CH: ["취리히", "인터라켄", "그린델발트", "융프라우", "루체른", "체르마트", "제네바", "베른", "바젤", "몽트뢰", "zurich", "interlaken", "luzern"],
    ES: ["바르셀로나", "마드리드", "세비야", "그라나다", "발렌시아", "말라가", "마요르카", "이비자", "톨레도", "산세바스티안", "barcelona", "madrid", "seville"],
    GB: ["런던", "에든버러", "맨체스터", "리버풀", "옥스퍼드", "케임브리지", "브라이튼", "글래스고", "london", "edinburgh"],
    DE: ["베를린", "뮌헨", "프랑크푸르트", "함부르크", "쾰른", "하이델베르크", "드레스덴", "뉘른베르크", "berlin", "munich", "frankfurt"],
    CZ: ["프라하", "체스키크룸로프", "브르노", "카를로비바리", "prague"],
    AT: ["빈", "비엔나", "잘츠부르크", "할슈타트", "인스브루크", "vienna", "salzburg", "hallstatt"],
    NL: ["암스테르담", "로테르담", "헤이그", "잔세스칸스", "amsterdam"],
    PT: ["리스본", "포르투", "신트라", "파루", "lisbon", "porto"],
    GR: ["아테네", "산토리니", "미코노스", "크레타", "자킨토스", "athens", "santorini"],
    HR: ["두브로브니크", "스플리트", "자그레브", "플리트비체", "자다르", "dubrovnik", "split"],
    HU: ["부다페스트", "budapest"],
    TR: ["이스탄불", "카파도키아", "안탈리아", "파묵칼레", "이즈미르", "페티예", "터키", "istanbul", "cappadocia"],
    US: ["뉴욕", "맨해튼", "로스앤젤레스", "la", "샌프란시스코", "하와이", "호놀룰루", "와이키키", "마우이", "라스베가스", "라스베이거스", "시애틀", "시카고", "보스턴", "워싱턴", "샌디에이고", "올랜도", "마이애미", "애틀랜타", "댈러스", "오스틴", "그랜드캐년", "요세미티", "newyork", "hawaii", "lasvegas", "sanfrancisco"],
    CA: ["밴쿠버", "토론토", "밴프", "캘거리", "퀘벡", "몬트리올", "오타와", "옐로나이프", "나이아가라", "vancouver", "toronto", "banff"],
    MX: ["칸쿤", "멕시코시티", "과나후아토", "플라야델카르멘", "cancun", "mexico"],
    GU: ["괌", "사이판", "투몬", "티니안", "guam", "saipan"],
    AU: ["시드니", "멜버른", "멜번", "브리즈번", "골드코스트", "케언즈", "퍼스", "애들레이드", "울룰루", "sydney", "melbourne", "brisbane"],
    NZ: ["오클랜드", "퀸스타운", "크라이스트처치", "로토루아", "밀포드사운드", "테카포", "auckland", "queenstown"],
    AE: ["두바이", "아부다비", "샤르자", "dubai", "abudhabi"],
    EG: ["카이로", "룩소르", "아스완", "다합", "후르가다", "피라미드", "cairo", "dahab"],
  };

  const SPEC_PLAIN_DESC = {
    true_unlimited: "하루 사용량 제한 없이 여행 내내 고속 무제한 (영상·인스타·핫스팟 자유롭게 사용)",
    daily_500mb: "매일 500MB 고속 → 소진 후 저속 무제한 (카톡·간단한 지도 검색용 초절약)",
    daily_1gb: "매일 1GB 고속 → 소진 후 저속 무제한 (지도·카톡·웹검색 등 일반 여행 가성비 1등)",
    daily_2gb: "매일 2GB 고속 → 소진 후 저속 무제한 (인스타·사진 전송·지도 넉넉하게 사용)",
    daily_3gb: "매일 3GB 고속 → 소진 후 저속 무제한 (숏폼·영상통화 포함 넉넉한 고속)",
    daily_5gb: "매일 5GB 이상 고속 → 소진 후 저속 무제한 (사실상 무제한급 대용량)",
    total_1gb: "전체 기간 총 1GB 정액 (비상용·짧은 경유)",
    total_3gb: "전체 기간 총 2~3GB 정액 (2~4일 가벼운 여행·숙소 와이파이 위주)",
    total_5gb: "전체 기간 총 5GB 정액 (3~7일 일반 여행 적정 용량)",
    total_10gb: "전체 기간 총 10GB 정액 (5~15일 넉넉한 정액 용량)",
    total_20gb: "전체 기간 총 15~20GB 정액 (장기 여행·유럽 배낭여행 인기)",
    total_30gb_plus: "전체 기간 총 30GB 이상 초대용량 정액",
  };

  const state = {
    data: null,
    wizStep: 0,
    wizRegion: "popular",
    wizSearch: "",
    region: "popular",
    country: "JP",
    countrySearch: "",
    days: 5,
    includeLonger: true,
    planType: "all",
    selectedPlanTypes: new Set(),
    subTier: "all",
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
    guideOpen: false,
    advOpen: false,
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
    btnCompat: document.getElementById("btn-compat"),
    btnShare: document.getElementById("btn-share"),
    btnToggleGuide: document.getElementById("btn-toggle-guide"),
    planExplainGrid: document.getElementById("plan-explain-grid"),
    compatModal: document.getElementById("compat-modal"),
    btnCloseCompat: document.getElementById("btn-close-compat"),
    regionTabs: document.getElementById("region-tabs"),
    countrySearch: document.getElementById("country-search"),
    searchClear: document.getElementById("search-clear"),
    searchMatchHint: document.getElementById("search-match-hint"),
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
    presetValue: document.getElementById("preset-value"),
    presetUnlimited: document.getElementById("preset-unlimited"),
    presetLocal5g: document.getElementById("preset-local5g"),
    presetReset: document.getElementById("preset-reset"),
    savingsHeadline: document.getElementById("savings-headline"),
    savingsSub: document.getElementById("savings-sub"),
    savingsCards: document.getElementById("savings-cards"),
    resultsTitle: document.getElementById("results-title"),
    resultsCount: document.getElementById("results-count"),
    sortSelect: document.getElementById("sort-select"),
    resultsContainer: document.getElementById("results-container"),
    topPicksSection: document.getElementById("top-picks-section"),
    mobileStickyBar: document.getElementById("mobile-sticky-bar"),
    btnToggleAdv: document.getElementById("btn-toggle-adv"),
    advFilterBody: document.getElementById("adv-filter-body"),
    advActiveBadge: document.getElementById("adv-active-badge"),
    advChevron: document.getElementById("adv-chevron"),
    otaDirectCard: document.getElementById("ota-direct-card"),
    crossSellCard: document.getElementById("cross-sell-card"),
    adsenseBottom: document.getElementById("adsense-bottom"),
    footerFx: document.getElementById("footer-fx"),
    toast: document.getElementById("toast"),
    // Wizard elements
    brandHome: document.getElementById("brand-home"),
    wizardShell: document.getElementById("wizard-shell"),
    resultsShell: document.getElementById("results-shell"),
    wizStep0: document.getElementById("wiz-step-0"),
    wizStep1: document.getElementById("wiz-step-1"),
    wizStep2: document.getElementById("wiz-step-2"),
    wizStep3: document.getElementById("wiz-step-3"),
    btnWizStart: document.getElementById("btn-wiz-start"),
    btnWizSkip: document.getElementById("btn-wiz-skip"),
    wizCountrySearch: document.getElementById("wiz-country-search"),
    wizRegionTabs: document.getElementById("wiz-region-tabs"),
    wizCountryGrid: document.getElementById("wiz-country-grid"),
    wizS2Crumbs: document.getElementById("wiz-s2-crumbs"),
    wizDaysGrid: document.getElementById("wiz-days-grid"),
    wizCustomDaysInput: document.getElementById("wiz-custom-days-input"),
    btnWizCustomDays: document.getElementById("btn-wiz-custom-days"),
    wizS3Crumbs: document.getElementById("wiz-s3-crumbs"),
    wizTypeGrid: document.getElementById("wiz-type-grid"),
    btnWizFinish: document.getElementById("btn-wiz-finish"),
    wizSummaryChips: document.getElementById("wiz-summary-chips"),
    btnQuickKrOnly: document.getElementById("btn-quick-kr-only"),
    btnWizRestart: document.getElementById("btn-wiz-restart"),
  };

  const I18N = window.SIMMOA_I18N;
  const escHtml = (s) =>
    String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const fmtKRW = (n) => {
    if (I18N && I18N.lang !== "ko") {
      return I18N.formatPrice(n, state.data);
    }
    return `${Math.round(n).toLocaleString("ko-KR")}원`;
  };

  function showToast(msg) {
    els.toast.textContent = msg;
    els.toast.classList.add("show");
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => els.toast.classList.remove("show"), 2400);
  }

  function daysLabel(d) {
    if (I18N && I18N.lang !== "ko") {
      const t = I18N.dict();
      return !d ? t.daysAll : t.daysFmt(d);
    }
    if (!d) return "전체 기간";
    if (d === 1) return "당일(1일)";
    return `${d - 1}박${d}일 (${d}일)`;
  }

  function syncUrl() {
    try {
      const url = new URL(window.location.href);
      url.searchParams.set("country", state.country);
      if (state.days > 0) url.searchParams.set("days", String(state.days));
      else url.searchParams.delete("days");
      window.history.replaceState({}, "", url.toString());
    } catch (_) {}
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
    if (ad.enabled && ad.client_id && !ad.client_id.includes("XXXX")) {
      return "";
    }
    return `<div class="adsense-slot">
      <span class="ad-label">GOOGLE ADSENSE SLOT · ${label}</span>
      <div class="ad-placeholder-text">Google AdSense 승인 후 자동 광고가 노출됩니다</div>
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

  async function selectCountry(nextCode) {
    state.country = nextCode;
    state.expandedGroups.clear();
    const t = I18N && I18N.lang !== "ko" ? I18N.dict() : null;

    if (nextCode === "CN") {
      state.onlyVpn = true;
      els.chkVpn.checked = true;
      showToast(t ? t.toastCnVpn : "🇨🇳 중국은 카톡·구글 접속을 위해 'VPN 우회'가 기본 체크되었습니다.");
    } else {
      state.onlyVpn = false;
      els.chkVpn.checked = false;
    }

    state.data.plans = await fetchCountryPlans(nextCode);
    syncUrl();
    renderCountries();
    renderSellers();
    renderAll();
  }

  function isSellerVisibleForLang(name, meta) {
    const lang = I18N ? I18N.lang : "ko";
    const sType = (meta && meta.type) || "GLOBAL";
    if (lang === "ja") return sType !== "KR";
    if (lang === "en") return sType !== "KR" && sType !== "JP";
    return sType !== "JP";
  }

  function resetSelectedSellersForLang() {
    if (!state.data || !state.data.sellers) return;
    state.selectedSellers = new Set(
      Object.entries(state.data.sellers)
        .filter(([name, meta]) => isSellerVisibleForLang(name, meta))
        .map(([name]) => name)
    );
  }

  function updateLiveStatusText() {
    if (!state.data) return;
    const meta = state.data;
    const countryCnt = Object.keys(meta.country_counts || {}).length;
    const t = I18N && I18N.lang !== "ko" ? I18N.dict() : null;
    if (t) {
      els.liveStatusText.textContent = t.liveStatus(
        meta.updated_at.slice(11, 16),
        countryCnt,
        meta.total_plans,
        meta.jpy_krw || 8.3
      );
    } else {
      els.liveStatusText.textContent =
        `실시간 수집 (${meta.updated_at.slice(11, 16)}) · ${countryCnt}개국 ${meta.total_plans.toLocaleString()}개 · 1 USD = ${meta.usd_krw.toLocaleString()}원`;
    }
    const fxEl = document.getElementById("footer-fx");
    if (fxEl) fxEl.textContent = meta.usd_krw.toLocaleString();
  }

  async function loadData() {
    countryCache.clear();
    const res = await fetch(`./data/meta.json?t=${Date.now()}`);
    const meta = await res.json();
    if (window.location.hostname !== "127.0.0.1" && window.location.hostname !== "localhost") {
      if (els.btnRefresh) els.btnRefresh.style.display = "none";
    }
    state.data = { ...meta, plans: [] };
    initAdSenseScript(meta.adsense);

    const params = new URLSearchParams(window.location.search);
    if (I18N) {
      I18N.setLang(I18N.lang, false);
    }
    const pCountry = (params.get("country") || "").toUpperCase();
    if (pCountry && meta.countries.some((c) => c.code === pCountry)) {
      state.country = pCountry;
      if (pCountry === "CN") {
        state.onlyVpn = true;
        els.chkVpn.checked = true;
      }
    } else if (I18N && I18N.lang !== "ko" && meta.countries.some((c) => c.code === "KR")) {
      state.country = "KR";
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
      resetSelectedSellersForLang();
    }
    updateLiveStatusText();

    state.data.plans = await fetchCountryPlans(state.country);
    renderCountries();
    renderSubTiers();
    renderSellers();
    renderWizardCountryGrid();
    renderWizardDaysGrid();
    syncWizardTypeCards();

    if (pCountry) {
      goWizardStep(4);
    } else {
      goWizardStep(0);
    }

    if (I18N) {
      I18N.refineByGeoIP((newLang) => {
        resetSelectedSellersForLang();
        updateLiveStatusText();
        renderSubTiers();
        renderSellers();
        renderWizardCountryGrid();
        renderWizardDaysGrid();
        syncWizardTypeCards();
        if (!pCountry && newLang !== "ko" && state.country !== "KR" && meta.countries.some((c) => c.code === "KR")) {
          state.country = "KR";
          fetchCountryPlans("KR").then((pl) => {
            state.data.plans = pl;
            if (state.wizStep === 4) renderAll();
          });
        } else if (state.wizStep === 4) {
          renderCountries();
          renderAll();
        }
      });
    }
  }

  function findMatchedCities(code, q) {
    if (!q) return [];
    const list = CITY_ALIASES[code] || [];
    return list.filter((city) => city.toLowerCase().includes(q));
  }

  function renderCountries() {
    if (!state.data) return;
    const q = state.countrySearch.trim().toLowerCase();
    els.searchClear.style.display = q ? "inline-flex" : "none";
    const counts = state.data.country_counts || {};

    const t = I18N && I18N.lang !== "ko" ? I18N.dict() : null;
    let matchedByCity = [];
    const list = state.data.countries.filter((c) => {
      if (q) {
        const localName = I18N ? I18N.countryName(c).toLowerCase() : c.name.toLowerCase();
        const directMatch =
          c.name.toLowerCase().includes(q) ||
          localName.includes(q) ||
          c.code.toLowerCase().includes(q) ||
          c.region.toLowerCase().includes(q);
        const cities = findMatchedCities(c.code, q);
        if (cities.length > 0 && !directMatch) matchedByCity.push({ country: c, city: cities[0] });
        return directMatch || cities.length > 0;
      }
      if (state.region === "all") return true;
      if (state.region === "popular") return Boolean(c.popular) || c.code === state.country;
      return c.region === state.region || c.code === state.country;
    });

    if (q && matchedByCity.length > 0) {
      const m0 = matchedByCity[0];
      const m0Name = escHtml(I18N ? I18N.countryName(m0.country) : m0.country.name);
      const safeQ = escHtml(state.countrySearch);
      els.searchMatchHint.style.display = "block";
      els.searchMatchHint.innerHTML = t
        ? t.searchMatch(safeQ, m0.country.flag, m0Name)
        : `🔎 '<strong>${safeQ}</strong>' 검색 결과 → <strong>${m0.country.flag} ${m0Name}</strong> eSIM을 찾으시나요? (아래 클릭 또는 Enter 키로 바로 선택!)`;
    } else if (q && list.length === 0) {
      els.searchMatchHint.style.display = "block";
      els.searchMatchHint.textContent = t
        ? t.searchEmpty(state.countrySearch)
        : `'${state.countrySearch}'에 해당하는 국가를 찾지 못했습니다. (예: 오사카, 심천, 다낭, 파리, 하와이 등으로 검색해 보세요)`;
    } else {
      els.searchMatchHint.style.display = "none";
    }

    els.countryChips.innerHTML = list
      .map((c) => {
        const cnt = counts[c.code] || 0;
        const active = c.code === state.country ? "active" : "";
        const cities = q ? findMatchedCities(c.code, q) : [];
        const cityTag = cities.length && !c.name.toLowerCase().includes(q)
          ? `<span class="city-badge">${cities[0]}</span>`
          : "";
        const dispName = I18N ? I18N.countryName(c) : c.name;
        return `<button class="country-chip ${active}" data-code="${c.code}">
          <span>${c.flag} ${dispName}</span>
          ${cityTag}
          <span class="cnt">${cnt}</span>
        </button>`;
      })
      .join("");

    els.countryChips.querySelectorAll(".country-chip").forEach((btn) => {
      btn.addEventListener("click", () => selectCountry(btn.dataset.code));
    });
  }

  function renderSubTiers() {
    const tiers = (I18N && I18N.subTiers(state.planType)) || SUBTIERS[state.planType];
    if (!tiers) {
      els.subtierRow.style.display = "none";
      state.subTier = "all";
      return;
    }
    const t = I18N && I18N.lang !== "ko" ? I18N.dict() : null;
    const label = t
      ? (state.planType === "daily_qos" ? t.subtierDailyLabel : t.subtierTotalLabel)
      : (state.planType === "daily_qos" ? "일일 고속 용량 세부 선택:" : "총량 세부 선택:");
    els.subtierRow.style.display = "flex";
    els.subtierRow.innerHTML =
      `<span class="subtier-label">${label}</span>` +
      tiers
        .map(
          (tier) =>
            `<button class="subtier-chip ${state.subTier === tier.key ? "active" : ""}" data-tier="${tier.key}">${tier.label}</button>`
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
      .filter(([name, meta]) => isSellerVisibleForLang(name, meta))
      .map(([name, meta]) => {
        const checked = state.selectedSellers.has(name) ? "checked" : "";
        const cnt = bySeller[name] || 0;
        const dispName = I18N ? I18N.sellerName(name) : name;
        const dispBadge = I18N ? I18N.sellerBadge(meta) : meta.badge;
        return `<label class="seller-check">
          <input type="checkbox" data-seller="${name}" ${checked} />
          <span class="seller-dot" style="background:${meta.color}"></span>
          <span>${dispName}</span>
          <span class="seller-tag">${dispBadge} · ${cnt}</span>
        </label>`;
      })
      .join("");
    if (els.btnSellersKr && I18N && I18N.lang === "en") {
      els.btnSellersKr.style.display = "none";
    }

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
      const sMeta = state.data.sellers && state.data.sellers[p.seller];
      if (!isSellerVisibleForLang(p.seller, sMeta)) return false;
      if (!state.selectedSellers.has(p.seller)) return false;

      if (d > 0) {
        if (state.includeLonger) {
          if (p.days < d) return false;
          if (d <= 7 && p.days > 30) return false;
        } else {
          if (p.days !== d) return false;
        }
      }

      if (state.selectedPlanTypes.size > 0 && state.selectedPlanTypes.size < 3) {
        if (!state.selectedPlanTypes.has(p.plan_type)) return false;
      } else if (state.planType !== "all" && p.plan_type !== state.planType) {
        return false;
      }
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
    const t = I18N && I18N.lang !== "ko" ? I18N.dict() : null;
    const countryObj = state.data.countries.find((c) => c.code === state.country);
    const dispCname = countryObj ? (I18N ? I18N.countryName(countryObj) : countryObj.name) : state.country;
    const cname = countryObj ? `${countryObj.flag} ${dispCname}` : state.country;
    if (!filtered.length) {
      els.savingsHeadline.innerHTML = t
        ? `${cname}: ${t.emptyTitle}`
        : `${cname} 조건에 맞는 eSIM 상품이 없습니다`;
      els.savingsSub.textContent = t
        ? t.emptyDesc
        : "필터를 조금 완화하거나 아래 '필터 초기화'를 눌러보세요.";
      els.savingsCards.innerHTML = "";
      return;
    }

    const cheapest = [...filtered].sort((a, b) => a.price_krw - b.price_krw)[0];
    const refPlans = I18N
      ? I18N.roamingRefs(state.days || cheapest.days || 5, state.data)
      : [
          { name: "SKT baro 6GB", priceKrw: 39000 },
          { name: "KT 함께ON 4GB", priceKrw: 33000 },
          { name: "LGU+ 로밍패스 3GB", priceKrw: 29000 },
        ];
    const topRef = refPlans[0];
    const topSave = Math.max(0, topRef.priceKrw - cheapest.price_krw);
    const topPct = Math.round((topSave / topRef.priceKrw) * 100);
    const bestSeller = I18N ? I18N.sellerName(cheapest.seller) : cheapest.seller;

    if (I18N && I18N.lang === "ja") {
      els.savingsHeadline.innerHTML =
        `${cname} ${daysLabel(state.days)} 最安値 <span class="money-accent">${fmtKRW(cheapest.price_krw)}</span> (${bestSeller})`;
      els.savingsSub.textContent =
        `${topRef.name}(${fmtKRW(topRef.priceKrw)})と比べて最大 ${fmtKRW(topSave)} (${topPct}%) お得 · リアルタイム比較 ${filtered.length}プラン中の最安値`;
    } else if (I18N && I18N.lang === "en") {
      els.savingsHeadline.innerHTML =
        `${cname} ${daysLabel(state.days)} Best Price <span class="money-accent">${fmtKRW(cheapest.price_krw)}</span> (${bestSeller})`;
      els.savingsSub.textContent =
        `Save up to ${fmtKRW(topSave)} (${topPct}%) vs ${topRef.name} (${fmtKRW(topRef.priceKrw)}) · Cheapest of ${filtered.length} live plans`;
    } else {
      els.savingsHeadline.innerHTML =
        `${cname} ${daysLabel(state.days)} 심모아 최저가 <span class="money-accent">${fmtKRW(cheapest.price_krw)}</span> (${cheapest.seller})`;
      els.savingsSub.textContent =
        `SKT baro 6GB(39,000원) 대비 최대 ${fmtKRW(topSave)} (${topPct}%) 절약 · 지금 비교된 ${filtered.length}개 실시간 상품 중 최저가`;
    }

    els.savingsCards.innerHTML = refPlans
      .map((r) => {
        const diff = r.priceKrw - cheapest.price_krw;
        const pct = Math.max(0, Math.round((diff / r.priceKrw) * 100));
        let saveTxt;
        if (I18N && I18N.lang === "ja") {
          saveTxt = diff > 0 ? `▼ ${fmtKRW(diff)} (${pct}% お得)` : "ローミングと同等";
        } else if (I18N && I18N.lang === "en") {
          saveTxt = diff > 0 ? `▼ Save ${fmtKRW(diff)} (${pct}%)` : "Similar to roaming";
        } else {
          saveTxt = diff > 0 ? `▼ ${fmtKRW(diff)} (${pct}% 절약)` : "로밍과 유사";
        }
        return `<div class="roam-mini-card">
          <div class="roam-mini-name">${r.name}</div>
          <div class="roam-mini-price">${fmtKRW(r.priceKrw)}</div>
          <div class="roam-mini-save">${saveTxt}</div>
        </div>`;
      })
      .join("");
  }

  function renderOfferRow(p, idx, isLowest) {
    const t = I18N && I18N.lang !== "ko" ? I18N.dict() : null;
    const countryObj = state.data.countries.find((c) => c.code === p.country);
    const meta = state.data.sellers[p.seller] || { color: "#475569", badge: "" };
    const dispSeller = I18N ? I18N.sellerName(p.seller) : p.seller;
    const dispBadge = I18N ? I18N.sellerBadge(meta) : meta.badge;
    const extraDays = state.days > 0 && p.days > state.days ? p.days - state.days : 0;
    const rawUsdNote = !t && p.currency_src === "USD" ? ` ($${p.raw_price})` : "";
    const perGbNote = p.plan_type === "true_unlimited"
      ? (t ? t.noThrottle : " · 속도제한 X")
      : (p.price_per_gb ? (t ? t.perGb(fmtKRW(p.price_per_gb)) : ` · GB당 ${fmtKRW(p.price_per_gb)}`) : "");

    const qosText = I18N ? I18N.qosNote(p) : p.qos_note;
    const carrierText = I18N ? I18N.cleanCarrier(p.carrier) : p.carrier;

    const tags = [];
    if (p.plan_type === "true_unlimited") {
      tags.push(`<span class="mini-tag qos-true">${t ? t.tagTrueUnlim : "🔥 찐 무제한 (속도제한 X)"}</span>`);
    } else if (p.plan_type === "daily_qos") {
      tags.push(`<span class="mini-tag qos-limit">⚡ ${qosText}</span>`);
    } else {
      tags.push(`<span class="mini-tag">📦 ${qosText}</span>`);
    }
    tags.push(`<span class="mini-tag">${t ? t.daysShort(p.days) : `${p.days}일`}</span>`);
    if (extraDays > 0) tags.push(`<span class="mini-tag extra-days">${t ? t.extraDays(extraDays) : `여유 +${extraDays}일`}</span>`);
    if (carrierText) tags.push(`<span class="mini-tag">📡 ${carrierText}</span>`);
    if (p.is_local_net) tags.push(`<span class="mini-tag local">${t ? t.tagLocal : "⚡ 로컬 직망"}</span>`);
    if (p.is_5g) tags.push(`<span class="mini-tag">5G</span>`);
    if (p.china_vpn_bypass) tags.push(`<span class="mini-tag vpn">${t ? t.tagVpn : "🔓 중국 VPN 우회"}</span>`);
    if (p.korean_cs && (!I18N || I18N.lang === "ko")) tags.push(`<span class="mini-tag">🇰🇷 한국어 CS</span>`);
    if (p.direct_sku) tags.push(`<span class="mini-tag vpn">${t ? t.tagDirectSku : "🎯 옵션 자동선택 직결제"}</span>`);
    if (p.coupon_code) {
      tags.push(
        `<span class="mini-tag coupon" data-coupon="${p.coupon_code}" title="${t ? t.couponTitle : "클릭해서 할인코드 복사"}">${t ? t.tagCoupon(p.coupon_code) : `🎟️ 코드 ${p.coupon_code}`}</span>`
      );
    }

    const origHtml =
      p.discount_pct > 0
        ? `<div><span class="price-orig">${fmtKRW(p.original_price_krw)}</span><span class="price-disc">-${p.discount_pct}%</span></div>`
        : "";

    const dispTitle = I18N ? I18N.planTitle(p, countryObj) : p.title;
    const rankTxt = isLowest ? (t ? t.rankBest : "🏆 최저가") : (t ? t.rankN(idx + 1) : `${idx + 1}위`);
    const perDayTxt = t ? t.perDay(fmtKRW(p.price_per_day)) : `1일 ${fmtKRW(p.price_per_day)}`;
    const ctaTxt = isLowest ? (t ? t.buyNow : "최저가 구매 ↗") : (t ? t.buyGo : "바로가기 ↗");

    return `<tr class="offer-row ${isLowest ? "is-lowest" : ""}">
      <td class="col-rank">
        <span class="rank-pill ${isLowest ? "r1" : "r-other"}">${rankTxt}</span>
      </td>
      <td class="col-seller">
        <span class="seller-name"><span class="seller-dot" style="background:${meta.color}"></span>${dispSeller}</span>
        <span class="seller-origin">${dispBadge}</span>
      </td>
      <td class="col-detail">
        <div class="offer-title">${dispTitle}</div>
        <div class="offer-tags">${tags.join("")}</div>
      </td>
      <td class="col-price">
        ${origHtml}
        <div class="price-main">${fmtKRW(p.price_krw)}</div>
        <div class="price-sub">${perDayTxt}${perGbNote}${rawUsdNote}</div>
      </td>
      <td class="col-action">
        <a class="btn-buy" data-seller="${p.seller}" data-country="${p.country}" data-price="${p.price_krw}" data-ptype="${p.plan_type || ""}" href="${p.buy_url}" target="_blank" rel="noopener noreferrer">
          ${ctaTxt}
        </a>
      </td>
    </tr>`;
  }

  function renderDanawaView(filtered) {
    const t = I18N && I18N.lang !== "ko" ? I18N.dict() : null;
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

    const badgeText = t
      ? {
          true_unlimited: t.badgeTrue,
          daily_qos: t.badgeDaily,
          total: t.badgeTotal,
        }
      : {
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
        const bestSeller = I18N ? I18N.sellerName(g.best.seller) : g.best.seller;
        const secondSeller = second ? (I18N ? I18N.sellerName(second.seller) : second.seller) : "";
        const diffNote =
          second && second.price_krw > g.best.price_krw
            ? (t
                ? t.diffCheaper(secondSeller, fmtKRW(second.price_krw - g.best.price_krw))
                : `${second.seller} 대비 ${fmtKRW(second.price_krw - g.best.price_krw)} 저렴`)
            : (t ? t.avgPerDay(fmtKRW(g.best.price_per_day)) : `1일 평균 ${fmtKRW(g.best.price_per_day)}`);
        const plainDesc = (I18N && I18N.lang !== "ko" ? I18N.specDesc(g.key) : SPEC_PLAIN_DESC[g.key]) || "";
        const groupLabel = I18N ? I18N.specLabel(g.key, g.label) : g.label;
        const specMetaTxt = t ? t.specMeta(g.sellerCount, g.items.length) : `판매처 ${g.sellerCount}곳 · 총 ${g.items.length}개 옵션`;
        const bestLblTxt = t ? t.bestPriceLabel(bestSeller) : `심모아 최저가 (${g.best.seller})`;
        const expandTxt = expanded
          ? (t ? t.btnCollapse : "▲ 접기")
          : (t ? t.btnExpand(remain) : `▼ 나머지 ${remain}개 판매처·옵션 더보기`);

        const cardHtml = `<article class="danawa-card">
          <div class="danawa-card-head">
            <div class="spec-title-wrap">
              <span class="spec-badge ${g.plan_type}">${badgeText[g.plan_type] || "eSIM"}</span>
              <span class="spec-name">${groupLabel}</span>
              <span class="spec-meta">${specMetaTxt}</span>
              ${plainDesc ? `<div class="spec-plain-desc">${plainDesc}</div>` : ""}
            </div>
            <div class="spec-best-price">
              <div class="best-price-label">${bestLblTxt}</div>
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
                    ${expandTxt}
                  </button>
                </div>`
              : ""
          }
        </article>`;

        return gIdx === 1 ? cardHtml + renderAdSlotHtml("slot_mid", "MID") : cardHtml;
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
    const t = I18N && I18N.lang !== "ko" ? I18N.dict() : null;
    els.resultsContainer.querySelectorAll("[data-coupon]").forEach((el) => {
      el.addEventListener("click", () => {
        const code = el.dataset.coupon;
        navigator.clipboard?.writeText(code).catch(() => {});
        showToast(t ? t.toastCoupon(code) : `할인코드 '${code}' 복사 완료! 결제창에 붙여넣기 하세요.`);
      });
    });
  }

  function updateAdvBadge() {
    if (!els.advActiveBadge) return;
    const t = I18N && I18N.lang !== "ko" ? I18N.dict() : null;
    const at = t ? t.advTags : null;
    const active = [];
    if (state.onlyVpn && state.country !== "CN") active.push(at ? at.vpn : "VPN우회");
    if (state.onlyKrCs) active.push(at ? at.krcs : "한국어CS");
    if (state.onlyLocal) active.push(at ? at.local : "로컬망");
    if (state.only5G) active.push(at ? at.fiveg : "5G");
    if (state.onlyTether) active.push(at ? at.tether : "테더링");
    if (state.onlyDirectSku) active.push(at ? at.direct : "직링크");
    const totalSellers = state.data
      ? Object.entries(state.data.sellers).filter(([n, m]) => isSellerVisibleForLang(n, m)).length
      : 13;
    if (state.selectedSellers.size > 0 && state.selectedSellers.size < totalSellers) {
      active.push(at ? at.sellers(state.selectedSellers.size) : `판매처 ${state.selectedSellers.size}곳`);
    }
    if (active.length) {
      els.advActiveBadge.textContent = active.join(" · ");
      els.advActiveBadge.style.display = "inline-flex";
    } else {
      els.advActiveBadge.style.display = "none";
    }
  }

  function renderTopPicks(filtered, countryObj) {
    if (!els.topPicksSection) return;
    if (!filtered || !filtered.length) {
      els.topPicksSection.innerHTML = "";
      if (els.mobileStickyBar) els.mobileStickyBar.style.display = "none";
      return;
    }
    const t = I18N && I18N.lang !== "ko" ? I18N.dict() : null;
    const isKo = !I18N || I18N.lang === "ko";
    const byPrice = (arr) => [...arr].sort((a, b) => a.price_krw - b.price_krw);
    const valuePick =
      byPrice(filtered.filter((p) => p.plan_type === "daily_qos" && (p.daily_gb || 0) >= 1))[0] ||
      byPrice(filtered.filter((p) => p.plan_type === "daily_qos"))[0] ||
      byPrice(filtered)[0];

    const krPick = isKo
      ? (byPrice(filtered.filter((p) => p.korean_cs && p.plan_type === "daily_qos" && (p.daily_gb || 0) >= 1))[0] ||
         byPrice(filtered.filter((p) => p.korean_cs))[0])
      : null;

    const unlimPick =
      byPrice(filtered.filter((p) => p.plan_type === "true_unlimited"))[0] ||
      byPrice(filtered.filter((p) => p.plan_type === "total" && (p.total_gb || 0) >= 10))[0];

    const daily2Pick =
      byPrice(filtered.filter((p) => p.plan_type === "daily_qos" && (p.daily_gb || 0) >= 2))[0] ||
      byPrice(filtered.filter((p) => p.plan_type === "total" && (p.total_gb || 0) >= 3))[0];

    const picks = [];
    if (valuePick) {
      picks.push({
        cls: "tp-value",
        badge: t ? t.badgeValue : (valuePick.korean_cs ? "🏆 가성비 1등 · 국내CS" : "🏆 가성비 1등"),
        reason: t
          ? t.reasonValue
          : (valuePick.korean_cs
              ? "최저가 + 한국어 CS까지 한 번에 해결"
              : "지도·카톡·맛집 검색에 가장 무난한 최저가"),
        cta: t ? t.ctaValue : "최저가 바로 구매 ↗",
        p: valuePick,
      });
    }
    if (krPick && (!valuePick || krPick.id !== valuePick.id)) {
      picks.push({
        cls: "tp-kr",
        badge: "🇰🇷 한국어 CS 안심 1등",
        reason: "국내 판매처 · 카톡/전화 한국어 상담 지원",
        cta: "국내사 바로 구매 ↗",
        p: krPick,
      });
    } else if (daily2Pick && (!valuePick || daily2Pick.id !== valuePick.id)) {
      picks.push({
        cls: "tp-kr",
        badge: t ? t.badgeDaily2 : "⚡ 넉넉한 매일 2GB+ 추천",
        reason: t ? t.reasonDaily2 : "인스타·사진 업로드·지도까지 여유로운 고속 데이터",
        cta: t ? t.ctaDaily2 : "넉넉한 플랜 구매 ↗",
        p: daily2Pick,
      });
    }
    if (unlimPick && (!valuePick || unlimPick.id !== valuePick.id)) {
      picks.push({
        cls: "tp-unlim",
        badge: t
          ? (unlimPick.plan_type === "true_unlimited" ? t.badgeUnlim : t.badgeBigTotal)
          : (unlimPick.plan_type === "true_unlimited" ? "🔥 속도제한 끝 · 찐 무제한" : "📦 대용량 정액 1등"),
        reason: t
          ? (unlimPick.plan_type === "true_unlimited" ? t.reasonUnlim : t.reasonBigTotal)
          : (unlimPick.plan_type === "true_unlimited" ? "유튜브·릴스·핫스팟 끊김 없이 고속 무제한" : "10GB 이상 넉넉한 정액 데이터 최저가"),
        cta: t ? t.ctaUnlim : "무제한 바로 구매 ↗",
        p: unlimPick,
      });
    }

    if (!picks.length) {
      els.topPicksSection.innerHTML = "";
      return;
    }

    const shortCname = countryObj ? (I18N ? I18N.shortCountryName(countryObj) : countryObj.name.split("(")[0]) : state.country;
    const cname = countryObj ? `${countryObj.flag} ${shortCname}` : state.country;
    const tpTitleTxt = t
      ? t.topTitle(cname, daysLabel(state.days), picks.length)
      : `⚡ ${cname} ${daysLabel(state.days)} · 3초 추천 TOP ${picks.length}`;
    const tpSubTxt = t
      ? t.topSub
      : "복잡하게 비교할 필요 없이 지금 가장 많이 선택하는 1등 요금제만 뽑았습니다";
    const buddyBtnTxt = (t && t.wiz && t.wiz.btnBuddyShare) || "👯 같이 가는 친구에게 보내기";

    els.topPicksSection.innerHTML = `
      <div class="tp-head" style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;">
        <div>
          <div class="tp-title">${tpTitleTxt}</div>
          <div class="tp-sub">${tpSubTxt}</div>
        </div>
        <button type="button" class="btn-buddy-share" id="btn-buddy-share">${buddyBtnTxt}</button>
      </div>
      <div class="tp-grid">
        ${picks
          .map(({ cls, badge, reason, cta, p }) => {
            const meta = (state.data.sellers && state.data.sellers[p.seller]) || { color: "#2563eb" };
            const dispSeller = I18N ? I18N.sellerName(p.seller) : p.seller;
            const specLabel = I18N && I18N.lang !== "ko"
              ? I18N.specLabel(p.spec_group_key, I18N.qosNote(p))
              : (p.spec_group_label || p.qos_note || "");
            const daysTxt = t ? t.daysShort(p.days) : `${p.days}일`;
            const vpnTag = p.china_vpn_bypass ? `<span class="tp-chip vpn">${t ? t.tagVpn : "🔓 VPN우회"}</span>` : "";
            const localTag = p.is_local_net ? `<span class="tp-chip local">${t ? t.tagLocal : "⚡ 로컬망"}</span>` : "";
            const perDayTxt = t ? t.perDay(fmtKRW(p.price_per_day)) : `1일 ${fmtKRW(p.price_per_day)}`;
            return `<div class="tp-card ${cls}">
              <div class="tp-badge-row">
                <span class="tp-badge">${badge}</span>
                <span class="tp-seller"><span class="seller-dot" style="background:${meta.color}"></span>${dispSeller}</span>
              </div>
              <div class="tp-spec">${specLabel} · <strong>${daysTxt}</strong></div>
              <div class="tp-reason">${reason}</div>
              <div class="tp-chips">${vpnTag}${localTag}<span class="tp-chip">${perDayTxt}</span></div>
              <div class="tp-bottom">
                <div class="tp-price">${fmtKRW(p.price_krw)}</div>
                <a class="btn-buy top-pick-buy" data-seller="${p.seller}" data-country="${p.country}" data-price="${p.price_krw}" data-ptype="${p.plan_type || ""}" href="${p.buy_url}" target="_blank" rel="noopener noreferrer">${cta}</a>
              </div>
            </div>`;
          })
          .join("")}
      </div>`;

    if (els.mobileStickyBar && valuePick) {
      const vpSeller = I18N ? I18N.sellerName(valuePick.seller) : valuePick.seller;
      const vpSpec = I18N && I18N.lang !== "ko"
        ? I18N.specLabel(valuePick.spec_group_key, "")
        : (valuePick.spec_group_label || "");
      const msbLbl = t
        ? t.msbLabel(cname, valuePick.days, vpSeller)
        : `${cname} ${valuePick.days}일 최저가 · ${valuePick.seller}`;
      const msbCta = t ? t.buyNow : "최저가 구매 ↗";
      els.mobileStickyBar.innerHTML = `
        <div class="msb-info">
          <div class="msb-label">${msbLbl}</div>
          <div class="msb-price">${fmtKRW(valuePick.price_krw)} <span class="msb-spec">${vpSpec}</span></div>
        </div>
        <a class="btn-buy top-pick-buy msb-btn" data-seller="${valuePick.seller}" data-country="${valuePick.country}" data-price="${valuePick.price_krw}" data-ptype="${valuePick.plan_type || ""}" href="${valuePick.buy_url}" target="_blank" rel="noopener noreferrer">${msbCta}</a>`;
      els.mobileStickyBar.style.display = "flex";
    }

    const buddyBtn = document.getElementById("btn-buddy-share");
    if (buddyBtn && valuePick) {
      buddyBtn.addEventListener("click", async () => {
        syncUrl();
        const url = window.location.href;
        const priceTxt = fmtKRW(valuePick.price_krw);
        const msg = (t && t.wiz && t.wiz.buddyShareMsg)
          ? t.wiz.buddyShareMsg(cname, daysLabel(state.days), priceTxt, url)
          : `${cname} ${daysLabel(state.days)} eSIM 최저가 ${priceTxt} 찾았어! 통신사 로밍(39,000원)보다 훨씬 싸다 👉 ${url}`;
        if (navigator.share) {
          try {
            await navigator.share({ title: document.title, text: msg, url });
            return;
          } catch (_) {}
        }
        navigator.clipboard?.writeText(msg).catch(() => {});
        showToast((t && t.wiz && t.wiz.buddyCopied) || "👯 카톡에 바로 붙여넣을 최저가 공유 문구가 복사되었습니다!");
      });
    }
  }

  function renderOtaDirectDeals(countryObj) {
    if (!els.otaDirectCard || !state.data) return;
    const t = I18N && I18N.lang !== "ko" ? I18N.dict() : null;
    const aff = state.data.affiliates || {};
    const code = state.country;
    const euSet = new Set(["EU", "FR", "IT", "CH", "ES", "GB", "DE", "CZ", "AT", "NL", "PT", "GR", "HR", "HU", "TR"]);
    const lookupKey = euSet.has(code) ? "EU" : code;
    const cname = countryObj ? (I18N ? I18N.shortCountryName(countryObj) : countryObj.name.split("(")[0]) : code;
    const flag = countryObj ? countryObj.flag : "✈️";

    const tripDeal = aff.trip?.direct_esim?.[lookupKey];
    const klookDeal = aff.klook?.direct_esim?.[lookupKey];
    const mrtDeal = aff.myrealtrip?.direct_esim?.[lookupKey];
    const usimsaUrl = aff.usimsa?.short_url || "https://3ha.in/r/980059";

    let cards;
    if (t) {
      const oc = t.otaCards(cname);
      const esimSanSample = (state.data.plans || []).find((p) => p.seller === "eSIM-san" && p.country === code);
      const esimSanUrl = (esimSanSample && esimSanSample.buy_url.split("?")[0]) || "https://esim-san.jp/";
      cards = [];
      if (oc.esimsan) {
        cards.push({ ...oc.esimsan, color: "#dc2626", url: esimSanUrl });
      }
      cards.push(
        { ...oc.trip, color: "#2563eb", url: (tripDeal && tripDeal.url) || aff.trip?.short_url || "https://3ha.in/r/980057" },
        { ...oc.klook, color: "#f97316", url: (klookDeal && klookDeal.url) || aff.klook?.short_url || "https://3ha.in/r/980060" }
      );
    } else {
      cards = [
        {
          partner: "유심사 (USIMSA)",
          color: "#0ea5e9",
          badge: "심모아 전용 20% 할인",
          title: `${cname} 유심사 eSIM 전용 프로모션 페이지`,
          sub: "알림톡 QR 즉시 발송 · 한국어 24시 CS",
          cta: "20% 할인 받기 ↗",
          url: usimsaUrl,
        },
        tripDeal
          ? {
              partner: "트립닷컴 (Trip.com)",
              color: "#2563eb",
              badge: "상품 바로 결제",
              title: tripDeal.title,
              sub: "검색 없이 바로 일수·옵션 선택 후 결제",
              cta: "트립닷컴 특가 ↗",
              url: tripDeal.url,
            }
          : {
              partner: "트립닷컴 (Trip.com)",
              color: "#2563eb",
              badge: "타임특가",
              title: `${cname} 트립닷컴 숙소·eSIM 최저가`,
              sub: "회원 전용 시크릿 특가 확인",
              cta: "특가 보기 ↗",
              url: aff.trip?.short_url || "https://3ha.in/r/980057",
            },
        klookDeal
          ? {
              partner: "클룩 (Klook)",
              color: "#f97316",
              badge: "상품 바로 결제",
              title: klookDeal.title,
              sub: "검색 없이 바로 일수 선택 · QR 즉시발송",
              cta: "클룩 특가 ↗",
              url: klookDeal.url,
            }
          : {
              partner: "클룩 (Klook)",
              color: "#f97316",
              badge: "QR 즉시개통",
              title: `${cname} 클룩 eSIM·공항패스 특가`,
              sub: "인기 여행 필수품 한 번에 예약",
              cta: "특가 보기 ↗",
              url: aff.klook?.short_url || "https://3ha.in/r/980060",
            },
        mrtDeal
          ? {
              partner: "마이리얼트립",
              color: "#0284c7",
              badge: "상품 바로 결제",
              title: mrtDeal.title,
              sub: "검색 없이 바로 옵션 선택 · 한국어 CS",
              cta: "마이리얼트립 ↗",
              url: mrtDeal.url,
            }
          : {
              partner: "마이리얼트립",
              color: "#0284c7",
              badge: "국내 인기 1위",
              title: `${cname} 마이리얼트립 베스트 eSIM`,
              sub: "한국인 후기 검증 상품 바로 확인",
              cta: "보러가기 ↗",
              url: aff.myrealtrip?.short_url || "https://3ha.in/r/980061",
            },
      ];
    }

    const headBadge = t ? t.otaBadge : "네이버페이·카카오페이·적립금 OK";
    const headTitle = t
      ? t.otaTitle(flag, cname)
      : `${flag} ${cname} 주요 여행 앱(트립닷컴 · 클룩 · 마이리얼트립 · 유심사) 베스트 eSIM`;
    const headSub = t
      ? t.otaSub
      : "여행 앱 상품은 1페이지 안에 1~30일·용량 옵션이 묶여 있어 별도 직행 카드로 제공합니다 · 클릭 시 해당 국가 인기 eSIM으로 바로 이동";

    els.otaDirectCard.innerHTML = `
      <div class="cross-sell-head" style="margin-bottom:10px;">
        <div class="cross-sell-title">
          <span class="ota-direct-badge">${headBadge}</span>
          ${headTitle}
        </div>
        <div class="cross-sell-sub">${headSub}</div>
      </div>
      <div class="cross-sell-grid">
        ${cards
          .map(
            (c) => `<a class="ota-direct-item" href="${c.url}" target="_blank" rel="noopener noreferrer">
              <div>
                <div class="ota-partner-row">
                  <span class="ota-partner-tag" style="background:${c.color}">${c.partner}</span>
                  <span style="color:#64748b">${c.badge}</span>
                </div>
                <div class="cs-item-title" style="margin-top:8px;">${c.title}</div>
                <div class="cs-item-desc">${c.sub}</div>
              </div>
              <div class="ota-go-pill">${c.cta}</div>
            </a>`
          )
          .join("")}
      </div>`;
  }

  function renderCrossSellAndAds(countryObj) {
    const t = I18N && I18N.lang !== "ko" ? I18N.dict() : null;
    const cname = countryObj ? (I18N ? I18N.shortCountryName(countryObj) : countryObj.name.split("(")[0]) : state.country;
    const flag = countryObj ? countryObj.flag : "✈️";
    const q = encodeURIComponent(cname);
    const aff = (state.data && state.data.affiliates) || {};

    const usimsaUrl = (aff.usimsa && aff.usimsa.short_url) || "https://www.usimsa.com/";
    const tripHotel = (aff.trip && aff.trip.short_url) || `https://kr.trip.com/hotels/list?keyword=${q}`;
    const klookAct = (aff.klook && aff.klook.short_url) || `https://www.klook.com/ko/search/result/?query=${q}`;
    const mrtTour = (aff.myrealtrip && aff.myrealtrip.short_url) || `https://www.myrealtrip.com/search?q=${q}`;
    const coupangUrl = !t && aff.coupang && aff.coupang.short_url ? aff.coupang.short_url : "";

    if (els.crossSellCard) {
      if (t) {
        const ci = t.csItems(cname);
        const esimSanSample = (state.data.plans || []).find((p) => p.seller === "eSIM-san" && p.country === state.country);
        const esimSanUrl = (esimSanSample && esimSanSample.buy_url.split("?")[0]) || "https://esim-san.jp/";
        els.crossSellCard.innerHTML = `
          <div class="cross-sell-head">
            <div class="cross-sell-title">${t.csTitle(flag, cname)}</div>
            <div class="cross-sell-sub">${t.csSub}</div>
          </div>
          <div class="cross-sell-grid">
            ${ci.esimsan ? `<a class="cross-sell-item" href="${esimSanUrl}" target="_blank" rel="noopener noreferrer">
              <div><div class="cs-item-title">${ci.esimsan.title}</div><div class="cs-item-desc">${ci.esimsan.desc}</div></div>
              <span class="cs-item-go">${ci.esimsan.cta}</span>
            </a>` : ""}
            <a class="cross-sell-item" href="${tripHotel}" target="_blank" rel="noopener noreferrer">
              <div><div class="cs-item-title">${ci.trip.title}</div><div class="cs-item-desc">${ci.trip.desc}</div></div>
              <span class="cs-item-go">${ci.trip.cta}</span>
            </a>
            <a class="cross-sell-item" href="${klookAct}" target="_blank" rel="noopener noreferrer">
              <div><div class="cs-item-title">${ci.klook.title}</div><div class="cs-item-desc">${ci.klook.desc}</div></div>
              <span class="cs-item-go">${ci.klook.cta}</span>
            </a>
          </div>`;
      } else {
        els.crossSellCard.innerHTML = `
          <div class="cross-sell-head">
            <div class="cross-sell-title">${flag} ${cname} 여행 준비, 심모아 제휴 특가로 한 번에 챙기기</div>
            <div class="cross-sell-sub">유심사 20% 전용 할인 · 호텔 · 공항철도 · 로켓배송 여행준비물</div>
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
            ${coupangUrl ? `
            <a class="cross-sell-item" href="${coupangUrl}" target="_blank" rel="noopener noreferrer">
              <div>
                <div class="cs-item-title">🚀 쿠팡 로켓배송 여행 eSIM·어댑터</div>
                <div class="cs-item-desc">출국 전날 도착 · 보조배터리·멀티어댑터·여행필수품</div>
              </div>
              <span class="cs-item-go">쿠팡 특가 ↗</span>
            </a>` : ""}
          </div>
          ${coupangUrl ? `<div style="margin-top:8px;font-size:11px;color:#64748b;">※ 이 포스팅은 쿠팡 파트너스 활동의 일환으로, 이에 따른 일정액의 수수료를 제공받습니다.</div>` : ""}`;
      }
    }

    if (els.adsenseBottom) {
      els.adsenseBottom.outerHTML = `<section id="adsense-bottom">${renderAdSlotHtml("slot_bottom", "BOTTOM")}</section>`;
      els.adsenseBottom = document.getElementById("adsense-bottom");
    }
    pushAdSenseUnits();
  }

  function renderAll() {
    if (!state.data) return;
    const t = I18N && I18N.lang !== "ko" ? I18N.dict() : null;
    const countryObj = state.data.countries.find((c) => c.code === state.country);
    const isCN = state.country === "CN";
    if (els.vpnPill) {
      els.vpnPill.style.display = isCN ? "inline-flex" : "none";
      els.vpnPill.classList.toggle("highlight-cn", isCN);
    }
    if (els.cnVpnNotice) {
      els.cnVpnNotice.style.display = isCN && state.onlyVpn ? "block" : "none";
    }

    els.daysHint.textContent =
      state.days === 0
        ? (t ? t.daysHintAll : "모든 기간의 eSIM 요금제를 한꺼번에 비교합니다")
        : state.includeLonger
        ? (t ? t.daysHintLonger(state.days) : `${state.days}일 이상 사용 가능한 모든 상품 중 최저가를 놓치지 않고 탐색합니다`)
        : (t ? t.daysHintExact(state.days) : `정확히 ${state.days}일짜리 상품만 필터링합니다`);

    const filtered = getFilteredPlans();
    updateAdvBadge();
    renderTopPicks(filtered, countryObj);
    renderSavings(filtered);

    const dispCname = countryObj ? (I18N ? I18N.countryName(countryObj) : countryObj.name) : state.country;
    const cname = countryObj ? `${countryObj.flag} ${dispCname}` : state.country;
    els.resultsTitle.textContent = t
      ? t.resultsTitle(cname, daysLabel(state.days))
      : `${cname} · ${daysLabel(state.days)} eSIM 최저가 비교`;
    els.resultsCount.textContent = t
      ? t.resultsCount(filtered.length.toLocaleString())
      : `총 ${filtered.length.toLocaleString()}개 상품`;

    if (!filtered.length) {
      els.resultsContainer.innerHTML = `<div class="empty-state">
        <h3>${t ? t.emptyTitle : "조건에 맞는 상품이 없습니다"}</h3>
        <p>${t ? t.emptyDesc : "'선택 일수 이상 가성비 상품 포함'을 켜거나 '필터 초기화' 버튼을 눌러보세요."}</p>
      </div>`;
      renderOtaDirectDeals(countryObj);
      renderCrossSellAndAds(countryObj);
      return;
    }

    if (state.viewMode === "danawa") renderDanawaView(filtered);
    else renderFlatListView(filtered);

    renderOtaDirectDeals(countryObj);
    renderCrossSellAndAds(countryObj);
    renderWizardSummaryBar(countryObj);
    syncQuickKrOnlyBtn();
    bindCouponClicks();
  }

  function isOnlyDomesticSelected() {
    if (!state.data || !state.data.sellers) return false;
    const lang = I18N ? I18N.lang : "ko";
    const targetType = lang === "ja" ? "JP" : "KR";
    const domKeys = Object.entries(state.data.sellers)
      .filter(([, m]) => m.type === targetType)
      .map(([k]) => k);
    if (!domKeys.length) return false;
    return (
      state.selectedSellers.size === domKeys.length &&
      domKeys.every((k) => state.selectedSellers.has(k))
    );
  }

  function syncQuickKrOnlyBtn() {
    const btn = els.btnQuickKrOnly;
    if (!btn) return;
    const lang = I18N ? I18N.lang : "ko";
    if (lang === "en") {
      btn.style.display = "none";
      return;
    }
    btn.style.display = "inline-flex";
    const active = isOnlyDomesticSelected();
    btn.classList.toggle("active", active);
    if (lang === "ja") {
      btn.textContent = active ? "🇯🇵 日本公式のみ表示中 ✓" : "🇯🇵 日本公式eSIMのみ見る";
    } else {
      btn.textContent = active ? "🇰🇷 국내 eSIM 회사만 보는 중 ✓" : "🇰🇷 국내 eSIM 회사만 보기";
    }
  }

  /* =========================================================
     STEP-BY-STEP WIZARD CONTROLLER (Steps 0 -> 1 -> 2 -> 3 -> 4)
     ========================================================= */
  const KO_DAYS_CARDS = [
    { days: 3, main: "2박 3일", sub: "3일", pop: "" },
    { days: 4, main: "3박 4일", sub: "4일", pop: "일본 인기" },
    { days: 5, main: "4박 5일", sub: "5일", pop: "인기 1위" },
    { days: 7, main: "6박 7일", sub: "7일", pop: "" },
    { days: 9, main: "8박 9일", sub: "9일", pop: "" },
    { days: 10, main: "10일", sub: "중장기", pop: "" },
    { days: 15, main: "15일", sub: "2주 여행", pop: "" },
    { days: 30, main: "30일", sub: "한 달 살기", pop: "" },
    { days: 0, main: "전체 기간", sub: "모두 비교", pop: "" },
  ];

  function renderWizardCountryGrid() {
    if (!state.data || !els.wizCountryGrid) return;
    const t = I18N && I18N.lang !== "ko" ? I18N.dict() : null;
    const w = t && t.wiz;
    const q = state.wizSearch.trim().toLowerCase();
    const counts = state.data.country_counts || {};

    let list = state.data.countries.filter((c) => {
      if (q) {
        const localName = I18N ? I18N.countryName(c).toLowerCase() : c.name.toLowerCase();
        const directMatch =
          c.name.toLowerCase().includes(q) ||
          localName.includes(q) ||
          c.code.toLowerCase().includes(q) ||
          c.region.toLowerCase().includes(q);
        return directMatch || findMatchedCities(c.code, q).length > 0;
      }
      if (state.wizRegion === "all") return true;
      if (state.wizRegion === "popular") return Boolean(c.popular);
      return c.region === state.wizRegion;
    });

    // For JP/EN visitors on popular tab, put South Korea first!
    if (!q && state.wizRegion === "popular" && I18N && I18N.lang !== "ko") {
      list = [...list].sort((a, b) => (a.code === "KR" ? -1 : b.code === "KR" ? 1 : 0));
    }

    els.wizCountryGrid.innerHTML = list
      .map((c) => {
        const cnt = counts[c.code] || 0;
        const dispName = I18N ? I18N.countryName(c) : c.name;
        const cntTxt = w ? w.plansUnit(cnt) : `${cnt}개 요금제`;
        const sel = c.code === state.country ? "selected" : "";
        return `<button type="button" class="wiz-country-tile ${sel}" data-wiz-country="${c.code}">
          <span class="wiz-c-flag">${c.flag}</span>
          <span class="wiz-c-name">${dispName}</span>
          <span class="wiz-c-cnt">${cntTxt}</span>
        </button>`;
      })
      .join("");

    els.wizCountryGrid.querySelectorAll("[data-wiz-country]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const code = btn.dataset.wizCountry;
        state.country = code;
        state.expandedGroups.clear();
        if (code === "CN") {
          state.onlyVpn = true;
          if (els.chkVpn) els.chkVpn.checked = true;
        } else {
          state.onlyVpn = false;
          if (els.chkVpn) els.chkVpn.checked = false;
        }
        // Pre-fetch plans in background while user picks days
        fetchCountryPlans(code).then((plans) => {
          if (state.country === code) state.data.plans = plans;
        });
        goWizardStep(2);
      });
    });
  }

  function renderWizardDaysGrid() {
    if (!els.wizDaysGrid) return;
    const t = I18N && I18N.lang !== "ko" ? I18N.dict() : null;
    const cards = (t && t.wiz && t.wiz.daysCards) || KO_DAYS_CARDS;
    els.wizDaysGrid.innerHTML = cards
      .map((item) => {
        const sel = state.days === item.days ? "selected" : "";
        const popHtml = item.pop ? `<span class="wiz-day-pop">${item.pop}</span>` : "";
        return `<button type="button" class="wiz-day-tile ${sel}" data-wiz-days="${item.days}">
          <span class="wiz-day-main">${item.main}</span>
          <span class="wiz-day-sub">${item.sub}</span>
          ${popHtml}
        </button>`;
      })
      .join("");

    els.wizDaysGrid.querySelectorAll("[data-wiz-days]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.days = parseInt(btn.dataset.wizDays, 10);
        if (els.customDays) els.customDays.value = state.days || "";
        goWizardStep(3);
      });
    });
  }

  function renderWizardCrumbs() {
    if (!state.data) return;
    const countryObj = state.data.countries.find((c) => c.code === state.country);
    const dispCname = countryObj ? (I18N ? I18N.countryName(countryObj) : countryObj.name) : state.country;
    const flag = countryObj ? countryObj.flag : "🌍";
    if (els.wizS2Crumbs) {
      els.wizS2Crumbs.innerHTML = `<span class="wiz-crumb-pill">${flag} ${dispCname}</span>`;
    }
    if (els.wizS3Crumbs) {
      els.wizS3Crumbs.innerHTML = `
        <span class="wiz-crumb-pill">${flag} ${dispCname}</span>
        <span class="wiz-crumb-pill">🗓️ ${daysLabel(state.days)}</span>`;
    }
  }

  function syncWizardTypeCards() {
    if (!els.wizTypeGrid) return;
    els.wizTypeGrid.querySelectorAll("[data-wiz-type]").forEach((btn) => {
      const k = btn.dataset.wizType;
      btn.classList.toggle("selected", state.selectedPlanTypes.has(k));
    });
    if (els.btnWizFinish) {
      const n = state.selectedPlanTypes.size;
      const t = I18N && I18N.lang !== "ko" ? I18N.dict() : null;
      const w = t && t.wiz;
      if (n === 0 || n === 3) {
        els.btnWizFinish.textContent = w ? w.btnFinishAll : "🏆 전체 요금제 최저가 결과 보기 →";
      } else {
        els.btnWizFinish.textContent = w ? w.btnFinishCount(n) : `🏆 선택한 ${n}가지 유형 최저가 보기 →`;
      }
    }
  }

  function renderWizardSummaryBar(countryObj) {
    if (!els.wizSummaryChips) return;
    const t = I18N && I18N.lang !== "ko" ? I18N.dict() : null;
    const ts = (t && t.wiz && t.wiz.typeShort) || {
      true_unlimited: "🔥찐 무제한",
      daily_qos: "⚡매일 고속+저속",
      total: "📦총량 정액형",
      all: "📶전체 요금제",
    };
    const dispCname = countryObj ? (I18N ? I18N.shortCountryName(countryObj) : countryObj.name.split("(")[0]) : state.country;
    const flag = countryObj ? countryObj.flag : "🌍";

    let typeLabel = ts.all;
    if (state.selectedPlanTypes.size > 0 && state.selectedPlanTypes.size < 3) {
      typeLabel = Array.from(state.selectedPlanTypes)
        .map((k) => ts[k] || k)
        .join(" · ");
    } else if (state.planType !== "all") {
      typeLabel = ts[state.planType] || ts.all;
    }

    els.wizSummaryChips.innerHTML = `
      <button type="button" class="wiz-edit-chip" data-jump-step="1">${flag} ${dispCname} <span class="edit-ic">✏️</span></button>
      <button type="button" class="wiz-edit-chip" data-jump-step="2">🗓️ ${daysLabel(state.days)} <span class="edit-ic">✏️</span></button>
      <button type="button" class="wiz-edit-chip" data-jump-step="3">${typeLabel} <span class="edit-ic">✏️</span></button>`;

    els.wizSummaryChips.querySelectorAll("[data-jump-step]").forEach((btn) => {
      btn.addEventListener("click", () => {
        goWizardStep(parseInt(btn.dataset.jumpStep, 10));
      });
    });
  }

  async function goWizardStep(step) {
    state.wizStep = step;
    const isResults = step === 4;
    if (els.wizardShell) els.wizardShell.style.display = isResults ? "none" : "block";
    if (els.resultsShell) els.resultsShell.style.display = isResults ? "block" : "none";
    if (!isResults && els.mobileStickyBar) els.mobileStickyBar.style.display = "none";

    [els.wizStep0, els.wizStep1, els.wizStep2, els.wizStep3].forEach((el, idx) => {
      if (el) el.style.display = !isResults && idx === step ? "block" : "none";
    });

    if (step === 1) {
      renderWizardCountryGrid();
    } else if (step === 2) {
      renderWizardCrumbs();
      renderWizardDaysGrid();
    } else if (step === 3) {
      renderWizardCrumbs();
      syncWizardTypeCards();
    } else if (step === 4) {
      state.data.plans = await fetchCountryPlans(state.country);
      syncUrl();
      renderSellers();
      renderAll();
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function setPlanTypeUI(type, sub = "all") {
    state.planType = type;
    state.subTier = sub;
    if (type === "all") {
      state.selectedPlanTypes.clear();
    } else {
      state.selectedPlanTypes = new Set([type]);
    }
    syncWizardTypeCards();
    if (els.datatypeChips) {
      els.datatypeChips.querySelectorAll(".chip").forEach((b) => {
        b.classList.toggle("active", b.dataset.type === type);
      });
    }
    renderSubTiers();
    renderAll();
  }

  // Wizard Event Bindings
  if (els.brandHome) {
    els.brandHome.addEventListener("click", () => goWizardStep(0));
  }
  if (els.btnWizStart) {
    els.btnWizStart.addEventListener("click", () => goWizardStep(1));
  }
  if (els.btnWizSkip) {
    els.btnWizSkip.addEventListener("click", () => {
      state.selectedPlanTypes.clear();
      goWizardStep(4);
    });
  }
  document.querySelectorAll("[data-wiz-back]").forEach((btn) => {
    btn.addEventListener("click", () => goWizardStep(parseInt(btn.dataset.wizBack, 10)));
  });
  if (els.wizCountrySearch) {
    els.wizCountrySearch.addEventListener("input", (e) => {
      state.wizSearch = e.target.value;
      renderWizardCountryGrid();
    });
    els.wizCountrySearch.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        const firstTile = els.wizCountryGrid && els.wizCountryGrid.querySelector("[data-wiz-country]");
        if (firstTile) firstTile.click();
      }
    });
  }
  if (els.wizRegionTabs) {
    els.wizRegionTabs.querySelectorAll(".region-tab").forEach((btn) => {
      btn.addEventListener("click", () => {
        els.wizRegionTabs.querySelectorAll(".region-tab").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        state.wizRegion = btn.dataset.region;
        state.wizSearch = "";
        if (els.wizCountrySearch) els.wizCountrySearch.value = "";
        renderWizardCountryGrid();
      });
    });
  }
  if (els.btnWizCustomDays && els.wizCustomDaysInput) {
    const applyCustomDays = () => {
      const v = parseInt(els.wizCustomDaysInput.value, 10);
      if (Number.isFinite(v) && v >= 1 && v <= 90) {
        state.days = v;
        goWizardStep(3);
      }
    };
    els.btnWizCustomDays.addEventListener("click", applyCustomDays);
    els.wizCustomDaysInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter") applyCustomDays();
    });
  }
  if (els.wizTypeGrid) {
    els.wizTypeGrid.querySelectorAll("[data-wiz-type]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const k = btn.dataset.wizType;
        if (state.selectedPlanTypes.has(k)) state.selectedPlanTypes.delete(k);
        else state.selectedPlanTypes.add(k);
        state.planType = "all";
        state.subTier = "all";
        syncWizardTypeCards();
      });
    });
  }
  if (els.btnWizFinish) {
    els.btnWizFinish.addEventListener("click", () => goWizardStep(4));
  }
  if (els.btnQuickKrOnly) {
    els.btnQuickKrOnly.addEventListener("click", () => {
      if (!state.data || !state.data.sellers) return;
      const lang = I18N ? I18N.lang : "ko";
      const targetType = lang === "ja" ? "JP" : "KR";
      if (isOnlyDomesticSelected()) {
        resetSelectedSellersForLang();
        showToast(lang === "ja" ? "🌍 すべての公式販売会社を表示します" : "🌍 국내 + 글로벌 전체 판매처로 복원했습니다!");
      } else {
        state.selectedSellers = new Set(
          Object.entries(state.data.sellers)
            .filter(([, m]) => m.type === targetType)
            .map(([k]) => k)
        );
        showToast(lang === "ja" ? "🇯🇵 日本公式eSIM (eSIM-san) のみに絞り込みました！" : "🇰🇷 국내 공식 eSIM 회사(도시락·핀다이렉트·말톡)만 모아 보여드립니다!");
      }
      renderSellers();
      renderAll();
    });
  }
  if (els.btnWizRestart) {
    els.btnWizRestart.addEventListener("click", () => {
      state.selectedPlanTypes.clear();
      state.planType = "all";
      state.subTier = "all";
      goWizardStep(0);
    });
  }

  // Event bindings
  if (els.btnToggleGuide && els.planExplainGrid) {
    els.btnToggleGuide.addEventListener("click", () => {
      state.guideOpen = !state.guideOpen;
      els.planExplainGrid.style.display = state.guideOpen ? "grid" : "none";
      const t = I18N && I18N.lang !== "ko" ? I18N.dict() : null;
      els.btnToggleGuide.textContent = t
        ? (state.guideOpen ? t.guideToggleOpen : t.guideToggleClosed)
        : (state.guideOpen ? "요금제 설명 접기 ▲" : "요금제 3종 차이 보기 ▼");
    });
  }

  if (els.btnToggleAdv) {
    els.btnToggleAdv.addEventListener("click", () => {
      state.advOpen = !state.advOpen;
      if (els.advFilterBody) els.advFilterBody.style.display = state.advOpen ? "block" : "none";
      if (els.advChevron) els.advChevron.textContent = state.advOpen ? "▲" : "▼";
    });
  }

  document.querySelectorAll("[data-quick-type]").forEach((card) => {
    card.addEventListener("click", () => {
      setPlanTypeUI(card.dataset.quickType);
      document.getElementById("results-title").scrollIntoView({ behavior: "smooth", block: "start" });
    });
  });

  els.btnCompat.addEventListener("click", () => { els.compatModal.style.display = "grid"; });
  els.btnCloseCompat.addEventListener("click", () => { els.compatModal.style.display = "none"; });
  els.compatModal.addEventListener("click", (e) => {
    if (e.target === els.compatModal) els.compatModal.style.display = "none";
  });

  els.btnShare.addEventListener("click", () => {
    syncUrl();
    navigator.clipboard?.writeText(window.location.href).catch(() => {});
    const t = I18N && I18N.lang !== "ko" ? I18N.dict() : null;
    showToast(t ? t.toastShare : "🔗 현재 여행지·일수 비교 링크가 복사되었습니다!");
  });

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

  els.countrySearch.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      const firstChip = els.countryChips.querySelector(".country-chip");
      if (firstChip) {
        selectCountry(firstChip.dataset.code);
        const t = I18N && I18N.lang !== "ko" ? I18N.dict() : null;
        const picked = firstChip.textContent.trim().split(" ")[1] || "";
        showToast(t ? t.toastSelected(picked) : `✅ ${picked} 선택 완료!`);
      }
    }
  });

  els.searchClear.addEventListener("click", () => {
    state.countrySearch = "";
    els.countrySearch.value = "";
    renderCountries();
  });

  els.durationChips.querySelectorAll(".chip").forEach((btn) => {
    btn.addEventListener("click", () => {
      els.durationChips.querySelectorAll(".chip").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      state.days = parseInt(btn.dataset.days, 10);
      els.customDays.value = state.days || "";
      syncUrl();
      renderAll();
    });
  });

  els.customDays.addEventListener("input", () => {
    const v = parseInt(els.customDays.value, 10);
    state.days = Number.isFinite(v) && v > 0 ? v : 0;
    els.durationChips.querySelectorAll(".chip").forEach((b) => {
      b.classList.toggle("active", parseInt(b.dataset.days, 10) === state.days);
    });
    syncUrl();
    renderAll();
  });

  els.toggleIncludeLonger.addEventListener("change", () => {
    state.includeLonger = els.toggleIncludeLonger.checked;
    renderAll();
  });

  els.datatypeChips.querySelectorAll(".chip").forEach((btn) => {
    btn.addEventListener("click", () => setPlanTypeUI(btn.dataset.type));
  });

  els.chkLocal.addEventListener("change", () => { state.onlyLocal = els.chkLocal.checked; renderAll(); });
  els.chk5g.addEventListener("change", () => { state.only5G = els.chk5g.checked; renderAll(); });
  els.chkVpn.addEventListener("change", () => { state.onlyVpn = els.chkVpn.checked; renderAll(); });
  els.chkKrCs.addEventListener("change", () => { state.onlyKrCs = els.chkKrCs.checked; renderAll(); });
  els.chkTether.addEventListener("change", () => { state.onlyTether = els.chkTether.checked; renderAll(); });
  els.chkDirectSku.addEventListener("change", () => { state.onlyDirectSku = els.chkDirectSku.checked; renderAll(); });

  els.presetValue.addEventListener("click", () => {
    setPlanTypeUI("daily_qos", "daily_1gb");
    const t = I18N && I18N.lang !== "ko" ? I18N.dict() : null;
    showToast(t ? t.toastPresetValue : "🏆 가성비 1등 '매일 1GB + 저속 무제한'으로 정렬했습니다!");
  });
  els.presetUnlimited.addEventListener("click", () => {
    setPlanTypeUI("true_unlimited", "all");
    const t = I18N && I18N.lang !== "ko" ? I18N.dict() : null;
    showToast(t ? t.toastPresetUnlim : "🔥 속도제한 없는 '찐 무제한'만 모아 보여드립니다!");
  });
  els.presetLocal5g.addEventListener("click", () => {
    state.onlyLocal = true;
    state.only5G = true;
    els.chkLocal.checked = true;
    els.chk5g.checked = true;
    renderAll();
    const t = I18N && I18N.lang !== "ko" ? I18N.dict() : null;
    showToast(t ? t.toastPresetLocal : "⚡ 빠른 로컬 직망 + 5G 지원 상품만 골랐습니다!");
  });
  els.presetReset.addEventListener("click", () => {
    state.onlyLocal = false;
    state.only5G = false;
    state.onlyKrCs = false;
    state.onlyTether = false;
    state.onlyDirectSku = false;
    state.onlyVpn = state.country === "CN";
    els.chkLocal.checked = false;
    els.chk5g.checked = false;
    els.chkKrCs.checked = false;
    els.chkTether.checked = false;
    els.chkDirectSku.checked = false;
    els.chkVpn.checked = state.onlyVpn;
    if (state.data) resetSelectedSellersForLang();
    renderSellers();
    setPlanTypeUI("all", "all");
    const t = I18N && I18N.lang !== "ko" ? I18N.dict() : null;
    showToast(t ? t.toastPresetReset : "↺ 필터를 초기화했습니다.");
  });

  els.btnSellersAll.addEventListener("click", () => {
    resetSelectedSellersForLang();
    renderSellers();
    renderAll();
  });
  els.btnSellersKr.addEventListener("click", () => {
    const targetType = I18N && I18N.lang === "ja" ? "JP" : "KR";
    state.selectedSellers = new Set(
      Object.entries(state.data.sellers).filter(([, m]) => m.type === targetType).map(([k]) => k)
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

  document.querySelectorAll(".lang-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const nextLang = btn.dataset.lang;
      if (!I18N || !nextLang) return;
      try { localStorage.setItem("simmoa_lang", nextLang); } catch (_) {}
      const u = new URL(window.location.href);
      u.searchParams.set("lang", nextLang);
      if (state.wizStep === 4 || u.searchParams.has("country")) {
        if (nextLang !== "ko" && state.country === "JP") u.searchParams.set("country", "KR");
        if (nextLang === "ko" && state.country === "KR") u.searchParams.set("country", "JP");
      }
      window.location.href = u.toString();
    });
  });

  loadData();
})();
