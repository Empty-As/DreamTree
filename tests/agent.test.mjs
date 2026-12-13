import test from 'node:test';
import assert from 'node:assert/strict';
import { EventEmitter } from 'node:events';
import { Readable } from 'node:stream';
import {
  discoverSkillResources,
  extractJson,
  generateInspirations,
  isSafePublicHttpsUrl,
  runSkillTreeAgent,
  validateAndOrderTree,
} from '../server/agent.mjs';
import {
  applyStyleSkill,
  DEFAULT_STYLE_SKILL,
  resolveStyleSkill,
} from '../server/agent-skills.mjs';
import { createApp } from '../server/app.mjs';

const mockAgentConfig = {
  apiKey: 'sk-test-agent',
  baseUrl: 'https://mock-agent.local/v1',
  model: 'mock-reasoner',
  aiEnabled: true,
  aiTimeoutMs: 5_000,
};

function chatResponse(jsonObject) {
  return new Response(
    JSON.stringify({
      choices: [{ message: { content: JSON.stringify(jsonObject) } }],
    }),
    { status: 200, headers: { 'Content-Type': 'application/json' } },
  );
}

test('isSafePublicHttpsUrl 只允许合法公网 HTTPS 链接', () => {
  assert.equal(isSafePublicHttpsUrl('https://doc.rust-lang.org/book/'), true);
  assert.equal(isSafePublicHttpsUrl('http://doc.rust-lang.org/book/'), false);
  assert.equal(isSafePublicHttpsUrl('javascript:alert(1)'), false);
  assert.equal(isSafePublicHttpsUrl('https://localhost:3000/test'), false);
  assert.equal(isSafePublicHttpsUrl('https://127.0.0.1/admin'), false);
  assert.equal(isSafePublicHttpsUrl('https://example.com/fake'), false);
});

test('validateAndOrderTree 严格按基础到进阶拓扑排序并清理环路与不安全链接', () => {
  const rawTree = {
    title: 'Rust 并发编程',
    summary: '从所有权基础到异步并发实战',
    difficulty: 4,
    stages: [
      { id: 'foundation', name: '基础语法与内存模型', tier: 'foundation', goal: '掌握所有权与借用' },
      { id: 'core', name: '并发原语与消息传递', tier: 'core', goal: '掌握线程、Channel 与锁' },
      { id: 'advanced', name: '异步与高并发实战', tier: 'advanced', goal: '使用 Tokio 构建高并发服务' },
    ],
    nodes: [
      // 故意把依赖 ownership 的 borrowing 放在前面，验证拓扑排序能自动纠正顺序
      {
        id: 'borrowing',
        name: '借用与生命周期',
        stageId: 'foundation',
        category: 'code',
        level: 2,
        hours: 12,
        description: '理解可变借用、不可变借用与生命周期标注',
        outcomes: ['解决常见借用检查器报错'],
        starter: '用引用重写一个字符串切片函数',
        prerequisites: ['ownership', 'tokio-runtime'], // tokio-runtime 在后面，应被剔除
        keywords: ['Rust 生命周期 教程'],
        recommendedResources: [
          {
            title: 'Rust 官方手册',
            platform: 'Official Docs',
            type: '官方文档',
            url: 'https://doc.rust-lang.org/book/',
            searchQuery: 'Rust ownership borrowing',
            reason: '权威系统讲解借用规则',
          },
          {
            title: '非法示例链接',
            platform: 'B站',
            type: '视频课程',
            url: 'https://example.com/bad',
            searchQuery: 'Rust 借用 生命周期 教程',
            reason: '应自动降级为 B 站搜索链接',
          },
        ],
      },
      {
        id: 'ownership',
        name: '所有权基础',
        stageId: 'foundation',
        category: 'code',
        level: 1,
        hours: 10,
        description: '掌握栈与堆、移动语义与 Drop 机制',
        outcomes: ['解释 Rust 移动语义'],
        starter: '写出 3 个触发所有权转移的小例子',
        prerequisites: ['borrowing'], // 环路依赖，应被打破
        keywords: ['Rust 所有权 教程'],
      },
      {
        id: 'threads-channel',
        name: '线程与 Channel',
        stageId: 'core',
        category: 'code',
        level: 3,
        hours: 14,
        description: '使用 std::thread 与 mpsc 进行安全多线程通信',
        outcomes: ['构建多线程任务管道'],
        starter: '用 mpsc 实现生产者消费者示例',
        prerequisites: ['borrowing'],
        keywords: ['Rust 多线程 教程'],
      },
      {
        id: 'tokio-runtime',
        name: 'Tokio 异步并发',
        stageId: 'advanced',
        category: 'code',
        level: 5,
        hours: 20,
        description: '深入理解 Future、async/await 与 Tokio 运行时调度',
        outcomes: ['编写异步 TCP 并发服务'],
        starter: '用 Tokio 实现一个并发 Echo 服务器',
        prerequisites: ['threads-channel'],
        keywords: ['Rust Tokio 实战'],
      },
    ],
  };

  const tree = validateAndOrderTree(rawTree, 'Rust 并发编程');
  const ids = tree.nodes.map((n) => n.id);

  assert.deepEqual(ids, ['ownership', 'borrowing', 'threads-channel', 'tokio-runtime']);
  assert.deepEqual(
    tree.nodes.map((n) => n.order),
    [1, 2, 3, 4],
  );
  // 验证无指向后置节点的先修依赖
  const borrowingNode = tree.nodes.find((n) => n.id === 'borrowing');
  assert.deepEqual(borrowingNode.prerequisites, ['ownership']);
  // 验证不安全/占位 URL 已降级为安全搜索链接
  assert.equal(borrowingNode.recommendedResources[0].url, 'https://doc.rust-lang.org/book/');
  assert.equal(borrowingNode.recommendedResources[0].linkKind, 'direct');
  assert.ok(borrowingNode.recommendedResources[1].url.startsWith('https://search.bilibili.com/'));
  assert.equal(borrowingNode.recommendedResources[1].linkKind, 'search');
  assert.equal(tree.totalHours, 56);
});

