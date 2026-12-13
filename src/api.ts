import { loadAgentConfig } from './storage';
import type {
  AgentClientConfig,
  AgentHealth,
  AgentStep,
  GenerateMeta,
  InspirationItem,
  SkillNode,
  SkillResourcesData,
  SkillStage,
  SkillTree,
  StyleSkillId,
  StyleSkillOption,
  VideoItem,
  VideoResult,
} from './types';

export class ApiError extends Error {
  code: string;
  status: number;

  constructor(message: string, code = 'UNKNOWN', status = 0) {
    super(message);
    this.name = 'ApiError';
    this.code = code;
    this.status = status;
  }
}

function buildAgentHeaders(override?: Partial<AgentClientConfig> | null): Record<string, string> {
  const cfg = override ?? loadAgentConfig();
  const headers: Record<string, string> = {};
  if (!cfg) return headers;
  if (cfg.baseUrl?.trim()) headers['x-agent-base-url'] = cfg.baseUrl.trim();
  if (cfg.model?.trim()) headers['x-agent-model'] = cfg.model.trim();
  if (cfg.apiKey?.trim()) headers['x-agent-api-key'] = cfg.apiKey.trim();
  if (cfg.styleSkill?.trim()) headers['x-agent-style'] = cfg.styleSkill.trim();
  return headers;
}

async function readJson(response: Response): Promise<Record<string, unknown> | null> {
  try {
    return (await response.json()) as Record<string, unknown>;
  } catch {
    return null;
  }
}

async function requestJson(
  url: string,
  init: RequestInit,
): Promise<Record<string, unknown>> {
  let response: Response;
  try {
    response = await fetch(url, init);
  } catch (error) {
    if ((error as Error)?.name === 'AbortError') throw error;
    throw new ApiError('无法连接服务器，请确认服务正在运行', 'NETWORK');
  }

  const payload = await readJson(response);
  if (!response.ok || !payload || payload.ok !== true) {
    const message =
      typeof payload?.message === 'string'
        ? payload.message
        : '服务器暂时没有响应，请稍后重试';
    const code = typeof payload?.code === 'string' ? payload.code : 'HTTP_ERROR';
    throw new ApiError(message, code, response.status);
  }
  return payload;
}

function parseGeneratePayload(
  payload: Record<string, unknown>,
): { tree: SkillTree; meta: GenerateMeta } {
  const data = payload.data as SkillTree | undefined;
  if (!data || !Array.isArray(data.nodes) || !Array.isArray(data.stages)) {
    throw new ApiError('服务器返回的技能树格式不正确', 'BAD_RESPONSE');
  }

  const meta = (payload.meta ?? {}) as Partial<GenerateMeta>;
  return {
    tree: data,
    meta: {
      source: meta.source === 'ai' ? 'ai' : 'local',
      model: typeof meta.model === 'string' ? meta.model : 'local-template',
      styleSkill:
        typeof meta.styleSkill === 'string'
          ? (meta.styleSkill as StyleSkillId)
          : undefined,
      styleSkillBadge:
        typeof meta.styleSkillBadge === 'string'
          ? meta.styleSkillBadge
          : undefined,
      personalized: meta.personalized === true,
      agentMode: meta.agentMode === true,
      notice: typeof meta.notice === 'string' ? meta.notice : undefined,
      cached: Boolean(meta.cached),
      generatedAt:
        typeof meta.generatedAt === 'string'
          ? meta.generatedAt
          : new Date().toISOString(),
    },
  };
}

export async function getHealth(signal?: AbortSignal): Promise<AgentHealth> {
  const response = await fetch('/api/health', {
    headers: buildAgentHeaders(),
    signal,
  });
  const payload = await readJson(response);
  if (!response.ok || !payload) {
    throw new ApiError('无法读取服务状态', 'HEALTH_ERROR', response.status);
  }
  return {
    ok: payload.ok === true,
    mode: payload.mode === 'agent' ? 'agent' : 'local',
    model: typeof payload.model === 'string' ? payload.model : 'local-template',
    baseUrl: typeof payload.baseUrl === 'string' ? payload.baseUrl : '',
    styleSkill:
      typeof payload.styleSkill === 'string'
        ? (payload.styleSkill as StyleSkillId)
        : 'caveman-bluf',
    styleSkillBadge:
      typeof payload.styleSkillBadge === 'string'
        ? payload.styleSkillBadge
        : 'Caveman 结论优先',
    availableStyleSkills: Array.isArray(payload.availableStyleSkills)
      ? (payload.availableStyleSkills as StyleSkillOption[])
      : undefined,
    aiEnabled: payload.aiEnabled === true,
    serverConfigured: payload.serverConfigured === true,
    configSource: payload.configSource === 'client' ? 'client' : 'server',
  };
}

