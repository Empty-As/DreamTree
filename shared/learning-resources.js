/**
 * 正规学习平台搜索链接。不抓取第三方站点，只生成可信平台的搜索页链接：
 * 链接是否免费/收费由平台决定，用户点开后可自行选择。
 */

const platforms = {
  mooc: (q) => ({
    id: 'mooc',
    name: '中国大学MOOC',
    note: '高校课程',
    url: `https://www.icourse163.org/search.htm?search=${q}`,
  }),
  xuetang: (q) => ({
    id: 'xuetang',
    name: '学堂在线',
    note: '高校课程',
    url: `https://www.xuetangx.com/search?query=${q}`,
  }),
  open163: (q) => ({
    id: 'open163',
    name: '网易公开课',
    note: '公开课',
    url: `https://c.open.163.com/search/search.htm?query=${q}#/search/all`,
  }),
  coursera: (q) => ({
    id: 'coursera',
    name: 'Coursera',
    note: '国际课程',
    url: `https://www.coursera.org/search?query=${q}`,
  }),
  edx: (q) => ({
    id: 'edx',
    name: 'edX',
    note: '国际课程',
    url: `https://www.edx.org/search?q=${q}`,
  }),
  khan: (q) => ({
    id: 'khan',
    name: 'Khan Academy',
    note: '基础学科',
    url: `https://www.khanacademy.org/search?page_search_query=${q}`,
  }),
  mdn: (q) => ({
    id: 'mdn',
    name: 'MDN',
    note: 'Web 官方文档',
    url: `https://developer.mozilla.org/zh-CN/search?q=${q}`,
  }),
  github: (q) => ({
    id: 'github',
    name: 'GitHub',
    note: '开源项目与文档',
    url: `https://github.com/search?q=${q}&type=repositories`,
  }),
  figma: (q) => ({
    id: 'figma',
    name: 'Figma Learn',
    note: '官方设计教程',
    url: `https://help.figma.com/hc/en-us/search?query=${q}`,
  }),
  unity: (q) => ({
    id: 'unity',
    name: 'Unity Learn',
    note: '官方游戏课程',
    url: `https://learn.unity.com/search?q=${q}`,
  }),
  youtube: (q) => ({
    id: 'youtube',
    name: 'YouTube',
    note: '视频教程',
    url: `https://www.youtube.com/results?search_query=${q}`,
  }),
  bilibili: (q) => ({
    id: 'bilibili',
    name: '哔哩哔哩',
    note: '中文视频课程',
    url: `https://search.bilibili.com/all?keyword=${q}`,
  }),
  freecodecamp: (q) => ({
    id: 'freecodecamp',
    name: 'freeCodeCamp',
    note: '免费互动教程',
    url: `https://www.freecodecamp.org/news/search/?query=${q}`,
  }),
  kaggle: (q) => ({
    id: 'kaggle',
    name: 'Kaggle',
    note: '数据与 AI 实战',
    url: `https://www.kaggle.com/search?q=${q}`,
  }),
  leetcode: (q) => ({
    id: 'leetcode',
    name: '力扣 LeetCode',
    note: '编程练习题库',
    url: `https://leetcode.cn/problemset/?search=${q}`,
  }),
  juejin: (q) => ({
    id: 'juejin',
    name: '稀土掘金',
    note: '中文技术专栏',
    url: `https://juejin.cn/search?query=${q}`,
  }),
  zhihu: (q) => ({
    id: 'zhihu',
    name: '知乎',
    note: '经验与学习路线',
    url: `https://www.zhihu.com/search?type=content&q=${q}`,
  }),
  wikipedia: (q) => ({
    id: 'wikipedia',
    name: 'Wikipedia',
    note: '概念百科',
    url: `https://zh.wikipedia.org/w/index.php?search=${q}`,
  }),
  duolingo: () => ({
    id: 'duolingo',
    name: 'Duolingo',
    note: '语言练习',
    url: 'https://www.duolingo.com/learn',
  }),
  bbc: () => ({
    id: 'bbc',
    name: 'BBC Learning English',
    note: '英语学习',
    url: 'https://www.bbc.co.uk/learningenglish/',
  }),
  nhk: () => ({
    id: 'nhk',
    name: 'NHK Easy Japanese',
    note: '日语简单新闻',
    url: 'https://www3.nhk.or.jp/news/easy/',
  }),
};

/**
 * @param {string} keyword
 * @param {string} category
 */
export function buildLearningResources(keyword, category = 'other') {
  const raw = String(keyword || '').trim();
  const q = encodeURIComponent(raw || '学习');
  const isGame = /游戏|unity|godot|unreal|独立开发/i.test(raw);
  const isJapanese = /日语|日本语|n[12]\b/i.test(raw);
  const isEnglish = /英语|英文|雅思|托福|四六级/i.test(raw);

  let picks;

  if (isGame) {
    picks = [platforms.mooc(q), platforms.unity(q), platforms.open163(q), platforms.coursera(q)];
  } else if (category === 'code' || category === 'tool') {
    picks = [platforms.mooc(q), platforms.mdn(q), platforms.github(q), platforms.coursera(q)];
  } else if (category === 'design') {
    picks = [platforms.mooc(q), platforms.figma(q), platforms.coursera(q), platforms.open163(q)];
  } else if (category === 'language') {
    picks = [platforms.mooc(q), platforms.duolingo(q)];
    if (isJapanese) picks.push(platforms.nhk(q));
    else if (isEnglish) picks.push(platforms.bbc(q));
    else picks.push(platforms.coursera(q));
    picks.push(platforms.open163(q));
  } else if (category === 'business') {
    picks = [platforms.mooc(q), platforms.coursera(q), platforms.edx(q), platforms.open163(q)];
  } else if (category === 'body') {
    picks = [platforms.mooc(q), platforms.khan(q), platforms.coursera(q), platforms.xuetang(q)];
  } else if (category === 'content') {
    picks = [platforms.mooc(q), platforms.open163(q), platforms.coursera(q), platforms.khan(q)];
  } else {
    picks = [platforms.mooc(q), platforms.xuetang(q), platforms.coursera(q), platforms.open163(q)];
  }

  const seen = new Set();
  return picks.filter((item) => {
    if (seen.has(item.id)) return false;
    seen.add(item.id);
    return true;
  });
}