test('runSkillTreeAgent 按多步流程分析并拆解技能树', async (t) => {
  const originalFetch = globalThis.fetch;
  let callIndex = 0;

  globalThis.fetch = async () => {
    callIndex += 1;
    if (callIndex === 1) {
      return chatResponse({
        domain: '精品咖啡冲煮',
        language: 'zh',
        difficulty: 2,
        targetOutcome: '独立稳定冲出一杯风味清晰的手冲咖啡',
        approach: '先建立研磨与水温控制基础，再学习注水手法与风味校准。',
        keyPillars: ['豆种与烘焙度', '研磨度与粉水比', '注水与萃取', '杯测与风味调整'],
        stageOutline: [
          { id: 'foundation', name: '器具与基础概念', tier: 'foundation', goal: '配齐器具并理解核心变量' },
          { id: 'core', name: '萃取控制与注水手法', tier: 'core', goal: '掌握稳定萃取与三段式注水' },
          { id: 'advanced', name: '风味校准与实战配方', tier: 'advanced', goal: '针对不同产区豆定制冲煮方案' },
        ],
      });
    }
    return chatResponse({
      title: '手冲咖啡系统学习',
      summary: '从器具与研磨基础到萃取控制与风味校准的完整手冲路径。',
      difficulty: 2,
      stages: [
        { id: 'foundation', name: '器具与基础概念', tier: 'foundation', goal: '配齐器具并理解核心变量' },
        { id: 'core', name: '萃取控制与注水手法', tier: 'core', goal: '掌握稳定萃取与三段式注水' },
        { id: 'advanced', name: '风味校准与实战配方', tier: 'advanced', goal: '针对不同产区豆定制冲煮方案' },
      ],
      nodes: [
        {
          id: 'gear-beans',
          name: '手冲器具与咖啡豆认知',
          stageId: 'foundation',
          category: 'tool',
          level: 1,
          hours: 4,
          description: '认识 V60 滤杯、手冲壶、磨豆机与浅中深烘焙差异',
          outcomes: ['能看懂豆袋信息并选配基础器具'],
          starter: '对比两款不同烘焙度的豆子风味描述',
          prerequisites: [],
          keywords: ['手冲咖啡 入门 器具'],
        },
        {
          id: 'grind-ratio',
          name: '研磨度与粉水比控制',
          stageId: 'foundation',
          category: 'other',
          level: 2,
          hours: 6,
          description: '掌握 1:15 黄金粉水比、水温与研磨粗细对萃取的影响',
          outcomes: ['能记录并复现稳定的冲煮参数'],
          starter: '用同一款豆子测试 1:15 和 1:16 的口感差异',
          prerequisites: ['gear-beans'],
          keywords: ['手冲咖啡 粉水比 研磨度'],
        },
        {
          id: 'pouring-technique',
          name: '闷蒸与分段注水手法',
          stageId: 'core',
          category: 'body',
          level: 3,
          hours: 10,
          description: '练习细水流绕圈注水、闷蒸排气与三段式萃取节奏',
          outcomes: ['能稳定控制总萃取时间在 2 分钟左右'],
          starter: '用水壶在电子秤上练习恒定 4g/s 水流控制',
          prerequisites: ['grind-ratio'],
          keywords: ['手冲咖啡 三段式 注水 教程'],
        },
        {
          id: 'flavor-calibration',
          name: '风味诊断与配方定制',
          stageId: 'advanced',
          category: 'mind',
          level: 4,
          hours: 12,
          description: '根据过萃苦涩或萃取不足酸涩调整研磨度、水温与注水策略',
          outcomes: ['能针对水洗与日晒豆调整专属配方'],
          starter: '记录 5 次冲煮日志并标注酸甜苦平衡调整方案',
          prerequisites: ['pouring-technique'],
          keywords: ['手冲咖啡 萃取 风味 调整'],
        },
      ],
    });
  };
  t.after(() => {
    globalThis.fetch = originalFetch;
  });

  const steps = [];
  const { tree, analysis } = await runSkillTreeAgent('学习手冲咖啡', mockAgentConfig, {
    onStep: (step) => steps.push(step),
  });

  assert.equal(callIndex, 2);
  assert.equal(analysis.domain, '精品咖啡冲煮');
  assert.equal(tree.stages.length, 3);
  assert.equal(tree.nodes.length, 4);
  assert.equal(tree.nodes[0].tier, 'foundation');
  assert.equal(tree.nodes[3].tier, 'advanced');
  assert.ok(steps.some((s) => s.id === 'analyze' && s.status === 'done'));
  assert.ok(steps.some((s) => s.id === 'decompose' && s.status === 'done'));
  assert.ok(steps.some((s) => s.id === 'validate' && s.status === 'done'));
});

