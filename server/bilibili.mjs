import { cleanText } from './normalize.mjs';

const UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
const SEARCH_ENDPOINT = 'https://api.bilibili.com/x/web-interface/search/type';
const COOKIE_TTL_MS = 6 * 60 * 60 * 1000;
const BVID_RE = /^BV[0-9A-Za-z]{10}$/;

let cookieHeader = '';
let cookieFetchedAt = 0;
/** @type {Promise<string> | null} */
let cookieLoading = null;

function normalizeCover(pic) {
  if (typeof pic !== 'string') return '';
  const value = pic.trim();
  if (!value) return '';
  if (value.startsWith('//')) return `https:${value}`;
  if (value.startsWith('http://')) return `https://${value.slice(7)}`;
  if (value.startsWith('https://')) return value;
  return '';
}

function toCount(value) {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed >= 0 ? Math.round(parsed) : 0;
}

/**
 * 把 B 站搜索结果映射成前端需要的精简视频对象。
 * @param {any} item
 */
export function mapVideoItem(item) {
  if (!item || typeof item !== 'object') return null;
  const bvid = typeof item.bvid === 'string' ? item.bvid.trim() : '';
  if (!BVID_RE.test(bvid)) return null;

  const title = cleanText(item.title, 100);
  if (!title) return null;

  return {
    bvid,
    title,
    author: cleanText(item.author, 40) || '未知 UP 主',
    cover: normalizeCover(item.pic),
    duration: cleanText(item.duration, 12),
    play: toCount(item.play),
    pubdate: toCount(item.pubdate),
    url: `https://www.bilibili.com/video/${bvid}`,
  };
}

export function buildSearchUrl(keyword) {
  return `https://search.bilibili.com/all?keyword=${encodeURIComponent(keyword)}`;
}

/** 偏向“课程/教程”的搜索词，避免按播放量排到纯娱乐视频。 */
export function toCourseQuery(keyword) {
  const text = String(keyword || '').trim();
  if (/教程|课程|教学|公开课|系统课/.test(text)) return text;
  return `${text} 教程`;
}

const COURSE_TITLE_RE =
  /教程|课程|教学|公开课|零基础|入门|基础|学习|精讲|实战|全集|全\d+集|系统课|速成|由浅入深/i;

export function isCourseLike(title) {
  return COURSE_TITLE_RE.test(String(title || ''));
}

const GENERIC_TERMS = /^(教程|课程|教学|公开课|入门|基础|零基础|实战|学习|精讲|全集|系统课)$/;

export function coreTerm(keyword) {
  const tokens = String(keyword || '')
    .split(/\s+/)
    .map((token) => token.trim())
    .filter(Boolean);
  return tokens.find((token) => !GENERIC_TERMS.test(token)) || '';
}

/**
 * 优先保留课程/教程内容，再按播放量排序并按热度筛选；冷门领域自动放宽。
 * @param {Array<{ play: number, title?: string }>} items
 * @param {number} limit
 * @param {string} [keyword]
 */
export function rankVideosByPlay(items, limit = 6, keyword = '') {
  const courseLike = items.filter((video) => isCourseLike(video.title));
  let pool = courseLike.length >= Math.min(4, limit) ? courseLike : items;

  const core = coreTerm(keyword).toLowerCase();
  if (core) {
    const relevant = pool.filter((video) =>
      String(video.title || '').toLowerCase().includes(core),
    );
    // 至少两条命中核心词才收窄范围，避免冷门主题被筛空。
    if (relevant.length >= 2) pool = relevant;
  }

  const sorted = [...pool].sort((a, b) => b.play - a.play);
  const popular = sorted.filter((video) => video.play >= 10_000);
  const relaxed = sorted.filter((video) => video.play >= 1_000);
  const filtered = popular.length >= 4 ? popular : relaxed.length >= 2 ? relaxed : sorted;
  return filtered.slice(0, limit);
}

async function loadCookie(force = false) {
  if (!force && cookieHeader && Date.now() - cookieFetchedAt < COOKIE_TTL_MS) {
    return cookieHeader;
  }
  if (cookieLoading) return cookieLoading;

  cookieLoading = (async () => {
    try {
      const response = await fetch('https://www.bilibili.com/', {
        headers: {
          'User-Agent': UA,
          'Accept-Language': 'zh-CN,zh;q=0.9',
          Accept: 'text/html,application/xhtml+xml',
        },
        redirect: 'follow',
        signal: AbortSignal.timeout(8_000),
      });
      const rawCookies =
        typeof response.headers.getSetCookie === 'function'
          ? response.headers.getSetCookie()
          : [];
      const pairs = rawCookies
        .map((cookie) => cookie.split(';')[0].trim())
        .filter((cookie) => /^(buvid3|buvid4|b_nut|b_lsid)=/.test(cookie));
      cookieHeader = pairs.join('; ');
      cookieFetchedAt = Date.now();
    } catch {
      // 拿不到 Cookie 也继续尝试，搜索失败时由上层降级为跳转链接
    } finally {
      cookieLoading = null;
    }
    return cookieHeader;
  })();

  return cookieLoading;
}

async function requestSearch(keyword, forceCookie) {
  const cookie = await loadCookie(forceCookie);
  const url = new URL(SEARCH_ENDPOINT);
  url.searchParams.set('search_type', 'video');
  url.searchParams.set('keyword', toCourseQuery(keyword));
  url.searchParams.set('page', '1');
  // 先用相关度取回候选课程，再在服务端按播放量排序/筛选：
  // 直接用 click 会让“游戏设计”这类词被高播放的娱乐/建模视频带偏。
  url.searchParams.set('order', 'totalrank');

  const headers = {
    'User-Agent': UA,
    Accept: 'application/json, text/plain, */*',
    Referer: 'https://search.bilibili.com/',
    Origin: 'https://search.bilibili.com',
    'Accept-Language': 'zh-CN,zh;q=0.9',
  };
  if (cookie) headers.Cookie = cookie;

  const response = await fetch(url, {
    headers,
    signal: AbortSignal.timeout(8_000),
  });
  if (!response.ok) {
    throw new Error(`B 站搜索 HTTP ${response.status}`);
  }

  let payload;
  try {
    payload = await response.json();
  } catch {
    throw new Error('B 站搜索返回了非 JSON 内容');
  }
  return payload;
}

/**
 * 搜索 B 站视频。公开接口带首页 Cookie 才较稳定；遇到 -412 会刷新 Cookie 重试一次。
 * @param {string} keyword
 * @param {{ limit?: number }} [options]
 */
export async function searchVideos(keyword, { limit = 6 } = {}) {
  const safeLimit = Math.min(10, Math.max(1, Number(limit) || 6));
  let lastError = null;

  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      const payload = await requestSearch(keyword, attempt > 0);
      if (payload?.code === -412 && attempt === 0) {
        lastError = new Error('B 站触发风控');
        continue;
      }
      if (payload?.code !== 0) {
        throw new Error(`B 站搜索错误码 ${payload?.code}`);
      }

      const result = Array.isArray(payload?.data?.result)
        ? payload.data.result
        : [];
      const seen = new Set();
      const items = [];
      for (const rawItem of result) {
        const video = mapVideoItem(rawItem);
        if (!video || seen.has(video.bvid)) continue;
        seen.add(video.bvid);
        items.push(video);
      }

      return rankVideosByPlay(items, safeLimit, keyword);
    } catch (error) {
      lastError = error;
    }
  }

  throw lastError || new Error('B 站搜索失败');
}
