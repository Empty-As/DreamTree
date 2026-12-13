import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import { DEFAULT_STYLE_SKILL, resolveStyleSkill } from './agent-skills.mjs';

export const rootDir = path.resolve(fileURLToPath(new URL('..', import.meta.url)));

// 优先级：已存在的环境变量 > .env.local > .env
dotenv.config({ path: path.join(rootDir, '.env.local'), quiet: true });
dotenv.config({ path: path.join(rootDir, '.env'), quiet: true });

function inferDefaults() {
  const explicitKey = (process.env.AI_API_KEY || '').trim();
  const deepseekKey = (process.env.DEEPSEEK_API_KEY || '').trim();
  const openaiKey = (process.env.OPENAI_API_KEY || '').trim();
  const geminiKey = (process.env.GEMINI_API_KEY || '').trim();

  const apiKey = explicitKey || deepseekKey || openaiKey || geminiKey || '';

  let defaultBaseUrl = 'https://api.deepseek.com';
  let defaultModel = 'deepseek-chat';

  if (!explicitKey && !deepseekKey) {
    if (openaiKey) {
      defaultBaseUrl = 'https://api.openai.com/v1';
      defaultModel = 'gpt-4o-mini';
    } else if (geminiKey) {
      defaultBaseUrl = 'https://generativelanguage.googleapis.com/v1beta/openai';
      defaultModel = 'gemini-2.5-flash';
    }
  }

  const baseUrl = (process.env.AI_BASE_URL || defaultBaseUrl)
    .trim()
    .replace(/\/+$/, '');
  const model = (process.env.AI_MODEL || defaultModel).trim();

  return { apiKey, baseUrl, model };
}

export function isLocalEndpoint(urlString) {
  try {
    const parsed = new URL(urlString);
    return (
      (parsed.protocol === 'http:' || parsed.protocol === 'https:') &&
      (parsed.hostname === 'localhost' ||
        parsed.hostname === '127.0.0.1' ||
        parsed.hostname === '[::1]')
    );
  } catch {
    return false;
  }
}

export function normalizeBaseUrl(rawUrl) {
  if (typeof rawUrl !== 'string') return '';
  const trimmed = rawUrl.trim().replace(/\/+$/, '');
  if (!trimmed) return '';
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return '';
    }
    if (parsed.protocol === 'http:' && !isLocalEndpoint(trimmed)) {
      return '';
    }
    return trimmed;
  } catch {
    return '';
  }
}

const defaults = inferDefaults();
const serverAiEnabled = Boolean(defaults.apiKey) || isLocalEndpoint(defaults.baseUrl);
const defaultStyleSkill = resolveStyleSkill(
  process.env.AI_STYLE_SKILL || DEFAULT_STYLE_SKILL,
);
const isProd =
  process.env.NODE_ENV === 'production' || process.argv.includes('--production');

export const config = {
  rootDir,
  isProd,
  port: Number(process.env.PORT) || 5173,
  // 云端生产环境默认监听 0.0.0.0，避免 Render/Zeabur/Railway 端口健康检查失败；本机开发仍默认 127.0.0.1
  host: process.env.HOST || (isProd ? '0.0.0.0' : '127.0.0.1'),
  apiKey: defaults.apiKey,
  aiEnabled: serverAiEnabled,
  baseUrl: defaults.baseUrl,
  model: defaults.model,
  styleSkill: defaultStyleSkill.id,
  aiTimeoutMs: Number(process.env.AI_TIMEOUT_MS) || 60_000,
};

/**
 * 解析当次请求的 Agent 配置：
 * 优先使用请求头中用户自定义的模型配置；未传时自动使用服务端 .env.local 配置。
 * 风格插件默认自动装配为 Caveman · 结论优先（可通过 x-agent-style 切换档位）。
 */
export function resolveAgentConfig(headers = {}, baseConfig = config) {
  const customBaseUrl = normalizeBaseUrl(String(headers['x-agent-base-url'] || ''));
  const customModel = String(headers['x-agent-model'] || '').trim().slice(0, 120);
  const customApiKey = String(headers['x-agent-api-key'] || '').trim().slice(0, 256);
  const customStyleHeader = String(headers['x-agent-style'] || '').trim();
  const resolvedStyle = resolveStyleSkill(
    customStyleHeader || baseConfig.styleSkill || DEFAULT_STYLE_SKILL,
  );

  const hasModelOverride = Boolean(customBaseUrl || customModel || customApiKey);

  if (hasModelOverride) {
    const baseUrl = customBaseUrl || baseConfig.baseUrl;
    const model = customModel || baseConfig.model;
    const apiKey = customApiKey || (customBaseUrl ? '' : baseConfig.apiKey);
    const enabled = Boolean(apiKey) || isLocalEndpoint(baseUrl);
    return {
      apiKey,
      baseUrl,
      model,
      styleSkill: resolvedStyle.id,
      styleSkillBadge: resolvedStyle.badge,
      aiEnabled: enabled,
      aiTimeoutMs: baseConfig.aiTimeoutMs,
      source: 'client',
    };
  }

  return {
    apiKey: baseConfig.apiKey,
    baseUrl: baseConfig.baseUrl,
    model: baseConfig.model,
    styleSkill: resolvedStyle.id,
    styleSkillBadge: resolvedStyle.badge,
    aiEnabled: baseConfig.aiEnabled,
    aiTimeoutMs: baseConfig.aiTimeoutMs,
    source: 'server',
  };
}