test('discoverSkillResources 校验直达链接并自动把 404 死链降级为平台搜索链接', async (t) => {
  const originalFetch = globalThis.fetch;

  globalThis.fetch = async (url) => {
    const urlStr = String(url);
    if (urlStr.includes('/chat/completions')) {
      return chatResponse({
        studyGuide: '先通读官方文档中的响应式核心章节，再动手完成一个带筛选功能的列表组件。',
        keyConcepts: ['JSX', 'useState', '单向数据流'],
        links: [
          {
            title: 'React 官方快速上手',
            platform: 'Official Docs',
            type: '官方文档',
            url: 'https://react.dev/learn',
            searchQuery: 'React official learn',
            reason: '最权威的新版 React 交互式入门文档',
          },
          {
            title: '已失效的深度路径',
            platform: 'GitHub',
            type: '开源项目',
            url: 'https://github.com/nonexistent/dead-404-repo',
            searchQuery: 'react beginner projects',
            reason: '通过开源项目巩固组件化开发',
          },
        ],
      });
    }
    if (urlStr === 'https://react.dev/learn') {
      return new Response('', { status: 200 });
    }
    if (urlStr.includes('dead-404-repo')) {
      return new Response('Not Found', { status: 404 });
    }
    return new Response('', { status: 404 });
  };
  t.after(() => {
    globalThis.fetch = originalFetch;
  });

  const result = await discoverSkillResources({
    goal: '零基础学 React',
    node: {
      name: 'React 组件与状态',
      category: 'code',
      level: 2,
      description: '掌握函数组件与 useState 状态管理',
      outcomes: ['独立开发交互组件'],
      keywords: ['React 入门 教程'],
    },
    stage: { name: '核心能力', tier: 'core' },
    agentConfig: mockAgentConfig,
    verifyUrls: true,
  });

  assert.equal(result.links.length, 2);
  assert.equal(result.links[0].url, 'https://react.dev/learn');
  assert.equal(result.links[0].verified, true);
  assert.equal(result.links[0].linkKind, 'direct');
  // 404 链接应自动降级为 GitHub 搜索页
  assert.ok(result.links[1].url.startsWith('https://github.com/search?'));
  assert.equal(result.links[1].linkKind, 'search');
  assert.equal(result.links[1].verified, false);
  assert.deepEqual(result.keyConcepts, ['JSX', 'useState', '单向数据流']);
});

