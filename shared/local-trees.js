/**
 * 本地技能树引擎：不调用任何外部 AI API，按目标关键词匹配领域模板。
 * 输出结构与前端 SkillTree 一致，数量与前置关系由模板保证。
 */
import { EXAMPLE_TREE } from './example-tree.js';

const shorten = (value, max) => Array.from(String(value)).slice(0, max).join('');

function skill(
  id,
  name,
  stageId,
  category,
  level,
  hours,
  description,
  outcomes,
  keywords,
  prerequisites,
  starter,
) {
  return {
    id,
    name,
    stageId,
    category,
    level,
    hours,
    description,
    outcomes,
    keywords,
    prerequisites,
    starter,
  };
}

function finalize(tree, goal) {
  const nodes = tree.nodes;
  return {
    ...tree,
    title: shorten(goal, 24) || tree.title,
    summary: shorten(tree.summary, 90),
    totalHours: nodes.reduce((sum, node) => sum + node.hours, 0),
  };
}

function programmingTemplate(topic, goal) {
  const stages = [
    { id: 'foundation', name: '基础与工具', goal: '把环境、语法和调试跑通' },
    { id: 'core', name: '核心能力', goal: '掌握这个方向最关键的技术' },
    { id: 'build', name: '项目训练', goal: '把知识组合成能运行的作品' },
    { id: 'output', name: '求职与输出', goal: '用作品证明能力' },
  ];

  const nodes = [
    skill(
      'dev-environment',
      '开发环境与工具',
      'foundation',
      'tool',
      1,
      8,
      '装好编辑器、终端和版本管理，能独立运行第一段代码并处理常见报错。',
      ['独立配置一套开发环境', '能读懂并处理常见报错'],
      [`${topic} 环境 配置`, 'Git 入门 教程'],
      [],
      '装好工具，运行一个 Hello World，并提交到 Git。',
    ),
    skill(
      'language-basics',
      '语言基础',
      'foundation',
      'code',
      1,
      30,
      '掌握变量、循环、函数和对象，能写出结构清晰、可以运行的小脚本。',
      ['独立写出 100 行以内脚本', '能解释常见语法和报错'],
      [`${topic} 零基础 教程`, `${topic} 语法 教程`],
      ['dev-environment'],
      '用目标语言写一个命令行小工具，处理输入并输出结果。',
    ),
    skill(
      'data-structures',
      '数据结构与算法',
      'core',
      'code',
      2,
      25,
      '理解数组、链表、栈、队列和常见排序，能分析简单代码的时间和空间复杂度。',
      ['能选对基础数据结构', '能写出常见排序和查找'],
      ['数据结构 入门 教程', '算法 基础 教程'],
      ['language-basics'],
      '用两种数据结构解决同一个问题，并比较它们的差异。',
    ),
    skill(
      'git-debug',
      '调试与版本管理',
      'core',
      'tool',
      2,
      10,
      '会用 Git 管理代码、阅读报错，并借助调试器定位问题，不再靠猜改代码。',
      ['能用分支管理一次改动', '能独立定位常见错误'],
      ['Git 教程', '代码 调试 教程'],
      ['language-basics'],
      '把最近一次报错记录下来，用调试器定位并修复。',
    ),
    skill(
      'framework',
      '核心框架与生态',
      'core',
      'code',
      3,
      30,
      '掌握这个方向最常用的框架和生态，能照着官方文档搭出一个可运行的应用骨架。',
      ['用框架搭出应用骨架', '能读懂官方文档并查问题'],
      [`${topic} 框架 教程`, `${topic} 项目 教程`],
      ['language-basics'],
      '按官方文档跑通一个最小应用，并改出一个自己的小功能。',
    ),
    skill(
      'database-api',
      '数据与接口',
      'core',
      'code',
      3,
      20,
      '理解数据如何存取、接口如何通信，能完成一次简单的数据读写和前后端联调。',
      ['设计一张简单数据表', '调用并调试一个接口'],
      ['数据库 入门 教程', 'API 接口 教程'],
      ['language-basics'],
      '做一个可以新增、查询和删除数据的小功能。',
    ),
    skill(
      'project',
      '小项目实战',
      'build',
      'code',
      3,
      30,
      '用一个完整小项目把语法、框架和接口串起来，形成可以展示和讲清楚的作品。',
      ['独立完成一个可运行项目', '写出项目说明和复盘'],
      [`${topic} 项目 实战`, `${topic} 实战 教程`],
      ['framework', 'database-api'],
      '做一个两周内能完成的小项目，先把验收标准写下来。',
    ),
    skill(
      'test-deploy',
      '测试与部署',
      'build',
      'tool',
      4,
      15,
      '学会给关键功能写测试，并把项目部署到线上，让别人可以通过链接访问。',
      ['给核心功能补上测试', '部署一个公网可访问版本'],
      ['软件测试 入门 教程', '项目 部署 教程'],
      ['project'],
      '给项目补 3 个测试，然后部署一个可以访问的版本。',
    ),
    skill(
      'portfolio',
      '作品集与求职',
      'output',
      'business',
      4,
      15,
      '把项目整理成作品集，练习讲清技术选型、难点和结果，为面试或接单做准备。',
      ['完成一页作品介绍', '能讲清项目的技术难点'],
      ['程序员 作品集', '技术面试 准备'],
      ['test-deploy'],
      '给项目写 300 字介绍，并录一段 2 分钟的演示。',
    ),
  ];

  return {
    title: goal,
    summary: `从环境、语法到项目与作品，把「${goal}」拆成可以一步步完成的工程能力。`,
    difficulty: 3,
    stages,
    nodes,
  };
}

