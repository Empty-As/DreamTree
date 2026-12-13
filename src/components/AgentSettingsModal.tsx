import { useEffect, useState, type FormEvent } from 'react';
import { ApiError, testAgent } from '../api';
import { clearAgentConfig, loadAgentConfig, saveAgentConfig } from '../storage';
import type {
  AgentClientConfig,
  AgentHealth,
  StyleSkillId,
  StyleSkillOption,
} from '../types';
import { CheckIcon, CloseIcon, SparkIcon } from './Icons';

interface ProviderPreset {
  id: string;
  label: string;
  baseUrl: string;
  model: string;
  requiresKey: boolean;
  hint: string;
}

const DEFAULT_STYLE_OPTIONS: StyleSkillOption[] = [
  {
    id: 'caveman-bluf',
    name: 'Caveman · 结论优先',
    badge: 'Caveman 结论优先',
    source: 'JuliusBrussee/caveman + BLUF',
    description: '默认自动启用：首句直给结论，砍掉客套与废话，高密度输出并显著节省 Token。',
  },
  {
    id: 'caveman-ultra',
    name: 'Caveman · 极限省 Token',
    badge: 'Caveman 极限精简',
    source: 'JuliusBrussee/caveman (/ultracave)',
    description: '接近原版洞穴人电报体：极限压缩字数、零过渡词，极致省 Token 与提速。',
  },
  {
    id: 'bluf-human',
    name: '结论优先 · 说人话',
    badge: '结论优先',
    source: 'BLUF + 去 AI 味规范',
    description: '先说结论再说要点，保持自然流畅的口语化表达，拒绝假大空与翻译腔。',
  },
  {
    id: 'standard',
    name: '标准详细',
    badge: '标准模式',
    source: '内置默认',
    description: '关闭精简插件，使用常规详尽说明。',
  },
];

const PRESETS: ProviderPreset[] = [
  {
    id: 'deepseek',
    label: 'DeepSeek',
    baseUrl: 'https://api.deepseek.com',
    model: 'deepseek-chat',
    requiresKey: true,
    hint: '性价比高，中文技能拆解表现优秀',
  },
  {
    id: 'openai',
    label: 'OpenAI',
    baseUrl: 'https://api.openai.com/v1',
    model: 'gpt-4o-mini',
    requiresKey: true,
    hint: '支持 GPT-4o / GPT-4o-mini 等系列模型',
  },
  {
    id: 'gemini',
    label: 'Google Gemini',
    baseUrl: 'https://generativelanguage.googleapis.com/v1beta/openai',
    model: 'gemini-2.5-flash',
    requiresKey: true,
    hint: 'Google AI Studio OpenAI 兼容接口',
  },
  {
    id: 'qwen',
    label: '通义千问',
    baseUrl: 'https://dashscope.aliyuncs.com/compatible-mode/v1',
    model: 'qwen-plus',
    requiresKey: true,
    hint: '阿里云百炼 OpenAI 兼容模式',
  },
  {
    id: 'kimi',
    label: 'Moonshot Kimi',
    baseUrl: 'https://api.moonshot.cn/v1',
    model: 'moonshot-v1-8k',
    requiresKey: true,
    hint: 'Moonshot 官方 OpenAI 兼容接口',
  },
  {
    id: 'openrouter',
    label: 'OpenRouter',
    baseUrl: 'https://openrouter.ai/api/v1',
    model: 'deepseek/deepseek-chat-v3-0324',
    requiresKey: true,
    hint: '聚合多家大模型，填入对应模型 ID',
  },
  {
    id: 'ollama',
    label: 'Ollama 本地',
    baseUrl: 'http://127.0.0.1:11434/v1',
    model: 'qwen2.5:7b',
    requiresKey: false,
    hint: '连接本机 Ollama 服务，无需 API Key',
  },
  {
    id: 'custom',
    label: '自定义',
    baseUrl: '',
    model: '',
    requiresKey: true,
    hint: '任意 OpenAI Chat Completions 兼容接口',
  },
];

interface AgentSettingsModalProps {
  health: AgentHealth | null;
  onSaved: () => void;
  onClose: () => void;
}

