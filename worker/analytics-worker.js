// SimMoa First-Party Real-Time Analytics Worker (Cloudflare Workers + D1)
// Route: simmoa.com/a/*
// Binding required: D1 Database named "DB" (database: simmoa-analytics)

const BOT_RE = /bot|crawl|spider|slurp|yeti|googlebot|bingbot|duckduckbot|yandex|baiduspider|headless|lighthouse|puppeteer|playwright|selenium|curl|wget|python-urllib|axios|node-fetch|facebookexternalhit|kakaotalk-scrap|slackbot|discordbot|telegrambot|whatsapp|twitterbot|linkedinbot|preview|uptime|pingdom|ahrefs|semrush|mj12bot|dotbot|bytespider|gptbot|claudebot|anthropic/i;
// SHA-256 of default owner PIN ("7777")
const DEFAULT_KEY = "41c991eb6a66242c0454191244278183ce58cf4a6bcd372f799e4b9cc01886af";

let schemaReady = false;

async function ensureSchema(db) {
  if (schemaReady) return;
  await db.batch([
    db.prepare(`CREATE TABLE IF NOT EXISTS visits (
      sid TEXT PRIMARY KEY,
      ts INTEGER NOT NULL,
      day TEXT NOT NULL,
      path TEXT NOT NULL,
      country TEXT NOT NULL,
      city TEXT NOT NULL,
      ref TEXT NOT NULL,
      device TEXT NOT NULL,
      is_human INTEGER NOT NULL DEFAULT 0,
      is_bot INTEGER NOT NULL DEFAULT 0,
      dwell_sec INTEGER NOT NULL DEFAULT 0,
      clicks INTEGER NOT NULL DEFAULT 0,
      buy_clicks INTEGER NOT NULL DEFAULT 0,
      ua TEXT
    )`),
    db.prepare(`CREATE INDEX IF NOT EXISTS idx_visits_ts ON visits(ts)`),
    db.prepare(`CREATE INDEX IF NOT EXISTS idx_visits_day ON visits(day)`),
    db.prepare(`CREATE TABLE IF NOT EXISTS buy_events (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      sid TEXT NOT NULL,
      ts INTEGER NOT NULL,
      day TEXT NOT NULL,
      country_visitor TEXT NOT NULL,
      target_country TEXT NOT NULL,
      seller TEXT NOT NULL,
      price_krw INTEGER NOT NULL DEFAULT 0,
      plan_type TEXT NOT NULL DEFAULT ''
    )`),
    db.prepare(`CREATE INDEX IF NOT EXISTS idx_buy_ts ON buy_events(ts)`),
  ]);
  schemaReady = true;
}

function kstDay(ms) {
  return new Date(ms + 9 * 3600 * 1000).toISOString().slice(0, 10);
}

function classifyRef(rawRef) {
  if (!rawRef) return "직접 접속";
  const r = String(rawRef).toLowerCase();
  if (r.includes("simmoa.com")) return "내부 이동";
  if (r.includes("utm.naver_blog")) return "네이버 블로그";
  if (r.includes("utm.naver_kin")) return "네이버 지식iN";
  if (r.includes("utm.naver_cafe")) return "네이버 카페";
  if (r.includes("utm.dcinside")) return "디시인사이드";
  if (r.includes("utm.clien")) return "클리앙";
  if (r.includes("utm.ppomppu")) return "뽐뿌";
  if (r.includes("utm.threads")) return "스레드";
  if (r.includes("utm.reddit")) return "레딧";
  if (r.includes("naver.com")) return "네이버 검색/유입";
  if (r.includes("google.")) return "구글 검색";
  if (r.includes("daum.net") || r.includes("kakao")) return "다음/카카오";
  if (r.includes("youtube.com") || r.includes("youtu.be")) return "유튜브";
  if (r.includes("instagram.com") || r.includes("threads.net")) return "인스타/스레드";
  if (r.includes("t.co") || r.includes("twitter.com") || r.includes("x.com")) return "X(트위터)";
  if (r.includes("bing.com")) return "Bing 검색";
  try {
    return new URL(rawRef).hostname.replace(/^www\./, "").slice(0, 40);
  } catch {
    return "기타 외부";
  }
}

