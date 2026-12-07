// SimMoa Complete Multi-Language Engine (ko / ja / en)
// 100% end-to-end localization for Japanese & global overseas visitors.
window.SIMMOA_I18N = (function () {
  const COUNTRY_NAMES = {
    ja: {
      KR: "韓国(ソウル・釜山・済州)", JP: "日本", CN: "中国", HK: "香港・マカオ", TW: "台湾",
      VN: "ベトナム", TH: "タイ", SG: "シンガポール", PH: "フィリピン", ID: "インドネシア(バリ)",
      MY: "マレーシア", IN: "インド", MN: "モンゴル", KH: "カンボジア",
      EU: "ヨーロッパ周遊(30+ヶ国)", FR: "フランス", IT: "イタリア", CH: "スイス", ES: "スペイン",
      GB: "イギリス", DE: "ドイツ", CZ: "チェコ", AT: "オーストリア", NL: "オランダ",
      PT: "ポルトガル", GR: "ギリシャ", HR: "クロアチア", HU: "ハンガリー", TR: "トルコ",
      US: "アメリカ・ハワイ", CA: "カナダ", MX: "メキシコ", GU: "グアム・サイパン",
      AU: "オーストラリア", NZ: "ニュージーランド", AE: "ドバイ(UAE)", EG: "エジプト",
    },
    en: {
      KR: "South Korea (Seoul·Busan·Jeju)", JP: "Japan", CN: "China", HK: "Hong Kong & Macau", TW: "Taiwan",
      VN: "Vietnam", TH: "Thailand", SG: "Singapore", PH: "Philippines", ID: "Indonesia (Bali)",
      MY: "Malaysia", IN: "India", MN: "Mongolia", KH: "Cambodia",
      EU: "Europe Multi-Country (30+)", FR: "France", IT: "Italy", CH: "Switzerland", ES: "Spain",
      GB: "United Kingdom", DE: "Germany", CZ: "Czech Republic", AT: "Austria", NL: "Netherlands",
      PT: "Portugal", GR: "Greece", HR: "Croatia", HU: "Hungary", TR: "Turkey",
      US: "USA & Hawaii", CA: "Canada", MX: "Mexico", GU: "Guam & Saipan",
      AU: "Australia", NZ: "New Zealand", AE: "Dubai (UAE)", EG: "Egypt",
    },
  };

  const SELLER_NAMES = {
    ja: {
      "도시락eSIM": "Dosirak eSIM",
      "핀다이렉트": "Pindirect eSIM",
      "말톡": "Maaltalk eSIM",
    },
    en: {
      "도시락eSIM": "Dosirak eSIM",
      "핀다이렉트": "Pindirect eSIM",
      "말톡": "Maaltalk eSIM",
    },
  };

  const SPEC_LABELS = {
    ja: {
      true_unlimited: "完全無制限 (速度制限なし)",
      daily_500mb: "毎日500MB + 低速無制限",
      daily_1gb: "毎日1GB + 低速無制限",
      daily_2gb: "毎日2GB + 低速無制限",
      daily_3gb: "毎日3GB + 低速無制限",
      daily_5gb: "毎日5GB+ + 低速無制限",
      total_1gb: "総量 1GB",
      total_3gb: "総量 2〜3GB",
      total_5gb: "総量 5GB",
      total_10gb: "総量 10GB",
      total_20gb: "総量 15〜20GB",
      total_30gb_plus: "総量 30GB+",
    },
    en: {
      true_unlimited: "True Unlimited (No Daily Cap)",
      daily_500mb: "Daily 500MB + Unlimited Slow",
      daily_1gb: "Daily 1GB + Unlimited Slow",
      daily_2gb: "Daily 2GB + Unlimited Slow",
      daily_3gb: "Daily 3GB + Unlimited Slow",
      daily_5gb: "Daily 5GB+ + Unlimited Slow",
      total_1gb: "Total 1GB Fixed",
      total_3gb: "Total 2–3GB Fixed",
      total_5gb: "Total 5GB Fixed",
      total_10gb: "Total 10GB Fixed",
      total_20gb: "Total 15–20GB Fixed",
      total_30gb_plus: "Total 30GB+ Fixed",
    },
  };

  const SPEC_DESCS = {
    ja: {
      true_unlimited: "1日の上限なしで旅行中ずっと高速無制限（動画・SNS・テザリングも自由）",
      daily_500mb: "毎日500MB高速 → 超過後は低速無制限（地図・LINE中心の超節約プラン）",
      daily_1gb: "毎日1GB高速 → 超過後は低速無制限（地図・LINE・検索に最適なコスパ1位）",
      daily_2gb: "毎日2GB高速 → 超過後は低速無制限（Instagram・写真送信・地図も余裕）",
      daily_3gb: "毎日3GB高速 → 超過後は低速無制限（動画視聴やビデオ通話も快適）",
      daily_5gb: "毎日5GB以上高速 → 超過後は低速無制限（実質無制限クラスの大容量）",
      total_1gb: "全期間合計1GBの定額プラン（トランジット・予備回線向け）",
      total_3gb: "全期間合計2〜3GBの定額プラン（2〜4日の短期旅行・ホテルWi-Fi併用向け）",
      total_5gb: "全期間合計5GBの定額プラン（3〜7日の標準的な旅行に最適）",
      total_10gb: "全期間合計10GBの定額プラン（5〜15日の余裕ある定額データ）",
      total_20gb: "全期間合計15〜20GBの定額プラン（長期旅行・ヨーロッパ周遊に人気）",
      total_30gb_plus: "全期間合計30GB以上の超大容量定額プラン",
    },
    en: {
      true_unlimited: "No daily high-speed cap — stream video, post reels, and use hotspot freely",
      daily_500mb: "500MB high-speed daily, then unlimited throttled (ultra-budget maps & chat)",
      daily_1gb: "1GB high-speed daily, then unlimited throttled (best value for maps & messaging)",
      daily_2gb: "2GB high-speed daily, then unlimited throttled (plenty for social media & photos)",
      daily_3gb: "3GB high-speed daily, then unlimited throttled (great for video calls & reels)",
      daily_5gb: "5GB+ high-speed daily, then unlimited throttled (heavy-user capacity)",
      total_1gb: "1GB fixed total data for the entire trip (layovers & backup)",
      total_3gb: "2–3GB fixed total data (short 2–4 day trips mostly on hotel Wi-Fi)",
      total_5gb: "5GB fixed total data (balanced option for 3–7 day trips)",
      total_10gb: "10GB fixed total data (comfortable allowance for 5–15 days)",
      total_20gb: "15–20GB fixed total data (popular for multi-week & Europe trips)",
      total_30gb_plus: "30GB+ fixed total data for long stays and remote work",
    },
  };

  const SUBTIERS_I18N = {
    ja: {
      daily_qos: [
        { key: "all", label: "毎日すべて" },
        { key: "daily_500mb", label: "毎日500MB+低速" },
        { key: "daily_1gb", label: "毎日1GB+低速" },
        { key: "daily_2gb", label: "毎日2GB+低速" },
        { key: "daily_3gb", label: "毎日3GB+低速" },
        { key: "daily_5gb", label: "毎日5GB++低速" },
      ],
      total: [
        { key: "all", label: "総量すべて" },
        { key: "total_1gb", label: "1GB" },
        { key: "total_3gb", label: "2〜3GB" },
        { key: "total_5gb", label: "5GB" },
        { key: "total_10gb", label: "10GB" },
        { key: "total_20gb", label: "15〜20GB" },
        { key: "total_30gb_plus", label: "30GB+" },
      ],
    },
    en: {
      daily_qos: [
        { key: "all", label: "All Daily" },
        { key: "daily_500mb", label: "500MB/day" },
        { key: "daily_1gb", label: "1GB/day" },
        { key: "daily_2gb", label: "2GB/day" },
        { key: "daily_3gb", label: "3GB/day" },
        { key: "daily_5gb", label: "5GB+/day" },
      ],
      total: [
        { key: "all", label: "All Fixed" },
        { key: "total_1gb", label: "1GB" },
        { key: "total_3gb", label: "2–3GB" },
        { key: "total_5gb", label: "5GB" },
        { key: "total_10gb", label: "10GB" },
        { key: "total_20gb", label: "15–20GB" },
        { key: "total_30gb_plus", label: "30GB+" },
      ],
    },
  };

  const DICT = {
    ja: {
      pageTitle: "SimMoa — 韓国・海外旅行eSIM 最安値リアルタイム比較",
      brandTitleHtml: 'SimMoa <span class="brand-en">シムモア</span>',
      brandSub: "韓国・海外旅行eSIM 最安値リアルタイム比較 · 完全無制限 vs 速度制限を1秒判別",
      btnCompat: "📱 対応機種チェック",
      btnShare: "🔗 結果をシェア",
      btnRefresh: "🔄 最新価格を更新",
      heroKicker: "3秒で最安値比較 · 広告なしで公式15社をリアルタイム集計",
      heroTitle: "韓国・海外旅行eSIM、<span>最安値プラン</span>をリアルタイム比較",
      step1: "<b>1</b> 渡航先を選ぶ (韓国・ソウル・釜山・台湾・欧州など)",
      step2: "<b>2</b> 旅行日数を選ぶ",
      step3: "<b>3</b> <b>🏆 最安値で購入</b>から公式決済へ直行！",
      guideToggleClosed: "プラン3種類の違いを見る ▼",
      guideToggleOpen: "プラン説明を閉じる ▲",
      explainCards: [
        {
          head: '🔥 完全無制限 <span class="ex-tag">速度制限なし</span>',
          body: "<strong>1日の上限なしでずっと高速無制限！</strong> 1日に5GB・10GB使っても速度低下なし。動画・Instagram・テザリングを思い切り使いたい方におすすめ。",
        },
        {
          head: '⚡ 毎日高速 + 低速無制限 <span class="ex-tag">コスパ1位</span>',
          body: "毎日決まった容量（1GB・2GBなど）を高速で利用でき、<strong>超過後も低速（LINE・地図程度）で無制限</strong>。毎日リセットされるのでコスパ抜群！",
        },
        {
          head: '📦 総量定額プラン <span class="ex-tag">超節約</span>',
          body: "旅行期間全体で<strong>合計3GB・5GB・10GBを分け合って使う方式</strong>。ホテルWi-Fi中心の方や短期出張に最もリーズナブルです。",
        },
      ],
      lblCountry: "① どこへ旅行しますか？ (37ヶ国・都市名検索対応)",
      searchPlaceholder: "都市・国名で検索 (例: 韓国, ソウル, 釜山, 台湾, パリ...)",
      lblDays: "② 旅行日数",
      lblIncludeLonger: "指定日数以上の割安プランも含める",
      durationChips: {
        0: "すべて", 3: "2泊3日 (3日)", 4: "3泊4日 (4日)", 5: "4泊5日 (5日)",
        7: "6泊7日 (7日)", 9: "8泊9日 (9日)", 10: "10日間", 15: "15日間", 30: "30日間",
      },
      customDaysPrefix: "直接入力:",
      customDaysSuffix: "日間",
      lblDataType: "③ データ方式 (完全無制限 vs 毎日高速+低速無制限)",
      typeAll: "すべて",
      typeTrue: "🔥 完全無制限 (速度制限なし)",
      typeDaily: "⚡ 毎日高速+低速無制限",
      typeTotal: "📦 総量プラン (1〜30GB+)",
      cnVpnNotice: "🇨🇳 <strong>中国eSIMのご案内:</strong> 掲載中の中国eSIMはすべてLINE・Google・Instagramがそのまま利用できます。",
      advToggle: "⚙️ 詳細フィルター (ローカル回線 · 5G · 販売会社15社)",
      lblAdvFilter: "④ 詳細条件フィルター (回線・5G・テザリング)",
      chkLocal: " ⚡ ローカル直回線のみ",
      chk5g: " 📶 5G対応",
      chkVpn: " 🔓 LINE・Google対応のみ",
      chkKrCs: " 🇰🇷 韓国語サポート",
      chkTether: " 📡 テザリング/ホットスポット対応",
      chkDirectSku: " 🎯 日数・容量自動選択リンクのみ",
      lblSellers: "⑤ 比較する販売会社を選択 (日本公式＋グローバル公式)",
      btnSellersAll: "すべて選択",
      btnSellersKr: "🇯🇵 日本公式のみ",
      btnSellersGlobal: "グローバルのみ",
      presetLabel: "💡 迷ったらワンクリックおすすめ:",
      presetValue: "🏆 コスパ最強 (毎日1GB+低速)",
      presetUnlim: "🔥 速度制限なし (完全無制限)",
      presetLocal: "⚡ 高速ローカル回線 + 5G",
      presetReset: "↺ リセット",
      savingsBadge: "大手キャリア海外ローミングとの比較",
      tabDanawa: "🏆 スペック別最安値比較",
      tabList: "📋 全プラン最安値一覧",
      sortOptions: {
        price_asc: "総額が安い順",
        per_day_asc: "1日あたりが安い順",
        per_gb_asc: "1GBあたりコスパ順",
        discount_desc: "割引率が高い順",
      },
      regionPopular: "🔥 人気TOP",
      regionAll: "🌍 すべて(37)",
      regionAsia: "🌏 アジア",
      regionEu: "🇪🇺 ヨーロッパ",
      regionUs: "🇺🇸 北米・オセアニア",
      regionMe: "🏜️ 中東・その他",
      subtierDailyLabel: "1日の高速容量を選択:",
      subtierTotalLabel: "総データ容量を選択:",
      daysAll: "全期間",
      daysFmt: (d) => (d === 1 ? "1日間" : `${d - 1}泊${d}日 (${d}日間)`),
      daysShort: (d) => `${d}日間`,
      extraDays: (d) => `+${d}日お得`,
      perDay: (p) => `1日あたり ${p}`,
      perGb: (p) => ` · 1GBあたり ${p}`,
      noThrottle: " · 速度制限なし",
      rankBest: "🏆 最安値",
      rankN: (n) => `${n}位`,
      buyNow: "最安値で購入 ↗",
      buyGo: "公式サイトへ ↗",
      tagTrueUnlim: "🔥 完全無制限 (速度制限なし)",
      tagLocal: "⚡ ローカル回線",
      tagVpn: "🔓 LINE・Google対応",
      tagKrCs: "🇰🇷 韓国語CS",
      tagDirectSku: "🎯 オプション自動選択",
      tagCoupon: (c) => `🎟️ クーポン ${c}`,
      couponTitle: "クリックして割引コードをコピー",
      badgeTrue: "🔥 完全無制限 (速度制限なし)",
      badgeDaily: "⚡ 毎日高速 + 低速無制限",
      badgeTotal: "📦 総量定額プラン",
      specMeta: (sc, ic) => `販売会社 ${sc}社 · 計 ${ic}プラン`,
      bestPriceLabel: (s) => `SimMoa最安値 (${s})`,
      diffCheaper: (s, d) => `${s}より ${d} お得`,
      avgPerDay: (p) => `1日平均 ${p}`,
      btnCollapse: "▲ 閉じる",
      btnExpand: (n) => `▼ 残り ${n}プランをすべて見る`,
      topTitle: (c, d, n) => `⚡ ${c} ${d} · 3秒おすすめ TOP ${n}`,
      topSub: "比較に迷ったらここから！今もっともコスパの良い公式プランを自動選出",
      badgeValue: "🏆 コスパ1位",
      badgeDaily2: "⚡ 余裕の毎日2GB+おすすめ",
      badgeUnlim: "🔥 速度制限なし · 完全無制限",
      badgeBigTotal: "📦 大容量定額1位",
      reasonValue: "地図・LINE・検索に十分な最安値公式プラン",
      reasonDaily2: "Instagram・写真アップロード・地図も余裕の高速データ",
      reasonUnlim: "動画・テザリングもストレスなく無制限で利用可能",
      reasonBigTotal: "10GB以上のたっぷり使える定額プラン最安値",
      ctaValue: "最安値で購入 ↗",
      ctaDaily2: "大容量プランを見る ↗",
      ctaUnlim: "無制限プランを購入 ↗",
      msbLabel: (c, d, s) => `${c} ${d}日間 最安値 · ${s}`,
      resultsTitle: (c, d) => `${c} · ${d} eSIM 最安値比較`,
      resultsCount: (n) => `全 ${n}プラン`,
      emptyTitle: "条件に合うプランが見つかりません",
      emptyDesc: "「指定日数以上の割安プランも含める」をONにするか、「リセット」を押してください。",
      daysHintAll: "すべての期間のeSIMプランを一括比較しています",
      daysHintLonger: (d) => `${d}日間以上使える割安プランも含めて最安値を検索中`,
      daysHintExact: (d) => `ちょうど${d}日間のプランのみを表示中`,
      liveStatus: (time, cc, total, jpyRate) =>
        `リアルタイム更新 (${time}) · ${cc}ヶ国 ${total.toLocaleString("ja-JP")}プラン · 100円 ≒ ${Math.round(jpyRate * 100)}ウォン`,
      sellerBadgeKr: "韓国公式",
      sellerBadgeJp: "🇯🇵 日本公式 · 日本語CS",
      sellerBadgeGlobal: "グローバル公式",
      advTags: {
        vpn: "VPN回避", krcs: "韓国語CS", local: "ローカル回線",
        fiveg: "5G", tether: "テザリング", direct: "直リンク", sellers: (n) => `販売会社${n}社`,
      },
      searchMatch: (q, flag, name) =>
        `🔎 「<strong>${q}</strong>」の検索結果 → <strong>${flag} ${name}</strong> のeSIMをお探しですか？（下をクリックまたはEnterで選択）`,
      searchEmpty: (q) => `「${q}」に一致する国が見つかりませんでした。（例: 韓国, ソウル, 台湾, パリ, ハワイ）`,
      toastCnVpn: "🇨🇳 中国はLINE・Google接続のため「VPN回避」を自動選択しました。",
      toastCoupon: (c) => `割引コード「${c}」をコピーしました！決済画面で貼り付けてください。`,
      toastShare: "🔗 現在の比較結果リンクをコピーしました！",
      toastSelected: (n) => `✅ ${n} を選択しました！`,
      toastPresetValue: "🏆 コスパ最強「毎日1GB + 低速無制限」で絞り込みました！",
      toastPresetUnlim: "🔥 速度制限なしの「完全無制限」のみを表示しています！",
      toastPresetLocal: "⚡ 高速ローカル回線 + 5G対応プランのみを表示しています！",
      toastPresetReset: "↺ フィルターをリセットしました。",
      otaBadge: "日本語対応 · 即時QR発行",
      otaTitle: (flag, cname) => `${flag} ${cname} 日本語対応 公式eSIM・旅行アプリ (eSIM-san · Trip.com · Klook)`,
      otaSub: "日本語マニュアル・円建て決済で安心の日本公式ストア＆大手旅行アプリへ直行",
      otaCards: (cname) => ({
        esimsan: { partner: "eSIM-san (日本公式)", badge: "🇯🇵 日本語サポート", title: `${cname} eSIM-san 公式ストア (円建て・即時発行)`, sub: "日本企業運営 · 日本語マニュアル＆LINEサポート完備", cta: "公式サイトへ ↗" },
        trip: { partner: "Trip.com", badge: "人気ベストセラー", title: `${cname} Trip.com 公式eSIM リアルタイム特価`, sub: "1〜30日・容量を自由に選んで日本語決済", cta: "Trip.comで見る ↗" },
        klook: { partner: "Klook", badge: "QR即時発行", title: `${cname} Klook 定番eSIM · 5G高速通信`, sub: "日本語アプリ対応・到着後すぐ開通", cta: "Klookで見る ↗" },
      }),
      csTitle: (flag, cname) => `${flag} ${cname} 旅行準備をまとめてお得に予約`,
      csSub: "日本公式eSIM · ホテル最安値 · 空港鉄道・現地チケット",
      csItems: (cname) => ({
        esimsan: { title: `🇯🇵 eSIM-san ${cname} 日本公式eSIM`, desc: "日本企業運営 · 日本語設定ガイド＆安心サポート", cta: "公式を見る ↗" },
        trip: { title: `🏨 Trip.com ${cname} ホテル最安値`, desc: "会員限定シークレット特価・無料キャンセル多数", cta: "探す ↗" },
        klook: { title: `🎟️ Klook ${cname} 空港鉄道・パス・チケット`, desc: "行列なしでQR入場・セット割引あり", cta: "見る ↗" },
      }),
      seoLinksHtml: `
        <div style="font-size:13px;font-weight:800;color:#0f172a;margin-bottom:10px;">🌏 人気エリア別 eSIM 最安値比較ページ</div>
        <div style="display:flex;flex-wrap:wrap;gap:7px;font-size:12px;">
          <a href="/ja/korea-esim/" style="color:#065f46;text-decoration:none;background:#ecfdf5;padding:6px 10px;border-radius:8px;font-weight:700;">🇰🇷 韓国(ソウル・釜山・済州) eSIM特集</a>
          <a href="/?lang=ja&country=KR&days=3" style="color:#1e40af;text-decoration:none;background:#eff6ff;padding:6px 10px;border-radius:8px;font-weight:600;">🇰🇷 韓国 2泊3日 eSIM</a>
          <a href="/?lang=ja&country=KR&days=4" style="color:#1e40af;text-decoration:none;background:#eff6ff;padding:6px 10px;border-radius:8px;font-weight:600;">🇰🇷 韓国 3泊4日 eSIM</a>
          <a href="/?lang=ja&country=TW&days=4" style="color:#1e40af;text-decoration:none;background:#eff6ff;padding:6px 10px;border-radius:8px;font-weight:600;">🇹🇼 台湾 eSIM</a>
          <a href="/?lang=ja&country=TH&days=5" style="color:#1e40af;text-decoration:none;background:#eff6ff;padding:6px 10px;border-radius:8px;font-weight:600;">🇹🇭 タイ eSIM</a>
          <a href="/?lang=ja&country=VN&days=5" style="color:#1e40af;text-decoration:none;background:#eff6ff;padding:6px 10px;border-radius:8px;font-weight:600;">🇻🇳 ベトナム eSIM</a>
          <a href="/?lang=ja&country=US&days=7" style="color:#1e40af;text-decoration:none;background:#eff6ff;padding:6px 10px;border-radius:8px;font-weight:600;">🇺🇸 アメリカ・ハワイ eSIM</a>
          <a href="/?lang=ja&country=EU&days=10" style="color:#1e40af;text-decoration:none;background:#eff6ff;padding:6px 10px;border-radius:8px;font-weight:600;">🇪🇺 ヨーロッパ周遊 eSIM</a>
          <a href="/?lang=ja&country=CN&days=5" style="color:#1e40af;text-decoration:none;background:#eff6ff;padding:6px 10px;border-radius:8px;font-weight:600;">🇨🇳 中国 eSIM</a>
          <a href="/en/korea-esim/" style="color:#475569;text-decoration:none;background:#f1f5f9;padding:6px 10px;border-radius:8px;font-weight:600;">🇺🇸 South Korea eSIM (English)</a>
        </div>`,
      footerHtml: `<div>
        <strong>SimMoa データ透明性ポリシー</strong> ·
        <strong>🔥 完全無制限</strong>は1日の高速上限がないプラン（通信会社の一般的なFUPのみ）を分類し、
        <strong>⚡ 毎日高速+低速無制限</strong>は1日の容量超過後に速度制限（128kbps〜5Mbps）がかかるプランを明確に分けて表示しています。
        公式各社（eSIM-san・ByteSIM・Breeze eSIM・Yesim・Airalo・Ubigi・Holafly・MicroEsim・Nomad等）の公開価格を1日4回自動集計しています。一部アフィリエイトリンク経由で収益を得る場合がありますが、利用者の追加費用は一切ありません。
        <span id="footer-fx" style="display:none;"></span>
      </div>`,
      compatHtml: `
        <div class="modal-head">
          <h3>📱 お使いのスマホはeSIM対応？ (3秒チェック)</h3>
          <button class="modal-close" id="btn-close-compat">✕</button>
        </div>
        <div class="modal-body">
          <div class="compat-highlight">
            <strong>一番確実な3秒チェック方法:</strong><br/>
            電話アプリで <code>*#06#</code> に発信 → 画面に <strong>EID</strong>（32桁の番号）が表示されれば <strong>100% eSIM対応！</strong>
          </div>
          <div class="compat-grid">
            <div class="compat-col">
              <h4>🍎 iPhone</h4>
              <ul>
                <li><strong>iPhone XS / XR 以降の全モデル対応</strong> (11 · 12 · 13 · 14 · 15 · 16 · 17シリーズ、SE 第2/3世代含む)</li>
                <li>※SIMロック解除済みであること（中国本土・香港・マカオ版デュアル物理SIMモデルを除く）</li>
              </ul>
            </div>
            <div class="compat-col">
              <h4>🤖 Android (Pixel · Galaxy · Xperia)</h4>
              <ul>
                <li><strong>Google Pixel 4以降</strong> / <strong>Galaxy S23・S24・S25以降</strong> / <strong>Xperia 1 IV以降</strong> など主要SIMフリー機種</li>
                <li>キャリア版の一部機種は非対応の場合があるため <code>*#06#</code> でEIDをご確認ください</li>
              </ul>
            </div>
          </div>
          <div class="compat-tip">
            💡 <strong>出発前のコツ:</strong> 出発前に日本国内のWi-FiでQRコードからeSIMだけ追加しておき（回線OFF）、<strong>現地空港に到着したらeSIMをON＋データローミングON</strong>にするだけですぐ繋がります！
          </div>
        </div>`,
      wiz: {
        welcomeBadge: "37ヶ国 · 公式15社 · 33,000+プランをリアルタイム比較",
        welcomeTitle: "国・旅行日数・データ方式を選ぶだけで<br/><span>最安値eSIM購入先</span>をすぐにご案内！",
        welcomeSub: "複雑な比較表は不要。たった3タップであなたの旅行に一番安い公式eSIMが3秒で見つかります。",
        previewSteps: ["1️⃣ 渡航先を選ぶ", "2️⃣ 旅行日数", "3️⃣ プラン方式 (複数OK)"],
        btnStart: "🚀 最安値探しをスタート →",
        btnSkip: "全プラン比較表をすぐ見る →",
        back0: "← 最初へ",
        back1: "← 国を選び直す",
        back2: "← 日数を選び直す",
        s1Title: "✈️ どこへ旅行しますか？",
        s1Sub: "国や都市をタップするとすぐ次のステップに進みます！",
        s1SearchPh: "都市・国名で検索 (例: 韓国, ソウル, 台湾, タイ, パリ...)",
        s2Title: "🗓️ 何日間の旅行ですか？",
        s2Sub: "日数をタップするとすぐ次のステップに進みます！",
        customLbl: "直接入力:",
        customUnit: "日間",
        customGo: "次へ →",
        s3Title: "📶 希望のプラン方式を選んでください",
        s3Sub: "複数選択OK！気になるタイプをすべてタップしてみてください。",
        typeCards: [
          { head: '🔥 完全無制限 <span class="wiz-type-tag">速度制限なし</span>', desc: "1日の上限なしでずっと高速！動画・Instagram・テザリングも思い切り使いたい方" },
          { head: '⚡ 毎日高速 + 低速無制限 <span class="wiz-type-tag">コスパ1位</span>', desc: "毎日1〜2GB高速で使えて、超過後もLINE・地図が使える低速無制限 (毎日リセット)" },
          { head: '📦 総量定額プラン <span class="wiz-type-tag">超節約</span>', desc: "旅行全体で3GB・5GB・10GBを分け合って使う方式 (ホテルWi-Fi中心の方におすすめ)" },
        ],
        btnFinishAll: "🏆 全プランの最安値結果を見る →",
        btnFinishCount: (n) => `🏆 選んだ${n}タイプの最安値を見る →`,
        btnRestart: "🔄 最初からやり直す",
        btnAdvShort: "⚙️ 詳細フィルター",
        btnBuddyShare: "👯 一緒に行く友達に送る",
        buddyShareMsg: (c, d, p, url) => `${c} ${d}の公式eSIM最安値 ${p} を見つけたよ！ローミングより最大90%以上お得 👉 ${url}`,
        buddyCopied: "👯 友達に送るメッセージ＋リンクをコピーしました！LINEに貼り付けてね。",
        seoSummary: "🌏 人気エリア別 eSIM 最安値比較ページを開く ▼",
        daysCards: [
          { days: 3, main: "2泊3日", sub: "3日間", pop: "" },
          { days: 4, main: "3泊4日", sub: "4日間", pop: "韓国人気" },
          { days: 5, main: "4泊5日", sub: "5日間", pop: "人気1位" },
          { days: 7, main: "6泊7日", sub: "7日間", pop: "" },
          { days: 9, main: "8泊9日", sub: "9日間", pop: "" },
          { days: 10, main: "10日間", sub: "中長期", pop: "" },
          { days: 15, main: "15日間", sub: "2週間", pop: "" },
          { days: 30, main: "30日間", sub: "1ヶ月", pop: "" },
          { days: 0, main: "全期間", sub: "すべて比較", pop: "" },
        ],
        plansUnit: (n) => `${n}プラン`,
        typeShort: { true_unlimited: "🔥完全無制限", daily_qos: "⚡毎日高速+低速", total: "📦総量定額", all: "📶全プラン方式" },
      },
    },
    en: {
      pageTitle: "SimMoa — Cheapest Travel eSIM Real-Time Comparison (37 Countries)",
      brandTitleHtml: 'SimMoa <span class="brand-en">eSIM</span>',
      brandSub: "Real-Time Travel eSIM Price Aggregator · 37 Countries · 15 Official Providers",
      btnCompat: "📱 Check Phone eSIM",
      btnShare: "🔗 Copy Link",
      btnRefresh: "🔄 Refresh Live Prices",
      heroKicker: "3-Second Price Comparison · Live Official Prices Updated 4x Daily",
      heroTitle: "Compare <span>Cheapest Travel eSIMs</span> Across 15 Official Providers",
      step1: "<b>1</b> Pick destination (South Korea, Japan, Europe, USA...)",
      step2: "<b>2</b> Choose trip days",
      step3: "<b>3</b> Click <b>🏆 Buy Best Price</b> for direct checkout!",
      guideToggleClosed: "Compare 3 Plan Types ▼",
      guideToggleOpen: "Hide Guide ▲",
      explainCards: [
        {
          head: '🔥 True Unlimited <span class="ex-tag">No Daily Cap</span>',
          body: "<strong>No daily high-speed limit!</strong> Use 5GB or 10GB a day without throttling. Best for YouTube, Instagram Reels, video calls, and tethering.",
        },
        {
          head: '⚡ Daily High-Speed + Unlimited Slow <span class="ex-tag">Best Value</span>',
          body: "Get a fixed daily high-speed allowance (e.g. 1GB–2GB/day), <strong>then unlimited throttled data</strong> for chat & maps. Resets every day!",
        },
        {
          head: '📦 Fixed Total Data <span class="ex-tag">Budget Pick</span>',
          body: "Share <strong>3GB, 5GB, or 10GB across your entire trip</strong>. Lowest total cost if you mostly rely on hotel Wi-Fi or take short trips.",
        },
      ],
      lblCountry: "① Destination (37 Countries · Search by City)",
      searchPlaceholder: "Search city or country (e.g. Seoul, Tokyo, Paris, Hawaii...)",
      lblDays: "② Trip Duration",
      lblIncludeLonger: "Include cheaper longer-validity plans",
      durationChips: {
        0: "All", 3: "3 Days", 4: "4 Days", 5: "5 Days",
        7: "7 Days", 9: "9 Days", 10: "10 Days", 15: "15 Days", 30: "30 Days",
      },
      customDaysPrefix: "Custom:",
      customDaysSuffix: "days",
      lblDataType: "③ Data Type (True Unlimited vs Daily High-Speed + Throttled)",
      typeAll: "All Plans",
      typeTrue: "🔥 True Unlimited (No Daily Cap)",
      typeDaily: "⚡ Daily High-Speed + Unlimited Slow",
      typeTotal: "📦 Fixed Total Data (1–30GB+)",
      cnVpnNotice: "🇨🇳 <strong>China eSIM Note:</strong> Listed China eSIMs support Google, WhatsApp & Instagram directly without extra setup.",
      advToggle: "⚙️ Advanced Filters (Local Net · 5G · 15 Providers)",
      lblAdvFilter: "④ Network & Feature Filters",
      chkLocal: " ⚡ Local Network Only",
      chk5g: " 📶 5G Supported",
      chkVpn: " 🔓 Google/Instagram Ready",
      chkKrCs: " 🇰🇷 Korean Support",
      chkTether: " 📡 Hotspot / Tethering",
      chkDirectSku: " 🎯 Direct Checkout Links Only",
      lblSellers: "⑤ Select Providers (15 Verified Official eSIM Stores)",
      btnSellersAll: "Select All",
      btnSellersKr: "Korea Stores",
      btnSellersGlobal: "Global Stores",
      presetLabel: "💡 One-Click Picks:",
      presetValue: "🏆 Best Value (Daily 1GB)",
      presetUnlim: "🔥 True Unlimited Only",
      presetLocal: "⚡ Local Network + 5G",
      presetReset: "↺ Reset",
      savingsBadge: "Compare vs Carrier Roaming",
      tabDanawa: "🏆 Compare by Spec",
      tabList: "📋 All Plans (Cheapest)",
      sortOptions: {
        price_asc: "Lowest Total Price",
        per_day_asc: "Lowest Price / Day",
        per_gb_asc: "Best Price / GB",
        discount_desc: "Biggest Discount",
      },
      regionPopular: "🔥 Popular",
      regionAll: "🌍 All (37)",
      regionAsia: "🌏 Asia",
      regionEu: "🇪🇺 Europe",
      regionUs: "🇺🇸 Americas & Oceania",
      regionMe: "🏜️ Middle East",
      subtierDailyLabel: "Daily High-Speed Tier:",
      subtierTotalLabel: "Fixed Data Tier:",
      daysAll: "All Days",
      daysFmt: (d) => (d === 1 ? "1 Day" : `${d} Days`),
      daysShort: (d) => `${d}d`,
      extraDays: (d) => `+${d}d bonus`,
      perDay: (p) => `${p}/day`,
      perGb: (p) => ` · ${p}/GB`,
      noThrottle: " · No throttle",
      rankBest: "🏆 Best",
      rankN: (n) => `#${n}`,
      buyNow: "Buy Best Price ↗",
      buyGo: "View Deal ↗",
      tagTrueUnlim: "🔥 True Unlimited (No Cap)",
      tagLocal: "⚡ Local Net",
      tagVpn: "🔓 Google/IG Ready",
      tagKrCs: "🇰🇷 Korean CS",
      tagDirectSku: "🎯 Auto-Selected Plan",
      tagCoupon: (c) => `🎟️ Code ${c}`,
      couponTitle: "Click to copy promo code",
      badgeTrue: "🔥 True Unlimited (No Cap)",
      badgeDaily: "⚡ Daily High-Speed + Slow",
      badgeTotal: "📦 Fixed Total Data",
      specMeta: (sc, ic) => `${sc} providers · ${ic} plans`,
      bestPriceLabel: (s) => `SimMoa Best (${s})`,
      diffCheaper: (s, d) => `Save ${d} vs ${s}`,
      avgPerDay: (p) => `Avg ${p}/day`,
      btnCollapse: "▲ Show less",
      btnExpand: (n) => `▼ Show ${n} more options`,
      topTitle: (c, d, n) => `⚡ ${c} ${d} · Instant Top ${n} Picks`,
      topSub: "Verified lowest-price official eSIM plans picked for your trip",
      badgeValue: "🏆 Best Value #1",
      badgeDaily2: "⚡ Generous 2GB+/Day",
      badgeUnlim: "🔥 True Unlimited #1",
      badgeBigTotal: "📦 Best High-Data Fixed",
      reasonValue: "Cheapest verified plan for maps, messaging & browsing",
      reasonDaily2: "Great for Instagram, photo uploads & navigation",
      reasonUnlim: "No daily cap — stream video & use hotspot freely",
      reasonBigTotal: "Cheapest 10GB+ fixed data allowance for your stay",
      ctaValue: "Buy Best Price ↗",
      ctaDaily2: "Get 2GB+/Day ↗",
      ctaUnlim: "Get Unlimited ↗",
      msbLabel: (c, d, s) => `${c} ${d}d Best · ${s}`,
      resultsTitle: (c, d) => `${c} · ${d} Cheapest eSIM Comparison`,
      resultsCount: (n) => `${n} plans`,
      emptyTitle: "No matching eSIM plans found",
      emptyDesc: "Try enabling 'Include cheaper longer-validity plans' or click Reset.",
      daysHintAll: "Comparing all validity lengths side-by-side",
      daysHintLonger: (d) => `Searching ${d}+ day plans so you never miss a cheaper longer-validity deal`,
      daysHintExact: (d) => `Showing exact ${d}-day plans only`,
      liveStatus: (time, cc, total) =>
        `Live (${time}) · ${cc} Countries · ${total.toLocaleString("en-US")} Plans`,
      sellerBadgeKr: "Korea Official",
      sellerBadgeJp: "Japan Official",
      sellerBadgeGlobal: "Global Official",
      advTags: {
        vpn: "VPN Bypass", krcs: "Korean CS", local: "Local Net",
        fiveg: "5G", tether: "Hotspot", direct: "Direct Link", sellers: (n) => `${n} stores`,
      },
      searchMatch: (q, flag, name) =>
        `🔎 Matched "<strong>${q}</strong>" → Looking for <strong>${flag} ${name}</strong> eSIM? (Click below or press Enter)`,
      searchEmpty: (q) => `No destination found for "${q}". Try Seoul, Tokyo, Paris, or Hawaii.`,
      toastCnVpn: "🇨🇳 China VPN Bypass filter auto-enabled for Google & Instagram access.",
      toastCoupon: (c) => `Promo code "${c}" copied! Paste it at checkout.`,
      toastShare: "🔗 Comparison link copied to clipboard!",
      toastSelected: (n) => `✅ Selected ${n}!`,
      toastPresetValue: "🏆 Filtered to Best Value (Daily 1GB + Unlimited Slow)!",
      toastPresetUnlim: "🔥 Showing True Unlimited (no daily cap) plans only!",
      toastPresetLocal: "⚡ Filtered to Local Network + 5G plans!",
      toastPresetReset: "↺ All filters reset.",
      otaBadge: "Major Travel Apps · Instant QR",
      otaTitle: (flag, cname) => `${flag} ${cname} Top Global Travel App eSIM Deals (Trip.com · Klook)`,
      otaSub: "Pick your exact days & data directly on trusted global travel apps with instant QR delivery",
      otaCards: (cname) => ({
        trip: { partner: "Trip.com", badge: "Bestseller", title: `${cname} Trip.com Direct eSIM Deals`, sub: "Choose 1–30 days & data in one checkout", cta: "View Trip.com ↗" },
        klook: { partner: "Klook", badge: "Instant QR", title: `${cname} Klook 5G Travel eSIM`, sub: "High-speed local carrier · Instant activation", cta: "View Klook ↗" },
      }),
      csTitle: (flag, cname) => `${flag} ${cname} Travel Essentials & Partner Deals`,
      csSub: "Hotel Deals · Airport Rail & Passes",
      csItems: (cname) => ({
        trip: { title: `🏨 Trip.com ${cname} Hotel Deals`, desc: "Member-only rates · Free cancellation options", cta: "Search ↗" },
        klook: { title: `🎟️ Klook ${cname} Airport Rail & Passes`, desc: "Skip-the-line QR tickets & bundle savings", cta: "Explore ↗" },
      }),
      seoLinksHtml: `
        <div style="font-size:13px;font-weight:800;color:#0f172a;margin-bottom:10px;">🌍 Popular Travel eSIM Comparison Pages</div>
        <div style="display:flex;flex-wrap:wrap;gap:7px;font-size:12px;">
          <a href="/en/korea-esim/" style="color:#065f46;text-decoration:none;background:#ecfdf5;padding:6px 10px;border-radius:8px;font-weight:700;">🇰🇷 South Korea eSIM Guide (Seoul·Busan·Jeju)</a>
          <a href="/?lang=en&country=KR&days=5" style="color:#1e40af;text-decoration:none;background:#eff6ff;padding:6px 10px;border-radius:8px;font-weight:600;">🇰🇷 South Korea 5-Day eSIM</a>
          <a href="/?lang=en&country=JP&days=7" style="color:#1e40af;text-decoration:none;background:#eff6ff;padding:6px 10px;border-radius:8px;font-weight:600;">🇯🇵 Japan eSIM</a>
          <a href="/?lang=en&country=TW&days=5" style="color:#1e40af;text-decoration:none;background:#eff6ff;padding:6px 10px;border-radius:8px;font-weight:600;">🇹🇼 Taiwan eSIM</a>
          <a href="/?lang=en&country=TH&days=7" style="color:#1e40af;text-decoration:none;background:#eff6ff;padding:6px 10px;border-radius:8px;font-weight:600;">🇹🇭 Thailand eSIM</a>
          <a href="/?lang=en&country=VN&days=7" style="color:#1e40af;text-decoration:none;background:#eff6ff;padding:6px 10px;border-radius:8px;font-weight:600;">🇻🇳 Vietnam eSIM</a>
          <a href="/?lang=en&country=EU&days=15" style="color:#1e40af;text-decoration:none;background:#eff6ff;padding:6px 10px;border-radius:8px;font-weight:600;">🇪🇺 Europe Multi-Country eSIM</a>
          <a href="/?lang=en&country=US&days=7" style="color:#1e40af;text-decoration:none;background:#eff6ff;padding:6px 10px;border-radius:8px;font-weight:600;">🇺🇸 USA & Hawaii eSIM</a>
          <a href="/?lang=en&country=CN&days=5" style="color:#1e40af;text-decoration:none;background:#eff6ff;padding:6px 10px;border-radius:8px;font-weight:600;">🇨🇳 China eSIM</a>
          <a href="/ja/korea-esim/" style="color:#475569;text-decoration:none;background:#f1f5f9;padding:6px 10px;border-radius:8px;font-weight:600;">🇯🇵 韓国eSIM最安値 (日本語)</a>
        </div>`,
      footerHtml: `<div>
        <strong>SimMoa Transparency Policy</strong> ·
        <strong>🔥 True Unlimited</strong> includes only plans with no daily high-speed cap (standard carrier FUP only), while
        <strong>⚡ Daily High-Speed + Unlimited Slow</strong> transparently separates plans that throttle (128kbps–5Mbps) after a daily allowance.
        Prices across official global providers (ByteSIM, Breeze eSIM, Yesim, Airalo, Ubigi, Holafly, MicroEsim, Nomad, etc.) are refreshed 4x daily. SimMoa may earn a small affiliate commission at zero extra cost to you.
        <span id="footer-fx" style="display:none;"></span>
      </div>`,
      compatHtml: `
        <div class="modal-head">
          <h3>📱 Is My Phone eSIM Compatible? (3-Second Check)</h3>
          <button class="modal-close" id="btn-close-compat">✕</button>
        </div>
        <div class="modal-body">
          <div class="compat-highlight">
            <strong>Fastest 100% Accurate Check:</strong><br/>
            Dial <code>*#06#</code> on your phone keypad → If you see a 32-digit <strong>EID</strong> number, your phone is <strong>100% eSIM ready!</strong>
          </div>
          <div class="compat-grid">
            <div class="compat-col">
              <h4>🍎 iPhone</h4>
              <ul>
                <li><strong>All iPhone XS / XR and newer</strong> (11 · 12 · 13 · 14 · 15 · 16 · 17 series, SE 2nd/3rd gen)</li>
                <li>Must be carrier-unlocked (excludes Mainland China / HK / Macau dual physical-SIM iPhones)</li>
              </ul>
            </div>
            <div class="compat-col">
              <h4>🤖 Android (Samsung · Pixel)</h4>
              <ul>
                <li><strong>Google Pixel 4 and newer</strong> · <strong>Samsung Galaxy S21 / S22 / S23 / S24 / S25</strong> &amp; Z Flip / Fold series</li>
                <li>Some regional carrier variants vary — always confirm EID via <code>*#06#</code></li>
              </ul>
            </div>
          </div>
          <div class="compat-tip">
            💡 <strong>Pro Tip:</strong> Install your eSIM via QR code on Wi-Fi before departure (leave line OFF), then switch the eSIM line ON + enable Data Roaming as soon as you land!
          </div>
        </div>`,
      wiz: {
        welcomeBadge: "37 Countries · 15 Official Providers · 33,000+ Live eSIM Plans",
        welcomeTitle: "Pick Your Country, Days & Data Style —<br/>We'll Find the <span>Cheapest eSIM</span> Instantly!",
        welcomeSub: "Zero clutter. Just 3 quick taps to see the lowest verified official eSIM prices for your trip.",
        previewSteps: ["1️⃣ Destination", "2️⃣ Trip Days", "3️⃣ Plan Style (Multi-Pick)"],
        btnStart: "🚀 Find Cheapest eSIM →",
        btnSkip: "Skip straight to full comparison table →",
        back0: "← Start",
        back1: "← Change Country",
        back2: "← Change Days",
        s1Title: "✈️ Where are you traveling?",
        s1Sub: "Tap any country or city to jump straight to the next step!",
        s1SearchPh: "Search city or country (e.g. Seoul, Tokyo, Paris, Hawaii...)",
        s2Title: "🗓️ How many days is your trip?",
        s2Sub: "Tap your trip length to continue right away!",
        customLbl: "Custom:",
        customUnit: "days",
        customGo: "Next →",
        s3Title: "📶 Which data plan types do you want?",
        s3Sub: "Select one or multiple! We'll compare the cheapest options for your picks.",
        typeCards: [
          { head: '🔥 True Unlimited <span class="wiz-type-tag">No Daily Cap</span>', desc: "Full speed all trip with no daily cap — best for YouTube, Reels & hotspot" },
          { head: '⚡ Daily High-Speed + Unlimited Slow <span class="wiz-type-tag">Best Value</span>', desc: "1–2GB high-speed daily, then unlimited slow data for maps & messaging" },
          { head: '📦 Fixed Total Data <span class="wiz-type-tag">Budget Pick</span>', desc: "Share 3GB–10GB across your whole trip — cheapest if you use hotel Wi-Fi" },
        ],
        btnFinishAll: "🏆 Show Cheapest Plans (All Types) →",
        btnFinishCount: (n) => `🏆 Show Best Deals (${n} Selected) →`,
        btnRestart: "🔄 Start Over",
        btnAdvShort: "⚙️ Filters",
        btnBuddyShare: "👯 Share with Travel Buddy",
        buddyShareMsg: (c, d, p, url) => `Found the cheapest ${c} ${d} eSIM from ${p} (up to 90% cheaper than carrier roaming!) 👉 ${url}`,
        buddyCopied: "👯 Share message + link copied! Paste it to your travel buddy.",
        seoSummary: "🌍 Browse Popular Travel eSIM Pages ▼",
        daysCards: [
          { days: 3, main: "3 Days", sub: "Weekend", pop: "" },
          { days: 4, main: "4 Days", sub: "Short Trip", pop: "" },
          { days: 5, main: "5 Days", sub: "Most Popular", pop: "Popular" },
          { days: 7, main: "7 Days", sub: "1 Week", pop: "" },
          { days: 9, main: "9 Days", sub: "1+ Week", pop: "" },
          { days: 10, main: "10 Days", sub: "Extended", pop: "" },
          { days: 15, main: "15 Days", sub: "2 Weeks", pop: "" },
          { days: 30, main: "30 Days", sub: "1 Month", pop: "" },
          { days: 0, main: "All Days", sub: "Compare All", pop: "" },
        ],
        plansUnit: (n) => `${n} plans`,
        typeShort: { true_unlimited: "🔥True Unlimited", daily_qos: "⚡Daily+Slow", total: "📦Fixed Total", all: "📶All Plan Types" },
      },
    },
  };

  function detectDeviceLang() {
    const langs = Array.isArray(navigator.languages) && navigator.languages.length
      ? navigator.languages
      : [navigator.language || navigator.userLanguage || ""];
    for (const raw of langs) {
      const lc = String(raw || "").toLowerCase();
      if (lc.startsWith("ja")) return "ja";
      if (lc.startsWith("ko")) return "ko";
      if (lc.startsWith("en")) return "en";
    }
    return langs[0] ? "en" : null;
  }

  function detectInitialLang() {
    const p = new URLSearchParams(location.search).get("lang");
    if (p && ["ko", "ja", "en"].includes(p)) return p;
    try {
      const saved = localStorage.getItem("simmoa_lang");
      if (saved && ["ko", "ja", "en"].includes(saved)) return saved;
    } catch (_) {}
    return detectDeviceLang() || "ko";
  }

  let currentLang = detectInitialLang();

  function setLabelTextKeepingInput(inputId, text) {
    const inp = document.getElementById(inputId);
    if (!inp || !inp.parentElement) return;
    const lbl = inp.parentElement;
    Array.from(lbl.childNodes).forEach((n) => {
      if (n.nodeType === Node.TEXT_NODE) lbl.removeChild(n);
    });
    lbl.appendChild(document.createTextNode(text));
  }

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
    if (currentLang === "ko") return;
    const t = DICT[currentLang];
    if (!t) return;
    const setTxt = (sel, val) => { const el = document.querySelector(sel); if (el) el.textContent = val; };
    const setHtml = (sel, val) => { const el = document.querySelector(sel); if (el) el.innerHTML = val; };

    document.title = t.pageTitle;
    setHtml(".brand-title", t.brandTitleHtml);
    setTxt(".brand-sub", t.brandSub);
    setTxt("#btn-compat", t.btnCompat);
    setTxt("#btn-share", t.btnShare);
    setTxt("#btn-refresh", t.btnRefresh);
    setTxt(".hero-kicker", t.heroKicker);
    setHtml(".hero-title", t.heroTitle);
    const steps = document.querySelectorAll(".hero-steps .step-pill");
    if (steps[0]) steps[0].innerHTML = t.step1;
    if (steps[1]) steps[1].innerHTML = t.step2;
    if (steps[2]) steps[2].innerHTML = t.step3;
    setTxt("#btn-toggle-guide", t.guideToggleClosed);

    // 3 Explain cards
    const exCards = document.querySelectorAll("#plan-explain-grid .explain-card");
    t.explainCards.forEach((c, i) => {
      if (!exCards[i]) return;
      const h = exCards[i].querySelector(".ex-head");
      const b = exCards[i].querySelector(".ex-body");
      if (h) h.innerHTML = c.head;
      if (b) b.innerHTML = c.body;
    });

    // Advanced filter labels inside collapsible panel
    const fls = document.querySelectorAll("#adv-filter-body .filter-label");
    if (fls[0]) fls[0].textContent = t.lblAdvFilter;
    if (fls[1]) fls[1].textContent = t.lblSellers;

    const cs = document.getElementById("country-search");
    if (cs) cs.placeholder = t.searchPlaceholder;
    const il = document.querySelector(".inline-toggle span");
    if (il) il.textContent = t.lblIncludeLonger;

    // Duration chips + custom days row
    document.querySelectorAll("#duration-chips .chip").forEach((btn) => {
      const d = parseInt(btn.dataset.days, 10);
      if (t.durationChips[d] !== undefined) btn.textContent = t.durationChips[d];
    });
    const cdSpans = document.querySelectorAll(".custom-days-row > span");
    if (cdSpans[0]) cdSpans[0].textContent = t.customDaysPrefix;
    if (cdSpans[1]) cdSpans[1].textContent = t.customDaysSuffix;

    // Data type chips
    const dtBtns = document.querySelectorAll("#datatype-chips .chip");
    if (dtBtns[0]) dtBtns[0].textContent = t.typeAll;
    if (dtBtns[1]) dtBtns[1].textContent = t.typeTrue;
    if (dtBtns[2]) dtBtns[2].textContent = t.typeDaily;
    if (dtBtns[3]) dtBtns[3].textContent = t.typeTotal;

    setHtml("#cn-vpn-notice", t.cnVpnNotice);

    // Advanced filter bar & checkboxes & seller actions
    const advSpan = document.querySelector("#btn-toggle-adv span");
    if (advSpan) advSpan.textContent = t.advToggle;
    setLabelTextKeepingInput("chk-local", t.chkLocal);
    setLabelTextKeepingInput("chk-5g", t.chk5g);
    setLabelTextKeepingInput("chk-vpn", t.chkVpn);
    setLabelTextKeepingInput("chk-krcs", t.chkKrCs);
    setLabelTextKeepingInput("chk-tether", t.chkTether);
    setLabelTextKeepingInput("chk-direct-sku", t.chkDirectSku);
    setTxt("#btn-sellers-all", t.btnSellersAll);
    setTxt("#btn-sellers-kr", t.btnSellersKr);
    setTxt("#btn-sellers-global", t.btnSellersGlobal);

    // Presets
    setTxt(".preset-label", t.presetLabel);
    setTxt("#preset-value", t.presetValue);
    setTxt("#preset-unlimited", t.presetUnlim);
    setTxt("#preset-local5g", t.presetLocal);
    setTxt("#preset-reset", t.presetReset);

    // Savings badge
    setTxt(".savings-badge", t.savingsBadge);

    // Region tabs
    const rTabs = document.querySelectorAll("#region-tabs .region-tab");
    if (rTabs[0]) rTabs[0].textContent = t.regionPopular;
    if (rTabs[1]) rTabs[1].textContent = t.regionAll;
    if (rTabs[2]) rTabs[2].textContent = t.regionAsia;
    if (rTabs[3]) rTabs[3].textContent = t.regionEu;
    if (rTabs[4]) rTabs[4].textContent = t.regionUs;
    if (rTabs[5]) rTabs[5].textContent = t.regionMe;

    // View tabs & sort options
    const vTabs = document.querySelectorAll(".view-tab");
    if (vTabs[0]) vTabs[0].textContent = t.tabDanawa;
    if (vTabs[1]) vTabs[1].textContent = t.tabList;
    const sortSel = document.getElementById("sort-select");
    if (sortSel) {
      Array.from(sortSel.options).forEach((opt) => {
        if (t.sortOptions[opt.value]) opt.textContent = t.sortOptions[opt.value];
      });
    }

    // Bottom SEO links & Footer & Compatibility Modal
    setHtml(".seo-country-links", t.seoLinksHtml);
    setHtml(".footer-note", t.footerHtml);
    if (t.wiz) {
      const w = t.wiz;
      setTxt("#wiz-welcome-badge", w.welcomeBadge);
      setHtml("#wiz-welcome-title", w.welcomeTitle);
      setTxt("#wiz-welcome-sub", w.welcomeSub);
      const prevPills = document.querySelectorAll("#wiz-preview-steps .wiz-preview-pill");
      w.previewSteps.forEach((txt, i) => { if (prevPills[i]) prevPills[i].textContent = txt; });
      setTxt("#btn-wiz-start", w.btnStart);
      setTxt("#btn-wiz-skip", w.btnSkip);
      const b0 = document.querySelector('[data-wiz-back="0"]');
      const b1 = document.querySelector('[data-wiz-back="1"]');
      const b2 = document.querySelector('[data-wiz-back="2"]');
      if (b0) b0.textContent = w.back0;
      if (b1) b1.textContent = w.back1;
      if (b2) b2.textContent = w.back2;
      setTxt("#wiz-s1-title", w.s1Title);
      setTxt("#wiz-s1-sub", w.s1Sub);
      const ws = document.getElementById("wiz-country-search");
      if (ws) ws.placeholder = w.s1SearchPh;
      setTxt("#wiz-s2-title", w.s2Title);
      setTxt("#wiz-s2-sub", w.s2Sub);
      setTxt("#wiz-custom-days-lbl", w.customLbl);
      setTxt("#wiz-custom-days-unit", w.customUnit);
      setTxt("#btn-wiz-custom-days", w.customGo);
      setTxt("#wiz-s3-title", w.s3Title);
      setTxt("#wiz-s3-sub", w.s3Sub);
      const wtCards = document.querySelectorAll("#wiz-type-grid .wiz-type-card");
      w.typeCards.forEach((tc, i) => {
        if (!wtCards[i]) return;
        const h = wtCards[i].querySelector(".wiz-type-head");
        const d = wtCards[i].querySelector(".wiz-type-desc");
        if (h) h.innerHTML = tc.head;
        if (d) d.textContent = tc.desc;
      });
      setTxt("#btn-wiz-finish", w.btnFinishAll);
      setTxt("#btn-wiz-restart", w.btnRestart);
      setTxt("#seo-details-summary", w.seoSummary);
      const advBtnSpan = document.querySelector("#btn-toggle-adv span");
      if (advBtnSpan) advBtnSpan.textContent = w.btnAdvShort;
      const wRTabs = document.querySelectorAll("#wiz-region-tabs .region-tab");
      if (wRTabs[0]) wRTabs[0].textContent = t.regionPopular;
      if (wRTabs[1]) wRTabs[1].textContent = t.regionAll;
      if (wRTabs[2]) wRTabs[2].textContent = t.regionAsia;
      if (wRTabs[3]) wRTabs[3].textContent = t.regionEu;
      if (wRTabs[4]) wRTabs[4].textContent = t.regionUs;
      if (wRTabs[5]) wRTabs[5].textContent = t.regionMe;
    }
    const modalBox = document.querySelector("#compat-modal .modal-box");
    if (modalBox) {
      modalBox.innerHTML = t.compatHtml;
      const closeBtn = modalBox.querySelector("#btn-close-compat");
      if (closeBtn) {
        closeBtn.addEventListener("click", () => {
          const m = document.getElementById("compat-modal");
          if (m) m.style.display = "none";
        });
      }
    }
  }

  function countryName(c) {
    if (!c) return "";
    if (currentLang === "ko") return c.name;
    return (COUNTRY_NAMES[currentLang] && COUNTRY_NAMES[currentLang][c.code]) || c.name;
  }

  function shortCountryName(c) {
    const full = countryName(c);
    return full.split("(")[0].trim();
  }

  function sellerName(name) {
    if (currentLang === "ko") return name;
    return (SELLER_NAMES[currentLang] && SELLER_NAMES[currentLang][name]) || name;
  }

  function sellerBadge(meta) {
    if (currentLang === "ko") return (meta && meta.badge) || "";
    const t = DICT[currentLang];
    if (!t) return (meta && meta.badge) || "";
    if (meta && meta.type === "JP") return t.sellerBadgeJp || "Japan Official";
    return meta && meta.type === "KR" ? t.sellerBadgeKr : t.sellerBadgeGlobal;
  }

  function specLabel(key, fallback) {
    if (currentLang === "ko") return fallback || "";
    return (SPEC_LABELS[currentLang] && SPEC_LABELS[currentLang][key]) || fallback || "";
  }

  function specDesc(key) {
    if (currentLang === "ko") return "";
    return (SPEC_DESCS[currentLang] && SPEC_DESCS[currentLang][key]) || "";
  }

  function subTiers(planType) {
    if (currentLang === "ko") return null;
    return (SUBTIERS_I18N[currentLang] && SUBTIERS_I18N[currentLang][planType]) || null;
  }

  function fmtDataNum(gb) {
    if (!gb) return "";
    if (gb < 1) return `${Math.round(gb * 1000)}MB`;
    return Number.isInteger(gb) ? `${gb}GB` : `${gb}GB`;
  }

  function qosNote(p) {
    if (currentLang === "ko") return p.qos_note || "";
    if (p.plan_type === "true_unlimited") {
      return currentLang === "ja" ? "完全無制限 (速度制限なし)" : "True Unlimited (No Cap)";
    }
    if (p.plan_type === "daily_qos") {
      const d = fmtDataNum(p.daily_gb || 1);
      return currentLang === "ja" ? `毎日${d}高速 + 低速無制限` : `Daily ${d} + Unlimited Slow`;
    }
    const tot = fmtDataNum(p.total_gb || 1);
    return currentLang === "ja" ? `総量 ${tot} 定額` : `Total ${tot} Fixed`;
  }

  function planTitle(p, countryObj) {
    if (currentLang === "ko") return p.title;
    const cname = shortCountryName(countryObj) || p.country;
    const sname = sellerName(p.seller);
    const spec = qosNote(p);
    const daysTxt = currentLang === "ja" ? `${p.days}日間` : `${p.days} Days`;
    return `${sname} ${cname} eSIM · ${spec} · ${daysTxt}`;
  }

  function cleanCarrier(carrier) {
    if (!carrier) return "";
    if (currentLang === "ko") return carrier;
    // Strip Korean characters from carrier strings if any, fallback cleanly
    if (/[가-힣]/.test(carrier)) {
      const ascii = carrier.replace(/[가-힣·(),]/g, " ").replace(/\s+/g, " ").trim();
      return ascii || (currentLang === "ja" ? "現地主要回線" : "Local Carrier");
    }
    return carrier;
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

  function roamingRefs(days, fx) {
    const d = Math.max(1, days || 5);
    if (currentLang === "ja") {
      const jpyRate = (fx && fx.jpy_krw) || 8.3;
      return [
        { name: `docomo 世界そのままギガ (${d}日)`, priceKrw: Math.round(980 * d * jpyRate) },
        { name: `au 海外放題 (${d}日)`, priceKrw: Math.round(1000 * d * jpyRate) },
        { name: `SoftBank 海外あんしん定額 (${d}日)`, priceKrw: Math.round(980 * d * jpyRate) },
      ];
    }
    if (currentLang === "en") {
      const usdRate = (fx && fx.usd_krw) || 1330;
      return [
        { name: `AT&T Intl Day Pass (${d}d)`, priceKrw: Math.round(12 * d * usdRate) },
        { name: `Verizon TravelPass (${d}d)`, priceKrw: Math.round(10 * d * usdRate) },
        { name: `T-Mobile High-Speed (${d}d)`, priceKrw: Math.round(Math.max(20, 5 * d) * usdRate) },
      ];
    }
    return [
      { name: "SKT baro 6GB", priceKrw: 39000 },
      { name: "KT 함께ON 4GB", priceKrw: 33000 },
      { name: "LGU+ 로밍패스 3GB", priceKrw: 29000 },
    ];
  }

  // Fallback to Cloudflare GeoIP (/a/ping) ONLY when device language is unavailable and no preference is saved
  async function refineByGeoIP(onAutoSwitch) {
    const p = new URLSearchParams(location.search).get("lang");
    let saved = null;
    try { saved = localStorage.getItem("simmoa_lang"); } catch (_) {}
    if (p || saved || detectDeviceLang()) return;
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
    shortCountryName,
    sellerName,
    sellerBadge,
    specLabel,
    specDesc,
    subTiers,
    qosNote,
    planTitle,
    cleanCarrier,
    formatPrice,
    roamingRefs,
    refineByGeoIP,
  };
})();
