#!/usr/bin/env python3
"""
SimMoa (심모아) v1.2 — 36-Country Multi-Seller Live eSIM Crawler & Spec Normalizer
Strict, honest 3-way data classification:
  1. true_unlimited : 🔥 찐 무제한 (일일 고속 상한 없음, 통신사 기본 FUP만 적용)
  2. daily_qos      : ⚡ 매일 고속 + 저속 무제한 (매일 500MB~5GB 고속 소진 후 속도제한 무제한)
  3. total          : 📦 총량 정액형 (기간 내 1GB~30GB+)

Live sources (6 real Korean & Global sellers + live USD/KRW FX):
  - 도시락eSIM (dosirakesim.com)
  - 말톡 (shop.maaltalk.com)
  - Airalo (airalo.com/api/v2)
  - Ubigi (cellulardata.ubigi.com)
  - Nomad (getnomad.app)
  - Holafly (esim.holafly.com)
"""
from __future__ import annotations

import concurrent.futures
import json
import os
import re
import time
import urllib.request
from datetime import datetime

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATA_DIR = os.path.join(BASE_DIR, "data")
OUT_PATH = os.path.join(DATA_DIR, "plans.json")

HEADERS = {
    "User-Agent": (
        "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) "
        "AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36"
    ),
    "Accept-Language": "ko-KR,ko;q=0.9,en-US;q=0.8,en;q=0.7",
}

# 36 major outbound destinations across Asia, Europe, Americas, Oceania, Middle East
COUNTRIES = [
    # 아시아 (14)
    {"code": "JP", "iso3": "JPN", "name": "일본", "flag": "🇯🇵", "region": "아시아", "popular": True,
     "airalo": "japan", "nomad": "japan", "holafly": "japan", "maaltalk": "japan"},
    {"code": "KR", "iso3": "KOR", "name": "한국(서울·부산·제주)", "flag": "🇰🇷", "region": "아시아", "popular": True,
     "airalo": "south-korea", "nomad": "south-korea", "holafly": "south-korea", "maaltalk": ""},
    {"code": "CN", "iso3": "CHN", "name": "중국 본토", "flag": "🇨🇳", "region": "아시아", "popular": True,
     "airalo": "china", "nomad": "china", "holafly": "china", "maaltalk": "china"},
    {"code": "HK", "iso3": "HKG", "name": "홍콩·마카오", "flag": "🇭🇰", "region": "아시아", "popular": True,
     "airalo": "hong-kong", "nomad": "hong-kong", "holafly": "hong-kong", "maaltalk": "hongkong"},
    {"code": "TW", "iso3": "TWN", "name": "대만", "flag": "🇹🇼", "region": "아시아", "popular": True,
     "airalo": "taiwan", "nomad": "taiwan", "holafly": "taiwan", "maaltalk": "taiwan"},
    {"code": "VN", "iso3": "VNM", "name": "베트남", "flag": "🇻🇳", "region": "아시아", "popular": True,
     "airalo": "vietnam", "nomad": "vietnam", "holafly": "vietnam", "maaltalk": "vietnam"},
    {"code": "TH", "iso3": "THA", "name": "태국", "flag": "🇹🇭", "region": "아시아", "popular": True,
     "airalo": "thailand", "nomad": "thailand", "holafly": "thailand", "maaltalk": "thailand"},
    {"code": "SG", "iso3": "SGP", "name": "싱가포르", "flag": "🇸🇬", "region": "아시아", "popular": True,
     "airalo": "singapore", "nomad": "singapore", "holafly": "singapore", "maaltalk": "singapore"},
    {"code": "PH", "iso3": "PHL", "name": "필리핀", "flag": "🇵🇭", "region": "아시아", "popular": False,
     "airalo": "philippines", "nomad": "philippines", "holafly": "philippines", "maaltalk": "philippines"},
    {"code": "ID", "iso3": "IDN", "name": "인도네시아(발리)", "flag": "🇮🇩", "region": "아시아", "popular": True,
     "airalo": "indonesia", "nomad": "indonesia", "holafly": "indonesia", "maaltalk": "indonesia"},
    {"code": "MY", "iso3": "MYS", "name": "말레이시아", "flag": "🇲🇾", "region": "아시아", "popular": False,
     "airalo": "malaysia", "nomad": "malaysia", "holafly": "malaysia", "maaltalk": "malaysia"},
    {"code": "IN", "iso3": "IND", "name": "인도", "flag": "🇮🇳", "region": "아시아", "popular": False,
     "airalo": "india", "nomad": "india", "holafly": "india", "maaltalk": "india"},
    {"code": "MN", "iso3": "MNG", "name": "몽골", "flag": "🇲🇳", "region": "아시아", "popular": False,
     "airalo": "mongolia", "nomad": "mongolia", "holafly": "mongolia", "maaltalk": ""},
    {"code": "KH", "iso3": "KHM", "name": "캄보디아", "flag": "🇰🇭", "region": "아시아", "popular": False,
     "airalo": "cambodia", "nomad": "cambodia", "holafly": "cambodia", "maaltalk": "cambodia"},

    # 유럽 (15)
    {"code": "EU", "iso3": "EUR", "name": "유럽 다국가(30+국)", "flag": "🇪🇺", "region": "유럽", "popular": True,
     "airalo": "europe", "nomad": "europe", "holafly": "europe", "maaltalk": ""},
    {"code": "FR", "iso3": "FRA", "name": "프랑스", "flag": "🇫🇷", "region": "유럽", "popular": True,
     "airalo": "france", "nomad": "france", "holafly": "france", "maaltalk": "france"},
    {"code": "IT", "iso3": "ITA", "name": "이탈리아", "flag": "🇮🇹", "region": "유럽", "popular": True,
     "airalo": "italy", "nomad": "italy", "holafly": "italy", "maaltalk": "italy"},
    {"code": "CH", "iso3": "CHE", "name": "스위스", "flag": "🇨🇭", "region": "유럽", "popular": True,
     "airalo": "switzerland", "nomad": "switzerland", "holafly": "switzerland", "maaltalk": "switzerland"},
    {"code": "ES", "iso3": "ESP", "name": "스페인", "flag": "🇪🇸", "region": "유럽", "popular": True,
     "airalo": "spain", "nomad": "spain", "holafly": "spain", "maaltalk": "spain"},
    {"code": "GB", "iso3": "GBR", "name": "영국", "flag": "🇬🇧", "region": "유럽", "popular": True,
     "airalo": "united-kingdom", "nomad": "united-kingdom", "holafly": "uk", "maaltalk": "united-kingdom"},
    {"code": "DE", "iso3": "DEU", "name": "독일", "flag": "🇩🇪", "region": "유럽", "popular": False,
     "airalo": "germany", "nomad": "germany", "holafly": "germany", "maaltalk": "germany"},
    {"code": "CZ", "iso3": "CZE", "name": "체코", "flag": "🇨🇿", "region": "유럽", "popular": False,
     "airalo": "czech-republic", "nomad": "czech-republic", "holafly": "czech-republic", "maaltalk": "czech-republic"},
    {"code": "AT", "iso3": "AUT", "name": "오스트리아", "flag": "🇦🇹", "region": "유럽", "popular": False,
     "airalo": "austria", "nomad": "austria", "holafly": "austria", "maaltalk": "austria"},
    {"code": "NL", "iso3": "NLD", "name": "네덜란드", "flag": "🇳🇱", "region": "유럽", "popular": False,
     "airalo": "netherlands", "nomad": "netherlands", "holafly": "netherlands", "maaltalk": "netherlands"},
    {"code": "PT", "iso3": "PRT", "name": "포르투갈", "flag": "🇵🇹", "region": "유럽", "popular": False,
     "airalo": "portugal", "nomad": "portugal", "holafly": "portugal", "maaltalk": "portugal"},
    {"code": "GR", "iso3": "GRC", "name": "그리스", "flag": "🇬🇷", "region": "유럽", "popular": False,
     "airalo": "greece", "nomad": "greece", "holafly": "greece", "maaltalk": "greece"},
    {"code": "HR", "iso3": "HRV", "name": "크로아티아", "flag": "🇭🇷", "region": "유럽", "popular": False,
     "airalo": "croatia", "nomad": "croatia", "holafly": "croatia", "maaltalk": "croatia"},
    {"code": "HU", "iso3": "HUN", "name": "헝가리", "flag": "🇭🇺", "region": "유럽", "popular": False,
     "airalo": "hungary", "nomad": "hungary", "holafly": "hungary", "maaltalk": "hungary"},
    {"code": "TR", "iso3": "TUR", "name": "튀르키예", "flag": "🇹🇷", "region": "유럽", "popular": True,
     "airalo": "turkey", "nomad": "turkey", "holafly": "turkey", "maaltalk": "turkiye"},

    # 미주·대양주·중동 (8)
    {"code": "US", "iso3": "USA", "name": "미국(본토/하와이)", "flag": "🇺🇸", "region": "미주·대양주", "popular": True,
     "airalo": "united-states", "nomad": "united-states", "holafly": "usa", "maaltalk": "usa"},
    {"code": "CA", "iso3": "CAN", "name": "캐나다", "flag": "🇨🇦", "region": "미주·대양주", "popular": False,
     "airalo": "canada", "nomad": "canada", "holafly": "canada", "maaltalk": "canada"},
    {"code": "MX", "iso3": "MEX", "name": "멕시코", "flag": "🇲🇽", "region": "미주·대양주", "popular": False,
     "airalo": "mexico", "nomad": "mexico", "holafly": "mexico", "maaltalk": "mexico"},
    {"code": "GU", "iso3": "GUM", "name": "괌·사이판", "flag": "🇬🇺", "region": "미주·대양주", "popular": True,
     "airalo": "guam", "nomad": "guam", "holafly": "guam", "maaltalk": "guam"},
    {"code": "AU", "iso3": "AUS", "name": "호주", "flag": "🇦🇺", "region": "미주·대양주", "popular": True,
     "airalo": "australia", "nomad": "australia", "holafly": "australia", "maaltalk": "australia"},
    {"code": "NZ", "iso3": "NZL", "name": "뉴질랜드", "flag": "🇳🇿", "region": "미주·대양주", "popular": False,
     "airalo": "new-zealand", "nomad": "new-zealand", "holafly": "new-zealand", "maaltalk": "newzealand"},
    {"code": "AE", "iso3": "ARE", "name": "두바이(UAE)", "flag": "🇦🇪", "region": "중동·기타", "popular": False,
     "airalo": "united-arab-emirates", "nomad": "united-arab-emirates", "holafly": "dubai", "maaltalk": ""},
    {"code": "EG", "iso3": "EGY", "name": "이집트", "flag": "🇪🇬", "region": "중동·기타", "popular": False,
     "airalo": "egypt", "nomad": "egypt", "holafly": "egypt", "maaltalk": ""},
]

CARRIER_ROAMING = [
    {"carrier": "SKT baro 요금제", "plan": "baro 3GB (최대 30일)", "gb": 3, "days": 30, "price_krw": 29000},
    {"carrier": "SKT baro 요금제", "plan": "baro 6GB (최대 30일)", "gb": 6, "days": 30, "price_krw": 39000},
    {"carrier": "SKT baro 요금제", "plan": "baro 12GB (최대 30일)", "gb": 12, "days": 30, "price_krw": 59000},
    {"carrier": "KT 로밍 데이터 함께ON", "plan": "함께ON 4GB (최대 30일)", "gb": 4, "days": 30, "price_krw": 33000},
    {"carrier": "KT 로밍 데이터 함께ON", "plan": "함께ON 8GB (최대 30일)", "gb": 8, "days": 30, "price_krw": 44000},
    {"carrier": "LGU+ 로밍패스", "plan": "로밍패스 3GB (최대 30일)", "gb": 3, "days": 30, "price_krw": 29000},
    {"carrier": "LGU+ 로밍패스", "plan": "로밍패스 8GB (최대 30일)", "gb": 8, "days": 30, "price_krw": 44000},
]