export async function testAgent(
  draft: Partial<AgentClientConfig>,
  signal?: AbortSignal,
): Promise<{ model: string; latencyMs: number }> {
  const payload = await requestJson('/api/agent/test', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...buildAgentHeaders(draft),
    },
    body: JSON.stringify({
      baseUrl: draft.baseUrl || '',
      model: draft.model || '',
      apiKey: draft.apiKey || '',
    }),
    signal,
  });
  const data = (payload.data ?? {}) as { model?: string; latencyMs?: number };
  return {
    model: typeof data.model === 'string' ? data.model : draft.model || '',
    latencyMs: typeof data.latencyMs === 'number' ? data.latencyMs : 0,
  };
}

export async function generateTree(
  goal: string,
  options: { motivation?: string; regenerate?: boolean; signal?: AbortSignal } = {},
): Promise<{ tree: SkillTree; meta: GenerateMeta }> {
  const payload = await requestJson('/api/generate', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...buildAgentHeaders(),
    },
    body: JSON.stringify({
      goal,
      motivation: options.motivation?.trim() || '',
      regenerate: Boolean(options.regenerate),
    }),
    signal: options.signal,
  });

  return parseGeneratePayload(payload);
}

/**
 * 通过 SSE 流式调用 Model Agent，实时回调每个分析/拆解步骤。
 */
export async function generateTreeStream(
  goal: string,
  options: {
    motivation?: string;
    regenerate?: boolean;
    signal?: AbortSignal;
    onStep?: (step: AgentStep) => void;
  } = {},
): Promise<{ tree: SkillTree; meta: GenerateMeta }> {
  let response: Response;
  try {
    response = await fetch('/api/generate/stream', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'text/event-stream',
        ...buildAgentHeaders(),
      },
      body: JSON.stringify({
        goal,
        motivation: options.motivation?.trim() || '',
        regenerate: Boolean(options.regenerate),
      }),
      signal: options.signal,
    });
  } catch (error) {
    if ((error as Error)?.name === 'AbortError') throw error;
    throw new ApiError('无法连接服务器，请确认服务正在运行', 'NETWORK');
  }

  if (!response.ok || !response.body) {
    const payload = await readJson(response);
    const message =
      typeof payload?.message === 'string'
        ? payload.message
        : '服务器暂时没有响应，请稍后重试';
    const code = typeof payload?.code === 'string' ? payload.code : 'HTTP_ERROR';
    throw new ApiError(message, code, response.status);
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder('utf-8');
  let buffer = '';
  let finalResult: { tree: SkillTree; meta: GenerateMeta } | null = null;
  let streamError: ApiError | null = null;

  const processBlock = (block: string) => {
    const lines = block.split(/\r?\n/);
    let eventName = 'message';
    const dataLines: string[] = [];
    for (const line of lines) {
      if (line.startsWith('event:')) {
        eventName = line.slice(6).trim();
      } else if (line.startsWith('data:')) {
        dataLines.push(line.slice(5).trim());
      }
    }
    if (dataLines.length === 0) return;
    let parsed: Record<string, unknown>;
    try {
      parsed = JSON.parse(dataLines.join('\n')) as Record<string, unknown>;
    } catch {
      return;
    }

    if (eventName === 'step' && options.onStep) {
      options.onStep({
        id: String(parsed.id || ''),
        label: String(parsed.label || ''),
        status:
          parsed.status === 'done'
            ? 'done'
            : parsed.status === 'running'
              ? 'running'
              : 'pending',
        detail: typeof parsed.detail === 'string' ? parsed.detail : undefined,
      });
    } else if (eventName === 'result') {
      finalResult = parseGeneratePayload(parsed);
    } else if (eventName === 'error') {
      streamError = new ApiError(
        typeof parsed.message === 'string' ? parsed.message : '生成失败，请稍后重试',
        typeof parsed.code === 'string' ? parsed.code : 'STREAM_ERROR',
      );
    }
  };

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const parts = buffer.split(/\r?\n\r?\n/);
    buffer = parts.pop() ?? '';
    for (const part of parts) {
      if (part.trim()) processBlock(part);
    }
  }
  if (buffer.trim()) processBlock(buffer);

  if (streamError) throw streamError;
  if (!finalResult) {
    throw new ApiError('生成流意外中断，请重试', 'INCOMPLETE_STREAM');
  }
  return finalResult;
}

