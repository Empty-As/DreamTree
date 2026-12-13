const NAMED_ENTITIES = {
  nbsp: ' ',
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  hellip: '…',
  mdash: '—',
  ndash: '–',
  middot: '·',
  times: '×',
};

/** 去掉 HTML 标签与实体、控制字符，并限制长度。 */
export function cleanText(value, max = 80) {
  if (typeof value !== 'string') return '';
  let text = value
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]*>/g, '')
    .replace(/&([a-z]+);/gi, (full, name) => {
      const key = String(name).toLowerCase();
      return Object.hasOwn(NAMED_ENTITIES, key) ? NAMED_ENTITIES[key] : full;
    })
    .replace(/&#x([0-9a-f]{1,6});/gi, (full, hex) => {
      try {
        return String.fromCodePoint(parseInt(hex, 16));
      } catch {
        return ' ';
      }
    })
    .replace(/&#(\d{1,7});/g, (full, dec) => {
      try {
        return String.fromCodePoint(parseInt(dec, 10));
      } catch {
        return ' ';
      }
    })
    .replace(/[\u0000-\u001f\u007f\u200b-\u200f\u2028\u2029\ufeff]/g, ' ');
  text = text.replace(/\s+/g, ' ').trim();
  return Array.from(text).slice(0, max).join('').trim();
}

export function normalizeGoal(input) {
  if (typeof input !== 'string') {
    return { ok: false, message: '请输入你的目标或梦想' };
  }
  const goal = input
    .replace(/[\u0000-\u001f\u007f]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  const length = Array.from(goal).length;
  if (length < 2) {
    return { ok: false, message: '再多写一点点：至少 2 个字的目标' };
  }
  if (length > 120) {
    return { ok: false, message: '目标太长了，请控制在 120 字以内' };
  }
  return { ok: true, goal };
}

export function normalizeVideoQuery(input) {
  if (typeof input !== 'string') {
    return { ok: false, message: '搜索关键词不能为空' };
  }
  const query = cleanText(input, 40);
  if (!query) {
    return { ok: false, message: '搜索关键词不能为空' };
  }
  return { ok: true, value: query };
}

export function normalizeMotivation(input) {
  if (typeof input !== 'string') return '';
  return cleanText(input, 200);
}
