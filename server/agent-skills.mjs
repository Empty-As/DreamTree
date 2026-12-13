/**
 * DreamTree Model Agent 内置风格插件（Skill）注册中心。
 * 灵感源自 GitHub 高星项目 JuliusBrussee/caveman（去废话、直奔结论、大幅省 Token）
 * 与 BLUF（Bottom Line Up Front / 结论优先）工程沟通规范。
 */

export const DEFAULT_STYLE_SKILL = 'caveman-bluf';

export const STYLE_SKILLS = [
  {
    id: 'caveman-bluf',
    name: 'Caveman · 结论优先',
    badge: 'Caveman 结论优先',
    source: 'JuliusBrussee/caveman + BLUF',
    description: '默认自动启用：首句直给结论，砍掉客套与废话，高密度输出并显著节省 Token。',
    promptDirective: `
[Installed Agent Skill: Caveman Conclusion-First (BLUF)]
Apply these strict output compression rules to EVERY prose field (summary, approach, targetOutcome, description, outcomes, starter, studyGuide, reason):
1. BOTTOM LINE UP FRONT (BLUF): Put the core conclusion, concrete action, or direct answer in the VERY FIRST clause. Zero preamble, zero warm-up, zero filler.
2. CUT ALL FLUFF: Delete pleasantries, hedging, throat-clearing, and AI clichés (e.g. "值得注意的是", "在这个阶段", "通过学习本模块你可以", "系统地掌握", "非常重要", "In order to", "It is important to").
3. CAVEMAN DENSITY: Use short, sharp verb-first phrases and dense signal. Keep every word load-bearing. Prefer 12-30 crisp chars over 60 padded chars.
4. PRESERVE TECHNICAL EXACTNESS: Keep JSON syntax, schema keys, technical terms, library names, search keywords, and URLs 100% exact and intact. Never break JSON validity.`,
  },
  {
    id: 'caveman-ultra',
    name: 'Caveman · 极限省 Token',
    badge: 'Caveman 极限精简',
    source: 'JuliusBrussee/caveman (/ultracave)',
    description: '接近原版洞穴人电报体：极限压缩字数、零过渡词，极致省 Token 与提速。',
    promptDirective: `
[Installed Agent Skill: Caveman Ultra-Terse (/ultracave)]
"Why use many token when few token do trick."
Apply maximum compression to all prose fields:
1. TELEGRAPHIC ONLY: Fragments over full sentences. Drop articles, filler, conjunctions, transitions, and adjectives.
2. CONCLUSION ONLY: State core fact/action/tool directly (e.g. "学所有权+借用，解编译器报错", "配环境跑通 Hello World", "Use Mutex/Channel; avoid data race").
3. MAX DENSITY: Target 50-70% shorter prose than normal while keeping every technical concept clear.
4. STRICT PRESERVATION: Keep JSON schema, keys, IDs, technical terms, search queries, and HTTPS URLs 100% exact and valid.`,
  },
  {
    id: 'bluf-human',
    name: '结论优先 · 说人话',
    badge: '结论优先',
    source: 'BLUF + 去 AI 味规范',
    description: '先说结论再说要点，保持自然流畅的口语化表达，拒绝假大空与翻译腔。',
    promptDirective: `
[Installed Agent Skill: Conclusion-First Natural Voice (BLUF)]
Apply to all prose fields:
1. LEAD WITH THE CONCLUSION: Start every explanation, strategy, and studyGuide with the single most useful takeaway or next step.
2. PLAIN HUMAN LANGUAGE: Write clearly and naturally like a senior practitioner talking to a peer. Ban stiff AI clichés, empty buzzwords, and repetitive parallelisms.
3. CONCRETE OVER ABSTRACT: Replace vague goals with specific actions, tools, and verifiable outputs.
4. STRICT PRESERVATION: Keep JSON structure, technical terms, search queries, and URLs 100% exact.`,
  },
  {
    id: 'standard',
    name: '标准详细',
    badge: '标准模式',
    source: '内置默认',
    description: '关闭精简插件，使用常规详尽说明。',
    promptDirective: '',
  },
];

const SKILL_MAP = new Map(STYLE_SKILLS.map((item) => [item.id, item]));

export function resolveStyleSkill(skillId) {
  const key = typeof skillId === 'string' ? skillId.trim().toLowerCase() : '';
  return SKILL_MAP.get(key) || SKILL_MAP.get(DEFAULT_STYLE_SKILL);
}

/**
 * 将已装配的风格插件规则自动注入 Agent 的系统提示词。
 * @param {string} baseSystemPrompt
 * @param {string} [skillId]
 */
export function applyStyleSkill(baseSystemPrompt, skillId) {
  const skill = resolveStyleSkill(skillId);
  if (!skill.promptDirective) return baseSystemPrompt;
  return `${baseSystemPrompt}\n${skill.promptDirective.trim()}`;
}