function designTemplate(goal) {
  const stages = [
    { id: 'sense', name: '基础审美', goal: '建立对构图、色彩和层次的感觉' },
    { id: 'tools', name: '工具与表达', goal: '用设计工具把想法做出来' },
    { id: 'method', name: '方法与项目', goal: '按真实项目流程完成设计' },
    { id: 'show', name: '作品与变现', goal: '整理作品并开始接单或求职' },
  ];

  const nodes = [
    skill(
      'design-basics',
      '设计基础',
      'sense',
      'design',
      1,
      12,
      '理解对齐、对比、留白和视觉层次，能说清一张设计为什么好看或不好看。',
      ['能指出设计中的主要问题', '能用四个原则修改一张图'],
      ['设计 入门 教程', '设计 原则 教程'],
      [],
      '找 5 张喜欢的海报，用对齐、对比、留白逐个拆解。',
    ),
    skill(
      'color-layout',
      '色彩与版式',
      'sense',
      'design',
      1,
      15,
      '掌握基础配色方法、网格和版式节奏，能让信息看起来清楚又有秩序。',
      ['做出一套协调配色', '用网格排出清晰页面'],
      ['配色 教程', '版式 设计 教程'],
      ['design-basics'],
      '用同一组文案做 3 版不同版式的练习。',
    ),
    skill(
      'design-tools',
      '设计工具',
      'tools',
      'tool',
      1,
      15,
      '熟悉 Figma 或 PS 的基础操作、图层、组件和导出，能独立完成一张完整设计稿。',
      ['独立完成一张设计稿', '能整理组件和图层'],
      ['Figma 教程', 'PS 基础 教程'],
      ['design-basics'],
      '用工具复刻一张你喜欢的设计，并整理图层。',
    ),
    skill(
      'typography',
      '字体与排版',
      'tools',
      'design',
      2,
      12,
      '理解字号、字重、行距和字体气质，能用文字层级建立清晰的信息结构。',
      ['建立三级文字层级', '能选择匹配的字体'],
      ['字体 排版 教程', '文字 层级 设计'],
      ['color-layout'],
      '用纯文字做一张信息海报，只靠字号和间距分层。',
    ),
    skill(
      'ui-interaction',
      '界面与交互',
      'method',
      'design',
      2,
      20,
      '理解常见界面结构、组件和交互状态，能做出让用户知道下一步该做什么的界面。',
      ['设计一个完整页面', '补齐按钮和空状态'],
      ['UI 设计 教程', '交互 设计 入门'],
      ['design-tools'],
      '把一个常用 App 的页面重设计，并补齐状态。',
    ),
    skill(
      'design-project',
      '完整设计项目',
      'method',
      'design',
      3,
      25,
      '从需求、参考、草稿到终稿完整走一遍设计流程，形成可以展示的项目。',
      ['独立完成一个完整项目', '能解释设计取舍'],
      ['设计 项目 实战', '设计 流程 教程'],
      ['ui-interaction', 'typography'],
      '选一个真实小需求，做完从调研到交付的全过程。',
    ),
    skill(
      'portfolio',
      '作品集',
      'show',
      'content',
      3,
      15,
      '把项目整理成有叙事顺序的作品集，让别人快速看懂你的能力和思考过程。',
      ['完成 3 个项目的包装', '能讲清每个项目的亮点'],
      ['设计 作品集 教程', '设计 作品集 排版'],
      ['design-project'],
      '选 3 个项目，每个用一页讲清问题和结果。',
    ),
    skill(
      'client-communication',
      '接单与沟通',
      'show',
      'business',
      4,
      12,
      '理解报价、需求确认、修改轮次和交付边界，能把设计能力变成稳定合作。',
      ['写一份简单报价单', '能确认需求边界'],
      ['设计 接单 教程', '设计师 报价'],
      ['portfolio'],
      '为一个朋友的小需求写一份报价和交付清单。',
    ),
  ];

  return {
    title: goal,
    summary: `从审美、工具到完整项目，把「${goal}」拆成可以练习和展示的设计能力。`,
    difficulty: 3,
    stages,
    nodes,
  };
}

