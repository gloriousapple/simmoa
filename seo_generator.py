#!/usr/bin/env python3
"""
SimMoa Programmatic SEO Page & Sitemap Generator
Generates 36 static, crawlable, schema-rich Korean eSIM landing pages at:
  /esim/{slug}/index.html
plus updates sitemap.xml with all 37 canonical URLs and today's lastmod date.

Run automatically after crawler.py (locally & in GitHub Actions 4x/day).
"""
import html
import json
import os
from datetime import datetime, timezone

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATA_DIR = os.path.join(BASE_DIR, "data")
ESIM_DIR = os.path.join(BASE_DIR, "esim")
GUIDE_DIR = os.path.join(BASE_DIR, "guide")
SITE_URL = "https://simmoa.com"
OG_IMAGE = f"{SITE_URL}/og-image.jpg"

# Popular cities / SEO long-tail keywords per country
CITY_KEYWORDS = {
    "JP": ["도쿄", "오사카", "후쿠오카", "교토", "삿포로", "오키나와", "나고야"],
    "CN": ["상하이", "베이징", "칭다오", "선전", "광저우", "장가계", "하얼빈", "충칭", "시안"],
    "HK": ["홍콩", "마카오", "침사추이", "센트럴"],
    "TW": ["타이베이", "가오슝", "타이중", "지우펀"],
    "VN": ["다낭", "나트랑", "푸꾸옥", "하노이", "호치민", "달랏"],
    "TH": ["방콕", "치앙마이", "푸켓", "파타야"],
    "SG": ["싱가포르", "마리나베이", "센토사"],
    "PH": ["세부", "보홀", "보라카이", "마닐라", "클락"],
    "ID": ["발리", "자카르타", "우붓", "꾸따"],
    "MY": ["코타키나발루", "쿠알라룸푸르", "페낭"],
    "IN": ["뉴델리", "뭄바이", "벵갈루루"],
    "MN": ["울란바토르", "테를지"],
    "KH": ["씨엠립", "앙코르와트", "프놈펜"],
    "EU": ["서유럽", "동유럽", "프랑스", "이탈리아", "스위스", "스페인", "영국", "독일", "체코"],
    "FR": ["파리", "니스", "리옹", "마르세유"],
    "IT": ["로마", "밀라노", "베네치아", "피렌체", "나폴리"],
    "CH": ["취리히", "인터라켄", "루체른", "제네바", "체르마트"],
    "ES": ["바르셀로나", "마드리드", "세비야", "그라나다"],
    "GB": ["런던", "에든버러", "맨체스터"],
    "DE": ["프랑크푸르트", "뮌헨", "베를린"],
    "CZ": ["프라하", "체스키크룸로프"],
    "AT": ["비엔나", "빈", "잘츠부르크", "할슈타트"],
    "NL": ["암스테르담", "로테르담"],
    "PT": ["리스본", "포르투"],
    "GR": ["아테네", "산토리니", "미코노스"],
    "HR": ["두브로브니크", "스플리트", "자그레브"],
    "HU": ["부다페스트"],
    "TR": ["이스탄불", "카파도키아", "안탈리아"],
    "US": ["뉴욕", "LA", "로스앤젤레스", "하와이", "호놀룰루", "샌프란시스코", "라스베이거스", "시애틀"],
    "CA": ["밴쿠버", "토론토", "퀘벡", "캘거리"],
    "MX": ["칸쿤", "멕시코시티"],
    "GU": ["괌", "사이판", "투몬"],
    "AU": ["시드니", "멜버른", "브리즈번", "골드코스트"],
    "NZ": ["오클랜드", "퀸스타운", "크라이스트처치"],
    "AE": ["두바이", "아부다비"],
    "EG": ["카이로", "룩소르", "후르가다"],
}

POPULAR_DAYS = {
    "JP": [3, 4, 5, 7],
    "CN": [3, 5, 7, 10],
    "HK": [3, 4, 5],
    "TW": [3, 4, 5],
    "VN": [4, 5, 7],
    "TH": [4, 5, 7],
    "EU": [7, 10, 15, 30],
    "US": [7, 10, 15, 30],
}


def fmt_krw(n: int) -> str:
    return f"{int(n):,}원"


def esc(s: str) -> str:
    return html.escape(str(s or ""), quote=True)


def pick_best_rows(plans: list[dict], plan_type: str, target_days: list[int], limit: int = 8) -> list[dict]:
    filtered = [p for p in plans if p.get("plan_type") == plan_type]
    if not filtered:
        return []
    picked = []
    seen = set()
    # First pick cheapest per target day (diversity across days & sellers)
    for d in target_days:
        cands = sorted([p for p in filtered if p.get("days") == d], key=lambda x: x["price_krw"])
        for p in cands[:2]:
            key = (p["seller"], p["days"], p["spec_group_key"])
            if key not in seen:
                seen.add(key)
                picked.append(p)
                if len(picked) >= limit:
                    return sorted(picked, key=lambda x: (x["days"], x["price_krw"]))
    # Fill remaining with overall cheapest distinct seller/day combos
    for p in sorted(filtered, key=lambda x: x["price_krw"]):
        key = (p["seller"], p["days"], p["spec_group_key"])
        if key not in seen:
            seen.add(key)
            picked.append(p)
            if len(picked) >= limit:
                break
    return sorted(picked, key=lambda x: (x["days"], x["price_krw"]))


