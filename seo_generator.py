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
from datetime import datetime

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATA_DIR = os.path.join(BASE_DIR, "data")
ESIM_DIR = os.path.join(BASE_DIR, "esim")
SITE_URL = "https://simmoa.com"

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
      SimMoa (심모아) · 13개 공식 판매처 100% 실시간 공개 가격 비교 · 일부 제휴 링크를 통해 구매 시 소정의 수수료를 받을 수 있으나 구매자 추가 비용은 없습니다.
    </footer>
  </main>
  <script defer src="/tracker.js?v=20261130"></script>
</body>
</html>
"""
    return slug, page_html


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

    for c in countries:
        cpath = os.path.join(DATA_DIR, "countries", f"{c['code']}.json")
        if not os.path.exists(cpath):
            continue
        with open(cpath, "r", encoding="utf-8") as f:
            plans = json.load(f)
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

    sitemap_xml = (
        '<?xml version="1.0" encoding="UTF-8"?>\n'
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
        + "\n".join(sitemap_urls)
        + "\n</urlset>\n"
    )
    with open(os.path.join(BASE_DIR, "sitemap.xml"), "w", encoding="utf-8") as f:
        f.write(sitemap_xml)

    print(f"[seo] Generated {built} country SEO pages in /esim/*/index.html + updated sitemap.xml ({len(sitemap_urls)} URLs)")


if __name__ == "__main__":
    generate_all()