function illustrationTemplate(goal) {
  const stages = [
    { id: 'drawing', name: '手绘基础', goal: '把线条、透视和结构画对' },
    { id: 'color', name: '色彩与软件', goal: '掌握板绘工具和上色方法' },
    { id: 'original', name: '原创表达', goal: '从临摹走向独立创作' },
    { id: 'career', name: '作品与接单', goal: '整理作品并获得真实反馈' },
  ];

  const nodes = [
    skill(
      'line-perspective',
      '线条与透视',
      'drawing',
      'design',
      1,
      15,
      '练习稳定线条和一点、两点透视，能画出有空间感的简单场景。',
      ['画出稳定的长线', '用透视搭一个房间'],
      ['线条 练习 教程', '透视 入门 教程'],
      [],
      '每天画 10 分钟长线，再画一个一点透视的盒子。',
    ),
    skill(
      'anatomy',
      '人体与结构',
      'drawing',
      'design',
      2,
      25,
      '理解头身比例、关节和体块，能画出动作自然、结构可信的人物。',
      ['画准常见站姿比例', '能拆解参考图体块'],
      ['人体 结构 教程', '人体 比例 教程'],
      ['line-perspective'],
      '临摹 5 个动作，并用几何体概括身体。',
    ),
    skill(
      'color-basics',
      '色彩基础',
      'color',
      'design',
      2,
      15,
      '理解色相、明度、饱和度和简单配色，能画出统一氛围的画面。',
      ['做出协调的配色', '用明度控制视觉焦点'],
      ['色彩 基础 教程', '插画 配色 教程'],
      ['line-perspective'],
      '用同一张线稿做 3 套不同氛围的配色。',
    ),
    skill(
      'digital-tools',
      '板绘软件',
      'color',
      'tool',
      1,
      12,
      '熟悉 Procreate 或 Photoshop 的笔刷、图层和混合模式，能完成一张完整板绘。',
      ['独立完成一张板绘', '整理自己的常用笔刷'],
      ['Procreate 教程', '板绘 入门 教程'],
      ['line-perspective'],
      '完成一张带线稿、底色和光影的完整练习。',
    ),
    skill(
      'study-reference',
      '临摹与拆解',
      'original',
      'design',
      2,
      20,
      '带着问题临摹优秀作品，拆解构图、光影和笔触，而不是只抄表面。',
      ['完成 3 张有分析的临摹', '能说出原图的处理手法'],
      ['插画 临摹 方法', '插画 拆解 教程'],
      ['color-basics', 'digital-tools'],
      '选一张参考，分别拆解构图、配色和光影。',
    ),
    skill(
      'original-piece',
      '原创角色或场景',
      'original',
      'design',
      3,
      30,
      '从草图、参考到成稿完成一张原创作品，建立自己的表达方式。',
      ['完成一张原创插画', '形成一套个人流程'],
      ['原创 插画 教程', '角色 设计 教程'],
      ['study-reference'],
      '用一个关键词做一张原创，并记录完整过程。',
    ),
    skill(
      'portfolio',
      '插画作品集',
      'career',
      'content',
      3,
      15,
      '挑选和整理最能代表你的作品，配上过程说明，让客户或编辑快速判断你的风格。',
      ['整理出 6–8 张代表作', '写清每张作品的思路'],
      ['插画 作品集', '画师 作品集 整理'],
      ['original-piece'],
      '筛选 6 张作品，按风格和主题排序。',
    ),
    skill(
      'commission',
      '接单与版权',
      'career',
      'business',
      3,
      12,
      '了解约稿流程、报价、修改次数和版权范围，能安全地开始接第一单。',
      ['写一份约稿说明', '能判断常见版权问题'],
      ['画师 接单 教程', '约稿 版权 知识'],
      ['portfolio'],
      '写一份包含报价、流程和修改次数的约稿文档。',
    ),
  ];

  return {
    title: goal,
    summary: `从线条、结构到原创作品，把「${goal}」拆成可以每天练习的绘画路径。`,
    difficulty: 3,
    stages,
    nodes,
  };
}

function languageTemplate(lang, goal) {
  const stages = [
    { id: 'start', name: '发音与入门', goal: '先把发音和最基本表达说出口' },
    { id: 'base', name: '词汇与语法', goal: '建立能读懂简单句子的基础' },
    { id: 'skills', name: '听说读写', goal: '把语言变成可用的沟通能力' },
    { id: 'real', name: '实战输出', goal: '在真实场景或考试中验证' },
  ];

  const nodes = [
    skill(
      'pronunciation',
      '发音与拼读',
      'start',
      'language',
      1,
      15,
      `掌握${lang}的发音规则和节奏，能看着文本读出基本正确的音。`,
      ['读准常用音和声调', '能拼读陌生单词'],
      [`${lang} 发音 教程`, `${lang} 零基础 教程`],
      [],
      '每天跟读 10 分钟，录音对比自己的发音。',
    ),
    skill(
      'vocabulary',
      '基础词汇',
      'base',
      'language',
      1,
      25,
      `用主题词和间隔复习积累第一批高频词，能覆盖日常${lang}对话。`,
      ['掌握 800–1000 个高频词', '建立每日复习习惯'],
      [`${lang} 单词 教程`, `${lang} 词汇 记忆`],
      ['pronunciation'],
      '选 10 个生活主题，每个主题记 20 个词。',
    ),
    skill(
      'grammar',
      '核心语法',
      'base',
      'language',
      2,
      30,
      `理解${lang}的句子结构和常用时态，能造出正确、可理解的句子。`,
      ['掌握核心句型', '能分析简单长句'],
      [`${lang} 语法 教程`, `${lang} 句型 教程`],
      ['vocabulary'],
      '用每个新语法造 5 个和自己生活有关的句子。',
    ),
    skill(
      'listening',
      '听力',
      'skills',
      'language',
      2,
      20,
      '从精听短材料开始，训练抓关键词和适应自然语速的能力。',
      ['听懂 1–2 分钟日常材料', '能做简单听写'],
      [`${lang} 听力 教程`, `${lang} 听力 练习`],
      ['grammar'],
      '选一段 1 分钟音频，先听大意，再逐句听写。',
    ),
    skill(
      'speaking',
      '口语',
      'skills',
      'language',
      3,
      25,
      `练习${lang}的常用表达、连读和临场组织，能把想法说清楚。`,
      ['完成 3 分钟自我介绍', '能应对常见生活对话'],
      [`${lang} 口语 教程`, `${lang} 日常 对话`],
      ['grammar'],
      '每天录一段 1 分钟口语，回听并改一个表达。',
    ),
    skill(
      'reading',
      '阅读',
      'skills',
      'language',
      2,
      20,
      `通过分级材料和真实文本扩大阅读量，逐步减少查词依赖。`,
      ['读懂短文和简单新闻', '积累常见搭配'],
      [`${lang} 阅读 教程`, `${lang} 阅读 材料`],
      ['grammar'],
      '每周精读一篇短文，整理 10 个有用表达。',
    ),
    skill(
      'writing',
      '写作与考试',
      'real',
      'language',
      3,
      25,
      `把词汇和语法组织成完整段落，并按考试或工作场景练习对应文体。`,
      ['写出结构完整的短文', '完成一套模拟题'],
      [`${lang} 写作 教程`, `${lang} 考试 备考`],
      ['reading'],
      '按考试要求写一篇短文，再用模板复盘结构。',
    ),
    skill(
      'real-practice',
      '真实交流',
      'real',
      'language',
      3,
      20,
      '在真实场景中开口使用语言，收集反馈并修正表达，而不是只停留在做题。',
      ['完成一次真实对话', '整理自己的高频错误'],
      [`${lang} 交流 实战`, `${lang} 口语 陪练`],
      ['speaking', 'writing'],
      '找一个语言交换伙伴或 AI 陪练，聊 15 分钟。',
    ),
  ];

  return {
    title: goal,
    summary: `从发音、词汇到真实交流，把「${goal}」拆成每天都能推进的语言学习路径。`,
    difficulty: 3,
    stages,
    nodes,
  };
}