function invokeApp(app, { method = 'GET', url = '/', headers = {}, body } = {}) {
  return new Promise((resolve, reject) => {
    const rawBody = body === undefined ? null : Buffer.from(JSON.stringify(body), 'utf8');
    const req = Readable.from(rawBody ? [rawBody] : []);
    req.method = method;
    req.url = url;
    req.headers = {
      ...Object.fromEntries(
        Object.entries(headers).map(([k, v]) => [k.toLowerCase(), v]),
      ),
      ...(rawBody
        ? {
            'content-type': 'application/json',
            'content-length': String(rawBody.length),
          }
        : {}),
    };
    req.connection = { remoteAddress: '127.0.0.1' };
    req.socket = req.connection;

    const res = new EventEmitter();
    const responseHeaders = {};
    const chunks = [];
    res.statusCode = 200;
    res.writableEnded = false;
    res.headersSent = false;
    res.setHeader = (name, value) => {
      responseHeaders[String(name).toLowerCase()] = value;
    };
    res.getHeader = (name) => responseHeaders[String(name).toLowerCase()];
    res.removeHeader = (name) => {
      delete responseHeaders[String(name).toLowerCase()];
    };
    res.flushHeaders = () => {
      res.headersSent = true;
      // 模拟 Node.js 16+ 真实行为：POST 请求体读完后进入路由处理器时 req 已触发 close 事件
      req.emit('close');
    };
    res.write = (chunk) => {
      res.headersSent = true;
      chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(String(chunk), 'utf8'));
      return true;
    };
    res.end = (chunk) => {
      if (chunk !== undefined) res.write(chunk);
      res.writableEnded = true;
      res.emit('finish');
      resolve({
        status: res.statusCode,
        headers: responseHeaders,
        text: Buffer.concat(chunks).toString('utf8'),
      });
    };

    app.handle(req, res, reject);
  });
}

test('Express API /api/health、/api/generate/stream 与 /api/skill-resources 正常工作', async () => {
  const { app } = createApp({
    config: {
      apiKey: '',
      aiEnabled: false,
      baseUrl: 'https://api.deepseek.com',
      model: 'deepseek-chat',
      aiTimeoutMs: 5_000,
    },
    logger: { warn: () => {}, error: () => {}, log: () => {} },
  });

  // 1. 默认本地健康检查
  const healthRes = await invokeApp(app, { url: '/api/health' });
  const health = JSON.parse(healthRes.text);
  assert.equal(healthRes.status, 200);
  assert.equal(health.ok, true);
  assert.equal(health.mode, 'local');
  assert.equal(health.aiEnabled, false);

  // 2. 通过请求头覆盖自定义 Agent 配置时，健康检查返回 agent 模式
  const customHealthRes = await invokeApp(app, {
    url: '/api/health',
    headers: {
      'x-agent-base-url': 'https://api.openai.com/v1',
      'x-agent-model': 'gpt-4o-mini',
      'x-agent-api-key': 'sk-client-override',
    },
  });
  const customHealth = JSON.parse(customHealthRes.text);
  assert.equal(customHealth.mode, 'agent');
  assert.equal(customHealth.model, 'gpt-4o-mini');
  assert.equal(customHealth.configSource, 'client');

  // 3. SSE /api/generate/stream 返回 step 和 result 事件
  const streamRes = await invokeApp(app, {
    method: 'POST',
    url: '/api/generate/stream',
    body: { goal: '零基础转行做前端' },
  });
  assert.equal(streamRes.status, 200);
  assert.ok(streamRes.text.includes('event: step'));
  assert.ok(streamRes.text.includes('event: result'));
  assert.ok(streamRes.text.includes('"tier":"foundation"'));

  // 4. 未配置模型时 /api/skill-resources 返回优雅降级提示
  const resAgent = await invokeApp(app, {
    method: 'POST',
    url: '/api/skill-resources',
    body: {
      goal: '零基础转行做前端',
      node: { name: '语言基础', keywords: ['JavaScript 入门'] },
    },
  });
  const resPayload = JSON.parse(resAgent.text);
  assert.equal(resPayload.ok, false);
  assert.equal(resPayload.code, 'AGENT_NOT_CONFIGURED');

  // 5. 默认自动装配 caveman-bluf 插件，并支持通过 x-agent-style 切换档位
  assert.equal(health.styleSkill, DEFAULT_STYLE_SKILL);
  assert.equal(health.styleSkillBadge, 'Caveman 结论优先');
  const ultraHealthRes = await invokeApp(app, {
    url: '/api/health',
    headers: { 'x-agent-style': 'caveman-ultra' },
  });
  const ultraHealth = JSON.parse(ultraHealthRes.text);
  assert.equal(ultraHealth.styleSkill, 'caveman-ultra');
  assert.equal(ultraHealth.styleSkillBadge, 'Caveman 极限精简');
});