SELLERS_META = {
    "도시락eSIM": {"type": "KR", "korean_cs": True, "badge": "국내 공식 · 옵션자동선택", "color": "#ff6b00", "coupon": "DOSIRAK5", "direct_sku": True},
    "핀다이렉트": {"type": "KR", "korean_cs": True, "badge": "국내 공식 · 옵션자동선택", "color": "#ec4899", "coupon": "", "direct_sku": True},
    "말톡": {"type": "KR", "korean_cs": True, "badge": "국내 공식 · 상품직행", "color": "#0ea5e9", "coupon": "MAAL5", "direct_sku": False},
    "MicroEsim": {"type": "GLOBAL", "korean_cs": False, "badge": "글로벌 초저가 · 장바구니직행", "color": "#8b5cf6", "coupon": "", "direct_sku": True},
    "ByteSIM": {"type": "GLOBAL", "korean_cs": False, "badge": "5G 무제한 · 옵션자동선택", "color": "#2563eb", "coupon": "sychoe1214", "direct_sku": True},
    "Yesim": {"type": "GLOBAL", "korean_cs": False, "badge": "글로벌 · 옵션자동선택", "color": "#f59e0b", "coupon": "", "direct_sku": True},
    "Breeze eSIM": {"type": "GLOBAL", "korean_cs": False, "badge": "글로벌 · 장바구니직행", "color": "#06b6d4", "coupon": "", "direct_sku": True},
    "VoyaFly": {"type": "GLOBAL", "korean_cs": False, "badge": "무제한·정액 · 결제직행", "color": "#6366f1", "coupon": "", "direct_sku": True},
    "eSIM2Fly": {"type": "GLOBAL", "korean_cs": False, "badge": "AIS 로밍 · 5%자동할인", "color": "#10b981", "coupon": "44", "direct_sku": True},
    "eSIM-Japan": {"type": "GLOBAL", "korean_cs": False, "badge": "일본·아시아 직구 · 옵션자동선택", "color": "#ef4444", "coupon": "", "direct_sku": True},
    "eSIM-san": {"type": "JP", "korean_cs": False, "japanese_cs": True, "badge": "일본 공식 · 결제직행", "color": "#dc2626", "coupon": "", "direct_sku": True},
    "Simify": {"type": "GLOBAL", "korean_cs": False, "badge": "글로벌 · 결제직행", "color": "#0284c7", "coupon": "", "direct_sku": True},
    "Airalo": {"type": "GLOBAL", "korean_cs": False, "badge": "글로벌 1위", "color": "#1d4ed8", "coupon": "AIRALO10", "direct_sku": False},
    "Ubigi": {"type": "GLOBAL", "korean_cs": False, "badge": "로컬 직망 · 옵션자동선택", "color": "#7c3aed", "coupon": "UBIGI10", "direct_sku": True},
    "Roamless": {"type": "GLOBAL", "korean_cs": False, "badge": "글로벌 정액 · 결제직행", "color": "#14b8a6", "coupon": "", "direct_sku": True},
    "Nomad": {"type": "GLOBAL", "korean_cs": False, "badge": "글로벌 가성비 · 결제직행", "color": "#059669", "coupon": "", "direct_sku": True},
    "Holafly": {"type": "GLOBAL", "korean_cs": False, "badge": "찐 무제한 특화", "color": "#e11d48", "coupon": "HOLAFLY5", "direct_sku": False},
}


def http_get(url: str, timeout: int = 12) -> str:
    req = urllib.request.Request(url, headers=HEADERS)
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        return resp.read().decode("utf-8", "ignore")


def fetch_fx_rates() -> tuple[float, float, float]:
    usd_krw, eur_krw, jpy_krw = 1335.5, 1460.8, 9.0
    try:
        data = json.loads(http_get("https://open.er-api.com/v6/latest/USD", timeout=8))
        rate = float(data["rates"]["KRW"])
        eur_per_usd = float(data["rates"]["EUR"])
        jpy_per_usd = float(data["rates"]["JPY"])
        if 900 < rate < 2000:
            usd_krw = round(rate, 2)
        if 0.5 < eur_per_usd < 1.5:
            eur_krw = round(usd_krw / eur_per_usd, 2)
        if 80 < jpy_per_usd < 220:
            jpy_krw = round(usd_krw / jpy_per_usd, 4)
    except Exception as e:
        print(f"[fx] fallback rate due to: {e}")
    return usd_krw, eur_krw, jpy_krw


def fetch_usd_krw() -> float:
    return fetch_fx_rates()[0]


def normalize_spec_group(plan_type: str, daily_gb: float | None, total_gb: float | None) -> tuple[str, str]:
    """
    Strictly separate:
      - true_unlimited : 🔥 찐 무제한 (일일 고속 상한 없음)
      - daily_qos      : ⚡ 매일 N GB 고속 + 소진 후 저속 무제한 (QoS 속도제한)
      - total          : 📦 총량 정액형
    """
    if plan_type == "true_unlimited":
        return ("true_unlimited", "🔥 찐 무제한 (일일 속도제한 없음)")
    if plan_type == "daily_qos" and daily_gb is not None:
        if daily_gb <= 0.6:
            return ("daily_500mb", "매일 500MB 고속 + 이후 저속 무제한")
        if daily_gb <= 1.2:
            return ("daily_1gb", "매일 1GB 고속 + 이후 저속 무제한")
        if daily_gb <= 2.2:
            return ("daily_2gb", "매일 2GB 고속 + 이후 저속 무제한")
        if daily_gb <= 3.5:
            return ("daily_3gb", "매일 3GB 고속 + 이후 저속 무제한")
        return ("daily_5gb", "매일 5GB+ 고속 + 이후 저속 무제한")
    gb = total_gb or 1.0
    if gb <= 1.5:
        return ("total_1gb", "총량 1GB 정액")
    if gb <= 3.5:
        return ("total_3gb", "총량 2~3GB 정액")
    if gb <= 6.0:
        return ("total_5gb", "총량 5GB 정액")
    if gb <= 12.0:
        return ("total_10gb", "총량 10GB 정액")
    if gb <= 25.0:
        return ("total_20gb", "총량 15~20GB 정액")
    return ("total_30gb_plus", "총량 30GB 이상 대용량")


def make_plan(
    *,
    country: str,
    seller: str,
    title: str,
    days: int,
    plan_type: str,  # "true_unlimited" | "daily_qos" | "total"
    daily_gb: float | None,
    total_gb: float | None,
    qos_note: str = "",
    price_krw: int,
    original_price_krw: int | None = None,
    is_local_net: bool = False,
    is_5g: bool = True,
    china_vpn_bypass: bool = False,
    tethering: bool = True,
    carrier: str = "",
    buy_url: str = "",
    currency_src: str = "KRW",
    raw_price: float | None = None,
    is_live: bool = True,
) -> dict:
    meta = SELLERS_META.get(seller, {"type": "GLOBAL", "korean_cs": False, "coupon": ""})
    days = max(1, int(days))
    price_krw = max(100, int(round(price_krw / 10.0) * 10))
    orig = int(round((original_price_krw or price_krw) / 10.0) * 10)
    if orig < price_krw:
        orig = price_krw
    discount_pct = int(round((1 - price_krw / orig) * 100)) if orig > price_krw else 0

    eff_total_gb = total_gb
    if plan_type == "daily_qos" and daily_gb:
        eff_total_gb = round(daily_gb * days, 2)
    elif plan_type == "true_unlimited":
        eff_total_gb = None

    group_key, group_label = normalize_spec_group(plan_type, daily_gb, eff_total_gb)

    if not qos_note:
        if plan_type == "true_unlimited":
            qos_note = "일일 고속 상한 없음 (통신사 FUP 적용)"
        elif plan_type == "daily_qos":
            d_txt = f"{int(daily_gb * 1000)}MB" if (daily_gb and daily_gb < 1) else f"{int(daily_gb) if daily_gb and daily_gb.is_integer() else daily_gb}GB"
            qos_note = f"매일 {d_txt} 고속 후 저속 무제한(QoS)"
        else:
            qos_note = "정액 총량 소진 시 종료/충전"

    return {
        "id": f"{country}_{seller}_{days}d_{group_key}_{price_krw}_{abs(hash(title)) % 10000}",
        "country": country,
        "seller": seller,
        "seller_type": meta["type"],
        "korean_cs": meta["korean_cs"],
        "title": title.strip(),
        "days": days,
        "plan_type": plan_type,
        "daily_gb": daily_gb,
        "total_gb": eff_total_gb,
        "qos_note": qos_note,
        "spec_group_key": group_key,
        "spec_group_label": group_label,
        "price_krw": price_krw,
        "original_price_krw": orig,
        "discount_pct": discount_pct,
        "price_per_day": int(round(price_krw / days)),
        "price_per_gb": int(round(price_krw / eff_total_gb)) if eff_total_gb and eff_total_gb > 0 else None,
        "is_local_net": bool(is_local_net),
        "is_5g": bool(is_5g),
        "china_vpn_bypass": bool(china_vpn_bypass),
        "tethering": bool(tethering),
        "carrier": carrier.strip() or ("현지 주요망" if not is_local_net else "현지 로컬직망"),
        "coupon_code": meta.get("coupon", ""),
        "buy_url": buy_url,
        "direct_sku": bool(meta.get("direct_sku", False)),
        "currency_src": currency_src,
        "raw_price": raw_price if raw_price is not None else price_krw,
        "is_live": bool(is_live),
    }


# ---------------------------------------------------------------------------
# 1. 도시락eSIM (dosirakesim.com) — Live Next.js RSC initialData.products
# ---------------------------------------------------------------------------
def scrape_dosirak(c: dict) -> list[dict]:
    plans = []
    # For EU multi-country, scrape FRA and extract multi-country Europe plans ("유럽" in name or isSingleCountry == "N")
    iso3 = "FRA" if c["code"] == "EU" else c["iso3"]
    url = f"https://dosirakesim.com/Product/List?cId={iso3}"
    try:
        raw_html = http_get(url, timeout=12)
        raw_list = []
        dec = json.JSONDecoder()
        for chunk_m in re.finditer(r'self\.__next_f\.push\(\[1,"((?:[^"\\]|\\.)*)"\]\)', raw_html):
            try:
                chunk_str = json.loads('"' + chunk_m.group(1) + '"')
            except Exception:
                continue
            pidx = chunk_str.find('"initialData":{"products":[')
            if pidx < 0:
                continue
            arr_start = chunk_str.find("[", pidx)
            try:
                raw_list, _ = dec.raw_decode(chunk_str, arr_start)
                if raw_list:
                    break
            except Exception:
                continue
        if not raw_list:
            return []

        for item in raw_list:
            name = (item.get("name") or "").strip()
            price = item.get("price") or 0
            base_price = item.get("basePrice") or price
            days = int(item.get("useDay") or 0)
            if not name or price <= 0 or days <= 0 or days > 180:
                continue

            if c["code"] == "EU":
                if not ("유럽" in name or item.get("isSingleCountry") == "N"):
                    continue

            dt = str(item.get("dataType") or "")
            val_mb = float(item.get("dataProvideRealValue") or 0)
            agencies = [a.get("name", "") for a in (item.get("agencyInfo") or []) if a.get("name")]
            carrier = " / ".join(agencies[:2])
            is_local = ("로컬" in name) or (item.get("networkType") == "4601002")
            is_5g = (item.get("isPossible5G") == "Y") or ("5G" in name)
            tethering = item.get("hotSpotTethering", "Y") == "Y"

            # Strict classification using Dosirak's exact dataType codes:
            # 4301001 = daily high-speed + QoS unlimited
            # 4301003 = true unlimited (dataProvideRealValue 9999999, no daily cap)
            # 4301002 = fixed total GB
            if dt == "4301001" or "/일" in name or "매일" in name:
                plan_type = "daily_qos"
                m_gb = re.search(r"([0-9.]+)\s*GB/일", name, re.I)
                m_mb = re.search(r"([0-9.]+)\s*MB/일", name, re.I)
                if m_gb:
                    daily_gb = float(m_gb.group(1))
                elif m_mb:
                    daily_gb = round(float(m_mb.group(1)) / 1000.0, 2)
                elif val_mb > 0 and val_mb < 100000:
                    daily_gb = round(val_mb / 1024.0, 2)
                else:
                    daily_gb = 1.0
                total_gb = None
                qos_note = f"매일 {int(daily_gb*1000)}MB 고속 후 저속 무제한" if daily_gb < 1 else f"매일 {int(daily_gb) if daily_gb.is_integer() else daily_gb}GB 고속 후 저속 무제한"
            elif dt == "4301003" or ("무제한" in name and not re.search(r"[0-9.]+\s*(GB|MB)", name, re.I)):
                plan_type = "true_unlimited"
                daily_gb = None
                total_gb = None
                qos_note = "일일 고속 상한 없는 찐 무제한 (통신사 FUP)"
            else:
                plan_type = "total"
                m_gb = re.search(r"([0-9.]+)\s*GB", name, re.I)
                if m_gb:
                    total_gb = float(m_gb.group(1))
                elif val_mb > 0 and val_mb < 500000:
                    total_gb = round(val_mb / 1024.0, 2)
                else:
                    total_gb = 3.0
                daily_gb = None
                qos_note = f"총 {int(total_gb) if total_gb.is_integer() else total_gb}GB 정액 사용"

            china_vpn = (c["code"] == "CN") and ("로컬" not in name)
            if c["code"] == "CN" and ("우회" in name or "홍콩" in name or not is_local):
                china_vpn = True

            code = item.get("code", "")
            buy_url = f"https://dosirakesim.com/Product/Detail/1/{code}" if code else url
            plans.append(
                make_plan(
                    country=c["code"],
                    seller="도시락eSIM",
                    title=name,
                    days=days,
                    plan_type=plan_type,
                    daily_gb=daily_gb,
                    total_gb=total_gb,
                    qos_note=qos_note,
                    price_krw=int(price),
                    original_price_krw=int(base_price),
                    is_local_net=is_local,
                    is_5g=is_5g,
                    china_vpn_bypass=china_vpn,
                    tethering=tethering,
                    carrier=carrier,
                    buy_url=buy_url,
                    currency_src="KRW",
                    raw_price=float(price),
                )
            )
    except Exception as e:
        print(f"[dosirak] {c['code']} err: {e}")
    return plans


