import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ApiError,
  generateTreeStream,
  getHealth,
  getInspirations,
} from './api';
import { SAMPLE_GOAL, SAMPLE_TREE } from './sample';
import {
  addHistory,
  clearHistory,
  countCompletedForTree,
  loadHistory,
  loadProgress,
  makeHistoryId,
  persistProgress,
  removeHistoryEntry,
  touchHistoryEntry,
  updateTreeMotivation,
} from './storage';
import type {
  AgentHealth,
  AgentStep,
  GenerateMeta,
  HistoryEntry,
  InspirationItem,
  SkillNode,
  SkillTree,
} from './types';
import { AgentSettingsModal } from './components/AgentSettingsModal';
import { HistoryMenu } from './components/HistoryMenu';
import { SparkIcon } from './components/Icons';
import { InspirationToast } from './components/InspirationToast';
import { Landing } from './components/Landing';
import { PaperPlanes } from './components/PaperPlanes';
import { LoadingState } from './components/LoadingState';
import { SkillDrawer } from './components/SkillDrawer';
import { SkillTreeView } from './components/SkillTreeView';
import { Toast } from './components/Toast';

type View = 'landing' | 'loading' | 'result' | 'error';

interface ErrorState {
  message: string;
  code: string;
}

function upsertStep(steps: AgentStep[], incoming: AgentStep): AgentStep[] {
  const index = steps.findIndex((item) => item.id === incoming.id);
  if (index === -1) return [...steps, incoming];
  const next = [...steps];
  next[index] = { ...next[index], ...incoming };
  return next;
}