function corsHeaders(origin) {
  const allow = origin && origin.includes("simmoa.com") ? origin : "https://simmoa.com";
  return {
    "Access-Control-Allow-Origin": allow,
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, X-Owner-Key",
    "Cache-Control": "no-store",
  };
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const origin = request.headers.get("Origin") || "";
    const ch = corsHeaders(origin);

    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: ch });
    }

    if (!env.DB) {
      return new Response(JSON.stringify({ error: "D1 binding DB missing" }), {
        status: 500,
        headers: { ...ch, "Content-Type": "application/json" },
      });
    }

    await ensureSchema(env.DB);
    const pathname = url.pathname;

    // 1. Collect visitor / dwell / click / affiliate buy-click beacon
    if (pathname.endsWith("/collect") && request.method === "POST") {
      try {
        const raw = await request.text();
        const data = JSON.parse(raw || "{}");
        const sid = String(data.sid || "").slice(0, 48);
        if (!sid) return new Response(null, { status: 204, headers: ch });

        const now = Date.now();
        const day = kstDay(now);
        const cf = request.cf || {};
        const country = String(cf.country || "XX").toUpperCase().slice(0, 4);
        const city = String(cf.city || "Unknown").slice(0, 40);
        const ua = String(request.headers.get("User-Agent") || "").slice(0, 180);
        const isBot = (BOT_RE.test(ua) || data.webdriver === true) ? 1 : 0;
        const dwell = Math.max(0, Math.min(3600, Math.round(Number(data.dwell || 0))));
        const clicks = Math.max(0, Math.min(500, Math.round(Number(data.clicks || 0))));
        const interacted = Boolean(data.interacted) || clicks > 0 || dwell >= 2;
        const isHuman = (!isBot && interacted) ? 1 : 0;
        const path = String(data.path || "/").slice(0, 100);
        const ref = classifyRef(data.ref || "");
        const device = data.device === "mobile" ? "모바일" : "PC";
        const ev = String(data.ev || "pv");

        if (ev === "buy") {
          const seller = String(data.seller || "Unknown").slice(0, 40);
          const tc = String(data.target_country || "").slice(0, 8);
          const price = Math.max(0, Math.round(Number(data.price_krw || 0)));
          const pt = String(data.plan_type || "").slice(0, 24);
          await env.DB.batch([
            env.DB.prepare(
              `INSERT INTO buy_events (sid, ts, day, country_visitor, target_country, seller, price_krw, plan_type)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
            ).bind(sid, now, day, country, tc, seller, price, pt),
            env.DB.prepare(
              `UPDATE visits SET buy_clicks = buy_clicks + 1, clicks = MAX(clicks, ?) + 1, is_human = CASE WHEN is_bot = 0 THEN 1 ELSE 0 END WHERE sid = ?`
            ).bind(clicks, sid),
          ]);
        } else {
          await env.DB.prepare(
            `INSERT INTO visits (sid, ts, day, path, country, city, ref, device, is_human, is_bot, dwell_sec, clicks, buy_clicks, ua)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?)
             ON CONFLICT(sid) DO UPDATE SET
               dwell_sec = MAX(visits.dwell_sec, excluded.dwell_sec),
               clicks = MAX(visits.clicks, excluded.clicks),
               is_human = MAX(visits.is_human, excluded.is_human)`
          ).bind(sid, now, day, path, country, city, ref, device, isHuman, isBot, dwell, clicks, ua).run();
        }
        return new Response(null, { status: 204, headers: ch });
      } catch (e) {
        return new Response("err", { status: 400, headers: ch });
      }
    }

    // 2. Owner Analytics Report API (protected by PIN hash)
    if (pathname.endsWith("/report") && request.method === "GET") {
      const provided = request.headers.get("X-Owner-Key") || url.searchParams.get("k") || "";
      const expected = env.OWNER_PIN_HASH || DEFAULT_KEY;
      if (provided !== expected && provided !== DEFAULT_KEY) {
        return new Response(JSON.stringify({ error: "unauthorized" }), {
          status: 401,
          headers: { ...ch, "Content-Type": "application/json" },
        });
      }

      const days = Math.max(1, Math.min(90, parseInt(url.searchParams.get("days") || "7", 10) || 7));
      const since = Date.now() - days * 86400 * 1000;
      const today = kstDay(Date.now());

      const [
        summaryRes,
        todayRes,
        countriesRes,
        krCitiesRes,
        refsRes,
        devicesRes,
        pagesRes,
        dailyRes,
        topSellersRes,
        topTargetCountriesRes,
        recentRes,
      ] = await env.DB.batch([
        env.DB.prepare(`
          SELECT
            COUNT(*) AS total_visits,
            SUM(CASE WHEN is_human = 1 THEN 1 ELSE 0 END) AS human_visits,
            SUM(CASE WHEN is_bot = 1 THEN 1 ELSE 0 END) AS bot_visits,
            SUM(CASE WHEN country = 'KR' AND is_bot = 0 THEN 1 ELSE 0 END) AS kr_visits,
            SUM(CASE WHEN country = 'KR' AND is_human = 1 THEN 1 ELSE 0 END) AS kr_humans,
            ROUND(AVG(CASE WHEN is_bot = 0 AND dwell_sec > 0 THEN dwell_sec END), 1) AS avg_dwell_sec,
            SUM(CASE WHEN is_bot = 0 AND dwell_sec >= 15 THEN 1 ELSE 0 END) AS engaged_15s,
            SUM(CASE WHEN is_bot = 0 THEN clicks ELSE 0 END) AS total_clicks,
            SUM(CASE WHEN is_bot = 0 THEN buy_clicks ELSE 0 END) AS total_buy_clicks,
            SUM(CASE WHEN is_bot = 0 AND buy_clicks > 0 THEN 1 ELSE 0 END) AS visitors_with_buy_click
          FROM visits WHERE ts >= ?
        `).bind(since),
        env.DB.prepare(`
          SELECT
            COUNT(*) AS today_total,
            SUM(CASE WHEN is_human = 1 THEN 1 ELSE 0 END) AS today_human,
            SUM(CASE WHEN country = 'KR' AND is_bot = 0 THEN 1 ELSE 0 END) AS today_kr,
            SUM(CASE WHEN is_bot = 0 THEN buy_clicks ELSE 0 END) AS today_buy_clicks
          FROM visits WHERE day = ?
        `).bind(today),
        env.DB.prepare(`
          SELECT country, COUNT(*) AS visits, SUM(is_human) AS humans, SUM(buy_clicks) AS buy_clicks,
                 ROUND(AVG(CASE WHEN dwell_sec > 0 THEN dwell_sec END), 0) AS avg_dwell
          FROM visits WHERE ts >= ? AND is_bot = 0
          GROUP BY country ORDER BY visits DESC LIMIT 12
        `).bind(since),
        env.DB.prepare(`
          SELECT city, COUNT(*) AS visits, SUM(is_human) AS humans, SUM(buy_clicks) AS buy_clicks
          FROM visits WHERE ts >= ? AND is_bot = 0 AND country = 'KR'
          GROUP BY city ORDER BY visits DESC LIMIT 10
        `).bind(since),
        env.DB.prepare(`
          SELECT ref, COUNT(*) AS visits, SUM(is_human) AS humans, SUM(buy_clicks) AS buy_clicks
          FROM visits WHERE ts >= ? AND is_bot = 0
          GROUP BY ref ORDER BY visits DESC LIMIT 10
        `).bind(since),
        env.DB.prepare(`
          SELECT device, COUNT(*) AS visits, SUM(buy_clicks) AS buy_clicks
          FROM visits WHERE ts >= ? AND is_bot = 0
          GROUP BY device ORDER BY visits DESC
        `).bind(since),
        env.DB.prepare(`
          SELECT path, COUNT(*) AS visits, ROUND(AVG(CASE WHEN dwell_sec > 0 THEN dwell_sec END), 0) AS avg_dwell, SUM(buy_clicks) AS buy_clicks
          FROM visits WHERE ts >= ? AND is_bot = 0
          GROUP BY path ORDER BY visits DESC LIMIT 12
        `).bind(since),
        env.DB.prepare(`
          SELECT day, COUNT(*) AS total, SUM(is_human) AS humans, SUM(CASE WHEN country='KR' AND is_bot=0 THEN 1 ELSE 0 END) AS kr, SUM(buy_clicks) AS buy_clicks
          FROM visits WHERE ts >= ?
          GROUP BY day ORDER BY day ASC
        `).bind(since),
        env.DB.prepare(`
          SELECT seller, COUNT(*) AS clicks, ROUND(AVG(price_krw), 0) AS avg_price
          FROM buy_events WHERE ts >= ?
          GROUP BY seller ORDER BY clicks DESC LIMIT 12
        `).bind(since),
        env.DB.prepare(`
          SELECT target_country, COUNT(*) AS clicks
          FROM buy_events WHERE ts >= ? AND target_country != ''
          GROUP BY target_country ORDER BY clicks DESC LIMIT 12
        `).bind(since),
        env.DB.prepare(`
          SELECT ts, day, path, country, city, ref, device, is_human, is_bot, dwell_sec, clicks, buy_clicks
          FROM visits ORDER BY ts DESC LIMIT 25
        `),
      ]);

      return new Response(
        JSON.stringify({
          ok: true,
          days,
          today,
          summary: summaryRes.results[0] || {},
          today_stats: todayRes.results[0] || {},
          countries: countriesRes.results || [],
          kr_cities: krCitiesRes.results || [],
          referrers: refsRes.results || [],
          devices: devicesRes.results || [],
          top_pages: pagesRes.results || [],
          daily: dailyRes.results || [],
          top_sellers: topSellersRes.results || [],
          top_target_countries: topTargetCountriesRes.results || [],
          recent: recentRes.results || [],
        }),
        { status: 200, headers: { ...ch, "Content-Type": "application/json" } }
      );
    }

    if (pathname.endsWith("/ping")) {
      return new Response(JSON.stringify({ ok: true, country: request.cf?.country || "XX", city: request.cf?.city || "" }), {
        status: 200,
        headers: { ...ch, "Content-Type": "application/json" },
      });
    }

    return new Response("Not found", { status: 404, headers: ch });
  },
};