function fitnessTemplate(goal) {
  const stages = [
    { id: 'assess', name: '评估与习惯', goal: '了解身体状态并建立可持续节奏' },
    { id: 'base', name: '基础动作', goal: '把动作做对，先避免受伤' },
    { id: 'train', name: '训练与饮食', goal: '用计划和饮食推动身体变化' },
    { id: 'long', name: '长期坚持', goal: '把训练变成稳定生活方式' },
  ];

  const nodes = [
    skill(
      'assessment',
      '体态与基础评估',
      'assess',
      'body',
      1,
      6,
      '记录体重、围度、体态和运动基础，明确自己现在的位置和合理目标。',
      ['完成一次基础评估', '写出 3 个月合理目标'],
      ['体态 评估 教程', '健身 新手 入门'],
      [],
      '拍正面、侧面照片，记录体重和腰围作为起点。',
    ),
    skill(
      'warmup-recovery',
      '热身与恢复',
      'assess',
      'body',
      1,
      8,
      '掌握训练前动态热身和训练后拉伸，减少受伤并提高动作质量。',
      ['完成一套 8 分钟热身', '知道常见酸痛如何处理'],
      ['热身 教程', '拉伸 恢复 教程'],
      ['assessment'],
      '训练前做 5 个动态热身动作，训练后拉伸 10 分钟。',
    ),
    skill(
      'strength-basics',
      '基础力量动作',
      'base',
      'body',
      2,
      20,
      '学会深蹲、髋主导、推和拉四类基础动作，用自重或轻重量建立动作模式。',
      ['掌握四个基础动作', '能判断动作是否标准'],
      ['力量训练 入门', '深蹲 动作 教程'],
      ['warmup-recovery'],
      '用自重把四个基础动作各做 3 组，录视频自查。',
    ),
    skill(
      'cardio',
      '有氧与心肺',
      'base',
      'body',
      2,
      15,
      '根据自己的水平安排快走、慢跑或骑车，建立不伤膝的有氧基础。',
      ['完成一次 30 分钟有氧', '知道如何控制强度'],
      ['有氧 训练 教程', '慢跑 入门 教程'],
      ['assessment'],
      '用能说完整句子的强度，完成 25 分钟快走或慢跑。',
    ),
    skill(
      'nutrition',
      '饮食与热量',
      'train',
      'body',
      2,
      15,
      '理解热量、蛋白质和主食搭配，用可持续的饮食而不是极端节食支持目标。',
      ['估算一天热量', '搭出一日三餐模板'],
      ['减脂 饮食 教程', '健身 蛋白质 摄入'],
      ['strength-basics'],
      '记录 3 天饮食，找出一个最容易改的小习惯。',
    ),
    skill(
      'training-plan',
      '周期训练计划',
      'train',
      'body',
      3,
      15,
      '把力量、有氧和恢复安排进一周，形成能执行、能逐步加量的训练计划。',
      ['写出一周训练表', '知道如何渐进超负荷'],
      ['健身 计划 制定', '训练 周期 安排'],
      ['strength-basics', 'cardio'],
      '排出下周 3 次训练，每次写清动作、组数和重量。',
    ),
    skill(
      'tracking',
      '记录与复盘',
      'long',
      'body',
      2,
      8,
      '用训练日志和身体数据判断是否有效，及时调整而不是盲目坚持。',
      ['建立训练记录表', '每两周做一次复盘'],
      ['健身 记录 方法', '训练 复盘'],
      ['training-plan'],
      '连续记录两周训练和体重，然后调整一个变量。',
    ),
    skill(
      'consistency',
      '长期坚持',
      'long',
      'mind',
      3,
      10,
      '设计低门槛的保底方案，在忙碌、出差和状态差的时候也能保持最低训练量。',
      ['写出 10 分钟保底训练', '建立连续训练机制'],
      ['健身 习惯 养成', '如何 坚持 健身'],
      ['tracking'],
      '设计一个 10 分钟保底训练，并连续执行 7 天。',
    ),
  ];

  return {
    title: goal,
    summary: `从评估、动作到饮食与长期习惯，把「${goal}」拆成安全可执行的训练路径。`,
    difficulty: 2,
    stages,
    nodes,
  };
}