export async function getSkillResources(
  params: {
    goal: string;
    motivation?: string;
    node: SkillNode;
    stage?: SkillStage;
    refresh?: boolean;
  },
  signal?: AbortSignal,
): Promise<{
  ok: boolean;
  data?: SkillResourcesData;
  model?: string;
  styleSkillBadge?: string;
  cached?: boolean;
  code?: string;
  message?: string;
}> {
  let response: Response;
  try {
    response = await fetch('/api/skill-resources', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...buildAgentHeaders(),
      },
      body: JSON.stringify({
        goal: params.goal,
        motivation: params.motivation?.trim() || '',
        node: {
          id: params.node.id,
          name: params.node.name,
          category: params.node.category,
          level: params.node.level,
          description: params.node.description,
          outcomes: params.node.outcomes,
          keywords: params.node.keywords,
        },
        stage: params.stage
          ? { name: params.stage.name, tier: params.stage.tier }
          : undefined,
        refresh: Boolean(params.refresh),
      }),
      signal,
    });
  } catch (error) {
    if ((error as Error)?.name === 'AbortError') throw error;
    return { ok: false, code: 'NETWORK', message: '无法连接服务器' };
  }

  const payload = await readJson(response);
  if (!payload) {
    return { ok: false, code: 'BAD_RESPONSE', message: '资源推荐解析失败' };
  }

  if (payload.ok !== true) {
    return {
      ok: false,
      code: typeof payload.code === 'string' ? payload.code : 'ERROR',
      message: typeof payload.message === 'string' ? payload.message : '推荐暂时不可用',
    };
  }

  const data = payload.data as SkillResourcesData;
  const meta = (payload.meta ?? {}) as {
    model?: string;
    styleSkillBadge?: string;
    cached?: boolean;
  };
  return {
    ok: true,
    data,
    model: meta.model,
    styleSkillBadge: meta.styleSkillBadge,
    cached: Boolean(meta.cached),
  };
}

export async function getInspirations(
  params: {
    goal: string;
    motivation?: string;
    completedCount: number;
    totalCount: number;
    nextSkill?: string;
    refresh?: boolean;
  },
  signal?: AbortSignal,
): Promise<{
  ok: boolean;
  items: InspirationItem[];
  source: 'ai' | 'local';
}> {
  let response: Response;
  try {
    response = await fetch('/api/inspirations', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...buildAgentHeaders(),
      },
      body: JSON.stringify({
        goal: params.goal,
        motivation: params.motivation?.trim() || '',
        completedCount: params.completedCount,
        totalCount: params.totalCount,
        nextSkill: params.nextSkill || '',
        refresh: Boolean(params.refresh),
      }),
      signal,
    });
  } catch (error) {
    if ((error as Error)?.name === 'AbortError') throw error;
    return { ok: false, items: [], source: 'local' };
  }

  const payload = await readJson(response);
  if (!payload || payload.ok !== true || !Array.isArray(payload.items)) {
    return { ok: false, items: [], source: 'local' };
  }

  const meta = (payload.meta ?? {}) as { source?: string };
  return {
    ok: true,
    items: payload.items as InspirationItem[],
    source: meta.source === 'ai' ? 'ai' : 'local',
  };
}

export async function getVideos(
  keyword: string,
  signal?: AbortSignal,
): Promise<VideoResult> {
  const query = new URLSearchParams({ q: keyword, limit: '8' });
  let response: Response;
  try {
    response = await fetch(`/api/videos?${query.toString()}`, { signal });
  } catch (error) {
    if ((error as Error)?.name === 'AbortError') throw error;
    throw new ApiError('无法连接服务器', 'NETWORK');
  }

  const payload = await readJson(response);
  if (!payload) {
    throw new ApiError('B站资源加载失败', 'BAD_RESPONSE');
  }

  const items = Array.isArray(payload.items)
    ? (payload.items as VideoItem[]).filter(
        (item) => typeof item?.bvid === 'string' && typeof item?.url === 'string',
      )
    : [];
  const fallbackUrl =
    typeof payload.fallbackUrl === 'string'
      ? payload.fallbackUrl
      : `https://search.bilibili.com/all?keyword=${encodeURIComponent(keyword)}`;

  return {
    ok: payload.ok === true,
    items,
    fallbackUrl,
    message: typeof payload.message === 'string' ? payload.message : undefined,
  };
}