test('Caveman 结论优先风格插件默认自动注入到 Agent 系统提示词并支持多档位切换', async (t) => {
  assert.equal(resolveStyleSkill().id, 'caveman-bluf');
  assert.ok(applyStyleSkill('BASE').includes('Caveman Conclusion-First'));
  assert.ok(applyStyleSkill('BASE', 'caveman-ultra').includes('Ultra-Terse'));
  assert.ok(applyStyleSkill('BASE', 'bluf-human').includes('Conclusion-First Natural Voice'));
  assert.equal(applyStyleSkill('BASE', 'standard'), 'BASE');

  const originalFetch = globalThis.fetch;
  const capturedSystemPrompts = [];
  let stepCount = 0;

  globalThis.fetch = async (_url, init) => {
    const body = JSON.parse(init.body);
    capturedSystemPrompts.push(body.messages[0].content);
    stepCount += 1;
    if (stepCount === 1) {
      return chatResponse({
        domain: 'Git 版本控制',
        language: 'zh',
        difficulty: 2,
        targetOutcome: '独立用分支和 PR 协作开发',
        approach: '先练提交与回退，再练分支合并与冲突解决。',
        keyPillars: ['本地提交', '分支管理', '远程协作'],
        stageOutline: [
          { id: 'f', name: '基础操作', tier: 'foundation', goal: '掌握提交与回退' },
          { id: 'a', name: '协作进阶', tier: 'advanced', goal: '解决冲突与规范工作流' },
        ],
      });
    }
    return chatResponse({
      title: 'Git 实战',
      summary: '从提交到协作的 Git 核心路径。',
      difficulty: 2,
      stages: [
        { id: 'f', name: '基础操作', tier: 'foundation', goal: '掌握提交与回退' },
        { id: 'a', name: '协作进阶', tier: 'advanced', goal: '解决冲突与规范工作流' },
      ],
      nodes: [
        { id: 'n1', name: '仓库与提交', stageId: 'f', category: 'tool', level: 1, hours: 3, description: '初始化与提交', outcomes: ['完成提交'], starter: '新建仓库提交一次', prerequisites: [], keywords: ['Git 入门'] },
        { id: 'n2', name: '历史与回退', stageId: 'f', category: 'tool', level: 1, hours: 3, description: 'log 与 reset', outcomes: ['安全回退'], starter: '练习回退一次提交', prerequisites: ['n1'], keywords: ['Git reset'] },
        { id: 'n3', name: '分支与合并', stageId: 'a', category: 'tool', level: 3, hours: 5, description: 'branch 与 merge', outcomes: ['合并分支'], starter: '开分支修改并合并', prerequisites: ['n2'], keywords: ['Git 分支'] },
        { id: 'n4', name: '冲突与变基', stageId: 'a', category: 'tool', level: 4, hours: 6, description: '解冲突与 rebase', outcomes: ['解决合并冲突'], starter: '制造并解决一次冲突', prerequisites: ['n3'], keywords: ['Git rebase'] },
      ],
    });
  };
  t.after(() => {
    globalThis.fetch = originalFetch;
  });

  await runSkillTreeAgent('学 Git', mockAgentConfig);
  assert.equal(capturedSystemPrompts.length, 2);
  assert.ok(capturedSystemPrompts.every((p) => p.includes('Caveman Conclusion-First')));
});

