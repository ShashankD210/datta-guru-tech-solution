const feedSources = [
  { name: 'The Hacker News', region: 'Global', url: 'https://feeds.feedburner.com/TheHackersNews', host: 'thehackernews.com' },
  { name: 'SecurityWeek', region: 'Global', url: 'https://www.securityweek.com/feed/', host: 'securityweek.com' },
  { name: 'CISA Cybersecurity Advisories', region: 'United States', url: 'https://www.cisa.gov/cybersecurity-advisories/all.xml', host: 'cisa.gov' },
  { name: 'UK National Cyber Security Centre', region: 'United Kingdom', url: 'https://www.ncsc.gov.uk/api/1/services/v1/report-rss-feed.xml', host: 'ncsc.gov.uk' },
  { name: 'CERT-EU Security Advisories', region: 'European Union', url: 'https://cert.europa.eu/publications/security-advisories/rss.xml', host: 'cert.europa.eu' },
  { name: 'JPCERT/CC', region: 'Japan / Asia-Pacific', url: 'https://jpcertcc.github.io/english/feed.xml', host: 'jpcertcc.github.io' },
  { name: 'Australian Cyber Security Centre', region: 'Australia', url: 'https://www.cyber.gov.au/news-and-updates/rss.xml', host: 'www.cyber.gov.au' },
  { name: 'BleepingComputer', region: 'Global', url: 'https://www.bleepingcomputer.com/feed/', host: 'www.bleepingcomputer.com' },
];

const cacheDurationMs = 10 * 60 * 1000;
const maxFeedBytes = 2 * 1024 * 1024;
let cachedResult;
let cachedAt = 0;
let refreshInProgress;

function decodeXml(value) {
  return value
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/<[^>]*>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&#(\d+);/g, (_, code) => String.fromCodePoint(Number(code)))
    .replace(/&#x([\da-f]+);/gi, (_, code) => String.fromCodePoint(Number.parseInt(code, 16)))
    .replace(/\s+/g, ' ')
    .trim();
}

function readTag(xml, tagName) {
  const escapedTag = tagName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const match = xml.match(new RegExp(`<${escapedTag}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/${escapedTag}\\s*>`, 'i'));
  return match ? decodeXml(match[1]) : '';
}

function readArticleLink(item) {
  const link = readTag(item, 'link');
  if (link) return link;
  const atomLink = item.match(/<link\b[^>]*\bhref=["']([^"']+)["'][^>]*\/?>/i);
  return atomLink ? decodeXml(atomLink[1]) : '';
}

function parseFeed(xml, source) {
  const entries = [...xml.matchAll(/<(?:item|entry)\b[^>]*>([\s\S]*?)<\/(?:item|entry)\s*>/gi)];
  return entries.flatMap(([raw, item]) => {
    const title = readTag(item, 'title');
    let url;
    try {
      url = new URL(readArticleLink(item));
    } catch {
      return [];
    }
    if (url.protocol !== 'https:' || !(url.hostname === source.host || url.hostname.endsWith(`.${source.host}`))) return [];
    const publishedAt = readTag(item, 'pubDate') || readTag(item, 'published') || readTag(item, 'updated');
    const date = publishedAt ? new Date(publishedAt) : null;
    return title ? [{
      title: title.slice(0, 240),
      url: url.href,
      source: source.name,
      region: source.region,
      publishedAt: date && !Number.isNaN(date.valueOf()) ? date.toISOString() : null,
    }] : [];
  });
}

async function fetchFeed(source, fetchImpl) {
  const response = await fetchImpl(source.url, {
    headers: { Accept: 'application/rss+xml, application/atom+xml, application/xml, text/xml' },
    signal: AbortSignal.timeout(8_000),
    redirect: 'follow',
  });
  if (!response.ok) throw new Error(`Feed request failed with status ${response.status}`);
  const contentLength = Number(response.headers.get('content-length') || 0);
  if (contentLength > maxFeedBytes) throw new Error('Feed is too large');
  const xml = await response.text();
  if (Buffer.byteLength(xml, 'utf8') > maxFeedBytes) throw new Error('Feed is too large');
  return parseFeed(xml, source);
}

export function createCyberNewsProvider(fetchImpl = fetch) {
  return async function getCyberNews({ forceRefresh = false } = {}) {
    if (!forceRefresh && cachedResult && Date.now() - cachedAt < cacheDurationMs) return cachedResult;
    if (refreshInProgress) return refreshInProgress;

    refreshInProgress = Promise.all(feedSources.map(async (source) => {
      try {
        return { source: source.name, articles: await fetchFeed(source, fetchImpl), available: true };
      } catch {
        return { source: source.name, articles: [], available: false };
      }
    })).then((feeds) => {
      const articles = [...new Map(feeds.flatMap((feed) => feed.articles).map((article) => [article.url, article])).values()]
        .sort((left, right) => (right.publishedAt ? Date.parse(right.publishedAt) : 0) - (left.publishedAt ? Date.parse(left.publishedAt) : 0))
        .slice(0, 60);
      if (articles.length === 0 && !cachedResult) throw new Error('Cybersecurity news feeds are temporarily unavailable.');
      cachedResult = {
        articles: articles.length ? articles : cachedResult.articles,
        sources: feeds.map(({ source, available }) => ({ name: source, available })),
        updatedAt: new Date().toISOString(),
      };
      cachedAt = Date.now();
      return cachedResult;
    }).finally(() => {
      refreshInProgress = undefined;
    });
    return refreshInProgress;
  };
}

export const getCyberNews = createCyberNewsProvider();

export function resetCyberNewsCache() {
  cachedResult = undefined;
  cachedAt = 0;
  refreshInProgress = undefined;
}