const PLATFORM_MATCHERS = [
  [/bilibili|b站|哔哩哔哩/i, 'bilibili'],
  [/youtube/i, 'youtube'],
  [/mdn|mozilla/i, 'mdn'],
  [/github/i, 'github'],
  [/coursera/i, 'coursera'],
  [/edx/i, 'edx'],
  [/mooc|icourse163|中国大学/i, 'mooc'],
  [/xuetang|学堂在线/i, 'xuetang'],
  [/open\.?163|网易公开课/i, 'open163'],
  [/khan|可汗/i, 'khan'],
  [/figma/i, 'figma'],
  [/unity/i, 'unity'],
  [/freecodecamp/i, 'freecodecamp'],
  [/kaggle/i, 'kaggle'],
  [/leetcode|力扣/i, 'leetcode'],
  [/juejin|掘金/i, 'juejin'],
  [/zhihu|知乎/i, 'zhihu'],
  [/wiki/i, 'wikipedia'],
  [/duolingo|多邻国/i, 'duolingo'],
  [/bbc/i, 'bbc'],
  [/nhk/i, 'nhk'],
];

/**
 * 根据平台名和搜索词解析最终跳转的真实平台与链接，保证显示标签与实际跳转目标 100% 一致。
 * @param {string} platformName
 * @param {string} query
 * @param {string} [type]
 */
export function resolvePlatformSearch(platformName, query, type = '学习资源') {
  const cleanQuery = String(query || '').trim() || '教程';
  const encoded = encodeURIComponent(cleanQuery);
  const source = String(platformName || '').trim();

  for (const [pattern, key] of PLATFORM_MATCHERS) {
    if (pattern.test(source)) {
      const target = platforms[key](encoded);
      const correctedType =
        (key === 'bilibili' || key === 'youtube') && /官方文档/i.test(type)
          ? '视频课程'
          : type;
      return {
        url: target.url,
        platform: target.name,
        type: correctedType,
      };
    }
  }

  // 若原标注偏向文档/百科/理论概念，优先匹配对应软件的真实官方文档站；否则落到维基百科
  if (/official|docs|文档|手册|百科|wiki|manual/i.test(`${source} ${type}`)) {
    const targetText = `${source} ${cleanQuery}`;
    if (/unreal|\bue[45]?\b|虚幻引擎|虚幻[45]?/i.test(targetText)) {
      return {
        url: `https://dev.epicgames.com/community/search?query=${encoded}`,
        platform: 'Epic 官方文档',
        type: '官方文档',
      };
    }
    if (/unity/i.test(targetText)) {
      return {
        url: `https://docs.unity3d.com/Manual/30_search.html?q=${encoded}`,
        platform: 'Unity 官方文档',
        type: '官方文档',
      };
    }
    if (/godot/i.test(targetText)) {
      return {
        url: `https://docs.godotengine.org/en/stable/search.html?q=${encoded}`,
        platform: 'Godot 官方文档',
        type: '官方文档',
      };
    }
    if (/blender/i.test(targetText)) {
      return {
        url: `https://docs.blender.org/manual/en/latest/search.html?q=${encoded}`,
        platform: 'Blender 官方手册',
        type: '官方文档',
      };
    }
    if (/python/i.test(targetText)) {
      return {
        url: `https://docs.python.org/zh-cn/3/search.html?q=${encoded}`,
        platform: 'Python 官方文档',
        type: '官方文档',
      };
    }
    if (/\brust\b/i.test(targetText)) {
      return {
        url: `https://doc.rust-lang.org/book/?search=${encoded}`,
        platform: 'Rust 官方手册',
        type: '官方文档',
      };
    }
    if (/\bgit\b|github/i.test(targetText)) {
      return {
        url: `https://git-scm.com/search/results?search=${encoded}`,
        platform: 'Git 官方文档',
        type: '官方文档',
      };
    }
    if (/\b(html|css|js|javascript|typescript|dom|web|http|api|canvas|svg)\b/i.test(targetText)) {
      const target = platforms.mdn(encoded);
      return { url: target.url, platform: target.name, type: '官方文档' };
    }
    const target = platforms.wikipedia(encoded);
    return { url: target.url, platform: '维基百科', type: '概念百科' };
  }

  // 其余未识别平台默认回退到可信课程搜索，并同步更新真实平台与类型标签
  if (/[\u4e00-\u9fff]/.test(cleanQuery)) {
    const target = platforms.bilibili(encoded);
    return {
      url: target.url,
      platform: target.name,
      type: /官方文档/i.test(type) ? '视频课程' : type,
    };
  }
  const target = platforms.youtube(encoded);
  return {
    url: target.url,
    platform: target.name,
    type: /官方文档/i.test(type) ? '视频课程' : type,
  };
}

/**
 * 根据平台名和搜索词生成保证可访问的学习搜索链接。
 * @param {string} platformName
 * @param {string} query
 */
export function buildPlatformSearchUrl(platformName, query) {
  return resolvePlatformSearch(platformName, query).url;
}
