import { buildPlatformSearchUrl } from './learning-resources.js';

/**
 * 本地兜底灵感与好作品赏析库：
 * 当未配置模型或 Agent 离线时，按技能目标与用户学习动机匹配精选好作品与激励消息。
 */

function item(id, kind, title, creator, message, takeaway, platform, searchQuery, exploreLabel) {
  return {
    id,
    kind,
    title,
    creator,
    message,
    takeaway,
    platform,
    exploreLabel: exploreLabel || '去欣赏好作品',
    exploreUrl: buildPlatformSearchUrl(platform, searchQuery),
  };
}

const DOMAIN_PACKS = [
  {
    match: /梵高|油画|画画|绘画|素描|水彩|插画|美术|板绘|印象派|莫奈|painting|art|draw/i,
    items: (goal, motivation, nextSkill) => [
      item(
        'art-vangogh',
        'masterpiece',
        '《星月夜》：厚涂笔触如何让夜空流动起来',
        '文森特·梵高 · 1889',
        '梵高用短促旋转的厚涂笔触与强烈的钴蓝—铬黄互补色，把静止的夜空画成了肉眼可见的能量场。',
        nextSkill
          ? `点亮「${nextSkill}」这朵云，离掌握这种色彩与笔触张力又近一步。`
          : '先敢把颜料厚厚推上画布，情绪就会替你说话。',
        'B站',
        '梵高 星月夜 油画 笔触 赏析',
        '看《星月夜》赏析',
      ),
      item(
        'art-monet',
        'masterpiece',
        '《印象·日出》：不画物体，只画瞬间的光',
        '克劳德·莫奈 · 1872',
        '短短几笔橘红倒影点亮整片灰蓝晨雾——好作品往往靠准确的冷暖关系，而不是死抠细节。',
        '今天试着用 3 个色块概括一张你喜欢的风景。',
        'B站',
        '莫奈 印象日出 色彩 光影 解析',
        '看莫奈光影解析',
      ),
      item(
        'art-spark',
        'spark',
        '梵高 27 岁才正式开始学画',
        '十年两千幅的专注',
        motivation
          ? `还记得你的初心吗：「${motivation}」。大师最初的速写也一样笨拙，真正拉开差距的是每天多画的那 20 分钟。`
          : `你正在学「${goal}」——伟大作品都是从歪歪扭扭的第一笔开始的。`,
        '现在花 10 分钟画一小块色稿，树苗就会悄悄抽枝。',
        'B站',
        `${goal} 佳作 临摹 欣赏`,
        '找一幅好画临摹',
      ),
    ],
  },
  {
    match: /游戏|独立开发|unity|godot|unreal|rpg|像素|game/i,
    items: (goal, motivation, nextSkill) => [
      item(
        'game-hollow',
        'masterpiece',
        '《空洞骑士》：3 人小团队做出世界级手绘地城',
        'Team Cherry',
        '极简的挥剑+冲刺手感，配合层层递进的地图互联，让小体量独立游戏也能让人沉迷上百小时。',
        nextSkill
          ? `拿下「${nextSkill}」，你就能把脑海里的玩法变成可玩的原型。`
          : '先做出 1 分钟就让人手痒的核心循环。',
        'B站',
        '空洞骑士 关卡设计 游戏设计 赏析',
        '看关卡设计拆解',
      ),
      item(
        'game-celeste',
        'masterpiece',
        '《蔚蓝 Celeste》：藏在跳跃里的“土狼时间”魔术',
        'Maddy Makes Games',
        '顶级手感从来不是玄学，而是几十毫秒的输入缓冲、微顿帧和恰到好处的音效反馈。',
        '把一个动作打磨到爽，胜过堆砌十个半成品系统。',
        'B站',
        '蔚蓝 Celeste 手感 设计 拆解',
        '看游戏手感拆解',
      ),
      item(
        'game-stardew',
        'spark',
        '《星露谷物语》：一个人用四年写出的治愈世界',
        'ConcernedApe',
        motivation
          ? `记住当初让你心动的画面：「${motivation}」。每个独立游戏都是从第一个会移动的小方块长出来的。`
          : `你在推进「${goal}」——今天写完一个小功能，就是离上线最近的一天。`,
        '打开引擎，把今天的最小练习跑起来！',
        'B站',
        '独立游戏 幕后 开发纪录片',
        '看独立开发纪录片',
      ),
    ],
  },
  {
    match: /音乐|吉他|钢琴|指弹|作曲|编曲|小提琴|music|guitar|piano/i,
    items: (goal, motivation, nextSkill) => [
      item(
        'music-oshio',
        'masterpiece',
        '《Wings ~You Are the Hero~》：一把木吉他就是整支乐队',
        '押尾光太郎',
        '把打板节奏、泛音与主旋律融在一把琴里，听一遍就会忍不住想立刻拿起琴练手。',
        nextSkill
          ? `啃下「${nextSkill}」，你的指尖很快也能弹出有呼吸感的旋律。`
          : '把最难的那 4 个小节放慢一半，连弹 5 遍就能听到质变。',
        'B站',
        '押尾光太郎 指弹 现场 欣赏',
        '听经典现场演奏',
      ),
      item(
        'music-hisaishi',
        'masterpiece',
        '《Summer》：极简和弦如何写出夏天的风',
        '久石让',
        '最打动人的旋律往往不需要炫技，而是干净的律动、留白和真诚的强弱起伏。',
        motivation
          ? `回到你的初心：「${motivation}」——现在拿起乐器弹 10 分钟吧！`
          : `继续点亮「${goal}」的下一朵云，让旋律长在你的树冠里。`,
        'B站',
        `${goal} 经典 演奏 欣赏`,
        '欣赏高分演奏',
      ),
    ],
  },
  {
    match: /编程|前端|后端|rust|python|typescript|react|ai|agent|算法|开发|code|dev/i,
    items: (goal, motivation, nextSkill) => [
      item(
        'code-oss',
        'masterpiece',
        '那些让人惊艳的开源作品，最初都只有几百行代码',
        'GitHub 精选开源生态',
        '从 Vite 到 Ripgrep，优秀工程的秘密从来不是堆砌复杂架构，而是把一个核心痛点做到极致优雅。',
        nextSkill
          ? `点亮「${nextSkill}」，再去读一个百行级源码，你会突然豁然开朗。`
          : '今天写下 20 行能跑通的代码，胜过收藏 100 篇教程。',
        'GitHub',
        `${goal} awesome showcase`,
        '逛精选开源作品',
      ),
      item(
        'code-demo',
        'spark',
        '做出第一个“别人能点开用”的小作品，是最强多巴胺',
        'DreamTree 灵感来信',
        motivation
          ? `别忘了让你想学它的理由：「${motivation}」。把现在的知识点做成一个小 Demo，你会瞬间上头。`
          : `你正在打造「${goal}」能力——每解决一个报错，你的星码晶树就亮一颗星。`,
        '去点亮下一朵云，亲手跑通它的 30 分钟最小练习。',
        'B站',
        `${goal} 惊艳 作品 展示`,
        '看惊艳实战作品',
      ),
    ],
  },
  {
    match: /咖啡|烘焙|料理|做饭|摄影|电影|写作|小说|coffee|photo|write/i,
    items: (goal, motivation, nextSkill) => [
      item(
        'craft-master',
        'masterpiece',
        `看一眼「${goal}」领域最打动人的代表作`,
        '匠心佳作赏析',
        '高审美会倒逼技术飞跃——经常看顶级作品的细节与节奏，你的手感会不知不觉往上提一个台阶。',
        nextSkill
          ? `带着这份感觉去学「${nextSkill}」，练起来会格外顺手。`
          : '挑一个最打动你的细节，今天就亲手复刻一次。',
        'B站',
        `${goal} 大师 作品 赏析`,
        '去看高分佳作',
      ),
      item(
        'craft-spark',
        'spark',
        '留住第一次心动的瞬间',
        '初心来信',
        motivation
          ? `你写下的心动理由是：「${motivation}」。每一次微小的动手练习，都在把这份心动变成握在手里的本事。`
          : `坚持把「${goal}」拆成每天 30 分钟的小练习，一个月后回头看会惊艳自己。`,
        '现在就完成一朵云的最小练习吧！',
        'B站',
        `${goal} 灵感 纪录片`,
        '看相关灵感视频',
      ),
    ],
  },
];