function contentTemplate(kind, goal) {
  const isPhoto = kind === 'photo';
  const topic = isPhoto ? '摄影' : '视频';
  const stages = [
    { id: 'sense', name: '审美与主题', goal: '先想清楚要表达什么' },
    { id: 'shoot', name: isPhoto ? '拍摄与光线' : '拍摄与制作', goal: '把画面拍清楚、拍好看' },
    { id: 'story', name: '叙事与后期', goal: '用剪辑和结构讲完整故事' },
    { id: 'publish', name: '发布与风格', goal: '让作品被看见并形成风格' },
  ];

  const nodes = [
    skill(
      'topic-audience',
      '主题与受众',
      'sense',
      'content',
      1,
      8,
      `明确${topic}内容给谁看、解决什么需求，用一句话说清每条内容的主题。`,
      ['写出内容定位', '列出 10 个选题'],
      [`${topic} 入门 教程`, `${topic} 选题 方法`],
      [],
      '用一句话写下账号定位，并列出 10 个可拍选题。',
    ),
    skill(
      'composition-light',
      '构图与光线',
      'sense',
      'content',
      1,
      15,
      '理解三分法、引导线和自然光方向，让画面主体清楚、氛围统一。',
      ['拍出主体明确的照片', '能判断光线方向'],
      ['构图 教程', '光线 摄影 教程'],
      ['topic-audience'],
      '用同一场景拍 5 张不同构图的照片并挑选最佳。',
    ),
    skill(
      isPhoto ? 'camera-basics' : 'shooting-basics',
      isPhoto ? '相机与拍摄' : '镜头与运镜',
      'shoot',
      'tool',
      2,
      18,
      isPhoto
        ? '掌握曝光三要素、对焦和白平衡，能用相机或手机稳定拍出可用素材。'
        : '掌握景别、运镜和收音，能拍出稳定、信息清楚的视频素材。',
      isPhoto
        ? ['独立控制曝光', '拍出一组可用照片']
        : ['完成一组稳定镜头', '录到清楚的人声'],
      isPhoto ? ['摄影 曝光 教程', '相机 基础 操作'] : ['运镜 教程', '视频 拍摄 入门'],
      ['composition-light'],
      isPhoto
        ? '用 M 档拍同一场景的亮、正常、暗三组照片。'
        : '拍 5 个不同景别的镜头，并检查收音。',
    ),
    skill(
      'editing',
      isPhoto ? '后期与调色' : '剪辑与后期',
      'story',
      'tool',
      2,
      20,
      isPhoto
        ? '学会基础调色、裁剪和瑕疵修复，让照片更接近你想要的氛围。'
        : '学会粗剪、节奏、字幕和基础调色，把素材变成一条完整视频。',
      isPhoto ? ['完成一组统一风格调色', '建立自己的预设'] : ['剪出 1 分钟成片', '会做字幕和转场'],
      isPhoto ? ['Lightroom 教程', '摄影 调色 教程'] : ['剪辑 入门 教程', 'Pr 剪辑 教程'],
      ['composition-light'],
      isPhoto ? '选 9 张照片做一组统一色调。' : '用 10 个镜头剪一条 1 分钟视频。',
    ),
    skill(
      'storytelling',
      '叙事结构',
      'story',
      'content',
      2,
      15,
      `用开头、展开和收束组织${topic}内容，让观众愿意看完并记住重点。`,
      ['写出一个内容脚本', '能设计开头钩子'],
      [`${topic} 叙事 教程`, '短视频 脚本 教程'],
      ['editing'],
      '为下一个作品写 30 秒脚本，先写结尾再写开头。',
    ),
    skill(
      'publishing',
      '发布与标题',
      'publish',
      'business',
      2,
      10,
      '理解平台规则、封面、标题和发布时间，让好内容获得应有的第一波曝光。',
      ['做出一张合格封面', '写出 5 个标题方案'],
      ['短视频 运营 教程', '封面 标题 设计'],
      ['storytelling'],
      '为同一作品做 3 版封面积 5 个标题，选一组发布。',
    ),
    skill(
      'analytics',
      '数据复盘',
      'publish',
      'mind',
      2,
      8,
      '看懂完播、互动和涨粉数据，区分内容问题和分发问题，持续优化。',
      ['读懂核心数据', '每次发布写一条复盘'],
      ['短视频 数据 分析', '内容 复盘 方法'],
      ['publishing'],
      '发布后 48 小时记录数据，并写下一个改进点。',
    ),
    skill(
      'personal-style',
      '个人风格',
      'publish',
      'content',
      3,
      12,
      `从选题、画面和表达中提炼稳定的个人辨识度，而不是追着每个热点跑。`,
      ['总结 3 个风格关键词', '形成稳定更新节奏'],
      [`${topic} 风格 养成`, '个人 IP 打造'],
      ['analytics'],
      '回看最近 10 条作品，写下别人一眼能认出你的 3 个特征。',
    ),
  ];

  return {
    title: goal,
    summary: `从选题、拍摄到后期和发布，把「${goal}」拆成能持续产出作品的创作路径。`,
    difficulty: 3,
    stages,
    nodes,
  };
}