export default function App() {
  const [view, setView] = useState<View>('landing');
  const [goal, setGoal] = useState('');
  const [motivation, setMotivation] = useState('');
  const [tree, setTree] = useState<SkillTree | null>(null);
  const [meta, setMeta] = useState<GenerateMeta | null>(null);
  const [agentHealth, setAgentHealth] = useState<AgentHealth | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [agentSteps, setAgentSteps] = useState<AgentStep[]>([]);
  const [history, setHistory] = useState<HistoryEntry[]>(() => loadHistory());
  const [completed, setCompleted] = useState<Set<string>>(() => new Set());
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [error, setError] = useState<ErrorState | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  // 灵感纸飞机来信状态
  const [inspirationAuto, setInspirationAuto] = useState(true);
  const [inspirationDeck, setInspirationDeck] = useState<InspirationItem[]>([]);
  const [inspirationIndex, setInspirationIndex] = useState(0);
  const [inspirationVisible, setInspirationVisible] = useState(false);
  const [inspirationLoading, setInspirationLoading] = useState(false);
  const [inspirationEntry, setInspirationEntry] = useState<HistoryEntry | null>(null);

  const abortRef = useRef<AbortController | null>(null);
  const inspAbortRef = useRef<AbortController | null>(null);

  const showToast = useCallback((message: string) => {
    setToast(message);
  }, []);

  const dismissToast = useCallback(() => {
    setToast(null);
  }, []);

  const refreshHealth = useCallback(async () => {
    try {
      const next = await getHealth();
      setAgentHealth(next);
    } catch {
      setAgentHealth(null);
    }
  }, []);

  useEffect(() => {
    void refreshHealth();
  }, [refreshHealth]);

  const openTree = useCallback(
    (
      nextTree: SkillTree,
      nextGoal: string,
      nextMeta: GenerateMeta,
      nextMotivation = '',
    ) => {
      const progress = loadProgress(nextGoal);
      setTree(nextTree);
      setGoal(nextGoal);
      setMotivation(nextMotivation);
      setMeta(nextMeta);
      setCompleted(new Set(Object.keys(progress).filter((id) => progress[id])));
      setSelectedNodeId(null);
      setError(null);
      setInspirationVisible(false);
      setInspirationDeck([]);
      setInspirationIndex(0);
      setInspirationEntry(null);
      setView('result');
      window.scrollTo(0, 0);
    },
    [],
  );

  const goHome = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
    inspAbortRef.current?.abort();
    inspAbortRef.current = null;
    setSelectedNodeId(null);
    setInspirationVisible(false);
    setView('landing');
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('example') === '1') {
      openTree(
        SAMPLE_TREE,
        SAMPLE_GOAL,
        {
          source: 'local',
          model: 'example',
          cached: false,
          generatedAt: new Date().toISOString(),
        },
        '被《空洞骑士》的手绘世界震撼，想做出属于自己的独立游戏',
      );
    }
  }, [openTree]);

  useEffect(() => {
    if (!tree || !goal) return;
    const saved = persistProgress(goal, completed);
    if (!saved && completed.size > 0) {
      showToast('进度无法保存：浏览器禁用了本地存储');
    }
  }, [tree, goal, completed, showToast]);

  const nextUncompletedSkill = useMemo(() => {
    if (!tree) return '';
    return tree.nodes.find((node) => !completed.has(node.id))?.name ?? '';
  }, [tree, completed]);

  const fetchInspirations = useCallback(
    async (
      params: {
        goal: string;
        motivation?: string;
        completedCount: number;
        totalCount: number;
        nextSkill?: string;
        refresh?: boolean;
        entry?: HistoryEntry | null;
      },
      revealAfter: boolean,
    ) => {
      inspAbortRef.current?.abort();
      const controller = new AbortController();
      inspAbortRef.current = controller;
      setInspirationLoading(true);

      try {
        const result = await getInspirations(
          {
            goal: params.goal,
            motivation: params.motivation,
            completedCount: params.completedCount,
            totalCount: params.totalCount,
            nextSkill: params.nextSkill,
            refresh: params.refresh,
          },
          controller.signal,
        );
        if (controller.signal.aborted) return;
        if (result.ok && result.items.length > 0) {
          setInspirationDeck(result.items);
          setInspirationIndex(0);
          setInspirationEntry(params.entry ?? null);
          if (revealAfter) setInspirationVisible(true);
        }
      } catch {
        /* 静默忽略取消或网络错误 */
      } finally {
        if (inspAbortRef.current === controller) {
          setInspirationLoading(false);
        }
      }
    },
    [],
  );

  // 进入学习页时预拉取本棵树的佳作与初心来信
  useEffect(() => {
    if (view !== 'result' || !tree || !goal) return;
    void fetchInspirations(
      {
        goal,
        motivation,
        completedCount: completed.size,
        totalCount: tree.nodes.length,
        nextSkill: nextUncompletedSkill,
      },
      false,
    );
    // 仅在切换树或修改初心时重新策展，避免每次点选云朵反复请求
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [view, goal, motivation, tree?.title, fetchInspirations]);

  // 不时推送调度：学习页停留片刻后首次轻推，之后每隔约 60 秒轮换推送新好作品
  useEffect(() => {
    if (!inspirationAuto || settingsOpen || selectedNodeId) return;

    if (view === 'result' && inspirationDeck.length > 0) {
      const firstTimer = window.setTimeout(() => {
        setInspirationVisible(true);
      }, 9_000);

      const periodicTimer = window.setInterval(() => {
        setInspirationIndex((idx) => (idx + 1) % inspirationDeck.length);
        setInspirationVisible(true);
      }, 60_000);

      return () => {
        window.clearTimeout(firstTimer);
        window.clearInterval(periodicTimer);
      };
    }

    // 主界面：如果用户森林里已经种下了树，片刻后轻轻飞出一封回归灵感来信
    if (view === 'landing' && history.length > 0) {
      const target = history.find((item) => Boolean(item.motivation)) ?? history[0];
      const landingTimer = window.setTimeout(() => {
        const done = countCompletedForTree(
          target.goal,
          target.tree.nodes.map((n) => n.id),
        );
        const nextSkill = target.tree.nodes[done]?.name ?? target.tree.nodes[0]?.name;
        void fetchInspirations(
          {
            goal: target.goal,
            motivation: target.motivation,
            completedCount: done,
            totalCount: target.tree.nodes.length,
            nextSkill,
            entry: target,
          },
          true,
        );
      }, 10_000);

      return () => window.clearTimeout(landingTimer);
    }
  }, [
    inspirationAuto,
    settingsOpen,
    selectedNodeId,
    view,
    inspirationDeck.length,
    history,
    fetchInspirations,
  ]);

  const handleSummonInspiration = useCallback(() => {
    if (!tree || !goal) return;
    if (inspirationDeck.length > 0 && !inspirationVisible) {
      setInspirationVisible(true);
      return;
    }
    if (inspirationDeck.length > 1) {
      setInspirationIndex((idx) => (idx + 1) % inspirationDeck.length);
      setInspirationVisible(true);
      return;
    }
    setInspirationVisible(true);
    void fetchInspirations(
      {
        goal,
        motivation,
        completedCount: completed.size,
        totalCount: tree.nodes.length,
        nextSkill: nextUncompletedSkill,
        refresh: true,
      },
      true,
    );
  }, [
    tree,
    goal,
    motivation,
    completed.size,
    nextUncompletedSkill,
    inspirationDeck.length,
    inspirationVisible,
    fetchInspirations,
  ]);

  const handleNextInspiration = useCallback(() => {
    if (inspirationDeck.length === 0) return;
    const nextIdx = inspirationIndex + 1;
    if (nextIdx < inspirationDeck.length) {
      setInspirationIndex(nextIdx);
      return;
    }
    // 翻完当前批次，请求策展一批新灵感
    const activeGoal = view === 'result' ? goal : inspirationEntry?.goal || '';
    const activeMotivation =
      view === 'result' ? motivation : inspirationEntry?.motivation || '';
    if (!activeGoal) {
      setInspirationIndex(0);
      return;
    }
    void fetchInspirations(
      {
        goal: activeGoal,
        motivation: activeMotivation,
        completedCount:
          view === 'result'
            ? completed.size
            : inspirationEntry
              ? countCompletedForTree(
                  inspirationEntry.goal,
                  inspirationEntry.tree.nodes.map((n) => n.id),
                )
              : 0,
        totalCount:
          view === 'result'
            ? (tree?.nodes.length ?? 0)
            : (inspirationEntry?.tree.nodes.length ?? 0),
        nextSkill: view === 'result' ? nextUncompletedSkill : undefined,
        refresh: true,
        entry: view === 'landing' ? inspirationEntry : null,
      },
      true,
    );
  }, [
    inspirationDeck.length,
    inspirationIndex,
    view,
    goal,
    motivation,
    completed.size,
    tree,
    nextUncompletedSkill,
    inspirationEntry,
    fetchInspirations,
  ]);

  const generate = useCallback(
    async (
      input: string,
      options: { motivation?: string; regenerate?: boolean } = {},
    ) => {
      const trimmed = input.trim();
      const trimmedMotivation = (options.motivation ?? '').trim();
      if (Array.from(trimmed).length < 2) {
        showToast('再多写一点点：至少 2 个字的目标或技能');
        return;
      }

      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;
      setGoal(trimmed);
      setMotivation(trimmedMotivation);
      setAgentSteps([]);
      setInspirationVisible(false);
      setView('loading');
      setError(null);

      try {
        const startedAt = Date.now();
        const result = await generateTreeStream(trimmed, {
          motivation: trimmedMotivation,
          regenerate: options.regenerate,
          signal: controller.signal,
          onStep: (step) => {
            setAgentSteps((current) => upsertStep(current, step));
          },
        });
        const remaining = Math.max(0, 550 - (Date.now() - startedAt));
        if (remaining > 0) {
          await new Promise((resolve) => setTimeout(resolve, remaining));
        }
        if (controller.signal.aborted) return;
        openTree(result.tree, trimmed, result.meta, trimmedMotivation);
        if (result.meta.notice) showToast(result.meta.notice);

        const entry: HistoryEntry = {
          id: makeHistoryId(),
          goal: trimmed,
          motivation: trimmedMotivation || undefined,
          createdAt: Date.now(),
          updatedAt: Date.now(),
          source: result.meta.source,
          model: result.meta.model,
          tree: result.tree,
        };
        const { history: nextHistory, saved } = addHistory(entry);
        setHistory(nextHistory);
        if (!saved) showToast('生成成功，但浏览器无法保存这棵梦想树');
      } catch (caught) {
        if (controller.signal.aborted) return;
        if (caught instanceof ApiError) {
          setError({ message: caught.message, code: caught.code });
        } else {
          setError({ message: '生成时出了点问题，请稍后重试', code: 'UNKNOWN' });
        }
        setView('error');
      } finally {
        if (abortRef.current === controller) abortRef.current = null;
      }
    },
    [openTree, showToast],
  );

  const handleOpenHistory = useCallback(
    (entry: HistoryEntry) => {
      const nextHistory = touchHistoryEntry(entry.goal);
      setHistory(nextHistory);
      openTree(
        entry.tree,
        entry.goal,
        {
          source: entry.source,
          model: entry.model || (entry.source === 'ai' ? 'AI Agent' : 'local-template'),
          personalized: entry.source === 'ai',
          agentMode: entry.source === 'ai',
          cached: true,
          generatedAt: new Date(entry.createdAt).toISOString(),
        },
        entry.motivation || '',
      );
    },
    [openTree],
  );

  const handleRemoveHistory = useCallback((id: string) => {
    const { history: nextHistory } = removeHistoryEntry(id);
    setHistory(nextHistory);
  }, []);

  const handleClearHistory = useCallback(() => {
    const { history: nextHistory } = clearHistory();
    setHistory(nextHistory);
    setInspirationVisible(false);
    showToast('梦想树林已清空');
  }, [showToast]);

  const handleToggleComplete = useCallback(
    (nodeId: string) => {
      setCompleted((current) => {
        const next = new Set(current);
        const lightingUp = !next.has(nodeId);
        if (lightingUp) next.add(nodeId);
        else next.delete(nodeId);

        // 点亮一朵新云时，若自动推送开启，轻微切换下一封灵感来信准备鼓励
        if (lightingUp && inspirationAuto && inspirationDeck.length > 0) {
          setInspirationIndex((idx) => (idx + 1) % inspirationDeck.length);
        }
        return next;
      });
      if (goal) {
        setHistory(touchHistoryEntry(goal));
      }
    },
    [goal, inspirationAuto, inspirationDeck.length],
  );

  const handleUpdateMotivation = useCallback(
    (nextMotivation: string, shouldRegenerate = false) => {
      setMotivation(nextMotivation);
      if (goal) {
        setHistory(updateTreeMotivation(goal, nextMotivation));
      }
      if (shouldRegenerate && goal) {
        void generate(goal, { motivation: nextMotivation, regenerate: true });
      } else {
        showToast('初心已更新，后续灵感与学习推荐将更贴合你的方向');
      }
    },
    [goal, generate, showToast],
  );

  const handleResetProgress = useCallback(() => {
    setCompleted(new Set());
    showToast('梦想树已回到幼苗状态');
  }, [showToast]);

  const handleSettingsSaved = useCallback(() => {
    void refreshHealth();
    showToast('Model Agent 配置已更新');
  }, [refreshHealth, showToast]);

  const selectedNode =
    tree && selectedNodeId
      ? (tree.nodes.find((node) => node.id === selectedNodeId) ?? null)
      : null;
  const selectedStage = selectedNode
    ? tree?.stages.find((stage) => stage.id === selectedNode.stageId)
    : undefined;
  const selectedPrerequisites: SkillNode[] = selectedNode
    ? (tree?.nodes.filter((node) => selectedNode.prerequisites.includes(node.id)) ?? [])
    : [];

  const agentEnabled = agentHealth?.aiEnabled === true;
  const currentInspiration = inspirationVisible
    ? (inspirationDeck[inspirationIndex] ?? null)
    : null;

  return (
    <div className="app">
      <PaperPlanes />
      <header className="topbar">
        <button
          type="button"
          className="brand"
          onClick={goHome}
          aria-label="DreamTree 首页"
        >
          <span className="brand-mark" aria-hidden="true" />
          <span className="brand-name">DREAMTREE</span>
        </button>

        <div className="topbar-actions">
          <button
            type="button"
            className={`ghost-btn small agent-pill${agentEnabled ? ' is-connected' : ''}`}
            onClick={() => setSettingsOpen(true)}
            title="配置模型 Agent（支持 DeepSeek、OpenAI、Gemini、Ollama 等）"
          >
            <span className="agent-dot" aria-hidden="true" />
            <SparkIcon size={12} />
            <span className="agent-pill-text">
              {agentEnabled ? `Agent · ${agentHealth.model}` : '配置 Agent'}
            </span>
          </button>

          {view !== 'landing' && history.length > 0 && (
            <HistoryMenu
              key={view}
              history={history}
              onOpen={handleOpenHistory}
              onRemove={handleRemoveHistory}
              onClear={handleClearHistory}
            />
          )}
          {view !== 'landing' && (
            <button type="button" className="ghost-btn small" onClick={goHome}>
              {view === 'loading' ? '取消' : '我的树林'}
            </button>
          )}
        </div>
      </header>

      {view === 'landing' && (
        <Landing
          agentHealth={agentHealth}
          trees={history}
          onGenerate={(value, nextMotivation) => {
            void generate(value, { motivation: nextMotivation });
          }}
          onOpenTree={handleOpenHistory}
          onRemoveTree={handleRemoveHistory}
          onClearTrees={handleClearHistory}
          onExample={() => {
            openTree(
              SAMPLE_TREE,
              SAMPLE_GOAL,
              {
                source: 'local',
                model: 'example',
                cached: false,
                generatedAt: new Date().toISOString(),
              },
              '被《空洞骑士》的手绘氛围与探索感震撼，想做出属于自己的独立游戏',
            );
          }}
          onOpenSettings={() => setSettingsOpen(true)}
        />
      )}

      {view === 'loading' && (
        <LoadingState
          goal={goal}
          steps={agentSteps}
          agentEnabled={agentEnabled}
          modelName={agentHealth?.model}
          onCancel={goHome}
        />
      )}

      {view === 'error' && (
        <main className="error-view">
          <p className="eyebrow">生成中断</p>
          <h1>技能树没能长出来。</h1>
          <p className="error-message">{error?.message}</p>
          <p className="error-hint">
            请检查服务连接或模型 Agent 配置；也可以清空自定义模型配置以使用内置本地路径。
          </p>
          <div className="error-actions">
            <button
              type="button"
              className="primary-btn"
              onClick={() => {
                void generate(goal, { motivation, regenerate: true });
              }}
              disabled={!goal}
            >
              再试一次
            </button>
            <button
              type="button"
              className="ghost-btn"
              onClick={() => setSettingsOpen(true)}
            >
              检查 Agent 配置
            </button>
            <button type="button" className="ghost-btn" onClick={goHome}>
              换个目标
            </button>
          </div>
        </main>
      )}

      {view === 'result' && tree && (
        <SkillTreeView
          key={`${goal}:${tree.title}:${meta?.generatedAt || ''}`}
          goal={goal}
          motivation={motivation}
          tree={tree}
          meta={meta}
          completed={completed}
          agentEnabled={agentEnabled}
          inspirationAuto={inspirationAuto}
          inspirationLoading={inspirationLoading}
          onOpenNode={(node) => setSelectedNodeId(node.id)}
          onResetProgress={handleResetProgress}
          onRegenerate={() => {
            void generate(goal, { motivation, regenerate: true });
          }}
          onUpdateMotivation={handleUpdateMotivation}
          onSummonInspiration={handleSummonInspiration}
          onToggleInspirationAuto={() => {
            setInspirationAuto((current) => {
              const next = !current;
              showToast(next ? '已开启不时灵感与好作品推送' : '已暂停自动灵感推送');
              return next;
            });
          }}
          onOpenSettings={() => setSettingsOpen(true)}
        />
      )}

      {selectedNode && tree && (
        <SkillDrawer
          key={`${selectedNode.id}:${agentEnabled ? 'ai' : 'local'}`}
          goal={goal}
          motivation={motivation}
          node={selectedNode}
          stage={selectedStage}
          prerequisites={selectedPrerequisites}
          completed={completed.has(selectedNode.id)}
          agentEnabled={agentEnabled}
          onToggle={() => handleToggleComplete(selectedNode.id)}
          onSelectNode={(nodeId) => setSelectedNodeId(nodeId)}
          onOpenSettings={() => setSettingsOpen(true)}
          onClose={() => setSelectedNodeId(null)}
        />
      )}

      {settingsOpen && (
        <AgentSettingsModal
          health={agentHealth}
          onSaved={handleSettingsSaved}
          onClose={() => setSettingsOpen(false)}
        />
      )}

      {/* 不时飞来的灵感纸飞机与好作品推送卡片 */}
      {inspirationVisible && !selectedNode && !settingsOpen && (
        <InspirationToast
          item={currentInspiration}
          loading={inspirationLoading}
          treeTitle={view === 'landing' ? inspirationEntry?.tree.title : undefined}
          onNext={handleNextInspiration}
          onEnterTree={
            view === 'landing' && inspirationEntry
              ? () => handleOpenHistory(inspirationEntry)
              : undefined
          }
          onClose={() => setInspirationVisible(false)}
        />
      )}

      <Toast message={toast} onDismiss={dismissToast} />
    </div>
  );
}