/**
 * @param {{ goal: string, motivation?: string, completedCount?: number, totalCount?: number, nextSkill?: string }} params
 */
export function buildLocalInspirations({
  goal,
  motivation = '',
  completedCount = 0,
  totalCount = 0,
  nextSkill = '',
}) {
  const combined = `${goal || ''} ${motivation || ''}`;
  for (const pack of DOMAIN_PACKS) {
    if (pack.match.test(combined)) {
      return pack.items(goal, motivation, nextSkill);
    }
  }

  return [
    item(
      'gen-masterpiece',
      'masterpiece',
      `去看看「${goal}」里最让人眼前一亮的好作品`,
      '精选佳作探索',
      motivation
        ? `因为「${motivation}」而出发的你，多看几件同方向的高分作品，大脑会自动记住“好作品该长什么样”。`
        : `在「${goal}」的路上，偶尔停下来欣赏一件真正惊艳的代表作，比硬背十页笔记更有力量。`,
      nextSkill
        ? `看完灵感回来点亮「${nextSkill}」，手感会完全不一样。`
        : '挑一件让你起鸡皮疙瘩的作品，拆解它最妙的一个细节。',
      'B站',
      `${motivation ? `${goal} ${motivation.slice(0, 14)}` : goal} 作品 赏析`,
      '去欣赏相关佳作',
    ),
    item(
      'gen-milestone',
      'milestone',
      completedCount > 0
        ? `已经点亮 ${completedCount}/${totalCount || '?'} 朵云，树苗正在加速长大`
        : '种下的第一颗种子，正等着第一缕阳光',
      '梦想树来信',
      motivation
        ? `回想一下最初让你心动的画面：「${motivation}」。哪怕今天只推进 15 分钟，梦想树也会悄悄多长一片叶子。`
        : `你已经开启了「${goal}」的旅程。别追求一次完美，先把下一朵云的 30 分钟最小练习做完。`,
      nextSkill ? `下一步目标：点亮「${nextSkill}」。` : '点开任意一朵云，现在就开始吧。',
      'B站',
      `${goal} 灵感 分享`,
      '看高赞学习分享',
    ),
  ];
}