function businessTemplate(goal) {
  const stages = [
    { id: 'validate', name: '需求与验证', goal: '先确认有人愿意为它买单' },
    { id: 'grow', name: '产品与流量', goal: '做出最小产品并获得第一批用户' },
    { id: 'money', name: '变现与运营', goal: '把价值变成稳定收入' },
    { id: 'review', name: '复盘与长期', goal: '用数据迭代，建立长期品牌' },
  ];

  const nodes = [
    skill(
      'user-problem',
      '用户与痛点',
      'validate',
      'business',
      1,
      10,
      '找到一群具体的人和一个足够痛的问题，避免从“我觉得不错”开始做产品。',
      ['写出目标用户画像', '找到 10 条真实痛点'],
      ['用户 需求 分析', '副业 选题 方法'],
      [],
      '访谈 5 个目标用户，记录他们最近一次为解决这个问题花了多少钱。',
    ),
    skill(
      'competition',
      '竞品与差异',
      'validate',
      'business',
      1,
      8,
      '研究用户现在怎么解决问题，找到你可以做得更小、更快或更便宜的位置。',
      ['整理 3 个竞品', '写出差异化一句话'],
      ['竞品 分析 教程', '商业 定位 方法'],
      ['user-problem'],
      '用一张表对比 3 个竞品的价格、用户和缺点。',
    ),
    skill(
      'mvp',
      '最小可行产品',
      'grow',
      'business',
      2,
      25,
      '用最小成本做出可以交付的第一版，先验证需求，再补功能和包装。',
      ['交付一个最小版本', '获得 3 个真实用户'],
      ['MVP 验证 方法', '副业 产品 起步'],
      ['competition'],
      '用最轻的方式交付一次服务，记录用户反馈。',
    ),
    skill(
      'acquisition',
      '内容获客',
      'grow',
      'content',
      2,
      20,
      '选择一个目标用户聚集的渠道，用持续内容建立信任并带来咨询。',
      ['确定一个主渠道', '发布 10 条获客内容'],
      ['自媒体 获客 教程', '内容 营销 入门'],
      ['mvp'],
      '围绕用户痛点写 10 个选题，并发布前 3 条。',
    ),
    skill(
      'sales',
      '销售与转化',
      'money',
      'business',
      2,
      15,
      '把产品说清楚、处理常见异议，并设计一个让用户容易下单的流程。',
      ['写出一页销售页', '完成 3 次真实成交'],
      ['销售 转化 教程', '副业 成交 方法'],
      ['acquisition'],
      '找 10 个潜在用户，发一次清晰的产品介绍。',
    ),
    skill(
      'pricing-cost',
      '定价与成本',
      'money',
      'business',
      2,
      10,
      '算清时间、交付和获客成本，定出既能成交又能持续的价格。',
      ['算出单次交付成本', '制定三档价格'],
      ['定价 策略 教程', '自由职业 报价'],
      ['mvp'],
      '列出交付一单需要的所有时间，再算最低报价。',
    ),
    skill(
      'data-review',
      '数据与复盘',
      'review',
      'mind',
      2,
      10,
      '只看少数关键指标，判断问题在获客、转化还是交付，并做下一轮调整。',
      ['建立一张数据表', '每周做一次复盘'],
      ['商业 数据分析', '复盘 方法 副业'],
      ['sales', 'pricing-cost'],
      '记录一周的曝光、咨询和成交，找出最大瓶颈。',
    ),
    skill(
      'long-term-brand',
      '长期品牌',
      'review',
      'business',
      3,
      12,
      '把一次次成交沉淀成案例、口碑和稳定风格，让后续获客越来越轻松。',
      ['整理 3 个案例', '形成稳定内容栏目'],
      ['个人品牌 打造', '案例 包装 方法'],
      ['data-review'],
      '把一个真实案例写成可公开的故事。',
    ),
  ];

  return {
    title: goal,
    summary: `从需求验证、最小产品到获客与变现，把「${goal}」拆成可以逐步验证的商业路径。`,
    difficulty: 3,
    stages,
    nodes,
  };
}