test('学习动机注入 Agent 分析与拆解，且 generateInspirations 推送关联好作品并过滤死链', async (t) => {
  const originalFetch = globalThis.fetch;
  const userPrompts = [];

  globalThis.fetch = async (url, init) => {
    const urlStr = String(url);
    if (urlStr.includes('/chat/completions')) {
      const body = JSON.parse(init.body);
      userPrompts.push(body.messages[1].content);
      if (userPrompts.length === 1) {
        return chatResponse({
          items: [
            {
              kind: 'masterpiece',
              title: '《星月夜》：旋涡厚涂与蓝黄情绪碰撞',
              creator: '文森特·梵高 · 1889',
              message: '短促旋转的厚涂笔触让夜空像水流一样涌动，互补色把寂静画成了炽热情感。',
              takeaway: '点亮「厚涂肌理」云朵，就能练出这种笔触张力。',
              platform: 'B站',
              exploreLabel: '看《星月夜》赏析',
              url: 'https://museum.example-dead.org/404',
              searchQuery: '梵高 星月夜 油画 赏析',
            },
          ],
        });
      }
    }
    return new Response('Not Found', { status: 404 });
  };
  t.after(() => {
    globalThis.fetch = originalFetch;
  });

  const items = await generateInspirations({
    goal: '学油画',
    motivation: '看了梵高的《星月夜》深受震撼',
    completedCount: 1,
    totalCount: 10,
    nextSkill: '厚涂肌理与笔触',
    agentConfig: mockAgentConfig,
    verifyUrls: true,
  });

  assert.equal(items.length, 1);
  assert.equal(items[0].kind, 'masterpiece');
  assert.ok(userPrompts[0].includes('梵高'));
  // 404 死链自动降级为可访问的 B 站赏析搜索链接
  assert.ok(items[0].exploreUrl.startsWith('https://search.bilibili.com/'));

  // 同时验证 /api/inspirations 本地兜底能匹配梵高/油画主题
  const { app } = createApp({
    config: {
      apiKey: '',
      aiEnabled: false,
      baseUrl: 'https://api.deepseek.com',
      model: 'deepseek-chat',
      aiTimeoutMs: 5_000,
    },
    logger: { warn: () => {}, error: () => {}, log: () => {} },
  });
  const inspRes = await invokeApp(app, {
    method: 'POST',
    url: '/api/inspirations',
    body: {
      goal: '学油画',
      motivation: '看了梵高的画想学厚涂',
      completedCount: 1,
      totalCount: 8,
      nextSkill: '色彩互补关系',
    },
  });
  const inspPayload = JSON.parse(inspRes.text);
  assert.equal(inspPayload.ok, true);
  assert.ok(inspPayload.items.length >= 2);
  assert.ok(inspPayload.items.some((item) => item.title.includes('星月夜')));
});

test('extractJson 能容错清理尾逗号并自动修复轻微截断的 JSON', () => {
  const withTrailingComma = '{"title":"GitHub 协作","nodes":[{"id":"a",},],}';
  const parsed1 = extractJson(withTrailingComma);
  assert.equal(parsed1.title, 'GitHub 协作');
  assert.equal(parsed1.nodes.length, 1);

  const truncated =
    '{"title":"GitHub 协作","stages":[{"id":"s1","name":"本地基石"}],"nodes":[{"id":"n1","name":"提交历史"},{"id":"n2","name":"截断到一半';
  const parsed2 = extractJson(truncated);
  assert.equal(parsed2.title, 'GitHub 协作');
  assert.equal(parsed2.nodes.length, 1);
  assert.equal(parsed2.nodes[0].id, 'n1');
});
