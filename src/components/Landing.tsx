import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type FormEvent,
  type KeyboardEvent,
} from 'react';
import { countCompletedForTree } from '../storage';
import { resolveDreamTreeTheme, resolveGrowthStage } from '../treeTheme';
import type { AgentHealth, HistoryEntry } from '../types';
import { DreamTreeVisual } from './DreamTreeVisual';
import { ArrowRightIcon, CloseIcon, SparkIcon } from './Icons';

const EXAMPLES: Array<{ goal: string; motivation: string }> = [
  {
    goal: '零基础学油画',
    motivation: '看了梵高的《星月夜》，想学会厚涂笔触与强烈的情绪色彩',
  },
  {
    goal: '成为一名独立游戏开发者',
    motivation: '被《空洞骑士》的手绘氛围与探索感震撼，想做出自己的小世界',
  },
  {
    goal: '零基础学吉他指弹',
    motivation: '听了押尾光太郎的现场演奏，想用一把木吉他弹出旋律与节奏',
  },
  {
    goal: '学习手冲咖啡',
    motivation: '喜欢清晨咖啡馆里果香清透的手冲，想在家稳定复现好风味',
  },
];

/**
 * 为右侧山丘森林里的每棵树赋予自然起伏的站位和景深比例。
 */
const HILL_SLOTS = [
  { offsetY: 4, scale: 1.04 },
  { offsetY: -24, scale: 0.93 },
  { offsetY: 14, scale: 1.07 },
  { offsetY: -18, scale: 0.95 },
  { offsetY: 8, scale: 1.0 },
  { offsetY: -28, scale: 0.91 },
];

interface LandingProps {
  agentHealth: AgentHealth | null;
  trees: HistoryEntry[];
  onGenerate: (goal: string, motivation?: string) => void;
  onOpenTree: (entry: HistoryEntry) => void;
  onRemoveTree: (id: string) => void;
  onClearTrees: () => void;
  onExample: () => void;
  onOpenSettings: () => void;
}

