import express from 'express';
import { AppError } from './errors.mjs';
import { TTLCache } from './cache.mjs';
import {
  cleanText,
  normalizeGoal,
  normalizeMotivation,
  normalizeVideoQuery,
} from './normalize.mjs';
import { buildSearchUrl, searchVideos } from './bilibili.mjs';
import { createLocalTree } from '../shared/local-trees.js';
import { buildLocalInspirations } from '../shared/inspirations.js';
import {
  discoverSkillResources,
  generateInspirations,
  runSkillTreeAgent,
  testAgentConnection,
} from './agent.mjs';
import {
  isLocalEndpoint,
  normalizeBaseUrl,
  resolveAgentConfig,
} from './config.mjs';
import { STYLE_SKILLS } from './agent-skills.mjs';

function asyncHandler(handler) {
  return (req, res, next) => {
    Promise.resolve(handler(req, res, next)).catch(next);
  };
}

function enrichLocalTree(tree) {
  const stageTiers = new Map();
  const stages = tree.stages.map((stage, idx) => {
    const tier =
      idx === 0
        ? 'foundation'
        : idx === tree.stages.length - 1
          ? 'advanced'
          : 'core';
    stageTiers.set(stage.id, tier);
    return { ...stage, tier };
  });

  const nodes = tree.nodes.map((node, idx) => ({
    ...node,
    tier: stageTiers.get(node.stageId) || 'core',
    order: idx + 1,
  }));

  return { ...tree, stages, nodes };
}

function buildCacheScope(agentConfig) {
  return `${agentConfig.baseUrl}|${agentConfig.model}|${agentConfig.styleSkill || 'caveman-bluf'}`;
}

/**
 * @param {{ config: import('./config.mjs').config, logger?: Console }} options
 */