function genericTemplate(goal) {
  const topic = shorten(goal, 14);
  const stages = [
    { id: 'map', name: '认知地图', goal: '搞清楚这个领域到底在做什么' },
    { id: 'base', name: '基础能力', goal: '掌握最常用的概念与工具' },
    { id: 'core', name: '核心训练', goal: '用刻意练习跨过关键门槛' },
    { id: 'real', name: '真实产出', goal: '做出一个能拿得出手的成果' },
  ];

  const nodes = [
    skill(
      'goal-research',
      '目标与样本研究',
      'map',
      'mind',
      1,
      6,
      `把「${goal}」拆成可验证的小目标，并找到 3 个已经做到的人作为参考样本。`,
      ['写出一句话目标', '找到 3 个可参考样本'],
      [`${topic} 经验`, `${topic} 入门`],
      [],
      '找 3 个做到这件事的人，记录他们前 30 天做了什么。',
    ),
    skill(
      'concepts',
      '基础概念',
      'base',
      'mind',
      1,
      10,
      `建立关于「${topic}」的最小知识地图，分清必须学和可以暂缓的内容。`,
      ['用自己的话解释核心概念', '列出主题清单'],
      [`${topic} 基础`, `${topic} 教程`],
      ['goal-research'],
      '用 20 个关键词画出这个主题的知识地图。',
    ),
    skill(
      'tools',
      '工具与环境',
      'base',
      'tool',
      2,
      8,
      '装好并跑通最基础的工具链，让练习不再被环境问题打断。',
      ['完成一次完整配置', '能排查常见错误'],
      [`${topic} 工具`, `${topic} 新手 教程`],
      ['concepts'],
      '跟着一份教程装好工具，完成一次最小可运行示例。',
    ),
    skill(
      'daily-practice',
      '每日最小练习',
      'base',
      'mind',
      2,
      20,
      '把学习拆成每天 30 分钟、可完成、可打卡的最小动作，先建立稳定节奏。',
      ['连续 7 天完成练习', '找到最佳练习时段'],
      [`${topic} 练习`, '每日练习 方法'],
      ['concepts'],
      '设计一个 30 分钟练习，连续做 7 天。',
    ),
    skill(
      'core-method',
      '核心方法',
      'core',
      'other',
      3,
      30,
      `掌握「${topic}」最关键的 1–2 个方法，并知道什么时候该用、什么时候不该用。`,
      ['独立完成一次核心流程', '能说明方法边界'],
      [`${topic} 方法`, `${topic} 实战 教程`],
      ['daily-practice'],
      '把一个核心方法拆成 5 步，逐步复现一次。',
    ),
    skill(
      'deliberate-practice',
      '刻意练习',
      'core',
      'mind',
      3,
      25,
      '针对最薄弱的环节设计重复练习，并设置可量化的通过标准。',
      ['写出弱点清单', '完成一轮专项训练'],
      ['刻意练习 方法', '技能 训练 计划'],
      ['core-method'],
      '挑一个最弱环节，做 3 次只练这一点的专项练习。',
    ),
    skill(
      'feedback',
      '反馈与复盘',
      'core',
      'mind',
      2,
      10,
      '建立获取外部反馈的渠道，把每次卡点变成下一轮改进项。',
      ['完成一次他人评审', '写出一份复盘清单'],
      ['复盘 方法', '如何 获得 反馈'],
      ['core-method'],
      '把最近的练习发给一个人，请他挑出最明显的问题。',
    ),
    skill(
      'small-project',
      '小项目实战',
      'real',
      'tool',
      3,
      30,
      '用一个范围受限、能在两周内完成的小项目，把学到的技能串起来。',
      ['独立交付一个项目', '记录完整过程'],
      [`${topic} 项目`, `${topic} 实战 案例`],
      ['deliberate-practice', 'feedback'],
      '定一个两周内能完成的小项目，先写验收标准。',
    ),
    skill(
      'showcase',
      '作品展示',
      'real',
      'content',
      3,
      15,
      '把项目整理成可以展示的成果，说明问题、过程、结果和学到的经验。',
      ['完成一份作品说明', '公开发布一次成果'],
      ['作品集 制作', '项目 复盘 展示'],
      ['small-project'],
      '为项目写 300 字介绍，并公开发布。',
    ),
  ];

  return {
    title: goal,
    summary: `先拆目标，再练基础和核心方法，最后用一个真实项目把「${goal}」变成可验证的成果。`,
    difficulty: 3,
    stages,
    nodes,
  };
}