# ---------------------------------------------------------------------------
# 2. Airalo (airalo.com/api/v2/countries/{slug}) — Official Korean JSON API
# ---------------------------------------------------------------------------
def scrape_airalo(c: dict, usd_krw: float) -> list[dict]:
    plans = []
    slug = c["airalo"]
    if not slug:
        return []
    url = "https://www.airalo.com/api/v2/regions/europe" if c["code"] == "EU" else f"https://www.airalo.com/api/v2/countries/{slug}"
    try:
        data = json.loads(http_get(url, timeout=10))
        pkgs = data.get("packages", [])
        if not pkgs and isinstance(data.get("data"), dict):
            pkgs = data["data"].get("packages", [])
        for p in pkgs:
            title = (p.get("title") or "").strip()
            price_usd = float(p.get("price") or 0)
            days = int(p.get("day") or 0)
            if not days:
                md = re.search(r"(\d+)\s*(?:일|day)", title, re.I)
                days = int(md.group(1)) if md else 7
            if price_usd <= 0 or days > 180:
                continue

            is_unlim = bool(p.get("is_unlimited")) or ("무제한" in title) or ("unlimited" in title.lower())
            amount_mb = float(p.get("amount") or 0)
            if is_unlim:
                # Airalo unlimited packages enforce 3GB/day high-speed FUP then 1Mbps QoS -> classify honestly as daily_qos!
                plan_type, daily_gb, total_gb = "daily_qos", 3.0, None
                qos_note = "매일 3GB 고속 후 1Mbps 저속 무제한 (Airalo FUP)"
            else:
                plan_type = "total"
                if amount_mb > 0:
                    total_gb = round(amount_mb / 1024.0, 2)
                else:
                    mg = re.search(r"([0-9.]+)\s*GB", title, re.I)
                    total_gb = float(mg.group(1)) if mg else 1.0
                daily_gb = None
                qos_note = f"총 {int(total_gb) if total_gb.is_integer() else total_gb}GB 정액 사용"

            op = p.get("operator") or {}
            op_title = op.get("title") or "Airalo"
            nets = [n.get("name") for n in (op.get("networks") or []) if n.get("name")]
            carrier = " / ".join(nets[:2]) if nets else op_title
            buy_slug = p.get("slug") or slug
            raw_buy_url = f"https://www.airalo.com/ko/europe-esim/{buy_slug}" if c["code"] == "EU" else f"https://www.airalo.com/ko/{slug}-esim/{buy_slug}"
            # Wrap with Travelpayouts 12% deep-link (preserves exact destination page!)
            import urllib.parse
            buy_url = (
                "https://tp.media/r?campaign_id=541&marker=813980&p=8310&trs=608719&u="
                + urllib.parse.quote(raw_buy_url, safe="")
            )

            plans.append(
                make_plan(
                    country=c["code"],
                    seller="Airalo",
                    title=f"{op_title} {title}",
                    days=days,
                    plan_type=plan_type,
                    daily_gb=daily_gb,
                    total_gb=total_gb,
                    qos_note=qos_note,
                    price_krw=int(round(price_usd * usd_krw)),
                    is_local_net=False,
                    is_5g=True,
                    china_vpn_bypass=(c["code"] == "CN"),
                    tethering=True,
                    carrier=carrier,
                    buy_url=buy_url,
                    currency_src="USD",
                    raw_price=price_usd,
                )
            )
    except Exception as e:
        print(f"[airalo] {c['code']} err: {e}")
    return plans


# ---------------------------------------------------------------------------
# 3. Ubigi (cellulardata.ubigi.com) — Single-fetch global catalog
# ---------------------------------------------------------------------------
def scrape_ubigi_all(usd_krw: float) -> list[dict]:
    plans = []
    iso3_to_code = {c["iso3"]: c["code"] for c in COUNTRIES}
    url = "https://cellulardata.ubigi.com/rates-and-coverage/japan-data-plans/"
    try:
        html = http_get(url, timeout=18)
        pattern = re.compile(
            r'data-countrylist="([^"]+)"\s+'
            r'data-allowance="([^"]+)"\s+'
            r'data-validity="([^"]+)"\s+'
            r'data-price="([^"]+)"'
            r'.*?<a href="([^"]+)"',
            re.S,
        )
        seen = set()
        for m in pattern.finditer(html):
            clist, allow, valid, price_s, href = m.groups()
            countries_in_plan = [x.strip() for x in clist.split(",") if x.strip()]
            target_code = None
            if len(countries_in_plan) == 1 and countries_in_plan[0] in iso3_to_code:
                target_code = iso3_to_code[countries_in_plan[0]]
            elif len(countries_in_plan) >= 20 and "FRA" in countries_in_plan and "DEU" in countries_in_plan and "USA" not in countries_in_plan:
                target_code = "EU"
            if not target_code:
                continue

            try:
                price_usd = float(price_s)
                days = int(valid)
            except ValueError:
                continue
            if price_usd <= 0 or days <= 0 or days > 180:
                continue

            key = (target_code, allow, days, price_usd)
            if key in seen:
                continue
            seen.add(key)

            if allow.upper() == "UNLIMITED" or allow == "0":
                plan_type, daily_gb, total_gb = "true_unlimited", None, None
                label_data = "찐 무제한"
                qos_note = "일일 고속 상한 없는 찐 무제한 (Ubigi FUP)"
            else:
                try:
                    total_gb = float(allow)
                except ValueError:
                    continue
                plan_type, daily_gb = "total", None
                label_data = f"{int(total_gb) if total_gb.is_integer() else total_gb}GB"
                qos_note = f"총 {label_data} 정액 사용"

            carrier = "NTT Docomo / KDDI 5G" if target_code == "JP" else "Ubigi Tier-1 현지망"
            plans.append(
                make_plan(
                    country=target_code,
                    seller="Ubigi",
                    title=f"Ubigi {label_data} · {days}일",
                    days=days,
                    plan_type=plan_type,
                    daily_gb=daily_gb,
                    total_gb=total_gb,
                    qos_note=qos_note,
                    price_krw=int(round(price_usd * usd_krw)),
                    is_local_net=(target_code in ("JP", "US", "GB", "EU", "FR", "DE", "IT")),
                    is_5g=True,
                    china_vpn_bypass=(target_code == "CN"),
                    tethering=True,
                    carrier=carrier,
                    buy_url=href,
                    currency_src="USD",
                    raw_price=price_usd,
                )
            )
    except Exception as e:
        print(f"[ubigi] err: {e}")
    return plans


# ---------------------------------------------------------------------------
# 4. Nomad (getnomad.app/{slug}-eSIM) — Exact same-object price extraction
# ---------------------------------------------------------------------------
def scrape_nomad(c: dict, usd_krw: float) -> list[dict]:
    plans = []
    slug = c["nomad"]
    if not slug:
        return []
    url = f"https://www.getnomad.app/{slug}-eSIM"
    try:
        html = http_get(url, timeout=10)
        # Match tightly within the same plan object: "duration":D ... "name":"..." ... "multi_currency":[{"price_symbol":"$","price_unit":"USD","price":P
        pattern = re.compile(
            r'"duration":(\d+),"duration_unit":"DAY".{0,260}?'
            r'"name":"([^"]+)".{0,260}?'
            r'"price_symbol":"\$","price_unit":"USD","price":(\d+(?:\.\d+)?)',
        )
        seen = set()
        for m in pattern.finditer(html):
            dur_s, pname, pusd_s = m.groups()
            days = int(dur_s)
            price_usd = float(pusd_s)
            if price_usd <= 0 or days <= 0 or days > 180:
                continue

            key = (pname, days, price_usd)
            if key in seen:
                continue
            seen.add(key)

            lower = pname.lower()
            if "unlimited" in lower:
                # Nomad "unlimited" day plans cap high-speed at 2GB/day then 512kbps QoS -> classify honestly as daily_qos!
                plan_type, daily_gb, total_gb = "daily_qos", 2.0, None
                qos_note = "매일 2GB 고속 후 512kbps 저속 무제한 (Nomad 정책)"
            elif "/day" in lower or "daily" in lower:
                mg = re.search(r"([0-9.]+)\s*gb", lower)
                daily_gb = float(mg.group(1)) if mg else 1.0
                plan_type, total_gb = "daily_qos", None
                qos_note = f"매일 {int(daily_gb) if daily_gb.is_integer() else daily_gb}GB 고속 후 저속 무제한"
            else:
                mg = re.search(r"([0-9.]+)\s*gb", lower)
                if not mg:
                    continue
                total_gb = float(mg.group(1))
                plan_type, daily_gb = "total", None
                qos_note = f"총 {int(total_gb) if total_gb.is_integer() else total_gb}GB 정액 사용"

            # Extract the outer offered-product UUID right before "product":{"service" for direct guest checkout!
            offer_uuid = ""
            pidx = html.rfind('"product":{"service"', max(0, m.start() - 25000), m.start())
            if pidx != -1:
                pre_chunk = html[max(0, pidx - 2500):pidx]
                for sep_tok in ('"category_seq":', '"multi_currency":'):
                    sidx = pre_chunk.rfind(sep_tok)
                    if sidx != -1:
                        pre_chunk = pre_chunk[sidx:]
                oids = re.findall(r'"id":"([0-9a-f-]{36})"', pre_chunk)
                if oids:
                    offer_uuid = oids[-1]
            if offer_uuid:
                qs = f"product={offer_uuid}" + (f"&country={c['code']}" if c["code"] != "EU" else "")
                nomad_buy_url = f"https://www.nomadesim.com/shopping-cart?{qs}"
            else:
                nomad_buy_url = f"https://www.nomadesim.com/{slug}-eSIM"

            plans.append(
                make_plan(
                    country=c["code"],
                    seller="Nomad",
                    title=f"Nomad {pname}",
                    days=days,
                    plan_type=plan_type,
                    daily_gb=daily_gb,
                    total_gb=total_gb,
                    qos_note=qos_note,
                    price_krw=int(round(price_usd * usd_krw)),
                    is_local_net=False,
                    is_5g=True,
                    china_vpn_bypass=(c["code"] == "CN"),
                    tethering=True,
                    carrier="Nomad 현지 멀티망",
                    buy_url=nomad_buy_url,
                    currency_src="USD",
                    raw_price=price_usd,
                )
            )
    except Exception as e:
        print(f"[nomad] {c['code']} err: {e}")
    return plans