export function createApp({ config, logger = console }) {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', false);

  app.use((req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('X-Frame-Options', 'DENY');
    next();
  });

  app.use(express.json({ limit: '32kb' }));

  const videoCache = new TTLCache({ max: 200, ttlMs: 30 * 60 * 1000 });
  const agentTreeCache = new TTLCache({ max: 60, ttlMs: 24 * 60 * 60 * 1000 });
  const skillResourceCache = new TTLCache({ max: 180, ttlMs: 24 * 60 * 60 * 1000 });
  const inspirationCache = new TTLCache({ max: 100, ttlMs: 12 * 60 * 60 * 1000 });

  app.get('/api/health', (req, res) => {
    const agentConfig = resolveAgentConfig(req.headers, config);
    res.json({
      ok: true,
      mode: agentConfig.aiEnabled ? 'agent' : 'local',
      model: agentConfig.aiEnabled ? agentConfig.model : 'local-template',
      baseUrl: agentConfig.baseUrl,
      styleSkill: agentConfig.styleSkill,
      styleSkillBadge: agentConfig.styleSkillBadge,
      availableStyleSkills: STYLE_SKILLS.map(
        ({ id, name, badge, source, description }) => ({
          id,
          name,
          badge,
          source,
          description,
        }),
      ),
      aiEnabled: agentConfig.aiEnabled,
      serverConfigured: config.aiEnabled,
      configSource: agentConfig.source,
    });
  });

  app.post(
    '/api/agent/test',
    asyncHandler(async (req, res) => {
      let agentConfig = resolveAgentConfig(req.headers, config);

      // 允许在测试连接时直接通过 body 传入表单里的未保存配置
      const bodyBaseUrl = normalizeBaseUrl(String(req.body?.baseUrl || ''));
      const bodyModel = String(req.body?.model || '').trim().slice(0, 120);
      const bodyApiKey = String(req.body?.apiKey || '').trim().slice(0, 256);

      if (bodyBaseUrl || bodyModel || bodyApiKey) {
        const baseUrl = bodyBaseUrl || agentConfig.baseUrl;
        const model = bodyModel || agentConfig.model;
        const apiKey = bodyApiKey || (bodyBaseUrl ? '' : agentConfig.apiKey);
        agentConfig = {
          ...agentConfig,
          baseUrl,
          model,
          apiKey,
          aiEnabled: Boolean(apiKey) || isLocalEndpoint(baseUrl),
        };
      }

      if (!agentConfig.baseUrl) {
        throw new AppError('INVALID_INPUT', '请输入合法的 HTTPS 或本地模型接口地址', 400);
      }
      if (!agentConfig.model) {
        throw new AppError('INVALID_INPUT', '请填写模型名称', 400);
      }
      if (!agentConfig.aiEnabled) {
        throw new AppError('INVALID_INPUT', '请填写 API Key（本地 Ollama 接口可留空）', 400);
      }

      try {
        const result = await testAgentConnection(agentConfig);
        res.json({ ok: true, data: result });
      } catch (error) {
        throw new AppError(
          error?.code || 'AGENT_TEST_FAILED',
          error?.message || '连接模型失败',
          502,
        );
      }
    }),
  );

  async function executeGenerate(
    goal,
    { motivation = '', regenerate, agentConfig, onStep },
  ) {
    const emit = (step) => {
      if (typeof onStep === 'function') onStep(step);
    };

    if (agentConfig.aiEnabled) {
      const cacheKey = `${buildCacheScope(agentConfig)}:${goal.toLowerCase()}:${motivation.toLowerCase()}`;
      const cachedTree = regenerate ? null : agentTreeCache.get(cacheKey);

      if (cachedTree) {
        emit({
          id: 'analyze',
          label: '分析目标技能与核心知识领域',
          status: 'done',
          detail: '命中缓存',
        });
        emit({
          id: 'decompose',
          label: '按基础到进阶拆解技能块与先修关系',
          status: 'done',
        });
        emit({
          id: 'validate',
          label: '校验基础到进阶顺序并匹配学习链接',
          status: 'done',
        });
        return {
          tree: cachedTree,
          meta: {
            source: 'ai',
            model: agentConfig.model,
            styleSkill: agentConfig.styleSkill,
            styleSkillBadge: agentConfig.styleSkillBadge,
            personalized: true,
            agentMode: true,
            cached: true,
            generatedAt: new Date().toISOString(),
          },
        };
      }

      try {
        const { tree } = await runSkillTreeAgent(goal, agentConfig, {
          onStep: emit,
          motivation,
        });
        agentTreeCache.set(cacheKey, tree);
        return {
          tree,
          meta: {
            source: 'ai',
            model: agentConfig.model,
            styleSkill: agentConfig.styleSkill,
            styleSkillBadge: agentConfig.styleSkillBadge,
            personalized: true,
            agentMode: true,
            cached: false,
            generatedAt: new Date().toISOString(),
          },
        };
      } catch (error) {
        logger.warn(
          `[dreamtree] Model Agent 拆解失败，已降级到本地模板: ${error?.message || error}`,
        );
        const fallbackTree = enrichLocalTree(createLocalTree(goal));
        return {
          tree: fallbackTree,
          meta: {
            source: 'local',
            model: 'local-template',
            personalized: false,
            agentMode: false,
            cached: false,
            notice: `模型 Agent 暂时不可用（${error?.message || '请求失败'}），已切换为本地技能路径`,
            generatedAt: new Date().toISOString(),
          },
        };
      }
    }

    emit({
      id: 'analyze',
      label: '分析目标技能并匹配本地知识路径',
      status: 'running',
    });
    const localTree = enrichLocalTree(createLocalTree(goal));
    emit({
      id: 'analyze',
      label: '分析目标技能并匹配本地知识路径',
      status: 'done',
    });
    emit({
      id: 'validate',
      label: '按基础到进阶排列技能块与学习平台',
      status: 'done',
      detail: `${localTree.stages.length} 个阶段 · ${localTree.nodes.length} 个技能块`,
    });

    return {
      tree: localTree,
      meta: {
        source: 'local',
        model: 'local-template',
        personalized: false,
        agentMode: false,
        cached: false,
        generatedAt: new Date().toISOString(),
      },
    };
  }

  app.post(
    '/api/generate',
    asyncHandler(async (req, res) => {
      const parsed = normalizeGoal(req.body?.goal);
      if (!parsed.ok) {
        throw new AppError('INVALID_INPUT', parsed.message, 400);
      }

      const agentConfig = resolveAgentConfig(req.headers, config);
      const motivation = normalizeMotivation(req.body?.motivation);
      const result = await executeGenerate(parsed.goal, {
        motivation,
        regenerate: req.body?.regenerate === true,
        agentConfig,
      });

      res.json({
        ok: true,
        data: result.tree,
        meta: result.meta,
      });
    }),
  );

  app.post(
    '/api/generate/stream',
    asyncHandler(async (req, res) => {
      const parsed = normalizeGoal(req.body?.goal);
      if (!parsed.ok) {
        throw new AppError('INVALID_INPUT', parsed.message, 400);
      }

      const agentConfig = resolveAgentConfig(req.headers, config);
      const motivation = normalizeMotivation(req.body?.motivation);

      res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
      res.setHeader('Cache-Control', 'no-cache, no-transform');
      res.setHeader('Connection', 'keep-alive');
      res.setHeader('X-Accel-Buffering', 'no');
      res.flushHeaders?.();

      // 注意：在 Node.js 16+ 中，POST 请求体读完后会立刻触发 req 的 close 事件；
      // 必须监听 res 的 close 且检查 !res.writableEnded 才能正确判断客户端断开。
      let closed = false;
      res.on('close', () => {
        if (!res.writableEnded) {
          closed = true;
        }
      });

      const sendEvent = (event, data) => {
        if (closed || res.writableEnded) return;
        res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
      };

      // 定时发送 SSE 心跳注释，防止大模型思考期间连接被浏览器或代理空闲断开
      const heartbeat = setInterval(() => {
        if (closed || res.writableEnded) return;
        res.write(': ping\n\n');
      }, 10_000);
      heartbeat.unref?.();

      try {
        const result = await executeGenerate(parsed.goal, {
          motivation,
          regenerate: req.body?.regenerate === true,
          agentConfig,
          onStep: (step) => sendEvent('step', step),
        });
        sendEvent('result', {
          ok: true,
          data: result.tree,
          meta: result.meta,
        });
      } catch (error) {
        sendEvent('error', {
          ok: false,
          code: error?.code || 'INTERNAL',
          message: error?.message || '生成失败，请稍后重试',
        });
      } finally {
        clearInterval(heartbeat);
        if (!res.writableEnded) res.end();
      }
    }),
  );

  app.post(
    '/api/skill-resources',
    asyncHandler(async (req, res) => {
      const node = req.body?.node;
      const goal = cleanText(req.body?.goal || '', 120);
      const motivation = normalizeMotivation(req.body?.motivation);
      const nodeName = cleanText(node?.name || '', 48);

      if (!nodeName) {
        throw new AppError('INVALID_INPUT', '缺少技能块名称', 400);
      }

      const agentConfig = resolveAgentConfig(req.headers, config);
      if (!agentConfig.aiEnabled) {
        return res.json({
          ok: false,
          code: 'AGENT_NOT_CONFIGURED',
          message: '配置模型 Agent 后，可为每个技能块实时推荐学习链接与学习指南',
        });
      }

      const cacheKey = `${buildCacheScope(agentConfig)}:${goal.toLowerCase()}:${motivation.toLowerCase()}:${nodeName.toLowerCase()}`;
      const cached = req.body?.refresh === true ? null : skillResourceCache.get(cacheKey);
      if (cached) {
        return res.json({
          ok: true,
          data: cached,
          meta: {
            model: agentConfig.model,
            styleSkill: agentConfig.styleSkill,
            styleSkillBadge: agentConfig.styleSkillBadge,
            cached: true,
          },
        });
      }

      try {
        const data = await discoverSkillResources({
          goal,
          motivation,
          node,
          stage: req.body?.stage,
          agentConfig,
        });
        skillResourceCache.set(cacheKey, data);
        return res.json({
          ok: true,
          data,
          meta: {
            model: agentConfig.model,
            styleSkill: agentConfig.styleSkill,
            styleSkillBadge: agentConfig.styleSkillBadge,
            cached: false,
          },
        });
      } catch (error) {
        logger.warn(
          `[dreamtree] 技能学习链接推荐失败「${nodeName}」: ${error?.message || error}`,
        );
        return res.json({
          ok: false,
          code: error?.code || 'RESOURCE_AGENT_FAILED',
          message: error?.message || 'Agent 推荐学习链接暂时不可用',
        });
      }
    }),
  );

  app.post(
    '/api/inspirations',
    asyncHandler(async (req, res) => {
      const parsed = normalizeGoal(req.body?.goal);
      if (!parsed.ok) {
        throw new AppError('INVALID_INPUT', parsed.message, 400);
      }
      const motivation = normalizeMotivation(req.body?.motivation);
      const nextSkill = cleanText(req.body?.nextSkill || '', 48);
      const completedCount = Math.max(0, Number(req.body?.completedCount) || 0);
      const totalCount = Math.max(0, Number(req.body?.totalCount) || 0);
      const refresh = req.body?.refresh === true;

      const agentConfig = resolveAgentConfig(req.headers, config);

      if (agentConfig.aiEnabled) {
        const cacheKey = `${buildCacheScope(agentConfig)}:${parsed.goal.toLowerCase()}:${motivation.toLowerCase()}:${nextSkill.toLowerCase()}`;
        const cached = refresh ? null : inspirationCache.get(cacheKey);
        if (cached) {
          return res.json({
            ok: true,
            items: cached,
            meta: { source: 'ai', model: agentConfig.model, cached: true },
          });
        }

        try {
          const items = await generateInspirations({
            goal: parsed.goal,
            motivation,
            completedCount,
            totalCount,
            nextSkill,
            agentConfig,
          });
          inspirationCache.set(cacheKey, items);
          return res.json({
            ok: true,
            items,
            meta: { source: 'ai', model: agentConfig.model, cached: false },
          });
        } catch (error) {
          logger.warn(
            `[dreamtree] 灵感佳作策展失败，使用本地灵感库: ${error?.message || error}`,
          );
        }
      }

      const items = buildLocalInspirations({
        goal: parsed.goal,
        motivation,
        completedCount,
        totalCount,
        nextSkill,
      });
      return res.json({
        ok: true,
        items,
        meta: { source: 'local', model: 'local-curator', cached: false },
      });
    }),
  );

  app.get(
    '/api/videos',
    asyncHandler(async (req, res) => {
      const parsed = normalizeVideoQuery(req.query.q);
      if (!parsed.ok) {
        throw new AppError('INVALID_INPUT', parsed.message, 400);
      }
      const limitValue = Number.parseInt(String(req.query.limit ?? '6'), 10);
      const limit = Math.min(10, Math.max(1, Number.isFinite(limitValue) ? limitValue : 6));
      const cacheKey = `${limit}:${parsed.value}`;
      let videos = videoCache.get(cacheKey);

      if (!videos) {
        try {
          videos = await searchVideos(parsed.value, { limit });
          videoCache.set(cacheKey, videos);
        } catch (error) {
          logger.warn(
            `[dreamtree] B 站搜索失败「${parsed.value}」: ${error?.message || error}`,
          );
          return res.json({
            ok: false,
            items: [],
            fallbackUrl: buildSearchUrl(parsed.value),
            message: 'B 站搜索暂时不可用，可以直接跳转搜索',
          });
        }
      }

      return res.json({
        ok: true,
        items: videos,
        fallbackUrl: buildSearchUrl(parsed.value),
      });
    }),
  );

  app.use('/api', (req, res) => {
    res.status(404).json({
      ok: false,
      code: 'NOT_FOUND',
      message: '接口不存在',
    });
  });

  return { app };
}

export function errorHandler(error, req, res, next) {
  if (res.headersSent) {
    next(error);
    return;
  }
  if (error instanceof AppError) {
    res.status(error.status).json({
      ok: false,
      code: error.code,
      message: error.message,
    });
    return;
  }
  if (error?.type === 'entity.parse.failed') {
    res.status(400).json({
      ok: false,
      code: 'INVALID_INPUT',
      message: '请求内容不是合法的 JSON',
    });
    return;
  }
  console.error('[dreamtree] 未处理错误:', error);
  res.status(500).json({
    ok: false,
    code: 'INTERNAL',
    message: '服务器出了点问题，请稍后重试',
  });
}