function gitGithubTemplate(goal) {
  const stages = [
    { id: 'git-local', name: '本地版本基石', goal: '掌握工作区、暂存区与提交历史' },
    { id: 'git-remote', name: 'GitHub 远程与协作', goal: '打通同步、分支与 Pull Request 流程' },
    { id: 'git-team', name: '冲突解决与大文件管理', goal: '应对多人协作冲突与二进制资源托管' },
    { id: 'git-release', name: '项目协同与自动发布', goal: '用 Issues、Actions 与 Release 交付版本' },
  ];

  const nodes = [
    skill(
      'git-init-commit',
      '工作区与提交历史',
      'git-local',
      'tool',
      1,
      4,
      '理解工作区、暂存区与本地仓库流转，熟练使用 init、status、add、commit 与 log。',
      ['独立完成一次规范提交', '能查看任意历史提交改动'],
      ['Git 零基础 教程', 'Git 工作区 暂存区'],
      [],
      '新建本地文件夹执行 git init，修改文件并完成 3 次有意义的提交。',
    ),
    skill(
      'git-ignore-undo',
      '.gitignore 与版本回退',
      'git-local',
      'tool',
      1,
      5,
      '学会配置 .gitignore 过滤缓存与临时文件，掌握 restore、reset 与 revert 安全撤回改动。',
      ['为项目配好 .gitignore', '区分 reset 与 revert 的使用场景'],
      ['gitignore 配置 教程', 'Git 版本回退 reset revert'],
      ['git-init-commit'],
      '把临时日志文件加入 .gitignore，并练习用 git revert 安全回退一次提交。',
    ),
    skill(
      'github-ssh-sync',
      'SSH 密钥与远程同步',
      'git-remote',
      'tool',
      2,
      4,
      '配置 SSH Key 或凭证管理器，掌握 clone、remote、push、pull 与 fetch 双向同步。',
      ['免密推送代码到 GitHub', '理解 fetch 与 pull 的区别'],
      ['GitHub SSH 配置 教程', 'Git 远程仓库 push pull'],
      ['git-init-commit'],
      '在 GitHub 新建测试仓库，用 git remote 绑定并推送本地提交。',
    ),
    skill(
      'branch-pr-flow',
      '分支策略与 Pull Request',
      'git-remote',
      'code',
      2,
      8,
      '用 feature 分支并行开发，发起 Pull Request 做代码评审，保持 main 分支始终可运行。',
      ['规范创建并合并特性分支', '完成一次 PR 创建与 Code Review'],
      ['Git 分支 管理 教程', 'GitHub Pull Request 协作'],
      ['github-ssh-sync'],
      '从 main 切出 feat/demo 分支改一行代码，推送后在 GitHub 发起并合并 PR。',
    ),
    skill(
      'merge-conflict',
      '合并冲突与变基整理',
      'git-team',
      'code',
      3,
      8,
      '读懂冲突标记，借助编辑器三方合并工具快速解决代码冲突，理解 merge 与 rebase 差异。',
      ['独立定位并解决合并冲突', '用 rebase 保持提交历史清晰'],
      ['Git 合并冲突 解决 教程', 'Git rebase 变基 教程'],
      ['branch-pr-flow'],
      '在两个分支故意修改同一行，制造一次冲突并手动解决后成功合并。',
    ),
    skill(
      'git-lfs-assets',
      'Git LFS 大文件与资产托管',
      'git-team',
      'tool',
      3,
      6,
      '用 Git LFS 管理贴图、音频、模型等大体积二进制资源，避免仓库膨胀卡顿。',
      ['配置 Git LFS 追踪大文件后缀', '规范协作中的资产锁定与同步'],
      ['Git LFS 教程', '游戏开发 Git 大文件 管理'],
      ['git-ignore-undo', 'branch-pr-flow'],
      '安装 git-lfs 并练习追踪 *.png 或 *.wav 文件后推送到测试仓库。',
    ),
    skill(
      'issues-projects',
      'Issues 与团队看板协同',
      'git-release',
      'business',
      3,
      5,
      '用 Issues 拆分任务与 Bug，用 Labels、Milestones 和 GitHub Projects 追踪多人进度。',
      ['用 PR 关联并自动关闭 Issue', '搭建一张团队迭代看板'],
      ['GitHub Issues Projects 协作', 'GitHub 团队 协作 流程'],
      ['branch-pr-flow'],
      '新建 3 个带标签的 Issue，并在一次 PR 描述里写 Closes #1 体验自动联动。',
    ),
    skill(
      'actions-release',
      'Tag 发版与 Actions 自动化',
      'git-release',
      'code',
      4,
      8,
      '使用语义化 Tag 发布 Release 版本，配置 GitHub Actions 自动跑测试或构建安装包。',
      ['发布一个带说明的 GitHub Release', '写出一个最小 CI 自动检查流程'],
      ['GitHub Actions 入门 教程', 'Git Tag Release 发布'],
      ['merge-conflict'],
      '给当前仓库打一个 v0.1.0 标签并创建一个正式 Release。',
    ),
  ];

  return {
    title: goal,
    summary: `从本地提交、分支 PR 到大文件托管与发版，系统掌握「${goal}」团队协作全流程。`,
    difficulty: 3,
    stages,
    nodes,
  };
}

const LANGUAGE_NAMES = ['日语', '英语', '韩语', '法语', '德语', '西班牙语'];

function detectLanguage(goal) {
  return LANGUAGE_NAMES.find((name) => goal.includes(name)) || '外语';
}

function detectProgrammingTopic(goal) {
  if (/前端|web|react|vue|html|css|javascript|typescript/i.test(goal)) return '前端';
  if (/后端|java|服务端|数据库|node|golang|go语言/i.test(goal)) return '后端';
  if (/人工智能|机器学习|深度学习|大模型|算法|ai\b/i.test(goal)) return 'AI';
  return '编程';
}

export function createLocalTree(goal) {
  const text = String(goal || '').trim();
  const topic = shorten(text, 14);

  if (/git\b|github|gitlab|版本控制|仓库操作/i.test(text)) {
    return finalize(gitGithubTemplate(text), text);
  }
  if (/游戏开发|独立游戏|unity|unreal|godot|游戏策划|做游戏|gamedev/i.test(text)) {
    const tree = JSON.parse(JSON.stringify(EXAMPLE_TREE));
    tree.summary = `从验证想法到发布第一款小游戏，把「${text}」拆成可以依次点亮的阶段。`;
    return finalize(tree, text);
  }
  if (/插画|绘画|画画|油画|板绘|原画|素描|水彩|彩铅|国画|梵高/i.test(text)) {
    return finalize(illustrationTemplate(text), text);
  }
  if (/设计|ui|ux|交互|视觉|平面/i.test(text)) {
    return finalize(designTemplate(text), text);
  }
  if (/摄影|拍照|相机|人像|视频|剪辑|拍摄|vlog|短视频/i.test(text)) {
    return finalize(contentTemplate(/摄影|拍照|相机|人像/i.test(text) ? 'photo' : 'video', text), text);
  }
  if (/健身|减脂|增肌|跑步|瑜伽|体态|塑形|运动/i.test(text)) {
    return finalize(fitnessTemplate(text), text);
  }
  if (/日语|英语|韩语|法语|德语|西班牙语|语言|口语|雅思|托福|n[12]\b|四六级/i.test(text)) {
    return finalize(languageTemplate(detectLanguage(text), text), text);
  }
  if (/创业|副业|电商|运营|营销|商业|产品经理|接单|变现/i.test(text)) {
    return finalize(businessTemplate(text), text);
  }
  if (/编程|前端|后端|开发|程序员|软件|代码|python|java|rust|golang|typescript|javascript|react|vue|ai\b|人工智能|机器学习/i.test(text)) {
    return finalize(programmingTemplate(detectProgrammingTopic(text), text), text);
  }

  return finalize(genericTemplate(text), text);
}
