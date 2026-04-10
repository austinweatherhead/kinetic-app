/**
 * Kinetic Data Service
 * Handles data transformations, parsing, and mock data for the Kinetic ecosystem.
 */

export const MASTER_SHEET_ID = '107Nynn2k0AFeplDBxCNnFHAYCoy30NdSdz0NkLeM9t4';
export const MASTER_SHEET_NAME = 'Portfolio Overview';

/**
 * Maps CSV row data to a structured finance object.
 * Sheet: 'Portfolio Overview'
 * Col A: Net Worth, B: Liquid NW, C: Passive Income (Pre-Tax),
 * F: Monthly Burn, G: Personal Debt, H: Runway,
 * I: Freedom Ratio, J: FIRE Ratio, K: Wealth Ratio
 */
export const mapFinanceRowToData = (row) => {
  if (!row || row.length < 11) return null;

  const parsePercent = (val) => {
    if (!val) return '0%';
    const hasPercent = val.includes('%');
    const num = parseFloat(val.replace(/[%,]/g, ''));
    if (isNaN(num)) return '0%';
    return (hasPercent ? num : num * 100).toFixed(1) + '%';
  };

  return {
    netWorth: row[0] || '$0.00',
    liquidNetWorth: row[1] || '$0.00',
    passiveIncome: row[2] || '$0.00',
    monthlyBurn: row[5] || '$0.00',
    personalDebt: row[6] || '$0.00',
    runway: row[7] || '0',
    freedomRatio: parsePercent(row[8]),
    fireRatio: parsePercent(row[9]),
    wealthRatio: parsePercent(row[10])
  };
};

export const getMasterData = () => ({
  goals: [
    { text: "Complete Kinetic OS Alpha v1.0", dueDate: "2026-05-01" },
    { text: "Scale Investment Portfolio to $2.5M", dueDate: "2026-12-31" },
    { text: "Launch 'Solaris' EP on Spotify", dueDate: "2026-06-15" }
  ],
  health: {
    sleep: '7h 45m',
    steps: '12,450',
    calories: '2,850',
    exercise: 'Surfing',
    meditation: '20m',
    weight: '175 lbs'
  },
  finance: {
    netWorth: '$1,250,500',
    liquidNetWorth: '$420,000',
    passiveIncome: '$12,400',
    monthlyBurn: '$8,200',
    personalDebt: '$0.00',
    runway: '51',
    freedomRatio: '151.2%',
    fireRatio: '62.5%',
    wealthRatio: '88.4%'
  },
  creative: {
    listeners: "45,200",
    followers: "12,800",
    collectionValue: "$85,000",
    endorsementRevenue: "$15,000",
    nextProjectTitle: "Solaris EP",
    nextProjectDate: "2026-06-15"
  }
});

export const summarizeHealthData = (samples) => {
  if (!samples || !samples.length) return null;
  const totalSteps = samples.reduce((acc, curr) => acc + (curr.value || 0), 0);
  return totalSteps.toLocaleString();
};

// ─── Social Scrapers ──────────────────────────────────────

const CORS_PROXY = 'https://corsproxy.io/?';
const ALLORIGINS_PROXY = 'https://api.allorigins.win/raw?url=';

const formatCount = (n) => {
  if (n >= 1_000_000) return (n / 1_000_000).toFixed(1) + 'M';
  if (n >= 1_000) return (n / 1_000).toFixed(1) + 'K';
  return n.toLocaleString();
};

/**
 * Scrapes Spotify artist page for monthly listeners.
 * Uses allorigins.win which forwards a browser-like User-Agent,
 * allowing Spotify to serve the real artist page with meta description.
 * Parses: "Artist · X monthly listeners"
 */
export const fetchSpotifyData = async (url) => {
  if (!url) return null;
  try {
    const res = await fetch(ALLORIGINS_PROXY + encodeURIComponent(url));
    const html = await res.text();
    const m = html.match(/([\d,]+)\s+monthly listeners/i);
    if (m) return { monthlyListeners: m[1] };
    return null;
  } catch (e) {
    console.warn('Spotify scrape error:', e);
    return null;
  }
};

/**
 * Scrapes TikTok profile page for follower count.
 * Parses the __UNIVERSAL_DATA_FOR_REHYDRATION__ script tag.
 */
export const fetchTikTokData = async (url) => {
  if (!url) return null;
  try {
    const res = await fetch(CORS_PROXY + encodeURIComponent(url));
    const html = await res.text();
    const scriptMatch = html.match(/<script id="__UNIVERSAL_DATA_FOR_REHYDRATION__"[^>]*>([\s\S]*?)<\/script>/);
    if (scriptMatch) {
      const data = JSON.parse(scriptMatch[1]);
      const count = data?.['__DEFAULT_SCOPE__']?.['webapp.user-detail']?.userInfo?.stats?.followerCount;
      if (count != null) return { followerCount: count, formatted: formatCount(count) };
    }
    return null;
  } catch (e) {
    console.warn('TikTok scrape error:', e);
    return null;
  }
};

/**
 * Scrapes Instagram profile page for follower count.
 * Parses the og:description meta tag: "X Followers, Y Following, Z Posts"
 */
export const fetchInstagramData = async (url) => {
  if (!url) return null;
  try {
    const res = await fetch(CORS_PROXY + encodeURIComponent(url));
    const html = await res.text();
    const m = html.match(/content="([^"]*?)([\d,.]+[KkMm]?)\s+Followers/i);
    if (m) {
      const raw = m[2].replace(/,/g, '');
      const n = parseFloat(raw) * (/[kK]/.test(raw) ? 1000 : /[mM]/.test(raw) ? 1_000_000 : 1);
      return { followerCount: Math.round(n), formatted: formatCount(Math.round(n)) };
    }
    return null;
  } catch (e) {
    console.warn('Instagram scrape error:', e);
    return null;
  }
};