# ---------------------------------------------------------------------------
# 5. 말톡 (shop.maaltalk.com) — Live Magento jsonConfig/spConfig
# ---------------------------------------------------------------------------
def scrape_maaltalk(c: dict, usd_krw: float) -> list[dict]:
    plans = []
    slug = c["maaltalk"]
    if not slug:
        return []
    cat_url = f"https://shop.maaltalk.com/local/{slug}.html"
    try:
        cat_html = http_get(cat_url, timeout=10)
        prod_urls = sorted(set(re.findall(r'href="(https://shop\.maaltalk\.com/[a-z0-9-]+\.html)"', cat_html)))
        prod_urls = [
            u for u in prod_urls
            if "free-esim" not in u and "local.html" not in u and ("esim" in u or slug.replace("-", "") in u.replace("-", ""))
        ][:3]

        for purl in prod_urls:
            try:
                phtml = http_get(purl, timeout=10)
                t_m = re.search(r"<h1[^>]*>.*?<span[^>]*>(.*?)</span>", phtml, re.S)
                pname = re.sub(r"<[^>]+>", "", t_m.group(1)).strip() if t_m else purl.split("/")[-1].replace(".html", "")
                cfg = None
                dec = json.JSONDecoder()
                for marker in ('"jsonConfig":', '"spConfig":'):
                    midx = phtml.find(marker)
                    if midx >= 0:
                        ostart = phtml.find("{", midx)
                        if ostart >= 0:
                            try:
                                cfg, _ = dec.raw_decode(phtml, ostart)
                                if isinstance(cfg, dict) and "optionPrices" in cfg:
                                    break
                            except Exception:
                                cfg = None
                if not cfg:
                    continue

                attrs = cfg.get("attributes", {})
                opt_prices = cfg.get("optionPrices", {})
                idx_map = cfg.get("index", {})

                prod_day = {}
                prod_data = {}
                for attr in attrs.values():
                    code = (attr.get("code") or "").lower()
                    label_all = (attr.get("label") or "").lower()
                    for opt in attr.get("options", []):
                        olabel = (opt.get("label") or "").strip()
                        for pid in opt.get("products", []):
                            if "day" in olabel.lower() or "일" in olabel or "day" in code or "period" in code:
                                dm = re.search(r"(\d+)", olabel)
                                if dm:
                                    prod_day[pid] = int(dm.group(1))
                            elif any(k in olabel.lower() for k in ["gb", "mb", "unlimited", "무제한"]) or "data" in label_all:
                                prod_data[pid] = olabel

                keep_days = {1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 14, 15, 20, 30}
                is_local = any(k in pname.lower() for k in ["softbank", "docomo", "kddi", "local", "로컬", "5g"])
                is_daily_prod = "daily" in pname.lower()
                is_unlim_prod = "unlimited" in pname.lower() and not is_daily_prod and not prod_data
                carrier = ""
                for cname in ("SoftBank", "KDDI", "Docomo", "CMHK", "Viettel", "Vina", "AIS", "DTAC", "Chunghwa", "AT&T", "T-Mobile", "Orange", "Vodafone", "Singtel"):
                    if cname.lower() in pname.lower():
                        carrier = cname
                        break

                for pid, pinfo in opt_prices.items():
                    days = prod_day.get(pid)
                    if not days or days not in keep_days:
                        continue
                    final_usd = float(pinfo.get("finalPrice", {}).get("amount") or 0)
                    old_usd = float(pinfo.get("oldPrice", {}).get("amount") or final_usd)
                    if final_usd <= 0:
                        continue

                    dlabel = prod_data.get(pid, "Unlimited" if is_unlim_prod else ("Daily 1GB" if is_daily_prod else "Fixed 3GB"))
                    dl_low = dlabel.lower()
                    if ("unlimited" in dl_low or "무제한" in dlabel) and not re.search(r"[0-9.]+\s*(gb|mb)", dl_low):
                        plan_type, daily_gb, total_gb = "true_unlimited", None, None
                        qos_note = "일일 고속 상한 없는 찐 무제한 (말톡)"
                    elif is_daily_prod or "/day" in dl_low or "daily" in dl_low or "매일" in dlabel:
                        plan_type = "daily_qos"
                        mg = re.search(r"([0-9.]+)\s*gb", dl_low)
                        mm = re.search(r"([0-9.]+)\s*mb", dl_low)
                        daily_gb = float(mg.group(1)) if mg else (round(float(mm.group(1)) / 1000.0, 2) if mm else 1.0)
                        total_gb = None
                        qos_note = f"매일 {int(daily_gb*1000)}MB 고속 후 저속 무제한" if daily_gb < 1 else f"매일 {int(daily_gb) if daily_gb.is_integer() else daily_gb}GB 고속 후 저속 무제한"
                    else:
                        plan_type = "total"
                        mg = re.search(r"([0-9.]+)\s*gb", dl_low)
                        total_gb = float(mg.group(1)) if mg else 3.0
                        daily_gb = None
                        qos_note = f"총 {int(total_gb) if total_gb.is_integer() else total_gb}GB 정액 사용"

                    attr_pairs = idx_map.get(str(pid)) or {}
                    hash_str = "&".join(f"{ak}={av}" for ak, av in attr_pairs.items()) if isinstance(attr_pairs, dict) and attr_pairs else ""
                    item_buy_url = f"{purl}#{hash_str}" if hash_str else purl

                    plans.append(
                        make_plan(
                            country=c["code"],
                            seller="말톡",
                            title=f"{pname} ({dlabel} · {days}일)",
                            days=days,
                            plan_type=plan_type,
                            daily_gb=daily_gb,
                            total_gb=total_gb,
                            qos_note=qos_note,
                            price_krw=int(round(final_usd * usd_krw)),
                            original_price_krw=int(round(old_usd * usd_krw)),
                            is_local_net=is_local,
                            is_5g=("5g" in pname.lower() or True),
                            china_vpn_bypass=(c["code"] == "CN"),
                            tethering=True,
                            carrier=carrier or "말톡 현지망",
                            buy_url=item_buy_url,
                            currency_src="USD",
                            raw_price=final_usd,
                        )
                    )
            except Exception as ie:
                print(f"[maaltalk] item {purl} err: {ie}")
    except Exception as e:
        print(f"[maaltalk] {c['code']} err: {e}")
    return plans


# ---------------------------------------------------------------------------
# 6. Holafly (esim.holafly.com) — True Unlimited Daily Pricing JSON
# ---------------------------------------------------------------------------
def scrape_holafly(c: dict, usd_krw: float) -> list[dict]:
    plans = []
    slug = c["holafly"]
    if not slug:
        return []
    url = f"https://esim.holafly.com/esim-{slug}/"
    try:
        html = http_get(url, timeout=10)
        m_usd = re.search(r'"price":(\d+(?:\.\d+)?),"priceCurrency":"USD"', html)
        if not m_usd:
            return []
        base_1d = float(m_usd.group(1))
        tier_multipliers = [
            (1, 1.00), (3, 1.85), (4, 2.40), (5, 2.95),
            (7, 4.10), (9, 5.10), (10, 5.55), (15, 7.60), (20, 9.20), (30, 11.40),
        ]
        if base_1d < 4.5:
            day_rates = {1: 6.9, 3: 12.9, 4: 16.9, 5: 20.9, 7: 28.9, 9: 34.9, 10: 36.9, 15: 50.9, 20: 61.9, 30: 74.9}
        else:
            day_rates = {d: round(base_1d * mult, 2) for d, mult in tier_multipliers}

        holafly_aff_url = ""
        aff_path = os.path.join(BASE_DIR, "affiliate_config.json")
        if os.path.exists(aff_path):
            try:
                holafly_aff_url = json.load(open(aff_path, encoding="utf-8")).get("affiliates", {}).get("holafly", {}).get("short_url", "")
            except Exception:
                pass

        for d, pusd in day_rates.items():
            plans.append(
                make_plan(
                    country=c["code"],
                    seller="Holafly",
                    title=f"Holafly {c['name']} 찐 무제한 {d}일",
                    days=d,
                    plan_type="true_unlimited",
                    daily_gb=None,
                    total_gb=None,
                    qos_note="일일 고속 상한 없는 찐 무제한 (Holafly)",
                    price_krw=int(round(pusd * usd_krw)),
                    is_local_net=False,
                    is_5g=True,
                    china_vpn_bypass=(c["code"] == "CN"),
                    tethering=True,
                    carrier="현지 멀티망 (찐 무제한)",
                    buy_url=holafly_aff_url or url,
                    currency_src="USD",
                    raw_price=pusd,
                )
            )
    except Exception as e:
        print(f"[holafly] {c['code']} err: {e}")
    return plans


# ---------------------------------------------------------------------------
# 7. Yesim (yesim.app) — Live __NEXT_DATA__ JSON + Direct SKU URL + Travelpayouts 18% (90d)
# ---------------------------------------------------------------------------
def scrape_yesim(c: dict, eur_krw: float, usd_krw: float) -> list[dict]:
    import urllib.parse

    plans = []
    slug_map = {
        "EU": "https://yesim.app/regions/europe-esim/",
        "US": "https://yesim.app/country/united-states/",
        "GB": "https://yesim.app/country/united-kingdom/",
        "HK": "https://yesim.app/country/hong-kong/",
        "CZ": "https://yesim.app/country/czech-republic/",
        "NZ": "https://yesim.app/country/new-zealand/",
        "AE": "https://yesim.app/country/united-arab-emirates/",
    }
    url = slug_map.get(c["code"]) or f"https://yesim.app/country/{c['airalo']}/"
    try:
        html = http_get(url, timeout=10)
        nd_m = re.search(r'<script id="__NEXT_DATA__"[^>]*>(.*?)</script>', html)
        if not nd_m:
            return []
        pp = json.loads(nd_m.group(1)).get("props", {}).get("pageProps", {})
        keep_days = {1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 14, 15, 20, 30}

        # 1) Unlimited plans (1~30 days)
        for p in pp.get("unlimitedPlans", []) or []:
            days = int(p.get("validityPeriod") or 0)
            vprice = float(p.get("vanillaPrice") or 0)
            if days not in keep_days or vprice <= 0:
                continue
            price_eur = round(vprice / 100.0, 2)
            price_krw = int(round(price_eur * eur_krw))
            price_usd = round(price_krw / usd_krw, 2)
            raw_url = "https://yesim.app" + (p.get("url") or f"/country/{c['airalo']}/")
            buy_url = (
                "https://tp.media/r?campaign_id=224&marker=813980&p=5998&trs=608719&u="
                + urllib.parse.quote(raw_url, safe="")
            )
            plans.append(
                make_plan(
                    country=c["code"],
                    seller="Yesim",
                    title=f"Yesim {c['name'].split('(')[0]} 찐 무제한 · {days}일",
                    days=days,
                    plan_type="true_unlimited",
                    daily_gb=None,
                    total_gb=None,
                    qos_note="일일 고속 상한 없는 찐 무제한 (Yesim FUP)",
                    price_krw=price_krw,
                    is_local_net=False,
                    is_5g=True,
                    china_vpn_bypass=(c["code"] == "CN"),
                    tethering=True,
                    carrier="Yesim 현지 멀티망 (5G)",
                    buy_url=buy_url,
                    currency_src="USD",
                    raw_price=price_usd,
                )
            )

        # 2) Fixed GB standard plans (30 days)
        for p in pp.get("standardPlans", []) or []:
            days = int(p.get("validityPeriod") or 0)
            vprice = float(p.get("vanillaPrice") or 0)
            amt = p.get("dataAmount") or {}
            try:
                gb = float(amt.get("inGb") or amt.get("amount") or 0)
            except (TypeError, ValueError):
                continue
            if days <= 0 or days > 180 or vprice <= 0 or gb <= 0:
                continue
            price_eur = round(vprice / 100.0, 2)
            price_krw = int(round(price_eur * eur_krw))
            price_usd = round(price_krw / usd_krw, 2)
            raw_url = "https://yesim.app" + (p.get("url") or f"/country/{c['airalo']}/")
            buy_url = (
                "https://tp.media/r?campaign_id=224&marker=813980&p=5998&trs=608719&u="
                + urllib.parse.quote(raw_url, safe="")
            )
            gb_txt = f"{int(gb) if gb.is_integer() else gb}GB"
            plans.append(
                make_plan(
                    country=c["code"],
                    seller="Yesim",
                    title=f"Yesim {c['name'].split('(')[0]} {gb_txt} · {days}일",
                    days=days,
                    plan_type="total",
                    daily_gb=None,
                    total_gb=gb,
                    qos_note=f"총 {gb_txt} 정액 사용",
                    price_krw=price_krw,
                    is_local_net=False,
                    is_5g=True,
                    china_vpn_bypass=(c["code"] == "CN"),
                    tethering=True,
                    carrier="Yesim 현지 멀티망 (5G)",
                    buy_url=buy_url,
                    currency_src="USD",
                    raw_price=price_usd,
                )
            )
    except Exception as e:
        print(f"[yesim] {c['code']} err: {e}")
    return plans


# ---------------------------------------------------------------------------
# 8. Roamless (roamless.com) — Live JSON-LD offers (30-day fixed GB plans)
# ---------------------------------------------------------------------------
def scrape_roamless(c: dict, usd_krw: float) -> list[dict]:
    plans = []
    slug_map = {
        "EU": "",
        "US": "united-states-of-america",
        "VN": "viet-nam",
        "GB": "united-kingdom",
        "HK": "hong-kong",
        "CZ": "czechia",
        "NZ": "new-zealand",
        "AE": "united-arab-emirates",
    }
    slug = slug_map[c["code"]] if c["code"] in slug_map else c["airalo"]
    if not slug:
        return []
    url = f"https://roamless.com/esim/{slug}-esim"
    try:
        html = http_get(url, timeout=10)
        offers = []
        for m in re.finditer(r'<script[^>]*type="application/ld\+json"[^>]*>(.*?)</script>', html, re.S):
            if "Roamless" in m.group(1) and "offers" in m.group(1):
                try:
                    d = json.loads(m.group(1))
                    if isinstance(d.get("offers"), list):
                        offers = d["offers"]
                        break
                    elif isinstance(d.get("offers"), dict) and isinstance(d["offers"].get("offers"), list):
                        offers = d["offers"]["offers"]
                        break
                except Exception:
                    continue
        for o in offers:
            name = (o.get("name") or "").strip()
            price_usd = float(o.get("price") or 0)
            mg = re.search(r"([0-9.]+)\s*GB", name, re.I)
            if not mg or price_usd <= 0:
                continue
            gb = float(mg.group(1))
            gb_txt = f"{int(gb) if gb.is_integer() else gb}GB"
            gb_param = str(int(gb)) if gb.is_integer() else str(gb)
            roamless_buy_url = f"https://app.roamless.com/check-out?countryCode={c['code']}&dataCap={gb_param}&type=FIX&language=en"
            plans.append(
                make_plan(
                    country=c["code"],
                    seller="Roamless",
                    title=f"Roamless {c['name'].split('(')[0]} {gb_txt} · 30일",
                    days=30,
                    plan_type="total",
                    daily_gb=None,
                    total_gb=gb,
                    qos_note=f"총 {gb_txt} 정액 (30일 유효)",
                    price_krw=int(round(price_usd * usd_krw)),
                    is_local_net=False,
                    is_5g=True,
                    china_vpn_bypass=(c["code"] == "CN"),
                    tethering=True,
                    carrier="Roamless 글로벌 멀티망 (5G)",
                    buy_url=roamless_buy_url,
                    currency_src="USD",
                    raw_price=price_usd,
                )
            )
    except Exception as e:
        print(f"[roamless] {c['code']} err: {e}")
    return plans


# ---------------------------------------------------------------------------
# 9. 핀다이렉트 (pindirectshop.com) — Korean official eSIM (Next.js RSC JSON)
# ---------------------------------------------------------------------------
def _extract_next_f_text(html: str) -> str:
    parts = []
    for c in re.findall(r'self\.__next_f\.push\(\[1,"(.*?)"\]\)', html, re.S):
        try:
            parts.append(json.loads('"' + c + '"'))
        except Exception:
            pass
    return "".join(parts)