export function AgentSettingsModal({
  health,
  onSaved,
  onClose,
}: AgentSettingsModalProps) {
  const existing = loadAgentConfig();
  const styleOptions = health?.availableStyleSkills?.length
    ? health.availableStyleSkills
    : DEFAULT_STYLE_OPTIONS;

  const [provider, setProvider] = useState(existing?.provider || 'deepseek');
  const [baseUrl, setBaseUrl] = useState(
    existing?.baseUrl || (health?.serverConfigured ? '' : PRESETS[0].baseUrl),
  );
  const [model, setModel] = useState(
    existing?.model || (health?.serverConfigured ? '' : PRESETS[0].model),
  );
  const [apiKey, setApiKey] = useState(existing?.apiKey || '');
  const [styleSkill, setStyleSkill] = useState<StyleSkillId>(
    existing?.styleSkill || health?.styleSkill || 'caveman-bluf',
  );
  const [showKey, setShowKey] = useState(false);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<{
    ok: boolean;
    text: string;
  } | null>(null);

  const activePreset = PRESETS.find((p) => p.id === provider) ?? PRESETS[PRESETS.length - 1];
  const activeStyle =
    styleOptions.find((item) => item.id === styleSkill) ?? styleOptions[0];

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
      }
    }
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [onClose]);

  function selectPreset(preset: ProviderPreset) {
    setProvider(preset.id);
    if (preset.id !== 'custom') {
      setBaseUrl(preset.baseUrl);
      setModel(preset.model);
    }
    setTestResult(null);
  }

  async function handleTest() {
    setTesting(true);
    setTestResult(null);
    try {
      const result = await testAgent({ baseUrl, model, apiKey, styleSkill });
      setTestResult({
        ok: true,
        text: `连接成功 · ${result.model}（${result.latencyMs}ms）`,
      });
    } catch (caught) {
      const message =
        caught instanceof ApiError ? caught.message : '连接失败，请检查配置';
      setTestResult({ ok: false, text: message });
    } finally {
      setTesting(false);
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedUrl = baseUrl.trim();
    const trimmedModel = model.trim();
    const trimmedKey = apiKey.trim();

    // 若服务端已配置默认模型，且用户没有填写覆盖地址/模型，则只保存风格插件档位
    if (health?.serverConfigured && !trimmedUrl && !trimmedModel && !trimmedKey) {
      saveAgentConfig({
        provider: 'server',
        baseUrl: '',
        model: '',
        apiKey: '',
        styleSkill,
      });
      onSaved();
      onClose();
      return;
    }

    if (!trimmedUrl || !trimmedModel) {
      setTestResult({ ok: false, text: '请填写完整的接口地址和模型名称' });
      return;
    }
    const isLocal = /^https?:\/\/(localhost|127\.0\.0\.1|\[::1\])(?::\d+)?/i.test(
      trimmedUrl,
    );
    if (!isLocal && !trimmedKey && !health?.serverConfigured) {
      setTestResult({ ok: false, text: '请填写 API Key（本地模型可留空）' });
      return;
    }

    const nextConfig: AgentClientConfig = {
      provider,
      baseUrl: trimmedUrl,
      model: trimmedModel,
      apiKey: trimmedKey,
      styleSkill,
    };
    saveAgentConfig(nextConfig);
    onSaved();
    onClose();
  }

  function handleReset() {
    clearAgentConfig();
    onSaved();
    onClose();
  }

  return (
    <div
      className="modal-layer"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        className="modal-card"
        role="dialog"
        aria-modal="true"
        aria-labelledby="agent-modal-title"
      >
        <header className="modal-head">
          <div className="modal-title-group">
            <span className="modal-icon" aria-hidden="true">
              <SparkIcon size={16} />
            </span>
            <div>
              <h2 id="agent-modal-title">配置模型 Agent</h2>
              <p className="modal-sub">
                已自动预装 Caveman 风格「去废话 + 结论优先」插件，支持随时切换档位
              </p>
            </div>
          </div>
          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            aria-label="关闭模型配置"
          >
            <CloseIcon size={18} />
          </button>
        </header>

        <form className="modal-body" onSubmit={handleSubmit}>
          {health?.serverConfigured && (
            <div className="agent-server-note">
              <CheckIcon size={14} />
              <span>
                服务端 <code>.env.local</code> 已配置默认模型（{health.model}）。你可直接切换下方风格插件，或填写其他模型覆盖。
              </span>
            </div>
          )}

          {/* 内置风格插件（Caveman + 结论优先） */}
          <div className="field-group style-plugin-box">
            <div className="style-plugin-head">
              <span className="field-label">输出风格插件（自动装配）</span>
              <span className="plugin-source-tag">{activeStyle.source}</span>
            </div>
            <div className="style-grid" role="radiogroup" aria-label="选择输出风格插件">
              {styleOptions.map((option) => (
                <button
                  key={option.id}
                  type="button"
                  className={`style-card${styleSkill === option.id ? ' is-active' : ''}`}
                  aria-pressed={styleSkill === option.id}
                  onClick={() => setStyleSkill(option.id)}
                >
                  <span className="style-card-name">{option.name}</span>
                  <span className="style-card-desc">{option.description}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="field-group">
            <span className="field-label">模型服务商</span>
            <div className="preset-grid" role="radiogroup" aria-label="选择模型服务商">
              {PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  className={`preset-chip${provider === preset.id ? ' is-active' : ''}`}
                  aria-pressed={provider === preset.id}
                  onClick={() => selectPreset(preset)}
                >
                  {preset.label}
                </button>
              ))}
            </div>
            <p className="field-hint">{activePreset.hint}</p>
          </div>

          <label className="field-group">
            <span className="field-label">API Base URL</span>
            <input
              type="url"
              className="field-input"
              value={baseUrl}
              onChange={(event) => {
                setBaseUrl(event.target.value);
                setTestResult(null);
              }}
              placeholder={
                health?.serverConfigured
                  ? `留空则沿用服务端默认（${health.baseUrl}）`
                  : 'https://api.deepseek.com'
              }
              required={!health?.serverConfigured}
            />
          </label>

          <label className="field-group">
            <span className="field-label">模型名称（Model）</span>
            <input
              type="text"
              className="field-input"
              value={model}
              onChange={(event) => {
                setModel(event.target.value);
                setTestResult(null);
              }}
              placeholder={
                health?.serverConfigured
                  ? `留空则沿用服务端默认（${health.model}）`
                  : 'deepseek-chat'
              }
              required={!health?.serverConfigured}
            />
          </label>

          <label className="field-group">
            <span className="field-label">
              API Key {!activePreset.requiresKey && <small>（本地模型可留空）</small>}
            </span>
            <div className="key-input-row">
              <input
                type={showKey ? 'text' : 'password'}
                className="field-input"
                value={apiKey}
                onChange={(event) => {
                  setApiKey(event.target.value);
                  setTestResult(null);
                }}
                placeholder={activePreset.requiresKey ? 'sk-...' : '可选'}
                autoComplete="off"
                spellCheck={false}
              />
              <button
                type="button"
                className="ghost-btn small"
                onClick={() => setShowKey((current) => !current)}
              >
                {showKey ? '隐藏' : '显示'}
              </button>
            </div>
            <p className="field-hint">
              配置仅保存在当前浏览器本地，调用时通过本机后端转发，不会上传到第三方。
            </p>
          </label>

          {testResult && (
            <div
              className={`test-result${testResult.ok ? ' is-ok' : ' is-error'}`}
              role="status"
            >
              {testResult.text}
            </div>
          )}

          <footer className="modal-foot">
            <div className="modal-foot-left">
              <button
                type="button"
                className="ghost-btn small"
                onClick={() => {
                  void handleTest();
                }}
                disabled={testing}
              >
                {testing ? '测试中…' : '测试连接'}
              </button>
              {existing && (
                <button
                  type="button"
                  className="text-btn"
                  onClick={handleReset}
                >
                  恢复默认配置
                </button>
              )}
            </div>
            <button type="submit" className="primary-btn modal-save-btn">
              保存并启用
            </button>
          </footer>
        </form>
      </section>
    </div>
  );
}
