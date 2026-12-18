// Hype Radar YZVKZV - sumber resmi saja
// Google Trends RSS (ID), Antara RSS, CNN Indonesia RSS,
// YouTube Data API v3 (opsional, butuh YOUTUBE_API_KEY di env Vercel)

const SOURCES = [
  { name: "Google Trends", url: "https://trends.google.com/trending/rss?geo=ID", type: "trends" },
  { name: "Antara", url: "https://www.antaranews.com/rss/terkini.xml", type: "news" },
  { name: "CNN Indonesia", url: "https://www.cnnindonesia.com/nasional/rss", type: "news" },
];

function decode(s) {
  return (s || "")
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'")
    .replace(/<[^>]+>/g, "").trim();
}

function parseRss(xml, source) {
  const items = [];
  const blocks = xml.split(/<item>/).slice(1);
  for (const b of blocks.slice(0, 30)) {
    const title = decode((b.match(/<title>([\s\S]*?)<\/title>/) || [])[1]);
    const link = decode((b.match(/<link>([\s\S]*?)<\/link>/) || [])[1]);
    const traffic = decode((b.match(/<ht:approx_traffic>([\s\S]*?)<\/ht:approx_traffic>/) || [])[1]);
    const pub = decode((b.match(/<pubDate>([\s\S]*?)<\/pubDate>/) || [])[1]);
    if (title) items.push({ title, link, traffic, pubDate: pub, source: source.name, type: source.type });
  }
  return items;
}

async function fetchSource(source) {
  try {
    const r = await fetch(source.url, { headers: { "User-Agent": "HypeRadar-YZVKZV/1.0" } });
    if (!r.ok) return [];
    return parseRss(await r.text(), source);
  } catch { return []; }
}

async function fetchYouTube() {
  const key = process.env.YOUTUBE_API_KEY;
  if (!key) return [];
  try {
    const url = `https://www.googleapis.com/youtube/v3/videos?part=snippet,statistics&chart=mostPopular&regionCode=ID&maxResults=20&key=${key}`;
    const r = await fetch(url);
    if (!r.ok) return [];
    const j = await r.json();
    return (j.items || []).map(v => ({
      title: v.snippet.title,
      link: `https://www.youtube.com/watch?v=${v.id}`,
      traffic: v.statistics && v.statistics.viewCount ? Number(v.statistics.viewCount).toLocaleString("id-ID") + " views" : "",
      pubDate: v.snippet.publishedAt,
      source: "YouTube Trending ID",
      type: "youtube",
    }));
  } catch { return []; }
}

function score(item, allTitles) {
  let s = 0;
  if (item.type === "trends") s += 50;
  if (item.type === "youtube") s += 40;
  if (item.type === "news") s += 20;
  const t = parseInt((item.traffic || "").replace(/[^0-9]/g, ""), 10);
  if (!isNaN(t)) s += Math.min(30, Math.log10(t + 1) * 6);
  // kata kunci yang muncul di banyak judul = lagi hype lintas media
  const words = item.title.toLowerCase().split(/\W+/).filter(w => w.length > 4);
  for (const w of words) {
    const hits = allTitles.filter(x => x.includes(w)).length;
    if (hits > 2) s += Math.min(20, hits * 2);
  }
  return Math.round(s);
}

export default async function handler(req, res) {
  const results = await Promise.all([...SOURCES.map(fetchSource), fetchYouTube()]);
  const items = results.flat();
  const titles = items.map(i => i.title.toLowerCase());
  for (const i of items) i.score = score(i, titles);
  items.sort((a, b) => b.score - a.score);
  res.setHeader("Cache-Control", "s-maxage=900, stale-while-revalidate=1800");
  res.status(200).json({
    updatedAt: new Date().toISOString(),
    youtubeEnabled: Boolean(process.env.YOUTUBE_API_KEY),
    count: items.length,
    items: items.slice(0, 60),
  });
}