export function Landing({
  agentHealth,
  trees,
  onGenerate,
  onOpenTree,
  onRemoveTree,
  onClearTrees,
  onExample,
  onOpenSettings,
}: LandingProps) {
  const [goal, setGoal] = useState('');
  const [motivation, setMotivation] = useState('');
  const [showMotivation, setShowMotivation] = useState(false);
  const [writing, setWriting] = useState<'writing' | 'done'>('writing');
  const titleStageRef = useRef<HTMLDivElement>(null);
  const length = Array.from(goal.trim()).length;
  const canSubmit = length >= 2 && length <= 120;

  useEffect(() => {
    const stage = titleStageRef.current;
    if (!stage) return;

    const setInk = (value: number) => {
      stage.style.setProperty('--ink', `${value}%`);
    };

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setInk(110);
      setWriting('done');
      return;
    }

    setInk(0);
    setWriting('writing');
    let frame = 0;
    const start = performance.now();
    const duration = 1400;
    const ease = (progress: number) =>
      progress < 0.5
        ? 4 * progress * progress * progress
        : 1 - Math.pow(-2 * progress + 2, 3) / 2;

    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      setInk(ease(progress) * 108);
      if (progress < 1) {
        frame = requestAnimationFrame(tick);
      } else {
        setWriting('done');
      }
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, []);

  function submitGoal() {
    if (!canSubmit) {
      document.getElementById('goal')?.focus();
      return;
    }
    onGenerate(goal.trim(), motivation.trim() || undefined);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    submitGoal();
  }

  function handleTextareaKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      submitGoal();
    }
  }

  return (
    <main className="landing-split">
      {/* 全景贯通底层：从最左侧绵延到最右侧的三层连绵梦幻山丘与远景飘云 */}
      <div className="panorama-scene" aria-hidden="true">
        <div className="left-sky-glow" />
        <svg className="forest-sky-cloud forest-sky-cloud-a" viewBox="0 0 260 120">
          <path
            d="M46 98 C20 98, 8 82, 14 62 C18 46, 36 38, 52 40 C62 18, 92 8, 120 18 C142 8, 174 14, 186 34 C212 32, 238 48, 240 72 C242 90, 224 98, 200 98 Z"
            fill="rgba(255,255,255,0.56)"
          />
        </svg>
        <svg className="forest-sky-cloud forest-sky-cloud-b" viewBox="0 0 260 120">
          <path
            d="M52 96 C26 96, 12 80, 18 60 C24 44, 42 36, 60 38 C72 16, 102 10, 128 22 C152 10, 184 18, 194 40 C218 40, 240 54, 242 74 C244 90, 226 96, 202 96 Z"
            fill="rgba(255,255,255,0.44)"
          />
        </svg>

        <svg
          className="panorama-hills-svg"
          viewBox="0 0 1600 420"
          preserveAspectRatio="none"
        >
          <defs>
            <linearGradient id="pano-hill-far" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#d7ecff" stopOpacity="0.62" />
              <stop offset="100%" stopColor="#c2e2ff" stopOpacity="0.32" />
            </linearGradient>
            <linearGradient id="pano-hill-mid" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#cfeae8" stopOpacity="0.72" />
              <stop offset="100%" stopColor="#b9dff2" stopOpacity="0.62" />
            </linearGradient>
            <linearGradient id="pano-hill-near" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#e4f7ef" stopOpacity="0.92" />
              <stop offset="56%" stopColor="#cde9e6" stopOpacity="0.92" />
              <stop offset="100%" stopColor="#bedef0" stopOpacity="0.96" />
            </linearGradient>
          </defs>

          {/* 远景雾蓝山脊：贯通左右整屏 */}
          <path
            d="M0 198 C240 132, 480 162, 760 184 C1040 206, 1300 116, 1600 164 L1600 420 L0 420 Z"
            fill="url(#pano-hill-far)"
          />
          {/* 中景晴空青蓝丘陵：贯通左右整屏 */}
          <path
            d="M0 242 C260 198, 520 240, 820 212 C1100 186, 1360 226, 1600 206 L1600 420 L0 420 Z"
            fill="url(#pano-hill-mid)"
          />
          {/* 近景晨光草丘：贯通左右整屏，左侧空旷留白，右侧长满梦想树 */}
          <path
            d="M0 276 C280 240, 560 272, 860 256 C1160 240, 1380 268, 1600 252 L1600 420 L0 420 Z"
            fill="url(#pano-hill-near)"
          />
          <path
            d="M0 276 C280 240, 560 272, 860 256 C1160 240, 1380 268, 1600 252"
            fill="none"
            stroke="rgba(255, 255, 255, 0.88)"
            strokeWidth="2.5"
          />

          {/* 贯通左右山坡的微风细草 */}
          <g
            fill="none"
            stroke="#7ebaa9"
            strokeWidth="1.6"
            strokeLinecap="round"
            opacity="0.54"
            className="hill-grass"
          >
            <path d="M120 270 Q117 258 112 252 M123 270 Q126 257 131 252" />
            <path d="M370 258 Q367 246 362 241 M374 258 Q378 248 383 243" />
            <path d="M680 264 Q677 252 672 247 M684 264 Q688 254 693 249" />
            <path d="M1040 252 Q1037 240 1032 235 M1044 252 Q1048 242 1053 237" />
            <path d="M1390 262 Q1387 250 1382 245 M1394 262 Q1398 252 1403 247" />
          </g>
        </svg>
      </div>

      {/* 左右居中内容容器（兼容 1280px 到 4K 超宽屏，绝不会被大屏边距挤扁） */}
      <div className="landing-split-inner">
      {/* 左侧：标题与宽舒饱满的云朵输入框（底下连贯着空旷的草丘） */}
      <section className="landing-left">
        <div className="left-hero-copy">
          <div
            className={`title-stage title-stage-left${writing === 'done' ? ' is-written' : ' is-writing'}`}
            ref={titleStageRef}
          >
            <h1>享受实现梦想的过程</h1>
            <span className="writing-tip" aria-hidden="true" />
          </div>
          <p className="hero-sub hero-sub-left">
            把想学的技能写进云朵里，点亮漫天云海，看右侧山丘长出属于你的梦想树林。
          </p>
        </div>

        <form className="cloud-form-stack" onSubmit={handleSubmit}>
          {/* 主技能云朵输入框：全宽云腹专供文字完整显示，不和按钮挤在同一行 */}
          <div className="cloud-input-shell">
            <svg
              className="cloud-input-svg"
              viewBox="0 0 560 214"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <defs>
                <radialGradient id="seed-cloud-fill" cx="40%" cy="22%" r="78%">
                  <stop offset="0%" stopColor="#ffffff" />
                  <stop offset="65%" stopColor="#f4faff" />
                  <stop offset="100%" stopColor="#ddefff" />
                </radialGradient>
              </defs>
              <path
                d="M72 184 C30 184, 10 160, 12 126 C14 96, 36 74, 64 70 C74 34, 112 12, 156 18 C188 4, 236 4, 266 24 C302 8, 356 8, 390 28 C424 14, 466 24, 484 56 C520 56, 548 82, 548 118 C548 158, 520 184, 476 184 C422 194, 342 194, 276 189 C202 194, 122 194, 72 184 Z"
                fill="url(#seed-cloud-fill)"
                stroke="rgba(255, 255, 255, 0.96)"
                strokeWidth="2.8"
                className="cloud-input-outline"
              />
              <path
                d="M66 172 C158 186, 402 186, 488 170"
                fill="none"
                stroke="rgba(128, 178, 232, 0.22)"
                strokeWidth="7"
                strokeLinecap="round"
              />
            </svg>

            <div className="cloud-input-inner">
              <div className="cloud-input-toprow">
                <label htmlFor="goal" className="cloud-input-label">
                  想学的技能
                </label>
                <span className="cloud-input-hint">按 Enter 即可种下</span>
              </div>
              <textarea
                id="goal"
                name="goal"
                rows={2}
                value={goal}
                onChange={(event) => setGoal(event.target.value)}
                onKeyDown={handleTextareaKeyDown}
                maxLength={120}
                autoComplete="off"
                spellCheck={false}
                placeholder="例如：零基础学油画、Rust 并发编程、成为独立游戏开发者…"
              />
              <div className="cloud-input-footer">
                <span className="cloud-char-count">{length}/120</span>
                <button type="submit" className="seed-submit-btn">
                  种下梦想
                  <ArrowRightIcon size={15} />
                </button>
              </div>
            </div>
          </div>

          {/* 初心动机云朵输入框：同样宽舒多行展示，绝不截断文字 */}
          <div className={`motivation-cloud-wrap${showMotivation || motivation ? ' is-open' : ''}`}>
            {!showMotivation && !motivation ? (
              <button
                type="button"
                className="motivation-toggle"
                onClick={() => setShowMotivation(true)}
              >
                <SparkIcon size={12} />
                + 写下学习动机 / 心动瞬间（如看了梵高的画学油画）
              </button>
            ) : (
              <div className="motivation-cloud-shell">
                <svg
                  className="cloud-input-svg"
                  viewBox="0 0 560 168"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                >
                  <defs>
                    <radialGradient id="motif-cloud-fill" cx="35%" cy="24%" r="80%">
                      <stop offset="0%" stopColor="#fffef9" />
                      <stop offset="68%" stopColor="#fff7e6" />
                      <stop offset="100%" stopColor="#e8f3ff" />
                    </radialGradient>
                  </defs>
                  <path
                    d="M68 144 C30 144, 12 122, 14 94 C16 68, 38 50, 66 48 C82 22, 124 10, 166 18 C206 6, 264 6, 304 20 C348 8, 408 12, 442 34 C478 30, 524 48, 540 80 C554 108, 534 142, 488 144 C422 152, 316 152, 244 148 C174 152, 108 152, 68 144 Z"
                    fill="url(#motif-cloud-fill)"
                    stroke="rgba(255, 255, 255, 0.96)"
                    strokeWidth="2.4"
                    className="cloud-input-outline"
                  />
                </svg>

                <div className="motivation-cloud-inner">
                  <div className="motivation-cloud-top">
                    <label htmlFor="motivation" className="motivation-tag">
                      初心动机
                    </label>
                    <span className="motivation-sub-tip">让技能树更贴合你的兴趣并推送佳作</span>
                    <button
                      type="button"
                      className="motivation-clear"
                      onClick={() => {
                        setMotivation('');
                        setShowMotivation(false);
                      }}
                      aria-label="收起或清空学习动机"
                    >
                      <CloseIcon size={12} />
                    </button>
                  </div>
                  <textarea
                    id="motivation"
                    name="motivation"
                    rows={2}
                    value={motivation}
                    onChange={(event) => setMotivation(event.target.value)}
                    onKeyDown={handleTextareaKeyDown}
                    maxLength={200}
                    autoComplete="off"
                    placeholder="是什么让你心动？例如：看了梵高的《星月夜》，想学会厚涂笔触与强烈的情绪色彩…"
                  />
                </div>
              </div>
            )}
          </div>
        </form>

        <div className="seed-inspirations seed-inspirations-left" aria-label="灵感种子">
          <span className="inspiration-label">灵感种子</span>
          {EXAMPLES.map((example) => (
            <button
              key={example.goal}
              type="button"
              className="cloud-chip"
              onClick={() => {
                setGoal(example.goal);
                setMotivation(example.motivation);
                setShowMotivation(true);
              }}
              title={example.motivation}
            >
              {example.goal}
            </button>
          ))}
          <button type="button" className="example-link" onClick={onExample}>
            先看示例树
            <ArrowRightIcon size={13} />
          </button>
        </div>

        <div className="left-agent-foot">
          <button
            type="button"
            className={`footer-agent-btn${agentHealth?.aiEnabled ? ' is-ready' : ''}`}
            onClick={onOpenSettings}
          >
            <SparkIcon size={12} />
            {agentHealth?.aiEnabled
              ? `${agentHealth.model} · ${agentHealth.styleSkillBadge}`
              : `预装「${agentHealth?.styleSkillBadge || 'Caveman 结论优先'}」· 配置 Agent`}
          </button>
        </div>
      </section>

      {/* 右侧：共享同一片连绵山丘的「我的梦想树林」生长区 */}
      <section className="forest-landscape forest-right-stage" aria-label="我的梦想树林">
        <div className="forest-header-bar">
          <div className="forest-header-left">
            <span className="forest-label">我的梦想树林</span>
            {trees.length > 0 && (
              <span className="forest-sub-count">
                {trees.length} 棵树 · 点击继续学习
              </span>
            )}
          </div>
          {trees.length > 1 && (
            <button
              type="button"
              className="text-btn"
              onClick={onClearTrees}
            >
              清空树林
            </button>
          )}
        </div>

        {trees.length > 0 ? (
          <div className="forest-trees-meadow">
            {trees.map((entry, idx) => {
              const total = entry.tree.nodes.length;
              const done = countCompletedForTree(
                entry.goal,
                entry.tree.nodes.map((n) => n.id),
              );
              const percent = total > 0 ? Math.round((done / total) * 100) : 0;
              const theme = resolveDreamTreeTheme(entry.goal, entry.tree);
              const growth = resolveGrowthStage(done, total);
              const slot = HILL_SLOTS[idx % HILL_SLOTS.length];

              return (
                <div
                  key={entry.id}
                  className={`forest-tree-spot${percent >= 100 ? ' is-bloomed' : ''}`}
                  style={
                    {
                      '--hill-offset': `${slot.offsetY}px`,
                      '--tree-scale': slot.scale,
                      animationDelay: `${100 + idx * 75}ms`,
                    } as CSSProperties
                  }
                >
                  <button
                    type="button"
                    className="forest-tree-remove"
                    onClick={(event) => {
                      event.stopPropagation();
                      onRemoveTree(entry.id);
                    }}
                    aria-label={`移除梦想树「${entry.tree.title}」`}
                    title="移走这棵树"
                  >
                    <CloseIcon size={12} />
                  </button>

                  <button
                    type="button"
                    className="forest-tree-btn"
                    onClick={() => onOpenTree(entry)}
                    aria-label={`进入「${entry.tree.title}」学习界面，${growth.label}，已点亮 ${done}/${total} 朵云`}
                  >
                    <span className="forest-tree-figure">
                      <DreamTreeVisual
                        theme={theme}
                        completedCount={done}
                        totalCount={total}
                        size="forest"
                        hideIsland
                      />
                    </span>

                    <span className="forest-tree-plaque">
                      <span className="plaque-name">{entry.tree.title}</span>
                      <span className="plaque-meta">
                        <span className="plaque-stage">{growth.label}</span>
                        <span aria-hidden="true">·</span>
                        <span className="plaque-count">
                          {done}/{total}
                        </span>
                      </span>
                      <span className="plaque-hover-cta" aria-hidden="true">
                        继续成长
                        <ArrowRightIcon size={11} />
                      </span>
                    </span>
                  </button>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="forest-open-meadow">
            <p className="open-meadow-whisper">
              这片山丘还静静空着，在左侧云朵里种下你的第一棵梦想树吧。
            </p>
            <button
              type="button"
              className="open-meadow-link"
              onClick={onExample}
            >
              或者先参观示例梦想树
              <ArrowRightIcon size={13} />
            </button>
          </div>
        )}
      </section>
      </div>
    </main>
  );
}