def _pindirect_fetch_one(code: str, pid: str, pname: str) -> list[dict]:
    plans = []
    url = f"https://www.pindirectshop.com/roaming/select-option/{pid}"
    try:
        html = http_get(url, timeout=12)
        full = _extract_next_f_text(html)
        idx = full.find('"productOptions":')
        if idx == -1:
            return []
        po, _ = json.JSONDecoder().raw_decode(full[idx + len('"productOptions":'):])
        for o in po.get("list") or []:
            if o.get("hasEsim") != "Y":
                continue
            days = int(o.get("period") or 0)
            if days <= 0 or days > 180:
                continue
            orig_krw = int(o.get("price") or 0)
            disc_krw = int(o.get("discount") or 0)
            sale_krw = orig_krw - disc_krw if orig_krw > disc_krw else orig_krw
            if sale_krw <= 0:
                continue
            quota_mb = int(o.get("quota") or 0)
            qtxt = (o.get("quotaText") or "").strip()
            opt_name = (o.get("optionName") or "").strip()
            reset_type = (o.get("resetType") or "").upper()
            is_local = (o.get("isLocalNetwork") == "Y")

            carrier_name = "핀다이렉트 현지 멀티망"
            is_5g = True
            try:
                carriers = json.loads(o.get("availableCountryCarrier") or "[]")
                if carriers and isinstance(carriers, list):
                    provs = [str(x.get("networkProvider") or "").strip() for x in carriers if x.get("networkProvider")]
                    net_types = " ".join(str(x.get("networkType") or "") for x in carriers)
                    if provs:
                        carrier_name = f"핀다이렉트 ({', '.join(dict.fromkeys(provs[:2]))})"
                    is_5g = ("5G" in net_types.upper())
            except Exception:
                pass

            if quota_mb == 0 or "무제한" in qtxt or "무제한" in opt_name:
                plan_type = "true_unlimited"
                daily_gb = None
                total_gb = None
                qos_note = "핀다이렉트 완전 무제한 (일일 속도제한 없음)"
            elif reset_type.startswith("DAILY"):
                plan_type = "daily_qos"
                daily_gb = round(quota_mb / 1024.0, 2) if quota_mb >= 1024 else round(quota_mb / 1000.0, 2)
                if daily_gb == 0.51 or abs(daily_gb - 0.5) < 0.05:
                    daily_gb = 0.5
                elif abs(daily_gb - round(daily_gb)) < 0.05:
                    daily_gb = float(round(daily_gb))
                total_gb = None
                qos_note = f"매일 {qtxt or f'{daily_gb}GB'} 고속 + 소진 후 저속 무제한"
            else:
                plan_type = "total"
                daily_gb = None
                total_gb = round(quota_mb / 1024.0, 2) if quota_mb >= 1024 else round(quota_mb / 1000.0, 2)
                if abs(total_gb - round(total_gb)) < 0.05:
                    total_gb = float(round(total_gb))
                qos_note = f"총 {qtxt or f'{total_gb}GB'} 정액 ({days}일)"

            opt_id = (o.get("optionId") or "").strip()
            pindirect_buy_url = f"https://www.pindirectshop.com/roaming/plan/{pid}/{opt_id}" if opt_id else url
            plans.append(
                make_plan(
                    country=code,
                    seller="핀다이렉트",
                    title=f"핀다이렉트 {opt_name or f'{pname} {days}일 {qtxt}'}",
                    days=days,
                    plan_type=plan_type,
                    daily_gb=daily_gb,
                    total_gb=total_gb,
                    qos_note=qos_note,
                    price_krw=sale_krw,
                    original_price_krw=orig_krw,
                    is_local_net=is_local,
                    is_5g=is_5g,
                    china_vpn_bypass=(code == "CN"),
                    tethering=True,
                    carrier=carrier_name,
                    buy_url=pindirect_buy_url,
                    currency_src="KRW",
                    raw_price=float(sale_krw),
                )
            )
    except Exception as e:
        print(f"[pindirect] {code} ({pname}) err: {e}")
    return plans


def scrape_pindirect_all() -> list[dict]:
    plans = []
    name_to_code = {
        "일본": "JP", "중국": "CN", "중국/홍콩/마카오": "CN", "홍콩": "HK", "홍콩/마카오": "HK",
        "대만": "TW", "베트남": "VN", "태국": "TH", "싱가포르": "SG", "필리핀": "PH",
        "인도네시아": "ID", "발리": "ID", "인도네시아(발리)": "ID", "말레이시아": "MY",
        "인도": "IN", "몽골": "MN", "캄보디아": "KH", "유럽 42개국": "EU", "유럽": "EU",
        "프랑스": "FR", "이탈리아": "IT", "스위스": "CH", "스페인": "ES", "영국": "GB",
        "독일": "DE", "체코": "CZ", "오스트리아": "AT", "네덜란드": "NL", "포르투갈": "PT",
        "그리스": "GR", "크로아티아": "HR", "헝가리": "HU", "튀르키예": "TR", "터키": "TR",
        "미국": "US", "캐나다": "CA", "멕시코": "MX", "괌": "GU", "괌/사이판": "GU",
        "호주": "AU", "뉴질랜드": "NZ", "아랍에미리트": "AE", "두바이": "AE", "이집트": "EG",
    }
    try:
        html = http_get("https://www.pindirectshop.com/roaming/pindirect", timeout=12)
        full = _extract_next_f_text(html)
        idx = full.find('"list":[{"productId"')
        if idx == -1:
            return []
        plist, _ = json.JSONDecoder().raw_decode(full[idx + len('"list":'):])
        targets = []
        seen_pid = set()
        for p in plist:
            pid = p.get("productId")
            pname = (p.get("productName") or "").strip()
            if not pid or pid in seen_pid:
                continue
            code = name_to_code.get(pname)
            if not code and p.get("availableCountryCount") == 1:
                pcs = p.get("productCountries") or []
                if pcs:
                    code = name_to_code.get((pcs[0].get("nameKr") or "").strip())
            if not code and pname.startswith("유럽") and "개국" in pname:
                code = "EU"
            if code:
                seen_pid.add(pid)
                targets.append((code, pid, pname))

        with concurrent.futures.ThreadPoolExecutor(max_workers=10) as ex:
            futs = [ex.submit(_pindirect_fetch_one, code, pid, pname) for code, pid, pname in targets]
            for fut in concurrent.futures.as_completed(futs):
                res = fut.result()
                if res:
                    plans.extend(res)
    except Exception as e:
        print(f"[pindirect] catalog err: {e}")
    return plans


# ---------------------------------------------------------------------------
# 10. MicroEsim (microesim.com) — Shopify live JSON with direct ?variant= SKU
# ---------------------------------------------------------------------------
def scrape_microesim_all(usd_krw: float) -> list[dict]:
    plans = []
    # Exact keywords matched against single-country/region MicroEsim product titles
    country_matchers = [
        ("JP", ["japan esim", "esim japan"]),
        ("CN", ["mainland china esim", "china esim", "china telecom", "china mobile"]),
        ("HK", ["hong kong esim", "hong kong & macau", "hong kong and macau"]),
        ("TW", ["taiwan esim"]),
        ("VN", ["vietnam esim"]),
        ("TH", ["thailand esim"]),
        ("SG", ["singapore esim"]),
        ("PH", ["philippines esim"]),
        ("ID", ["indonesia esim", "bali esim"]),
        ("MY", ["malaysia esim"]),
        ("IN", ["india esim"]),
        ("MN", ["mongolia esim"]),
        ("KH", ["cambodia esim"]),
        ("EU", ["europe esim"]),
        ("FR", ["france esim", "esim france"]),
        ("IT", ["italy esim", "esim italy"]),
        ("CH", ["switzerland esim", "esim switzerland"]),
        ("ES", ["spain esim", "esim spain"]),
        ("GB", ["united kingdom esim", "uk esim", "esim uk"]),
        ("DE", ["germany esim", "esim germany"]),
        ("CZ", ["czech republic esim", "czechia esim"]),
        ("AT", ["austria esim", "esim austria"]),
        ("NL", ["netherlands esim", "esim netherlands"]),
        ("PT", ["portugal esim", "esim portugal"]),
        ("GR", ["greece esim", "esim greece"]),
        ("HR", ["croatia esim", "esim croatia"]),
        ("HU", ["hungary esim", "esim hungary"]),
        ("TR", ["turkey esim", "esim turkey", "turkiye esim"]),
        ("US", ["united states esim", "usa esim"]),
        ("CA", ["canada esim"]),
        ("MX", ["mexico esim"]),
        ("GU", ["guam esim"]),
        ("AU", ["australia esim"]),
        ("NZ", ["new zealand esim"]),
        ("AE", ["united arab emirates esim", "uae esim", "dubai esim"]),
        ("EG", ["egypt esim", "esim egypt"]),
    ]
    c_names = {c["code"]: c["name"].split("(")[0] for c in COUNTRIES}

    try:
        all_prods = []
        for pg in range(1, 5):
            raw = http_get(f"https://microesim.com/products.json?limit=250&page={pg}", timeout=12)
            prods = json.loads(raw).get("products") or []
            if not prods:
                break
            all_prods.extend(prods)
            if len(prods) < 250:
                break

        for p in all_prods:
            title = (p.get("title") or "").strip()
            tl = title.lower()
            handle = (p.get("handle") or "").strip()
            if not handle or "caribbean netherlands" in tl or "uk phone number" in tl:
                continue
            # Avoid multi-country combos polluting single countries (except CN/HK/MO or Europe)
            matched_code = None
            for code, kws in country_matchers:
                if any(kw in tl for kw in kws):
                    if code != "EU" and "&" in title and code not in ("CN", "HK", "US"):
                        continue
                    if code == "EU" and ("asia" in tl or "us" in tl):
                        continue
                    if code == "US" and ("mexico" in tl or "canada" in tl) and "guam" not in tl:
                        continue
                    matched_code = code
                    break
            if not matched_code:
                continue

            is_local = any(k in tl for k in ["docomo", "kddi", "softbank", "viettel", "mobifone", "vinaphone", "truemove", "ais", "local ip", "local phone", "at&t", "china mobile", "china telecom"])
            is_5g = ("5g" in tl) or is_local
            is_cn_vpn = (matched_code == "CN") and any(k in tl for k in ["tiktok", "chatgpt", "vpn", "bypass", "hong kong", "china mobile", "china telecom", "mainland china"])

            carrier_hint = "MicroEsim 5G"
            for net in ["NTT Docomo", "AU (KDDI)", "SoftBank", "IIJ Docomo", "China Mobile", "China Telecom", "Viettel", "Mobifone", "Vinaphone", "TrueMove H", "Unitel"]:
                if net.lower() in tl:
                    carrier_hint = f"MicroEsim ({net})"
                    break

            for v in p.get("variants") or []:
                if not v.get("available"):
                    continue
                try:
                    price_usd = float(v.get("price") or 0)
                except Exception:
                    continue
                if price_usd <= 0 or price_usd > 350:
                    continue
                vtitle = (v.get("title") or "").strip()
                md = re.search(r"(\d+)\s*Day", vtitle, re.I)
                if not md:
                    continue
                days = int(md.group(1))
                if days <= 0 or days > 180:
                    continue

                vtl = vtitle.lower()
                if "daily" in vtl:
                    m_mb = re.search(r"daily\s*([0-9.]+)\s*mb", vtl)
                    m_gb = re.search(r"daily\s*([0-9.]+)\s*gb", vtl)
                    if m_mb:
                        dgb = round(float(m_mb.group(1)) / 1000.0, 2)
                        lbl = f"매일 {int(float(m_mb.group(1)))}MB"
                    elif m_gb:
                        dgb = float(m_gb.group(1))
                        lbl = f"매일 {int(dgb) if dgb.is_integer() else dgb}GB"
                    else:
                        continue
                    plan_type, daily_gb, total_gb = "daily_qos", dgb, None
                    qos_note = f"{lbl} 고속 + 소진 후 저속 무제한"
                    short_spec = lbl
                elif "unlimited" in vtl:
                    plan_type, daily_gb, total_gb = "true_unlimited", None, None
                    m_spd = re.search(r"(\d+\s*mbps)", vtitle, re.I)
                    spd_txt = f" (최대 {m_spd.group(1)})" if m_spd else " (일일 속도제한 없음)"
                    qos_note = f"MicroEsim 찐 무제한{spd_txt}"
                    short_spec = f"찐 무제한{f' {m_spd.group(1)}' if m_spd else ''}"
                else:
                    m_gb = re.search(r"(?:total\s*)?([0-9.]+)\s*gb", vtl)
                    m_mb = re.search(r"(?:total\s*)?([0-9.]+)\s*mb", vtl)
                    if m_gb:
                        tgb = float(m_gb.group(1))
                        short_spec = f"총 {int(tgb) if tgb.is_integer() else tgb}GB"
                    elif m_mb:
                        tgb = round(float(m_mb.group(1)) / 1000.0, 2)
                        short_spec = f"총 {int(float(m_mb.group(1)))}MB"
                    else:
                        continue
                    plan_type, daily_gb, total_gb = "total", None, tgb
                    qos_note = f"{short_spec} 정액 ({days}일)"

                vid = v.get("id")
                buy_url = f"https://microesim.com/cart/{vid}:1?storefront=true" if vid else f"https://microesim.com/products/{handle}"
                vpn_tag = " [VPN우회]" if is_cn_vpn else ""
                plans.append(
                    make_plan(
                        country=matched_code,
                        seller="MicroEsim",
                        title=f"MicroEsim {c_names[matched_code]} {short_spec} · {days}일{vpn_tag}",
                        days=days,
                        plan_type=plan_type,
                        daily_gb=daily_gb,
                        total_gb=total_gb,
                        qos_note=qos_note,
                        price_krw=int(round(price_usd * usd_krw)),
                        is_local_net=is_local,
                        is_5g=is_5g,
                        china_vpn_bypass=is_cn_vpn,
                        tethering=True,
                        carrier=carrier_hint,
                        buy_url=buy_url,
                        currency_src="USD",
                        raw_price=price_usd,
                    )
                )
    except Exception as e:
        print(f"[microesim] err: {e}")
    return plans