def render_table(rows: list[dict], empty_msg: str) -> str:
    if not rows:
        return f'<p class="empty-note">{esc(empty_msg)}</p>'
    trs = []
    for i, p in enumerate(rows, 1):
        badge = '<span class="sku-tag">옵션자동선택</span>' if p.get("direct_sku") else ""
        vpn = '<span class="vpn-tag">VPN우회</span>' if p.get("china_vpn_bypass") else ""
        kr = '<span class="kr-tag">국내CS</span>' if p.get("korean_cs") else ""
        per_day = fmt_krw(p.get("price_per_day") or max(1, p["price_krw"] // max(1, p["days"])))
        trs.append(
            f"<tr>"
            f"<td><strong>{esc(p['seller'])}</strong> {kr}{badge}{vpn}</td>"
            f"<td>{esc(p['title'])}<div class='sub-note'>{esc(p.get('qos_note', ''))}</div></td>"
            f"<td class='num'>{p['days']}일</td>"
            f"<td class='num price'>{fmt_krw(p['price_krw'])}<div class='sub-note'>일 {per_day}</div></td>"
            f"<td class='act'><a class='buy-btn' data-seller='{esc(p['seller'])}' data-country='{esc(p['country'])}' data-price='{p['price_krw']}' data-ptype='{esc(p.get('plan_type',''))}' href='{esc(p['buy_url'])}' target='_blank' rel='noopener noreferrer nofollow'>최저가 구매 →</a></td>"
            f"</tr>"
        )
    return (
        '<div class="tbl-wrap"><table class="seo-table">'
        '<thead><tr><th>판매처</th><th>상품명 · 스펙</th><th class="num">기간</th><th class="num">실시간 가격</th><th class="act">구매</th></tr></thead>'
        f'<tbody>{"".join(trs)}</tbody></table></div>'
    )


def build_country_page(c: dict, plans: list[dict], meta: dict, all_countries: list[dict]) -> tuple[str, str]:
    code = c["code"]
    slug = c["airalo"]  # clean URL slug e.g. japan, china, vietnam, europe, united-states
    cname = c["name"]
    short_name = cname.split("(")[0]
    flag = c["flag"]
    cities = CITY_KEYWORDS.get(code, [])
    city_str = "·".join(cities[:5]) if cities else short_name
    updated = meta.get("updated_at", datetime.now().strftime("%Y-%m-%d %H:%M:%S"))
    today_ymd = updated[:10]
    year = today_ymd[:4]
    usd_krw = meta.get("usd_krw", 1335)

    if not plans:
        return slug, ""

    cheapest = min(plans, key=lambda x: x["price_krw"])
    highest = max(plans, key=lambda x: x["price_krw"])
    sellers_in_c = sorted(set(p["seller"] for p in plans))
    target_days = POPULAR_DAYS.get(code, [3, 5, 7, 10])

    true_unlim = pick_best_rows(plans, "true_unlimited", target_days, limit=8)
    daily_qos = pick_best_rows(plans, "daily_qos", target_days, limit=10)
    total_fixed = pick_best_rows(plans, "total", [7, 15, 30, 5, 3], limit=8)

    min_true = fmt_krw(min(p["price_krw"] for p in true_unlim)) if true_unlim else "-"
    min_daily = fmt_krw(min(p["price_krw"] for p in daily_qos)) if daily_qos else "-"
    min_total = fmt_krw(min(p["price_krw"] for p in total_fixed)) if total_fixed else "-"

    is_cn = (code == "CN")
    vpn_title_part = " (VPN 우회·카톡·구글 OK)" if is_cn else ""
    page_title = f"{year} {short_name} eSIM 최저가 비교{vpn_title_part} — {fmt_krw(cheapest['price_krw'])}~ | 심모아 SimMoa"
    meta_desc = (
        f"{short_name}({city_str}) 여행 eSIM {len(sellers_in_c)}개 공식 판매처 {len(plans):,}개 요금제 실시간 원화 최저가 비교 ({today_ymd} 업데이트). "
        f"최저 {fmt_krw(cheapest['price_krw'])}~, 찐 무제한 {min_true}~, 매일 고속+저속 무제한 {min_daily}~. 통신3사 로밍 대비 최대 94% 절약."
    )
    canonical = f"{SITE_URL}/esim/{slug}/"

    # FAQs tailored per country
    faqs = [
        (
            f"{short_name} eSIM은 어디서 사는 게 제일 싼가요?",
            f"{today_ymd} 기준 심모아가 {len(sellers_in_c)}개 공식 판매처({', '.join(sellers_in_c[:6])} 등) {len(plans):,}개 요금제를 실시간 비교한 결과, "
            f"{short_name} eSIM 최저가는 {cheapest['seller']} {fmt_krw(cheapest['price_krw'])}({cheapest['days']}일)부터 시작합니다. "
            f"찐 무제한은 {min_true}~, 매일 고속+저속 무제한은 {min_daily}~, 총량 정액형은 {min_total}~입니다."
        ),
        (
            f"{short_name} eSIM '찐 무제한'과 '매일 1GB/2GB 무제한'의 차이는 무엇인가요?",
            "찐 무제한은 하루 고속 데이터 상한 없이 계속 고속으로 쓰는 요금제이고, 매일 고속+저속 무제한은 하루 500MB·1GB·2GB·3GB 고속 소진 후 저속(128kbps~5Mbps)으로 전환되는 요금제입니다. "
            "심모아에서는 두 유형을 투명하게 분리해 비교할 수 있습니다."
        ),
        (
            f"통신사 로밍(SKT·KT·LGU+) 대신 {short_name} eSIM을 쓰면 얼마나 아끼나요?",
            f"국내 통신 3사 로밍은 3~4GB 기준 29,000~33,000원 수준이지만, {short_name} eSIM은 {fmt_krw(cheapest['price_krw'])}부터 구매할 수 있어 평균 70~94% 통신비를 절약할 수 있습니다."
        ),
    ]
    if is_cn:
        faqs.insert(
            0,
            (
                "중국 eSIM은 별도 VPN 없이 카카오톡·구글·인스타그램·유튜브가 되나요?",
                "네! 심모아의 중국 본토 eSIM은 홍콩·마카오·해외 로밍망을 경유하는 VPN 우회 상품을 자동 필터링해 표시합니다. "
                "별도 유료 VPN 앱을 설치하지 않아도 카카오톡, 인스타그램, 구글맵, 유튜브, ChatGPT를 그대로 사용할 수 있습니다."
            ),
        )
    else:
        faqs.append(
            (
                "내 아이폰·갤럭시에서 eSIM이 되는지 어떻게 확인하나요?",
                "전화 앱에서 *#06# 을 눌러 화면에 'EID' 번호가 표시되면 eSIM 지원 기기입니다. "
                "아이폰 XS 이후 전 모델, 국내 정발 갤럭시 S23·Z플립4·Z폴드4 이후 모델에서 사용할 수 있습니다."
            )
        )

    ld_graph = {
        "@context": "https://schema.org",
        "@graph": [
            {
                "@type": "BreadcrumbList",
                "itemListElement": [
                    {"@type": "ListItem", "position": 1, "name": "심모아 SimMoa 홈", "item": f"{SITE_URL}/"},
                    {"@type": "ListItem", "position": 2, "name": f"{short_name} eSIM 최저가 비교", "item": canonical},
                ],
            },
            {
                "@type": "Product",
                "name": f"{short_name} 해외여행 eSIM 실시간 최저가 모음",
                "description": meta_desc,
                "brand": {"@type": "Brand", "name": "SimMoa 심모아"},
                "offers": {
                    "@type": "AggregateOffer",
                    "priceCurrency": "KRW",
                    "lowPrice": cheapest["price_krw"],
                    "highPrice": highest["price_krw"],
                    "offerCount": len(plans),
                    "availability": "https://schema.org/InStock",
                    "url": canonical,
                },
            },
            {
                "@type": "FAQPage",
                "mainEntity": [
                    {
                        "@type": "Question",
                        "name": q,
                        "acceptedAnswer": {"@type": "Answer", "text": a},
                    }
                    for q, a in faqs
                ],
            },
        ],
    }

    cn_banner = ""
    if is_cn:
        cn_banner = (
            '<div class="cn-alert"><strong>🔓 중국 본토 VPN 우회 안내:</strong> '
            '아래 비교표에는 별도 VPN 앱 없이 <strong>카카오톡·구글맵·인스타그램·유튜브·ChatGPT</strong>가 바로 열리는 홍콩/해외 로밍 우회 eSIM이 포함됩니다. '
            '전체 비교기에서 <code>🔓 중국 VPN 우회</code> 필터가 자동 적용됩니다.</div>'
        )

    # Related countries internal links (same region + popular)
    related = [x for x in all_countries if x["code"] != code and (x["region"] == c["region"] or x["popular"])][:14]
    rel_links = "".join(
        f'<a class="rel-chip" href="/esim/{x["airalo"]}/">{x["flag"]} {esc(x["name"].split("(")[0])} eSIM</a>'
        for x in related
    )

    faq_html = "".join(
        f'<details class="faq-item" {"open" if idx == 0 else ""}><summary>{esc(q)}</summary><p>{esc(a)}</p></details>'
        for idx, (q, a) in enumerate(faqs)
    )

    tp_drive = meta.get("affiliates", {}).get("travelpayouts", {}).get("drive_script", "")
    tp_script = (
        f'<script data-noptimize="1" data-cfasync="false" data-wpfc-render="false">'
        f'(function(){{var s=document.createElement("script");s.async=1;s.src="{esc(tp_drive)}";document.head.appendChild(s);}})();'
        f'</script>'
        if tp_drive else ""
    )

    page_html = f"""<!DOCTYPE html>
<html lang="ko">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>{esc(page_title)}</title>
  <meta name="description" content="{esc(meta_desc)}" />
  <link rel="canonical" href="{esc(canonical)}" />
  <meta property="og:type" content="website" />
  <meta property="og:title" content="{esc(page_title)}" />
  <meta property="og:description" content="{esc(meta_desc)}" />
  <meta property="og:url" content="{esc(canonical)}" />
  <meta property="og:image" content="{OG_IMAGE}" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="{esc(page_title)}" />
  <meta name="twitter:description" content="{esc(meta_desc)}" />
  <meta name="twitter:image" content="{OG_IMAGE}" />
  <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
  <meta name="google-adsense-account" content="ca-pub-5348371375538682" />
  <script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-5348371375538682" crossorigin="anonymous"></script>
  {tp_script}
  <script type="application/ld+json">{json.dumps(ld_graph, ensure_ascii=False)}</script>
  <style>
    :root {{ --bg:#f8fafc; --card:#fff; --ink:#0f172a; --muted:#64748b; --line:#e2e8f0; --brand:#2563eb; --brand2:#1d4ed8; --accent:#059669; }}
    * {{ box-sizing:border-box; }}
    body {{ margin:0; font-family:-apple-system,BlinkMacSystemFont,"Apple SD Gothic Neo","Pretendard","Noto Sans KR",sans-serif; background:var(--bg); color:var(--ink); line-height:1.55; }}
    .wrap {{ max-width:1040px; margin:0 auto; padding:18px 16px 56px; }}
    .topbar {{ display:flex; align-items:center; justify-content:space-between; gap:12px; padding:12px 16px; background:#fff; border-bottom:1px solid var(--line); position:sticky; top:0; z-index:20; }}
    .brand {{ font-weight:900; font-size:18px; color:var(--ink); text-decoration:none; display:flex; align-items:center; gap:6px; }}
    .brand span {{ color:var(--brand); }}
    .top-cta {{ background:var(--brand); color:#fff; text-decoration:none; font-weight:700; font-size:13px; padding:8px 14px; border-radius:10px; }}
    .crumb {{ font-size:12px; color:var(--muted); margin:10px 0 12px; }}
    .crumb a {{ color:var(--muted); text-decoration:none; }}
    .hero {{ background:linear-gradient(135deg,#0f172a 0%,#1e3a8a 100%); color:#fff; border-radius:18px; padding:26px 24px; margin-bottom:20px; }}
    .hero h1 {{ margin:0 0 10px; font-size:clamp(22px,3.6vw,32px); line-height:1.25; }}
    .hero p {{ margin:0 0 18px; color:#cbd5e1; font-size:14px; }}
    .hero-stats {{ display:grid; grid-template-columns:repeat(auto-fit,minmax(145px,1fr)); gap:10px; margin-bottom:18px; }}
    .stat-box {{ background:rgba(255,255,255,0.1); border:1px solid rgba(255,255,255,0.16); border-radius:12px; padding:10px 12px; }}
    .stat-k {{ font-size:11px; color:#cbd5e1; }}
    .stat-v {{ font-size:18px; font-weight:800; margin-top:2px; }}
    .hero-btn {{ display:inline-block; background:#38bdf8; color:#0f172a; font-weight:900; text-decoration:none; padding:13px 22px; border-radius:12px; font-size:15px; }}
    .cn-alert {{ background:#ecfdf5; border:1px solid #6ee7b7; color:#065f46; border-radius:12px; padding:13px 16px; margin-bottom:18px; font-size:14px; }}
    .sec {{ background:var(--card); border:1px solid var(--line); border-radius:16px; padding:20px; margin-bottom:18px; }}
    .sec h2 {{ margin:0 0 6px; font-size:19px; }}
    .sec-sub {{ margin:0 0 14px; font-size:13px; color:var(--muted); }}
    .tbl-wrap {{ overflow-x:auto; }}
    .seo-table {{ width:100%; border-collapse:collapse; font-size:14px; min-width:560px; }}
    .seo-table th, .seo-table td {{ padding:11px 10px; border-bottom:1px solid var(--line); text-align:left; vertical-align:middle; }}
    .seo-table th {{ font-size:12px; color:var(--muted); background:#f8fafc; }}
    .seo-table .num {{ text-align:right; white-space:nowrap; }}
    .seo-table .price {{ font-weight:900; color:#dc2626; font-size:15px; }}
    .seo-table .act {{ text-align:right; white-space:nowrap; }}
    .sub-note {{ font-size:11px; color:var(--muted); font-weight:400; margin-top:2px; }}
    .buy-btn {{ display:inline-block; background:var(--brand); color:#fff; text-decoration:none; font-weight:700; font-size:12px; padding:7px 12px; border-radius:8px; }}
    .buy-btn:hover {{ background:var(--brand2); }}
    .sku-tag, .vpn-tag, .kr-tag {{ display:inline-block; font-size:10px; font-weight:700; padding:2px 5px; border-radius:5px; margin-left:4px; vertical-align:middle; }}
    .sku-tag {{ background:#ede9fe; color:#6d28d9; }}
    .vpn-tag {{ background:#dcfce7; color:#15803d; }}
    .kr-tag {{ background:#fff7ed; color:#c2410c; }}
    .faq-item {{ border-bottom:1px solid var(--line); padding:12px 0; }}
    .faq-item:last-child {{ border-bottom:none; }}
    .faq-item summary {{ font-weight:700; cursor:pointer; font-size:15px; }}
    .faq-item p {{ margin:8px 0 0; font-size:14px; color:#334155; }}
    .rel-grid {{ display:flex; flex-wrap:wrap; gap:8px; margin-top:10px; }}
    .rel-chip {{ background:#f1f5f9; color:#1e293b; text-decoration:none; padding:7px 12px; border-radius:999px; font-size:13px; font-weight:600; }}
    .rel-chip:hover {{ background:#e2e8f0; }}
    .empty-note {{ color:var(--muted); font-size:13px; }}
    footer {{ text-align:center; font-size:12px; color:var(--muted); margin-top:26px; }}
  </style>
</head>
<body>
  <header class="topbar">
    <a class="brand" href="/">⚡ 심모아 <span>SimMoa</span></a>
    <a class="top-cta" href="/?country={code}">전체 {len(plans):,}개 요금제 비교 →</a>
  </header>

  <main class="wrap">
    <nav class="crumb"><a href="/">심모아 홈</a> &rsaquo; {esc(c['region'])} &rsaquo; <strong>{flag} {esc(cname)} eSIM 최저가</strong></nav>

    <section class="hero">
      <h1>{flag} {year} {esc(short_name)} eSIM 실시간 최저가 비교{vpn_title_part}</h1>
      <p>{esc(city_str)} 여행 필수품! {len(sellers_in_c)}개 공식 판매처({esc(', '.join(sellers_in_c[:7]))} 등)의 <strong>{len(plans):,}개 실시간 요금제</strong>를 매일 4회 자동 수집해 1원 단위까지 비교합니다. (최종 업데이트: {esc(updated)} · 환율 {usd_krw}원/USD)</p>
      <div class="hero-stats">
        <div class="stat-box"><div class="stat-k">실시간 전체 최저가</div><div class="stat-v">{fmt_krw(cheapest['price_krw'])}~</div></div>
        <div class="stat-box"><div class="stat-k">🔥 찐 무제한 (속도제한 X)</div><div class="stat-v">{min_true}~</div></div>
        <div class="stat-box"><div class="stat-k">⚡ 매일 고속+저속 무제한</div><div class="stat-v">{min_daily}~</div></div>
        <div class="stat-box"><div class="stat-k">📦 총량 정액형</div><div class="stat-v">{min_total}~</div></div>
      </div>
      <a class="hero-btn" href="/?country={code}">🔍 내 여행 일수·용량 맞춰 {len(plans):,}개 전체 비교하기 →</a>
    </section>

    {cn_banner}

    <section class="sec">
      <h2>🔥 {esc(short_name)} 찐 무제한 eSIM 최저가 (일일 속도제한 X)</h2>
      <p class="sec-sub">하루 용량 걱정 없이 유튜브·구글맵·릴스·테더링까지 마음껏 쓰는 진짜 무제한 요금제만 모았습니다.</p>
      {render_table(true_unlim, f"{short_name} 찐 무제한 요금제는 전체 비교기에서 확인해 주세요.")}
    </section>

    <section class="sec">
      <h2>⚡ {esc(short_name)} 매일 고속+저속 무제한 최저가 (가성비 TOP)</h2>
      <p class="sec-sub">매일 500MB · 1GB · 2GB · 3GB 고속 데이터를 쓰고, 다 써도 카톡·지도는 저속 무제한으로 계속되는 가장 인기 있는 요금제입니다.</p>
      {render_table(daily_qos, f"{short_name} 매일 리셋 요금제는 전체 비교기에서 확인해 주세요.")}
    </section>

    <section class="sec">
      <h2>📦 {esc(short_name)} 총량 정액형 eSIM 최저가 (단기·장기 알뜰형)</h2>
      <p class="sec-sub">여행 기간 동안 정해진 총 데이터(1GB~50GB)를 자유롭게 나눠 쓰는 깔끔한 정액 요금제입니다.</p>
      {render_table(total_fixed, f"{short_name} 총량 정액 요금제는 전체 비교기에서 확인해 주세요.")}
    </section>

    <section class="sec">
      <h2>❓ {esc(short_name)} eSIM 자주 묻는 질문 (FAQ)</h2>
      {faq_html}
    </section>

    <section class="sec">
      <h2>✈️ 다른 인기 여행지 eSIM 최저가 바로가기</h2>
      <div class="rel-grid">{rel_links}</div>
    </section>

    <footer>
      SimMoa (심모아) · 15개 공식 판매처 100% 실시간 공개 가격 비교 · 일부 제휴 링크를 통해 구매 시 소정의 수수료를 받을 수 있으나 구매자 추가 비용은 없습니다.
    </footer>
  </main>
  <script defer src="/tracker.js?v=20261130"></script>
</body>
</html>
"""
    return slug, page_html


def _render_guide_page(slug: str, title: str, desc: str, h1: str, lead: str, body_html: str, faqs: list[tuple[str, str]], cta_href: str, cta_text: str, meta: dict) -> str:
    canonical = f"{SITE_URL}/guide/{slug}/"
    updated = meta.get("updated_at", datetime.now().strftime("%Y-%m-%d %H:%M:%S"))
    today_ymd = updated[:10]
    tp_drive = meta.get("affiliates", {}).get("travelpayouts", {}).get("drive_script", "")
    tp_script = (
        f'<script data-noptimize="1" data-cfasync="false" data-wpfc-render="false">'
        f'(function(){{var s=document.createElement("script");s.async=1;s.src="{esc(tp_drive)}";document.head.appendChild(s);}})();'
        f'</script>'
        if tp_drive else ""
    )
    ld = {
        "@context": "https://schema.org",
        "@graph": [
            {
                "@type": "BreadcrumbList",
                "itemListElement": [
                    {"@type": "ListItem", "position": 1, "name": "심모아 SimMoa 홈", "item": f"{SITE_URL}/"},
                    {"@type": "ListItem", "position": 2, "name": h1, "item": canonical},
                ],
            },
            {
                "@type": "Article",
                "headline": h1,
                "description": desc,
                "image": OG_IMAGE,
                "datePublished": "2026-11-30",
                "dateModified": today_ymd,
                "author": {"@type": "Organization", "name": "심모아 SimMoa"},
                "publisher": {"@type": "Organization", "name": "심모아 SimMoa"},
                "mainEntityOfPage": canonical,
            },
            {
                "@type": "FAQPage",
                "mainEntity": [
                    {"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}}
                    for q, a in faqs
                ],
            },
        ],
    }
    faq_html = "".join(
        f'<details class="faq-item" {"open" if i == 0 else ""}><summary>{esc(q)}</summary><p>{esc(a)}</p></details>'
        for i, (q, a) in enumerate(faqs)
    )
    all_guides = [
        ("china-vpn-esim", "🇨🇳 중국 VPN 우회 eSIM 완벽 가이드"),
        ("japan-esim-3days-5days", "🇯🇵 일본 3·4·5·7일 eSIM 최저가 비교"),
        ("true-unlimited-vs-daily", "🔥 찐 무제한 vs 매일 1·2GB 무제한 차이"),
        ("esim-compatible-phones", "📱 아이폰·갤럭시 eSIM 지원기종 3초 확인"),
        ("esim-vs-roaming", "💸 SKT·KT·LGU+ 로밍 vs eSIM 비교"),
        ("europe-multi-country-esim", "🇪🇺 유럽 다국가 eSIM 최저가 가이드"),
    ]
    g_links = "".join(
        f'<a class="rel-chip" href="/guide/{gs}/">{gl}</a>'
        for gs, gl in all_guides if gs != slug
    )
    return f"""<!DOCTYPE html>
<html lang="ko">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>{esc(title)}</title>
  <meta name="description" content="{esc(desc)}" />
  <link rel="canonical" href="{esc(canonical)}" />
  <meta property="og:type" content="article" />
  <meta property="og:title" content="{esc(title)}" />
  <meta property="og:description" content="{esc(desc)}" />
  <meta property="og:url" content="{esc(canonical)}" />
  <meta property="og:image" content="{OG_IMAGE}" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:image" content="{OG_IMAGE}" />
  <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
  <meta name="google-adsense-account" content="ca-pub-5348371375538682" />
  <script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-5348371375538682" crossorigin="anonymous"></script>
  {tp_script}
  <script type="application/ld+json">{json.dumps(ld, ensure_ascii=False)}</script>
  <style>
    :root {{ --bg:#f8fafc; --card:#fff; --ink:#0f172a; --muted:#64748b; --line:#e2e8f0; --brand:#2563eb; }}
    * {{ box-sizing:border-box; }}
    body {{ margin:0; font-family:-apple-system,BlinkMacSystemFont,"Apple SD Gothic Neo","Pretendard","Noto Sans KR",sans-serif; background:var(--bg); color:var(--ink); line-height:1.68; }}
    .topbar {{ display:flex; align-items:center; justify-content:space-between; gap:12px; padding:12px 16px; background:#fff; border-bottom:1px solid var(--line); position:sticky; top:0; z-index:20; }}
    .brand {{ font-weight:900; font-size:18px; color:var(--ink); text-decoration:none; }}
    .brand span {{ color:var(--brand); }}
    .top-cta {{ background:var(--brand); color:#fff; text-decoration:none; font-weight:700; font-size:13px; padding:8px 14px; border-radius:10px; }}
    .wrap {{ max-width:960px; margin:0 auto; padding:18px 16px 60px; }}
    .crumb {{ font-size:12px; color:var(--muted); margin:8px 0 14px; }}
    .crumb a {{ color:var(--muted); text-decoration:none; }}
    .hero {{ background:linear-gradient(135deg,#0f172a 0%,#1e3a8a 100%); color:#fff; border-radius:18px; padding:26px 24px; margin-bottom:20px; }}
    .hero h1 {{ margin:0 0 10px; font-size:clamp(22px,3.6vw,31px); line-height:1.3; }}
    .hero p {{ margin:0 0 16px; color:#cbd5e1; font-size:14.5px; }}
    .hero-btn {{ display:inline-block; background:#38bdf8; color:#0f172a; font-weight:900; text-decoration:none; padding:12px 20px; border-radius:12px; font-size:14.5px; }}
    .sec {{ background:var(--card); border:1px solid var(--line); border-radius:16px; padding:22px; margin-bottom:18px; }}
    .sec h2 {{ margin:0 0 10px; font-size:19px; }}
    .sec p, .sec li {{ font-size:14.5px; color:#334155; }}
    .sec ul {{ padding-left:20px; }}
    .callout {{ background:#eff6ff; border:1px solid #bfdbfe; color:#1e3a8a; border-radius:12px; padding:14px 16px; margin:12px 0; font-size:14px; }}
    .warn {{ background:#fef2f2; border:1px solid #fecaca; color:#991b1b; border-radius:12px; padding:14px 16px; margin:12px 0; font-size:14px; }}
    .tbl-wrap {{ overflow-x:auto; margin-top:10px; }}
    .seo-table {{ width:100%; border-collapse:collapse; font-size:14px; min-width:540px; }}
    .seo-table th, .seo-table td {{ padding:11px 10px; border-bottom:1px solid var(--line); text-align:left; vertical-align:middle; }}
    .seo-table th {{ font-size:12px; color:var(--muted); background:#f8fafc; }}
    .seo-table .num {{ text-align:right; white-space:nowrap; }}
    .seo-table .price {{ font-weight:900; color:#dc2626; font-size:15px; }}
    .seo-table .act {{ text-align:right; white-space:nowrap; }}
    .sub-note {{ font-size:11px; color:var(--muted); }}
    .buy-btn {{ display:inline-block; background:var(--brand); color:#fff; text-decoration:none; font-weight:700; font-size:12px; padding:7px 12px; border-radius:8px; }}
    .sku-tag, .vpn-tag, .kr-tag {{ display:inline-block; font-size:10px; font-weight:700; padding:2px 5px; border-radius:5px; margin-left:4px; }}
    .sku-tag {{ background:#ede9fe; color:#6d28d9; }}
    .vpn-tag {{ background:#dcfce7; color:#15803d; }}
    .kr-tag {{ background:#fff7ed; color:#c2410c; }}
    .faq-item {{ border-bottom:1px solid var(--line); padding:12px 0; }}
    .faq-item:last-child {{ border-bottom:none; }}
    .faq-item summary {{ font-weight:700; cursor:pointer; font-size:15px; }}
    .faq-item p {{ margin:8px 0 0; font-size:14px; color:#334155; }}
    .rel-grid {{ display:flex; flex-wrap:wrap; gap:8px; margin-top:10px; }}
    .rel-chip {{ background:#f1f5f9; color:#1e293b; text-decoration:none; padding:8px 13px; border-radius:999px; font-size:13px; font-weight:700; }}
    footer {{ text-align:center; font-size:12px; color:var(--muted); margin-top:24px; }}
  </style>
</head>
<body>
  <header class="topbar">
    <a class="brand" href="/">⚡ 심모아 <span>SimMoa</span></a>
    <a class="top-cta" href="{esc(cta_href)}">실시간 최저가 비교 →</a>
  </header>
  <main class="wrap">
    <nav class="crumb"><a href="/">심모아 홈</a> &rsaquo; eSIM 가이드 &rsaquo; <strong>{esc(h1)}</strong></nav>
    <section class="hero">
      <h1>{esc(h1)}</h1>
      <p>{esc(lead)} (최종 업데이트: {esc(today_ymd)} · 15개 공식 판매처 실시간 반영)</p>
      <a class="hero-btn" href="{esc(cta_href)}">{esc(cta_text)}</a>
    </section>
    {body_html}
    <section class="sec">
      <h2>❓ 자주 묻는 질문 (FAQ)</h2>
      {faq_html}
    </section>
    <section class="sec">
      <h2>📚 다른 핵심 eSIM 가이드 보기</h2>
      <div class="rel-grid">{g_links}</div>
    </section>
    <footer>SimMoa (심모아) · 전세계 36개국 15개 공식 판매처 실시간 최저가 비교</footer>
  </main>
  <script defer src="/tracker.js?v=20261130"></script>
</body>
</html>
"""


def generate_guides(meta: dict, by_country: dict[str, list[dict]]) -> list[tuple[str, str, str]]:
    os.makedirs(GUIDE_DIR, exist_ok=True)
    today_ymd = (meta.get("updated_at") or datetime.now().strftime("%Y-%m-%d"))[:10]
    year = today_ymd[:4]
    jp = by_country.get("JP", [])
    cn = by_country.get("CN", [])
    eu = by_country.get("EU", [])

    cn_vpn_daily = pick_best_rows([p for p in cn if p.get("china_vpn_bypass")], "daily_qos", [3, 5, 7, 10], limit=8)
    cn_vpn_true = pick_best_rows([p for p in cn if p.get("china_vpn_bypass")], "true_unlimited", [3, 5, 7, 10], limit=6)
    jp_daily = pick_best_rows(jp, "daily_qos", [3, 4, 5, 7], limit=8)
    jp_true = pick_best_rows(jp, "true_unlimited", [3, 4, 5, 7], limit=6)
    eu_daily = pick_best_rows(eu, "daily_qos", [7, 10, 15, 30], limit=8)
    eu_total = pick_best_rows(eu, "total", [7, 15, 30], limit=8)

    guides_spec = [
        (
            "china-vpn-esim",
            f"{year} 중국 eSIM VPN 우회 추천 — 카톡·인스타·구글·유튜브 되는 최저가 비교 | 심모아",
            "중국 상하이·베이징·칭다오·선전·장가계 여행 필수! 별도 유료 VPN 앱 없이 카카오톡·구글맵·인스타그램·유튜브·ChatGPT가 바로 되는 중국 본토 eSIM 실시간 최저가 비교.",
            f"🇨🇳 {year} 중국 여행 eSIM 완벽 가이드 (VPN 없이 카톡·구글·유튜브 OK)",
            "중국 본토에서는 일반 와이파이나 현지 유심을 쓰면 카카오톡·구글·인스타그램·유튜브가 모두 차단됩니다. 홍콩·해외 로밍망을 경유하는 VPN 우회 eSIM만 고르면 별도 VPN 없이 바로 쓸 수 있습니다.",
            f"""
            <section class="sec">
              <h2>1. 왜 중국에서는 'VPN 우회 eSIM'을 써야 할까요?</h2>
              <p>중국 본토의 방화벽(만리방화벽) 때문에 호텔 와이파이나 중국 현지 번호 유심으로는 <strong>카카오톡·구글맵·인스타그램·유튜브·ChatGPT</strong>에 접속할 수 없습니다. 하지만 홍콩·싱가포르·해외 로밍 서버를 거치는 <strong>중국 VPN 우회 eSIM</strong>을 쓰면, 별도 VPN 앱을 켜지 않아도 한국처럼 모든 앱이 즉시 열립니다.</p>
              <div class="callout"><strong>✅ 체크포인트:</strong> 심모아에서 <code>🇨🇳 중국 본토</code>를 선택하면 <strong>🔓 중국 VPN 우회 필터가 자동 활성화</strong>되어 카톡·구글 되는 상품만 보여줍니다.</div>
            </section>
            <section class="sec">
              <h2>2. 중국 본토 VPN 우회 '매일 고속+저속 무제한' 실시간 최저가</h2>
              {render_table(cn_vpn_daily, "중국 매일 리셋 요금제를 전체 비교기에서 확인하세요.")}
            </section>
            <section class="sec">
              <h2>3. 중국 본토 VPN 우회 '🔥 찐 무제한 (속도제한 X)' 실시간 최저가</h2>
              {render_table(cn_vpn_true, "중국 찐 무제한 요금제를 전체 비교기에서 확인하세요.")}
            </section>
            """,
            [
                ("중국 eSIM을 쓰면 유료 VPN을 따로 결제할 필요가 없나요?", "네! 심모아의 중국 VPN 우회 eSIM은 홍콩/해외 로밍망으로 라우팅되므로 별도 VPN 없이 카카오톡, 구글, 유튜브, 인스타그램, ChatGPT가 모두 바로 열립니다."),
                ("상하이·칭다오·선전·장가계에서도 다 잘 터지나요?", "네, 중국 본토 전역(차이나모바일·차이나유니콤·차이나텔레콤망)에서 동일하게 작동합니다. 단, 호텔 와이파이를 켜면 다시 차단되므로 카톡·구글을 쓸 때는 와이파이를 끄고 eSIM 셀룰러 데이터를 사용하세요."),
                ("중국 eSIM은 출국 전에 설치해야 하나요?", "반드시 한국 공항 출발 전(와이파이 연결 상태)에 QR 스캔으로 미리 설치하고, 중국 도착 후 데이터 로밍만 켜시면 됩니다."),
            ],
            "/?country=CN",
            "🔓 중국 VPN 우회 전체 요금제 실시간 비교하기 →",
        ),
        (
            "true-unlimited-vs-daily",
            f"{year} eSIM '찐 무제한' vs '매일 1GB/2GB 무제한' 차이 — 속도제한 함정 피하는 법 | 심모아",
            "해외 eSIM 무제한이라고 샀는데 5Mbps·128kbps로 느려지는 이유! 진짜 속도제한 없는 찐 무제한과 매일 고속+저속 무제한의 차이를 30초 만에 정리했습니다.",
            "🔥 eSIM '찐 무제한' vs '매일 고속+저속 무제한' 완벽 비교",
            "시중 eSIM 중 '무제한'이라고 적힌 상품의 80%는 사실 하루 1~2GB만 고속이고 이후엔 128kbps~1Mbps로 느려집니다. 내 여행 스타일에 딱 맞는 요금제 고르는 법을 정리했습니다.",
            """
            <section class="sec">
              <h2>1. 한눈에 보는 3가지 eSIM 요금제 유형</h2>
              <div class="tbl-wrap"><table class="seo-table">
                <thead><tr><th>유형</th><th>고속 데이터</th><th>소진 후 속도</th><th>추천 여행자</th></tr></thead>
                <tbody>
                  <tr><td><strong>🔥 찐 무제한 (속도제한 X)</strong></td><td>일일 상한 없음 (풀스피드)</td><td>속도제한 없음 (통신사 기본 FUP만)</td><td>유튜브·릴스·영상통화·노트북 테더링 헤비유저</td></tr>
                  <tr><td><strong>⚡ 매일 고속+저속 무제한</strong></td><td>매일 500MB · 1GB · 2GB · 3GB</td><td>128kbps ~ 1Mbps 저속 무제한</td><td>지도·카톡·인스타·검색 위주 (가성비 최고!)</td></tr>
                  <tr><td><strong>📦 총량 정액형</strong></td><td>총 1GB · 3GB · 5GB · 10GB+</td><td>소진 시 차단 또는 충전</td><td>단기·장기 체류, 데이터 사용량이 일정하지 않은 분</td></tr>
                </tbody>
              </table></div>
              <div class="warn"><strong>⚠️ 주의!</strong> 일부 해외 판매처의 <code>5Mbps·10Mbps 속도 고정 무제한</code>은 일반 LTE/5G(50~300Mbps)보다 훨씬 느립니다. 심모아에서는 <strong>10Mbps 이하 속도 상한 무제한과 500MB 미만 함정 상품을 아예 비교표에서 자동 제외</strong>합니다.</div>
            </section>
            <section class="sec">
              <h2>2. 하루에 데이터를 얼마나 쓰면 어떤 걸 고를까?</h2>
              <ul>
                <li><strong>카톡 + 구글맵 + 식당 검색만:</strong> <code>⚡ 매일 500MB ~ 1GB</code> (가장 저렴! 일본 1일 200원~)</li>
                <li><strong>인스타 사진 업로드 + 릴스 조금 + 길찾기:</strong> <code>⚡ 매일 2GB ~ 3GB</code> (가장 무난한 국민 픽!)</li>
                <li><strong>유튜브 1080p + 틱톡 + 영상통화 + 핫스팟:</strong> <code>🔥 찐 무제한 (속도제한 X)</code></li>
              </ul>
            </section>
            """,
            [
                ("매일 1GB 무제한을 다 쓰면 카톡도 안 되나요?", "128kbps~384kbps 저속 무제한 구간에서도 카카오톡 텍스트 메시지와 간단한 길찾기 텍스트는 되지만, 사진 전송이나 지도 이미지 로딩은 매우 느립니다. 사진·인스타를 자주 쓰시면 매일 2GB 이상을 추천합니다."),
                ("Airalo·Nomad의 Unlimited는 왜 매일 리셋으로 분류되나요?", "Airalo 무제한은 일 3GB, Nomad 무제한은 일 2GB 소진 후 512kbps~1Mbps로 속도 제한이 걸립니다. 심모아는 이를 숨기지 않고 투명하게 '매일 고속+저속 무제한'으로 분리 표시합니다."),
            ],
            "/",
            "🔥 찐 무제한 vs 매일 고속 무제한 실시간 가격 비교하기 →",
        ),
        (
            "esim-compatible-phones",
            f"{year} 아이폰·갤럭시 eSIM 지원 기종 총정리 — *#06# 3초 확인법 & 개통 방법 | 심모아",
            "내 핸드폰이 해외여행 eSIM을 지원하는지 3초 만에 확인하는 방법(*#06# EID 확인)과 아이폰·갤럭시 지원 기종 리스트, 출국 전 설치·개통 완벽 가이드.",
            "📱 내 아이폰·갤럭시, eSIM 되나요? (3초 확인법 & 개통 가이드)",
            "eSIM은 결제 후 환불이 어려운 경우가 많으므로 구매 전 반드시 내 기기가 eSIM을 지원하는지 확인해야 합니다. 기종표를 외울 필요 없이 3초 만에 100% 정확히 확인하는 법을 알려드립니다.",
            """
            <section class="sec">
              <h2>1. 가장 확실한 3초 확인법 (*#06#)</h2>
              <div class="callout">
                <strong>전화 앱 실행 → <code>*#06#</code> 입력</strong><br/>
                화면에 <strong><code>EID</code> (32자리 숫자)</strong>가 표시되면 <strong>100% eSIM 사용 가능!</strong><br/>
                EID 항목이 아예 안 보이면 eSIM 미지원 기종(물리 유심 사용 필요)입니다.
              </div>
            </section>
            <section class="sec">
              <h2>2. 브랜드별 eSIM 지원 기종 요약</h2>
              <ul>
                <li><strong>🍎 아이폰 (iPhone):</strong> 아이폰 XS · XR · 11 · 12 · 13 · 14 · 15 · 16 · SE(2·3세대) 이상 전 모델 지원 *(단, 중국·홍콩·마카오 현지 구매 듀얼 물리심 모델 제외)*</li>
                <li><strong>🤖 국내 정발 갤럭시 (Samsung):</strong> 갤럭시 S23 · S24 · S25 시리즈, Z플립4 · 5 · 6, Z폴드4 · 5 · 6, 퀀텀4 이상 지원 *(국내 정발 S22·S21·Z플립3 이전 모델은 미지원)*</li>
                <li><strong>✅ 필수 조건:</strong> 통신사 컨트리락 해제 (국내 정상 개통 기기는 대부분 해제됨)</li>
              </ul>
            </section>
            <section class="sec">
              <h2>3. 출국 전 설치 & 현지 개통 4단계</h2>
              <ul>
                <li><strong>Step 1 (한국 출발 전 · 와이파이 필수):</strong> 메일/알림톡으로 받은 QR코드를 스캔해 eSIM 추가</li>
                <li><strong>Step 2 (이름 지정):</strong> 새 회선 이름을 <code>여행용 eSIM</code> 등으로 구분</li>
                <li><strong>Step 3 (현지 도착 후):</strong> 셀룰러 데이터 회선을 <code>여행용 eSIM</code>으로 변경 + 해당 eSIM의 <strong>데이터 로밍 ON</strong></li>
                <li><strong>Step 4 (요금 폭탄 방지):</strong> 기존 한국 유심의 <strong>데이터 로밍 OFF</strong> 확인! (문자 수신은 무료 유지 가능)</li>
              </ul>
            </section>
            """,
            [
                ("eSIM을 쓰면 한국에서 오는 인증 문자(SMS)도 받을 수 있나요?", "네! 한국 유심은 꺼두지 말고 '한국 유심 데이터 로밍 OFF'만 해두면, 데이터는 해외 eSIM으로 쓰면서 은행·카드 인증 문자는 한국 번호로 무료 수신할 수 있습니다."),
                ("QR코드는 꼭 다른 폰으로 띄워서 찍어야 하나요?", "아이폰(iOS 17+)과 최신 갤럭시는 QR 이미지를 앨범에 저장한 뒤 설정에서 '사진에서 QR 불러오기' 또는 수동 활성화 코드 복사·붙여넣기로 혼자서도 바로 설치할 수 있습니다."),
            ],
            "/",
            "⚡ 내 여행지 eSIM 실시간 최저가 보러가기 →",
        ),
        (
            "japan-esim-3days-5days",
            f"{year} 일본 eSIM 3박4일·4박5일 최저가 추천 — 도쿄·오사카·후쿠오카 로컬망 비교 | 심모아",
            "일본 도쿄·오사카·후쿠오카·삿포로·오키나와 여행 3일·4일·5일·7일 eSIM 최저가 실시간 비교! 소프트뱅크·도코모·KDDI 로컬망과 찐 무제한 가격을 한눈에 확인하세요.",
            f"🇯🇵 {year} 일본 eSIM 3일·4일·5일·7일 실시간 최저가 완벽 비교",
            "일본은 15개 eSIM 판매처 간 가격 차이가 가장 큰 나라입니다. 같은 3박4일 매일 1GB라도 어떤 곳은 2,000원대, 어떤 곳은 12,000원대라 비교하고 사면 최대 80% 아낄 수 있습니다.",
            f"""
            <section class="sec">
              <h2>1. 일본 eSIM 고를 때 꼭 볼 2가지 (로컬망 vs 로밍망)</h2>
              <ul>
                <li><strong>로컬망 (도코모 · 소프트뱅크 · KDDI 직결):</strong> 응답 속도(핑)가 빨라 일본 지하철·도심·구글맵 길찾기가 쾌적합니다.</li>
                <li><strong>옵션 자동선택 직행:</strong> 심모아에서 <code>옵션자동선택</code> 배지가 붙은 상품은 누르자마자 선택한 일수·용량 그대로 결제 직전 화면으로 이동합니다.</li>
              </ul>
            </section>
            <section class="sec">
              <h2>2. 일본 3·4·5·7일 '매일 고속+저속 무제한' 실시간 최저가</h2>
              {render_table(jp_daily, "일본 매일 리셋 요금제를 전체 비교기에서 확인하세요.")}
            </section>
            <section class="sec">
              <h2>3. 일본 3·4·5·7일 '🔥 찐 무제한 (속도제한 X)' 실시간 최저가</h2>
              {render_table(jp_true, "일본 찐 무제한 요금제를 전체 비교기에서 확인하세요.")}
            </section>
            """,
            [
                ("일본 3박4일 여행이면 eSIM 3일권 vs 4일권 중 뭘 사야 하나요?", "입국일과 출국일 포함 4일 동안 쓰시려면 4일권이 안전합니다. 단, 24시간 단위 카운트 상품은 첫날 오후 도착·마지막 날 오전 출발이라면 3일(72시간)권으로도 충분할 수 있습니다."),
                ("도쿄·오사카·후쿠오카·오키나와 어디든 똑같은 일본 eSIM 쓰면 되나요?", "네! 일본 eSIM은 도쿄·오사카·교토·후쿠오카·삿포로·오키나와·나고야 등 일본 전역에서 동일하게 사용됩니다."),
            ],
            "/?country=JP&days=4",
            "🇯🇵 일본 eSIM 전체 1,000+개 요금제 실시간 비교하기 →",
        ),
        (
            "esim-vs-roaming",
            f"{year} SKT baro · KT 함께ON · LGU+ 로밍 vs 해외 eSIM 가격·장단점 비교 | 심모아",
            "해외여행 통신사 로밍(SKT 바로·KT 함께ON·LGU+ 로밍패스)과 eSIM 가격 비교! 3~4GB 기준 29,000~33,000원 vs eSIM 2,000~8,000원으로 최대 94% 절약하는 법.",
            f"💸 {year} 통신사 로밍 (SKT·KT·LGU+) vs 해외 eSIM 완벽 비교",
            "매번 편하다는 이유로 통신사 로밍 3~4만 원을 내고 계셨나요? eSIM을 쓰면 똑같은 현지 통신망을 쓰면서 통신비를 70~94%까지 줄일 수 있습니다.",
            """
            <section class="sec">
              <h2>1. 통신 3사 로밍 vs 해외 eSIM 가격 비교표</h2>
              <div class="tbl-wrap"><table class="seo-table">
                <thead><tr><th>구분</th><th>대표 상품</th><th>데이터 용량</th><th class="num">가격</th></tr></thead>
                <tbody>
                  <tr><td><strong>SKT</strong></td><td>baro 3GB / 6GB / 12GB (최대 30일)</td><td>3GB ~ 12GB</td><td class="num price">29,000원 ~ 59,000원</td></tr>
                  <tr><td><strong>KT</strong></td><td>로밍 데이터 함께ON 4GB / 8GB</td><td>4GB ~ 8GB</td><td class="num price">33,000원 ~ 44,000원</td></tr>
                  <tr><td><strong>LGU+</strong></td><td>로밍패스 3GB / 8GB</td><td>3GB ~ 8GB</td><td class="num price">29,000원 ~ 44,000원</td></tr>
                  <tr><td><strong>⚡ 해외 eSIM (심모아)</strong></td><td>일본·베트남·중국·유럽 5일 매일 1~2GB</td><td>총 5GB ~ 10GB+</td><td class="num price" style="color:#059669;">2,000원 ~ 9,000원대</td></tr>
                </tbody>
              </table></div>
            </section>
            <section class="sec">
              <h2>2. 언제 로밍이 유리하고, 언제 eSIM이 압도적으로 유리할까?</h2>
              <ul>
                <li><strong>eSIM 압승 (여행자의 90%):</strong> 1인~2인 여행, 데이터를 넉넉히 쓰면서 2~4만 원 아끼고 싶을 때, 중국에서 VPN 없이 카톡·구글 쓰고 싶을 때!</li>
                <li><strong>통신사 로밍 고려:</strong> 한국 번호로 해외에서 음성 전화를 매우 자주 걸고 받아야 하는 출장자, 또는 eSIM 미지원 구형 스마트폰 사용자.</li>
              </ul>
            </section>
            """,
            [
                ("eSIM을 써도 SKT baro 무료통화 대신 카톡 보이스톡으로 통화할 수 있나요?", "네! eSIM 고속 데이터로 카카오톡 보이스톡·페이스톡 통화가 깔끔하게 되며, 카드·은행 인증 문자(SMS)도 기존 한국 유심으로 무료 수신됩니다."),
                ("eSIM 설치가 어렵지 않나요?", "QR코드 한 번 찍고 현지 도착해서 데이터 로밍 스위치만 켜면 1분 만에 끝납니다. 유심 핀으로 칩을 갈아 끼우다 잃어버릴 걱정도 없습니다."),
            ],
            "/",
            "💸 로밍 대비 얼마 아끼는지 실시간 계산해보기 →",
        ),
        (
            "europe-multi-country-esim",
            f"{year} 유럽 다국가 eSIM 추천 — 프랑스·이탈리아·스위스·영국·스페인 최저가 비교 | 심모아",
            "유럽 30~42개국을 국경 넘을 때마다 자동 연결되는 통합 eSIM 최저가 비교! 스위스·영국 포함 여부와 7일·10일·15일·30일 요금제를 실시간으로 비교하세요.",
            f"🇪🇺 {year} 유럽 다국가(30~42개국) eSIM 최저가 완벽 가이드",
            "파리→인터라켄→밀라노→로마→바르셀로나처럼 여러 나라를 기차·저가항공으로 이동할 때는 나라마다 살 필요 없이 '유럽 다국가 통합 eSIM' 하나면 국경을 넘어도 자동으로 이어집니다.",
            f"""
            <section class="sec">
              <h2>1. 유럽 eSIM 고를 때 꼭 확인할 2가지</h2>
              <ul>
                <li><strong>스위스·영국 포함 여부:</strong> 비EU 국가인 스위스·영국이 포함된 '유럽 33~42개국' 상품인지 확인하세요! (심모아 유럽 다국가 상품 대부분 포함)</li>
                <li><strong>장기 여행(10~30일)은 총량 정액형도 가성비 최고:</strong> 매일 데이터를 균일하게 쓰지 않는 유럽 배낭·신혼여행은 <code>총 10GB~30GB (30일)</code> 정액형이 훨씬 저렴한 경우가 많습니다.</li>
              </ul>
            </section>
            <section class="sec">
              <h2>2. 유럽 다국가 '매일 고속+저속 무제한' 실시간 최저가</h2>
              {render_table(eu_daily, "유럽 매일 리셋 요금제를 전체 비교기에서 확인하세요.")}
            </section>
            <section class="sec">
              <h2>3. 유럽 다국가 '📦 총량 정액형 (7일·15일·30일)' 실시간 최저가</h2>
              {render_table(eu_total, "유럽 총량 정액 요금제를 전체 비교기에서 확인하세요.")}
            </section>
            """,
            [
                ("유럽 다국가 eSIM은 기차로 국경을 넘을 때 설정을 다시 해야 하나요?", "아니요! 데이터 로밍만 켜두면 프랑스에서 스위스·이탈리아로 국경을 넘을 때 1~2분 내로 현지 통신망에 자동 재연결됩니다."),
                ("유럽에서 스위스와 영국도 같이 되나요?", "네, 유럽 33개국~42개국 통합 상품 대부분이 스위스와 영국을 포함합니다. 구매 페이지 상세 지원 국가 리스트에서 한 번 더 확인해 주세요."),
            ],
            "/?country=EU&days=10",
            "🇪🇺 유럽 다국가 전체 1,100+개 요금제 실시간 비교하기 →",
        ),
    ]

    created = []
    for slug, title, desc, h1, lead, body, faqs, cta_href, cta_text in guides_spec:
        out_dir = os.path.join(GUIDE_DIR, slug)
        os.makedirs(out_dir, exist_ok=True)
        html_out = _render_guide_page(slug, title, desc, h1, lead, body, faqs, cta_href, cta_text, meta)
        with open(os.path.join(out_dir, "index.html"), "w", encoding="utf-8") as f:
            f.write(html_out)
        created.append((slug, title, desc))
    return created


def write_rss_feed(guides: list[tuple[str, str, str]], countries: list[dict], by_country: dict[str, list[dict]], meta: dict):
    pub_rfc = datetime.now(timezone.utc).strftime("%a, %d %b %Y %H:%M:%S +0000")
    items = []
    for slug, title, desc in guides:
        u = f"{SITE_URL}/guide/{slug}/"
        items.append(
            f"    <item>\n"
            f"      <title>{esc(title)}</title>\n"
            f"      <link>{u}</link>\n"
            f"      <guid>{u}</guid>\n"
            f"      <pubDate>{pub_rfc}</pubDate>\n"
            f"      <description>{esc(desc)}</description>\n"
            f"    </item>"
        )
    for c in [x for x in countries if x.get("popular")][:14]:
        ps = by_country.get(c["code"], [])
        if not ps:
            continue
        low = min(ps, key=lambda x: x["price_krw"])["price_krw"]
        sname = c["name"].split("(")[0]
        u = f"{SITE_URL}/esim/{c['airalo']}/"
        t = f"{c['flag']} {sname} eSIM 실시간 최저가 비교 — {fmt_krw(low)}~ ({len(ps):,}개 요금제)"
        d = f"{sname} 해외여행 eSIM 15개 공식 판매처 {len(ps):,}개 실시간 최저가 비교 (최저 {fmt_krw(low)}~)."
        items.append(
            f"    <item>\n"
            f"      <title>{esc(t)}</title>\n"
            f"      <link>{u}</link>\n"
            f"      <guid>{u}</guid>\n"
            f"      <pubDate>{pub_rfc}</pubDate>\n"
            f"      <description>{esc(d)}</description>\n"
            f"    </item>"
        )
    rss = (
        '<?xml version="1.0" encoding="UTF-8"?>\n'
        '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">\n'
        '  <channel>\n'
        '    <title>심모아 SimMoa — 해외여행 eSIM 실시간 최저가 비교</title>\n'
        f'    <link>{SITE_URL}/</link>\n'
        f'    <atom:link href="{SITE_URL}/feed.xml" rel="self" type="application/rss+xml" />\n'
        '    <description>전세계 36개국 15개 공식 판매처 32,800+개 eSIM 실시간 원화 최저가 비교 및 여행 가이드</description>\n'
        '    <language>ko</language>\n'
        f'    <lastBuildDate>{pub_rfc}</lastBuildDate>\n'
        + "\n".join(items)
        + "\n  </channel>\n</rss>\n"
    )
    with open(os.path.join(BASE_DIR, "feed.xml"), "w", encoding="utf-8") as f:
        f.write(rss)
    print(f"[seo] Generated RSS feed.xml ({len(items)} items)")


def generate_all():
    with open(os.path.join(DATA_DIR, "meta.json"), "r", encoding="utf-8") as f:
        meta = json.load(f)

    countries = meta.get("countries", [])
    today_ymd = (meta.get("updated_at") or datetime.now().strftime("%Y-%m-%d"))[:10]
    os.makedirs(ESIM_DIR, exist_ok=True)

    sitemap_urls = [
        f'  <url><loc>{SITE_URL}/</loc><lastmod>{today_ymd}</lastmod><changefreq>daily</changefreq><priority>1.0</priority></url>'
    ]
    built = 0
    by_country: dict[str, list[dict]] = {}

    for c in countries:
        cpath = os.path.join(DATA_DIR, "countries", f"{c['code']}.json")
        if not os.path.exists(cpath):
            continue
        with open(cpath, "r", encoding="utf-8") as f:
            plans = json.load(f)
        by_country[c["code"]] = plans
        slug, page_html = build_country_page(c, plans, meta, countries)
        if not page_html:
            continue
        out_dir = os.path.join(ESIM_DIR, slug)
        os.makedirs(out_dir, exist_ok=True)
        with open(os.path.join(out_dir, "index.html"), "w", encoding="utf-8") as f:
            f.write(page_html)
        prio = "0.9" if c.get("popular") else "0.8"
        sitemap_urls.append(
            f'  <url><loc>{SITE_URL}/esim/{slug}/</loc><lastmod>{today_ymd}</lastmod><changefreq>daily</changefreq><priority>{prio}</priority></url>'
        )
        built += 1

    guides = generate_guides(meta, by_country)
    for gslug, _, _ in guides:
        sitemap_urls.append(
            f'  <url><loc>{SITE_URL}/guide/{gslug}/</loc><lastmod>{today_ymd}</lastmod><changefreq>weekly</changefreq><priority>0.9</priority></url>'
        )

    write_rss_feed(guides, countries, by_country, meta)

    sitemap_xml = (
        '<?xml version="1.0" encoding="UTF-8"?>\n'
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
        + "\n".join(sitemap_urls)
        + "\n</urlset>\n"
    )
    with open(os.path.join(BASE_DIR, "sitemap.xml"), "w", encoding="utf-8") as f:
        f.write(sitemap_xml)

    print(f"[seo] Generated {built} country pages + {len(guides)} guide pages + feed.xml + sitemap.xml ({len(sitemap_urls)} URLs)")


if __name__ == "__main__":
    generate_all()