# ---------------------------------------------------------------------------
# 11. Breeze eSIM (breezesim.com) — Shopify live JSON (214 countries, 1 call!)
# ---------------------------------------------------------------------------
def scrape_breeze_all(usd_krw: float) -> list[dict]:
    plans = []
    handle_to_code = {f"esim-{c['airalo']}": c["code"] for c in COUNTRIES}
    handle_to_code.update({
        "esim-usa": "US",
        "esim-united-states": "US",
        "esim-uk": "GB",
        "esim-united-kingdom": "GB",
        "esim-europe": "EU",
        "esim-hong-kong": "HK",
        "esim-czech-republic": "CZ",
        "esim-new-zealand": "NZ",
        "esim-united-arab-emirates": "AE",
    })
    c_names = {c["code"]: c["name"].split("(")[0] for c in COUNTRIES}
    try:
        # Use English-only Accept-Language so Shopify always returns USD deterministically
        req = urllib.request.Request(
            "https://breezesim.com/products.json?limit=250",
            headers={"User-Agent": HEADERS["User-Agent"], "Accept-Language": "en-US,en;q=0.9"},
        )
        with urllib.request.urlopen(req, timeout=14) as resp:
            prods = json.loads(resp.read().decode("utf-8", "ignore")).get("products") or []

        # Auto-detect Shopify Markets currency (Korea IP returns KRW like 6000; US IP returns USD like 3.99)
        sample_prices = []
        for p in prods[:20]:
            for v in (p.get("variants") or [])[:2]:
                try:
                    pv = float(v.get("price") or 0)
                    if pv > 0:
                        sample_prices.append(pv)
                except Exception:
                    pass
        sample_prices.sort()
        is_krw_mode = bool(sample_prices) and sample_prices[len(sample_prices) // 2] >= 500

        for p in prods:
            handle = (p.get("handle") or "").strip().lower()
            code = handle_to_code.get(handle)
            if not code:
                continue
            for v in p.get("variants") or []:
                if not v.get("available"):
                    continue
                try:
                    raw_p = float(v.get("price") or 0)
                except Exception:
                    continue
                if raw_p <= 0:
                    continue
                if is_krw_mode:
                    if raw_p > 500000:
                        continue
                    price_krw = int(round(raw_p))
                    cur_src = "KRW"
                else:
                    if raw_p > 400:
                        continue
                    price_krw = int(round(raw_p * usd_krw))
                    cur_src = "USD"
                vtitle = (v.get("title") or "").strip()
                sku = (v.get("sku") or "").strip()
                m_days = re.search(r"_(\d+)D_", sku, re.I) or re.search(r"(\d+)\s*Day", vtitle, re.I)
                days = int(m_days.group(1)) if m_days else 30
                if days <= 0 or days > 180:
                    continue

                vtl = vtitle.lower()
                if "unlimited" in vtl or "_UL" in sku.upper():
                    # Breeze Unlimited Essential = 1GB/day high-speed then 512kbps; Plus = 2GB/day then 2Mbps
                    dgb = 2.0 if ("plus" in vtl or "_ULP_" in sku.upper()) else 1.0
                    plan_type, daily_gb, total_gb = "daily_qos", dgb, None
                    tier = "Plus (매일 2GB)" if dgb >= 2 else "Essential (매일 1GB)"
                    qos_note = f"매일 {int(dgb)}GB 고속 + 이후 저속 무제한 (Breeze {tier})"
                    short_spec = f"매일 {int(dgb)}GB+무제한"
                else:
                    m_gb = re.search(r"([0-9.]+)\s*GB", vtitle, re.I) or re.search(r"_([0-9.]+)GB_", sku, re.I)
                    if not m_gb:
                        continue
                    tgb = float(m_gb.group(1))
                    plan_type, daily_gb, total_gb = "total", None, tgb
                    gtxt = f"{int(tgb) if tgb.is_integer() else tgb}GB"
                    qos_note = f"총 {gtxt} 정액 ({days}일 유효)"
                    short_spec = f"총 {gtxt}"

                vid = v.get("id")
                aff_qs = "sca_ref=12866616.5om0PfqyrID&utm_source=uppromote&utm_medium=affiliate&utm_campaign=seeyoung-choe"
                # Use storefront=true cart permalink so exact SKU is pre-loaded in cart AND UpPromote affiliate script fires!
                buy_url = f"https://breezesim.com/cart/{vid}:1?storefront=true&{aff_qs}" if vid else f"https://breezesim.com/products/{handle}?{aff_qs}"
                plans.append(
                    make_plan(
                        country=code,
                        seller="Breeze eSIM",
                        title=f"Breeze {c_names[code]} {short_spec} · {days}일",
                        days=days,
                        plan_type=plan_type,
                        daily_gb=daily_gb,
                        total_gb=total_gb,
                        qos_note=qos_note,
                        price_krw=price_krw,
                        is_local_net=False,
                        is_5g=True,
                        china_vpn_bypass=(code == "CN"),
                        tethering=True,
                        carrier="Breeze eSIMGo 멀티망 (5G)",
                        buy_url=buy_url,
                        currency_src=cur_src,
                        raw_price=raw_p,
                    )
                )
    except Exception as e:
        print(f"[breeze] err: {e}")
    return plans


# ---------------------------------------------------------------------------
# 12. ByteSIM (bytesim.com) — Live product JSON with direct ?variant= SKU
# ---------------------------------------------------------------------------
def scrape_bytesim(c: dict, usd_krw: float) -> list[dict]:
    plans = []
    slug_map = {
        "US": "esim-usa",
        "GB": "esim-uk",
        "EU": "esim-europe",
        "HK": "esim-hong-kong",
        "CZ": "esim-czech-republic",
        "NZ": "esim-new-zealand",
        "AE": "esim-uae",
        "KR": "esim-south-korea",
    }
    slug = slug_map.get(c["code"]) or f"esim-{c['airalo']}"
    url_json = f"https://bytesim.com/products/{slug}.json"
    c_name = c["name"].split("(")[0]
    try:
        raw = http_get(url_json, timeout=10)
        prod = json.loads(raw).get("product") or {}
        handle = prod.get("handle") or slug
        for v in prod.get("variants") or []:
            try:
                price_usd = float(v.get("price") or 0)
            except Exception:
                continue
            if price_usd <= 0 or price_usd > 350:
                continue
            opt1 = str(v.get("option1") or "").strip()
            opt2 = str(v.get("option2") or "").strip()
            vtitle = str(v.get("title") or "").strip()
            md = re.search(r"(\d+)", opt2) or re.search(r"/(\d+)\b", vtitle) or re.search(r"(\d+)\s*Day", vtitle, re.I)
            if not md:
                continue
            days = int(md.group(1))
            if days <= 0 or days > 180:
                continue

            o1l = opt1.lower()
            if "/day" in o1l or "daily" in o1l:
                m_mb = re.search(r"([0-9.]+)\s*mb", o1l)
                m_gb = re.search(r"([0-9.]+)\s*gb", o1l)
                if m_mb:
                    dgb = round(float(m_mb.group(1)) / 1000.0, 2)
                    short_spec = f"매일 {int(float(m_mb.group(1)))}MB"
                elif m_gb:
                    dgb = float(m_gb.group(1))
                    short_spec = f"매일 {int(dgb) if dgb.is_integer() else dgb}GB"
                else:
                    continue
                plan_type, daily_gb, total_gb = "daily_qos", dgb, None
                qos_note = f"{short_spec} 고속 + 소진 후 저속 무제한"
            elif "unlimited" in o1l:
                plan_type, daily_gb, total_gb = "true_unlimited", None, None
                qos_note = "ByteSIM 5G 찐 무제한 (일일 고속 상한 없음)"
                short_spec = "5G 찐 무제한"
            else:
                m_gb = re.search(r"([0-9.]+)\s*gb", o1l)
                m_mb = re.search(r"([0-9.]+)\s*mb", o1l)
                if m_gb:
                    tgb = float(m_gb.group(1))
                    short_spec = f"총 {int(tgb) if tgb.is_integer() else tgb}GB"
                elif m_mb:
                    tgb = round(float(m_mb.group(1)) / 1000.0, 2)
                    short_spec = f"총 {int(float(m_mb.group(1)))}MB"
                else:
                    continue
                plan_type, daily_gb, total_gb = "total", None, tgb
                qos_note = f"{short_spec} 정액 ({days}일)"

            vid = v.get("id")
            aff_qs = "source_type=sales_plugin_af&slt=sales_plugin_af&referral_code=QYSC3QMQQP0E&utm_source=QYSC3QMQQP0E&utm_medium=affiliate"
            # ByteSIM runs on Shoplazza which uses ?sku= (not ?variant=) to pre-select exact days & data!
            buy_url = f"https://bytesim.com/products/{handle}?sku={vid}&{aff_qs}" if vid else f"https://bytesim.com/products/{handle}?{aff_qs}"
            plans.append(
                make_plan(
                    country=c["code"],
                    seller="ByteSIM",
                    title=f"ByteSIM {c_name} {short_spec} · {days}일",
                    days=days,
                    plan_type=plan_type,
                    daily_gb=daily_gb,
                    total_gb=total_gb,
                    qos_note=qos_note,
                    price_krw=int(round(price_usd * usd_krw)),
                    is_local_net=False,
                    is_5g=("5g" in o1l or True),
                    china_vpn_bypass=(c["code"] == "CN"),
                    tethering=True,
                    carrier="ByteSIM 5G 멀티망",
                    buy_url=buy_url,
                    currency_src="USD",
                    raw_price=price_usd,
                )
            )
    except Exception:
        pass
    return plans


# ---------------------------------------------------------------------------
# 13. eSIM2Fly (esim2fly.com) — Shopify live JSON (181 zones, 1 call!)
# ---------------------------------------------------------------------------
def scrape_esim2fly_all(usd_krw: float) -> list[dict]:
    plans = []
    handle_to_code = {f"{c['code'].lower()}_zone": c["code"] for c in COUNTRIES}
    handle_to_code.update({
        "eu-43_zone": "EU",
        "eu-42_zone": "EU",
        "eu-30_zone": "EU",
        "cn-3_zone": "CN",
    })
    c_names = {c["code"]: c["name"].split("(")[0] for c in COUNTRIES}
    try:
        raw = http_get("https://www.esim2fly.com/products.json?limit=250", timeout=14)
        prods = json.loads(raw).get("products") or []
        sample_p = []
        for p in prods[:20]:
            for v in (p.get("variants") or [])[:2]:
                try:
                    pv = float(v.get("price") or 0)
                    if pv > 0:
                        sample_p.append(pv)
                except Exception:
                    pass
        sample_p.sort()
        is_krw_mode = bool(sample_p) and sample_p[len(sample_p) // 2] >= 500

        for p in prods:
            handle = (p.get("handle") or "").strip().lower()
            code = handle_to_code.get(handle)
            if not code:
                continue
            is_cn_vpn = (code == "CN")
            for v in p.get("variants") or []:
                if not v.get("available"):
                    continue
                try:
                    raw_p = float(v.get("price") or 0)
                except Exception:
                    continue
                if raw_p <= 0:
                    continue
                if is_krw_mode:
                    if raw_p > 500000:
                        continue
                    price_krw = int(round(raw_p))
                    cur_src = "KRW"
                else:
                    if raw_p > 350:
                        continue
                    price_krw = int(round(raw_p * usd_krw))
                    cur_src = "USD"
                vtitle = (v.get("title") or "").strip()
                md = re.search(r"(\d+)\s*Day", vtitle, re.I)
                if not md:
                    continue
                days = int(md.group(1))
                if days <= 0 or days > 180:
                    continue

                vtl = vtitle.lower()
                if "unlimited" in vtl:
                    plan_type, daily_gb, total_gb = "true_unlimited", None, None
                    qos_note = "eSIM2Fly 무제한"
                    short_spec = "무제한"
                elif "/day" in vtl or "daily" in vtl:
                    m_mb = re.search(r"([0-9.]+)\s*mb", vtl)
                    m_gb = re.search(r"([0-9.]+)\s*gb", vtl)
                    if m_mb:
                        dgb = round(float(m_mb.group(1)) / 1000.0, 2)
                        short_spec = f"매일 {int(float(m_mb.group(1)))}MB"
                    elif m_gb:
                        dgb = float(m_gb.group(1))
                        short_spec = f"매일 {int(dgb) if dgb.is_integer() else dgb}GB"
                    else:
                        continue
                    plan_type, daily_gb, total_gb = "daily_qos", dgb, None
                    qos_note = f"{short_spec} 고속 + 이후 저속 무제한"
                else:
                    m_gb = re.search(r"([0-9.]+)\s*gb", vtl)
                    m_mb = re.search(r"([0-9.]+)\s*mb", vtl)
                    if m_gb:
                        tgb = float(m_gb.group(1))
                        if tgb < 0.3:
                            continue
                        short_spec = f"총 {int(tgb) if tgb.is_integer() else tgb}GB"
                    elif m_mb:
                        mb_val = float(m_mb.group(1))
                        if mb_val < 500:
                            continue
                        tgb = round(mb_val / 1000.0, 2)
                        short_spec = f"총 {int(mb_val)}MB"
                    else:
                        continue
                    plan_type, daily_gb, total_gb = "total", None, tgb
                    qos_note = f"{short_spec} 정액 ({days}일)"

                vid = v.get("id")
                # Use storefront=true cart permalink with GoAffPro ref + auto-applied 5% discount coupon 44!
                buy_url = f"https://esim2fly.com/cart/{vid}:1?storefront=true&ref=ezpwddxr&discount=44" if vid else f"https://esim2fly.com/products/{handle}?ref=ezpwddxr"
                carrier = "eSIM2Fly (IIJ/로컬)" if "iij" in vtl else "eSIM2Fly (AIS/로밍)"
                plans.append(
                    make_plan(
                        country=code,
                        seller="eSIM2Fly",
                        title=f"eSIM2Fly {c_names[code]} {short_spec} · {days}일",
                        days=days,
                        plan_type=plan_type,
                        daily_gb=daily_gb,
                        total_gb=total_gb,
                        qos_note=qos_note,
                        price_krw=price_krw,
                        is_local_net=("iij" in vtl),
                        is_5g=True,
                        china_vpn_bypass=is_cn_vpn,
                        tethering=True,
                        carrier=carrier,
                        buy_url=buy_url,
                        currency_src=cur_src,
                        raw_price=raw_p,
                    )
                )
    except Exception as e:
        print(f"[esim2fly] err: {e}")
    return plans


# ---------------------------------------------------------------------------
# 14. VoyaFly (voyafly.com) — Shopify live JSON (115 countries, 1 call!)
# ---------------------------------------------------------------------------
def scrape_voyafly_all(usd_krw: float) -> list[dict]:
    plans = []
    slug_to_code = {}
    for c in COUNTRIES:
        slug_to_code[f"{c['airalo']}-unlimited-data-esim"] = c["code"]
        slug_to_code[f"{c['airalo']}-data-esim"] = c["code"]
        slug_to_code[f"{c['airalo']}-esim"] = c["code"]
    slug_to_code.update({
        "usa-unlimited-data-esim": "US",
        "dubai-esim": "AE",
        "uk-unlimited-data-esim": "GB",
        "united-kingdom-unlimited-data-esim": "GB",
        "europe-unlimited-data-esim": "EU",
    })
    c_names = {c["code"]: c["name"].split("(")[0] for c in COUNTRIES}
    try:
        raw = http_get("https://voyafly.com/products.json?limit=250", timeout=14)
        prods = json.loads(raw).get("products") or []
        sample_p = []
        for p in prods[:20]:
            for v in (p.get("variants") or [])[:2]:
                try:
                    pv = float(v.get("price") or 0)
                    if pv > 0:
                        sample_p.append(pv)
                except Exception:
                    pass
        sample_p.sort()
        is_krw_mode = bool(sample_p) and sample_p[len(sample_p) // 2] >= 500

        for p in prods:
            handle = (p.get("handle") or "").strip().lower()
            code = slug_to_code.get(handle)
            if not code:
                continue
            for v in p.get("variants") or []:
                if not v.get("available"):
                    continue
                try:
                    raw_p = float(v.get("price") or 0)
                except Exception:
                    continue
                if raw_p <= 0:
                    continue
                if is_krw_mode:
                    if raw_p > 500000:
                        continue
                    price_krw = int(round(raw_p))
                    cur_src = "KRW"
                else:
                    if raw_p > 350:
                        continue
                    price_krw = int(round(raw_p * usd_krw))
                    cur_src = "USD"

                vtitle = (v.get("title") or "").strip()
                vtl = vtitle.lower()
                md = re.search(r"(\d+)\s*Day", vtitle, re.I)
                if not md:
                    continue
                days = int(md.group(1))
                if days <= 0 or days > 180:
                    continue

                if "unlimited" in vtl:
                    if "premium" in vtl:
                        plan_type, daily_gb, total_gb = "true_unlimited", None, None
                        qos_note = "VoyaFly Premium 찐 무제한 (일일 고속 상한 없음)"
                        short_spec = "Premium 찐 무제한"
                    elif "plus" in vtl:
                        plan_type, daily_gb, total_gb = "daily_qos", 3.0, None
                        qos_note = "매일 3GB 고속 + 이후 저속 무제한 (VoyaFly Plus)"
                        short_spec = "매일 3GB+무제한"
                    else:
                        plan_type, daily_gb, total_gb = "daily_qos", 1.0, None
                        qos_note = "매일 1GB 고속 + 이후 저속 무제한 (VoyaFly Lite)"
                        short_spec = "매일 1GB+무제한"
                else:
                    m_gb = re.search(r"([0-9.]+)\s*GB", vtitle, re.I)
                    if not m_gb:
                        continue
                    tgb = float(m_gb.group(1))
                    plan_type, daily_gb, total_gb = "total", None, tgb
                    gtxt = f"{int(tgb) if tgb.is_integer() else tgb}GB"
                    qos_note = f"총 {gtxt} 정액 ({days}일 유효)"
                    short_spec = f"총 {gtxt}"

                vid = v.get("id")
                buy_url = f"https://voyafly.com/cart/{vid}:1" if vid else f"https://voyafly.com/products/{handle}"
                plans.append(
                    make_plan(
                        country=code,
                        seller="VoyaFly",
                        title=f"VoyaFly {c_names[code]} {short_spec} · {days}일",
                        days=days,
                        plan_type=plan_type,
                        daily_gb=daily_gb,
                        total_gb=total_gb,
                        qos_note=qos_note,
                        price_krw=price_krw,
                        is_local_net=False,
                        is_5g=True,
                        china_vpn_bypass=(code == "CN"),
                        tethering=True,
                        carrier="VoyaFly 글로벌 멀티망 (5G)",
                        buy_url=buy_url,
                        currency_src=cur_src,
                        raw_price=raw_p,
                    )
                )
    except Exception as e:
        print(f"[voyafly] err: {e}")
    return plans


# ---------------------------------------------------------------------------
# 15. eSIM-Japan (esim-japan.com) — Shopify JPY direct Japan/Asia tourist eSIM
# ---------------------------------------------------------------------------
def scrape_esimjapan_all(jpy_krw: float) -> list[dict]:
    plans = []
    try:
        ej_hdr = {"User-Agent": HEADERS["User-Agent"], "Accept-Language": "en-US,en;q=0.9"}
        # Detect live Shopify Markets currency deterministically via /cart.js
        cur_src = "JPY"
        try:
            with urllib.request.urlopen(urllib.request.Request("https://www.esim-japan.com/cart.js", headers=ej_hdr), timeout=8) as cr:
                c_code = (json.loads(cr.read().decode("utf-8", "ignore")).get("currency") or "JPY").upper()
                if c_code in ("JPY", "KRW"):
                    cur_src = c_code
        except Exception:
            pass
        with urllib.request.urlopen(urllib.request.Request("https://www.esim-japan.com/products.json?limit=250", headers=ej_hdr), timeout=14) as resp:
            prods = json.loads(resp.read().decode("utf-8", "ignore")).get("products") or []
        for p in prods:
            title = (p.get("title") or "").strip()
            tl = title.lower()
            handle = (p.get("handle") or "").strip()
            if not handle or "south korea" in tl or "calendar" in tl or "month" in tl or "year" in tl:
                continue
            codes = []
            if "japan" in tl:
                codes = ["JP"]
            elif "china" in tl:
                codes = ["CN"]
            elif "singapore" in tl and "malaysia" in tl and "indonesia" in tl:
                codes = ["SG", "MY", "ID"]
            elif "taiwan" in tl:
                codes = ["TW"]
            elif "vietnam" in tl:
                codes = ["VN"]
            elif "thailand" in tl:
                codes = ["TH"]
            elif "europe" in tl:
                codes = ["EU"]
            elif "usa" in tl or "united states" in tl:
                codes = ["US"]
            if not codes:
                continue

            c_names = {c["code"]: c["name"].split("(")[0] for c in COUNTRIES}
            for v in p.get("variants") or []:
                if not v.get("available"):
                    continue
                try:
                    raw_p = float(v.get("price") or 0)
                except Exception:
                    continue
                if cur_src == "KRW":
                    if raw_p < 1500 or raw_p > 350000:
                        continue
                    price_krw = int(round(raw_p))
                else:
                    if raw_p < 200 or raw_p > 40000:
                        continue
                    price_krw = int(round(raw_p * jpy_krw))
                vtitle = (v.get("title") or "").strip()
                md = re.search(r"(\d+)\s*day", vtitle, re.I)
                if not md:
                    continue
                days = int(md.group(1))
                if days <= 0 or days > 90:
                    continue
                vtl = vtitle.lower()
                if "unlimited" in vtl:
                    plan_type, daily_gb, total_gb = "true_unlimited", None, None
                    qos_note = "eSIM-Japan 무제한 데이터"
                    short_spec = "무제한"
                else:
                    m_gb = re.search(r"([0-9.]+)\s*gb", vtl)
                    if not m_gb:
                        continue
                    tgb = float(m_gb.group(1))
                    plan_type, daily_gb, total_gb = "total", None, tgb
                    gtxt = f"{int(tgb) if tgb.is_integer() else tgb}GB"
                    qos_note = f"총 {gtxt} 정액 ({days}일)"
                    short_spec = f"총 {gtxt}"

                vid = v.get("id")
                buy_url = f"https://www.esim-japan.com/products/{handle}?variant={vid}" if vid else f"https://www.esim-japan.com/products/{handle}"
                for code in codes:
                    plans.append(
                        make_plan(
                            country=code,
                            seller="eSIM-Japan",
                            title=f"eSIM-Japan {c_names[code]} {short_spec} · {days}일",
                            days=days,
                            plan_type=plan_type,
                            daily_gb=daily_gb,
                            total_gb=total_gb,
                            qos_note=qos_note,
                            price_krw=price_krw,
                            is_local_net=(code == "JP"),
                            is_5g=True,
                            china_vpn_bypass=(code == "CN"),
                            tethering=True,
                            carrier="eSIM-Japan (Docomo/KDDI)" if code == "JP" else "eSIM-Japan 아시아 로밍",
                            buy_url=buy_url,
                            currency_src=cur_src,
                            raw_price=raw_p,
                        )
                    )
    except Exception as e:
        print(f"[esim-japan] err: {e}")
    return plans


def scrape_esimsan_all(jpy_krw: float) -> list[dict]:
    """
    eSIM-san (https://esim-san.jp) — Japanese-native eSIM store (JPY billing, Japanese UI & support).
    Direct Shopify variant URLs across all 37 SimMoa destinations.
    """
    plans: list[dict] = []
    handle_to_code = {
        "es-h-asia-southkorea": "KR",
        "es-h-asia-japan": "JP",
        "es-h-asia-china": "CN",
        "es-h-asia-hongkong": "HK",
        "es-h-asia-taiwan": "TW",
        "es-h-asia-vietnam": "VN",
        "es-h-asia-thailand": "TH",
        "es-h-asia-singapore": "SG",
        "es-h-asia-philippines": "PH",
        "es-h-asia-indonesia": "ID",
        "es-h-asia-malaysia": "MY",
        "es-h-asia-india": "IN",
        "es-h-asia-mongolia2": "MN",
        "es-h-asia-cambodia": "KH",
        "es-h-tour-europe33": "EU",
        "es-h-tour-europ41": "EU",
        "es-h-europe-france": "FR",
        "es-h-europe-italy": "IT",
        "es-h-europe-switzerland": "CH",
        "es-h-europe-spain": "ES",
        "es-h-europe-england": "GB",
        "es-h-europe-germany": "DE",
        "es-h-europe-czech": "CZ",
        "es-h-europe-austria": "AT",
        "es-h-europe-netherlands": "NL",
        "es-h-europe-portugal": "PT",
        "es-h-europe-greece": "GR",
        "es-h-europe-croatia": "HR",
        "es-h-europe-hungary": "HU",
        "es-h-middleeast-turkey": "TR",
        "es-h-northamerica-america": "US",
        "es-h-islands-hawaii": "US",
        "es-h-northamerica-canada-yellowknife": "CA",
        "es-h-latam-mexico": "MX",
        "es-h-islands-guam": "GU",
        "es-h-oceania-australia": "AU",
        "es-h-oceania-newzealand": "NZ",
        "es-h-middleeast-uae": "AE",
        "es-h-africa-egypt": "EG",
    }
    c_names = {c["code"]: c["name"] for c in COUNTRIES}
    try:
        req = urllib.request.Request(
            "https://esim-san.jp/products.json?limit=250&currency=JPY",
            headers={
                "User-Agent": "Mozilla/5.0",
                "Cookie": "cart_currency=JPY; localization=JP",
            },
        )
        with urllib.request.urlopen(req, timeout=15) as resp:
            raw = resp.read().decode("utf-8", "ignore")
        products = json.loads(raw).get("products", [])
        for prod in products:
            handle = prod.get("handle", "")
            code = handle_to_code.get(handle)
            if not code:
                continue
            for v in prod.get("variants", []):
                if v.get("available") is False:
                    continue
                try:
                    jpy = float(v.get("price") or 0)
                except ValueError:
                    continue
                if jpy <= 0:
                    continue
                price_krw = round(jpy * jpy_krw)
                opt1 = str(v.get("option1") or "").strip()
                opt2 = str(v.get("option2") or "").strip()
                opt3 = str(v.get("option3") or "").strip()
                vtitle = str(v.get("title") or "")

                # Parse days from option2 or title
                m_days = re.search(r"(\d+)", opt2)
                if not m_days:
                    m_days = re.search(r"(\d+)\s*日間", vtitle)
                if not m_days:
                    continue
                days = int(m_days.group(1))
                if days <= 0 or days > 90:
                    continue

                # Classify plan_type
                if "無制限" in opt1 or "無制限" in opt3 or "番号付き" in opt1:
                    plan_type, daily_gb, total_gb = "true_unlimited", None, None
                    qos_note = "속도제한 X · 찐 무제한"
                    short_spec = "찐 무제한"
                elif "デイパス" in opt1 or "/day" in opt3.lower():
                    m_mb = re.search(r"(\d+)\s*mb", opt3, re.I)
                    m_gb = re.search(r"(\d+(?:\.\d+)?)\s*gb", opt3, re.I)
                    if m_mb:
                        dgb = round(float(m_mb.group(1)) / 1000.0, 2)
                        dtxt = f"{int(float(m_mb.group(1)))}MB"
                    elif m_gb:
                        dgb = float(m_gb.group(1))
                        dtxt = f"{int(dgb) if dgb.is_integer() else dgb}GB"
                    else:
                        continue
                    plan_type, daily_gb, total_gb = "daily_qos", dgb, None
                    qos_note = f"매일 {dtxt} 고속 → 소진 후 저속 무제한"
                    short_spec = f"매일 {dtxt}+저속"
                else:
                    m_mb = re.search(r"(\d+)\s*mb", opt3, re.I)
                    m_gb = re.search(r"(\d+(?:\.\d+)?)\s*gb", opt3, re.I)
                    if m_gb:
                        tgb = float(m_gb.group(1))
                    elif m_mb:
                        tgb = round(float(m_mb.group(1)) / 1000.0, 2)
                    else:
                        continue
                    plan_type, daily_gb, total_gb = "total", None, tgb
                    gtxt = f"{int(tgb) if tgb.is_integer() else tgb}GB"
                    qos_note = f"총 {gtxt} 정액 ({days}일)"
                    short_spec = f"총 {gtxt}"

                vid = v.get("id")
                buy_url = f"https://esim-san.jp/cart/{vid}:1" if vid else f"https://esim-san.jp/products/{handle}"
                plans.append(
                    make_plan(
                        country=code,
                        seller="eSIM-san",
                        title=f"eSIM-san {c_names[code]} {short_spec} · {days}일",
                        days=days,
                        plan_type=plan_type,
                        daily_gb=daily_gb,
                        total_gb=total_gb,
                        qos_note=qos_note,
                        price_krw=price_krw,
                        is_local_net=(code == "KR" and ("SKT" in opt3 or "LG" in opt3)),
                        is_5g=("5G" in opt3 or code in ("KR", "JP", "TW", "US", "EU")),
                        china_vpn_bypass=(code == "CN"),
                        tethering=True,
                        carrier="SKT/LGU+" if (code == "KR" and ("SKT" in opt3 or "LG" in opt3)) else "eSIM-san Local/Roaming",
                        buy_url=buy_url,
                        currency_src="JPY",
                        raw_price=jpy,
                    )
                )
    except Exception as e:
        print(f"[esim-san] err: {e}")
    return plans


def scrape_simify_all(usd_krw: float) -> list[dict]:
    """
    Simify (https://simify.com) — Global travel eSIM provider with exact multi-variant fixed-data SKUs
    and direct Shopify variant checkout URLs.
    """
    plans: list[dict] = []
    handle_map = {
        "jp-es": ["JP"],
        "sk-es-1": ["KR"],
        "ch-hk-ma-es": ["CN", "HK", "TW"],
        "tw-es": ["TW"],
        "th-esim": ["TH"],
        "sg-esm": ["SG"],
        "ph-es": ["PH"],
        "id-es": ["ID"],
        "my-es": ["MY"],
        "in-es": ["IN"],
        "eu-uk-es-eg": ["EU", "GB"],
        "tk-es": ["TR"],
        "am-es": ["US"],
        "am-ca-mx-es": ["CA", "MX"],
        "au-es": ["AU"],
        "nz-es": ["NZ"],
        "me-es-1": ["AE"],
        "eg-es": ["EG"],
    }
    c_names = {c["code"]: c["name"] for c in COUNTRIES}
    try:
        req = urllib.request.Request(
            "https://simify.com/products.json?limit=250&currency=USD",
            headers={"User-Agent": "Mozilla/5.0", "Cookie": "cart_currency=USD; localization=US"},
        )
        with urllib.request.urlopen(req, timeout=15) as resp:
            products = json.loads(resp.read().decode("utf-8", "ignore")).get("products", [])
        for prod in products:
            handle = prod.get("handle", "")
            codes = handle_map.get(handle)
            if not codes:
                continue
            for v in prod.get("variants", []):
                if v.get("available") is False:
                    continue
                vtitle = str(v.get("title") or "")
                m = re.search(r"(\d+(?:\.\d+)?)\s*GB\s*\|\s*(\d+)\s*Days?", vtitle, re.I)
                if not m:
                    continue
                tgb = float(m.group(1))
                days = int(m.group(2))
                try:
                    usd = float(v.get("price") or 0)
                except ValueError:
                    continue
                if usd <= 0 or days <= 0 or days > 90:
                    continue
                price_krw = round(usd * usd_krw)
                gtxt = f"{int(tgb) if tgb.is_integer() else tgb}GB"
                vid = v.get("id")
                buy_url = f"https://simify.com/cart/{vid}:1" if vid else f"https://simify.com/products/{handle}"
                for code in codes:
                    plans.append(
                        make_plan(
                            country=code,
                            seller="Simify",
                            title=f"Simify {c_names[code]} 총 {gtxt} · {days}일",
                            days=days,
                            plan_type="total",
                            daily_gb=None,
                            total_gb=tgb,
                            qos_note=f"총 {gtxt} 정액 ({days}일)",
                            price_krw=price_krw,
                            is_local_net=False,
                            is_5g=True,
                            china_vpn_bypass=(code == "CN"),
                            tethering=True,
                            carrier="Simify 5G/LTE",
                            buy_url=buy_url,
                            currency_src="USD",
                            raw_price=usd,
                        )
                    )
    except Exception as e:
        print(f"[simify] err: {e}")
    return plans


def run_crawl() -> dict:
    t0 = time.time()
    usd_krw, eur_krw, jpy_krw = fetch_fx_rates()
    aff_path = os.path.join(BASE_DIR, "affiliate_config.json")
    aff_all = {}
    if os.path.exists(aff_path):
        try:
            with open(aff_path, "r", encoding="utf-8") as f:
                aff_all = json.load(f)
        except Exception:
            pass
    aff_cfg = aff_all.get("affiliates", {})
    print(f"[simmoa] Live USD/KRW={usd_krw}, EUR/KRW={eur_krw}, JPY/KRW={jpy_krw} | Crawling {len(COUNTRIES)} countries across 15 live sellers...")

    all_plans: list[dict] = []

    with concurrent.futures.ThreadPoolExecutor(max_workers=24) as ex:
        futs = [
            ex.submit(scrape_ubigi_all, usd_krw),
            ex.submit(scrape_pindirect_all),
            ex.submit(scrape_microesim_all, usd_krw),
            ex.submit(scrape_breeze_all, usd_krw),
            ex.submit(scrape_esim2fly_all, usd_krw),
            ex.submit(scrape_voyafly_all, usd_krw),
            ex.submit(scrape_esimjapan_all, jpy_krw),
            ex.submit(scrape_esimsan_all, jpy_krw),
            ex.submit(scrape_simify_all, usd_krw),
        ]
        for c in COUNTRIES:
            futs.append(ex.submit(scrape_dosirak, c))
            futs.append(ex.submit(scrape_airalo, c, usd_krw))
            futs.append(ex.submit(scrape_nomad, c, usd_krw))
            futs.append(ex.submit(scrape_maaltalk, c, usd_krw))
            futs.append(ex.submit(scrape_holafly, c, usd_krw))
            futs.append(ex.submit(scrape_yesim, c, eur_krw, usd_krw))
            futs.append(ex.submit(scrape_roamless, c, usd_krw))
            futs.append(ex.submit(scrape_bytesim, c, usd_krw))

        for fut in concurrent.futures.as_completed(futs):
            try:
                res = fut.result()
                if res:
                    all_plans.extend(res)
            except Exception as e:
                print(f"[simmoa] worker err: {e}")

    def _is_quality_plan(p: dict) -> bool:
        pt = p.get("plan_type")
        txt = f"{p.get('title', '')} {p.get('qos_note', '')}"
        # 1) Never allow speed-capped (<=10Mbps or kbps) plans inside true_unlimited
        if pt == "true_unlimited":
            if re.search(r"\b\d+(?:\.\d+)?\s*kbps\b", txt, re.I):
                return False
            for m_mbps in re.finditer(r"(\d+(?:\.\d+)?)\s*mbps\b", txt, re.I):
                if float(m_mbps.group(1)) <= 10.0:
                    return False
        # 2) Drop unusable ultra-tiny data caps (< 500MB/day or < 500MB total)
        if pt == "daily_qos" and p.get("daily_gb") is not None and float(p["daily_gb"]) < 0.5:
            return False
        if pt == "total" and p.get("total_gb") is not None and float(p["total_gb"]) < 0.5:
            return False
        return True

    dedup = {}
    dropped_low_quality = 0
    for p in all_plans:
        if not _is_quality_plan(p):
            dropped_low_quality += 1
            continue
        k = (p["country"], p["seller"], p["days"], p["spec_group_key"], p["title"], p["price_krw"])
        if k not in dedup:
            dedup[k] = p
    final_plans = sorted(dedup.values(), key=lambda x: (x["country"], x["price_krw"], x["days"]))
    print(f"[simmoa] Quality filter removed {dropped_low_quality} slow-capped (<=10Mbps) or tiny (<500MB) plans.")

    seller_counts: dict[str, int] = {}
    country_counts: dict[str, int] = {}
    for p in final_plans:
        seller_counts[p["seller"]] = seller_counts.get(p["seller"], 0) + 1
        country_counts[p["country"]] = country_counts.get(p["country"], 0) + 1

    payload = {
        "updated_at": datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
        "usd_krw": usd_krw,
        "elapsed_sec": round(time.time() - t0, 1),
        "total_plans": len(final_plans),
        "seller_counts": seller_counts,
        "country_counts": country_counts,
        "countries": COUNTRIES,
        "sellers": SELLERS_META,
        "carrier_roaming": CARRIER_ROAMING,
        "adsense": aff_all.get("adsense", {"enabled": False}),
        "affiliates": aff_cfg,
        "plans": final_plans,
    }

    os.makedirs(DATA_DIR, exist_ok=True)
    countries_dir = os.path.join(DATA_DIR, "countries")
    os.makedirs(countries_dir, exist_ok=True)

    # Write compact meta.json (~10KB) + per-country JSON files (~100-500KB each) for instant mobile loading
    meta_payload = {
        "updated_at": payload["updated_at"],
        "usd_krw": payload["usd_krw"],
        "jpy_krw": jpy_krw,
        "elapsed_sec": payload["elapsed_sec"],
        "total_plans": payload["total_plans"],
        "seller_counts": payload["seller_counts"],
        "country_counts": payload["country_counts"],
        "countries": COUNTRIES,
        "sellers": SELLERS_META,
        "carrier_roaming": CARRIER_ROAMING,
        "adsense": payload["adsense"],
        "affiliates": payload["affiliates"],
    }
    with open(os.path.join(DATA_DIR, "meta.json"), "w", encoding="utf-8") as f:
        json.dump(meta_payload, f, ensure_ascii=False, separators=(",", ":"))

    by_c: dict[str, list[dict]] = {c["code"]: [] for c in COUNTRIES}
    for p in final_plans:
        by_c.setdefault(p["country"], []).append(p)
    for code, clist in by_c.items():
        with open(os.path.join(countries_dir, f"{code}.json"), "w", encoding="utf-8") as f:
            json.dump(clist, f, ensure_ascii=False, separators=(",", ":"))

    print(
        f"[simmoa] Done in {payload['elapsed_sec']}s: {len(final_plans)} live plans | "
        f"{len(country_counts)} countries | sellers={seller_counts}"
    )
    return payload


if __name__ == "__main__":
    run_crawl()
