import { useEffect, useMemo, useRef, useState } from 'react';
import type { GenerateMeta, SkillNode, SkillTier, SkillTree } from '../types';
import { formatHours } from '../format';
import { resolveDreamTreeTheme, resolveGrowthStage } from '../treeTheme';
import { DreamTreeVisual } from './DreamTreeVisual';
import { SparkIcon } from './Icons';
import { SkillBlock } from './SkillBlock';

const TIER_LABELS: Record<SkillTier, string> = {
  foundation: '基础入门',
  core: '核心进阶',
  advanced: '高阶精通',
};

const STAGE_ORDINALS = ['第一境', '第二境', '第三境', '第四境', '第五境'];

function resolveStageTier(
  tier: SkillTier | undefined,
  stageIndex: number,
  totalStages: number,
): SkillTier {
  if (tier === 'foundation' || tier === 'core' || tier === 'advanced') {
    return tier;
  }
  if (stageIndex === 0) return 'foundation';
  if (stageIndex === totalStages - 1) return 'advanced';
  return 'core';
}

interface SkillTreeViewProps {
  goal: string;
  motivation: string;
  tree: SkillTree;
  meta: GenerateMeta | null;
  completed: ReadonlySet<string>;
  agentEnabled: boolean;
  inspirationAuto: boolean;
  inspirationLoading: boolean;
  onOpenNode: (node: SkillNode) => void;
  onResetProgress: () => void;
  onRegenerate?: () => void;
  onUpdateMotivation: (nextMotivation: string, regenerate?: boolean) => void;
  onSummonInspiration: () => void;
  onToggleInspirationAuto: () => void;
  onOpenSettings: () => void;
}

export function SkillTreeView({
  goal,
  motivation,
  tree,
  meta,
  completed,
  agentEnabled,
  inspirationAuto,
  inspirationLoading,
  onOpenNode,
  onResetProgress,
  onRegenerate,
  onUpdateMotivation,
  onSummonInspiration,
  onToggleInspirationAuto,
  onOpenSettings,
}: SkillTreeViewProps) {
  const [editingMotivation, setEditingMotivation] = useState(false);
  const [motivationDraft, setMotivationDraft] = useState(motivation);

  useEffect(() => {
    setMotivationDraft(motivation);
  }, [motivation]);
  const completedCount = tree.nodes.filter((node) => completed.has(node.id)).length;
  const total = tree.nodes.length;
  const percent = total > 0 ? Math.round((completedCount / total) * 100) : 0;
  const isExample = meta?.model === 'example';
  const isAgent = meta?.source === 'ai';

  const theme = useMemo(() => resolveDreamTreeTheme(goal, tree), [goal, tree]);
  const growth = useMemo(
    () => resolveGrowthStage(completedCount, total),
    [completedCount, total],
  );

  // 每当完成数增加时触发梦想树的星光上升生长脉冲
  const prevCountRef = useRef(completedCount);
  const [pulseKey, setPulseKey] = useState(0);
  useEffect(() => {
    if (completedCount > prevCountRef.current) {
      setPulseKey((k) => k + 1);
    }
    prevCountRef.current = completedCount;
  }, [completedCount]);

  let cardOffset = 0;
  const stageGroups = tree.stages
    .map((stage, stageIndex) => ({
      stage,
      stageIndex,
      nodes: tree.nodes.filter((node) => node.stageId === stage.id),
    }))
    .filter((group) => group.nodes.length > 0)
    .map((group) => {
      const start = cardOffset;
      cardOffset += group.nodes.length;
      return { ...group, start };
    });

  return (
    <main className="study-layout">
      {/* 左侧：随学习进度从树苗长成梦想树的梦幻画布 */}
      <aside className="tree-sanctuary" aria-label="梦想树成长状态">
        <div className="sanctuary-card">
          <div className="sanctuary-head">
            <span className="species-pill">{theme.species}</span>
            <span className="growth-pill">{growth.label}</span>
          </div>

          <DreamTreeVisual
            theme={theme}
            completedCount={completedCount}
            totalCount={total}
            size="stage"
            pulseKey={pulseKey}
          />

          <p className="sanctuary-hint">{growth.hint}</p>

          <div className="sanctuary-progress" aria-label="成长进度">
            <div className="sanctuary-progress-row">
              <span>已点亮 {completedCount} / {total} 朵技能云</span>
              <span className="sanctuary-percent">{percent}%</span>
            </div>
            <div
              className="progress-track"
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={percent}
              aria-label={`已掌握 ${completedCount} / ${total} 个技能`}
            >
              <div className="progress-fill" style={{ width: `${percent}%` }} />
            </div>
          </div>

          <p className="sanctuary-tagline">{theme.tagline}</p>

          {/* 初心动机与灵感纸飞机入口 */}
          <div className="sanctuary-motivation">
            <div className="sanctuary-motivation-head">
              <span className="motivation-label-pill">我的初心</span>
              {!editingMotivation && (
                <button
                  type="button"
                  className="text-btn"
                  onClick={() => setEditingMotivation(true)}
                >
                  {motivation ? '修改' : '+ 写下动机'}
                </button>
              )}
            </div>

            {editingMotivation ? (
              <div className="motivation-edit-box">
                <textarea
                  rows={2}
                  maxLength={200}
                  value={motivationDraft}
                  onChange={(event) => setMotivationDraft(event.target.value)}
                  placeholder="例如：看了梵高的《星月夜》，想学会厚涂笔触与强烈色彩…"
                />
                <div className="motivation-edit-actions">
                  <button
                    type="button"
                    className="text-btn"
                    onClick={() => {
                      setMotivationDraft(motivation);
                      setEditingMotivation(false);
                    }}
                  >
                    取消
                  </button>
                  <button
                    type="button"
                    className="ghost-btn small"
                    onClick={() => {
                      onUpdateMotivation(motivationDraft.trim(), false);
                      setEditingMotivation(false);
                    }}
                  >
                    保存初心
                  </button>
                  {!isExample && (
                    <button
                      type="button"
                      className="ghost-btn small is-accent"
                      onClick={() => {
                        onUpdateMotivation(motivationDraft.trim(), true);
                        setEditingMotivation(false);
                      }}
                    >
                      按新初心重排云海
                    </button>
                  )}
                </div>
              </div>
            ) : motivation ? (
              <p className="sanctuary-motivation-quote">「{motivation}」</p>
            ) : (
              <p className="sanctuary-motivation-empty">
                写下让你心动的作品或理由，系统会按你的方向拆解云海并推送好作品。
              </p>
            )}

            <div className="sanctuary-letter-bar">
              <button
                type="button"
                className="summon-letter-btn"
                onClick={onSummonInspiration}
                disabled={inspirationLoading}
              >
                <SparkIcon size={12} />
                {inspirationLoading ? '纸飞机送信中…' : '收一封灵感来信'}
              </button>
              <button
                type="button"
                className={`auto-push-toggle${inspirationAuto ? ' is-on' : ''}`}
                onClick={onToggleInspirationAuto}
                title="开启后，学习期间会不时轻推一封好作品赏析或初心来信"
              >
                {inspirationAuto ? '不时推送 · 开' : '不时推送 · 关'}
              </button>
            </div>
          </div>

          {tree.analysis && (
            <div className="sanctuary-analysis">
              <div className="sanctuary-analysis-head">
                <SparkIcon size={12} />
                <span>{tree.analysis.domain || 'Agent 路径洞察'}</span>
              </div>
              {tree.analysis.approach && (
                <p className="sanctuary-analysis-text">{tree.analysis.approach}</p>
              )}
              {tree.analysis.keyPillars && tree.analysis.keyPillars.length > 0 && (
                <div className="sanctuary-pillars">
                  {tree.analysis.keyPillars.map((pillar) => (
                    <span key={pillar} className="pillar-pill">
                      {pillar}
                    </span>
                  ))}
                </div>
              )}
            </div>
          )}

          {completedCount > 0 && (
            <button
              type="button"
              className="text-btn sanctuary-reset"
              onClick={onResetProgress}
            >
              重新从树苗开始
            </button>
          )}
        </div>
      </aside>

      {/* 右侧：从基础到进阶的云海技能阶梯 */}
      <section className="cloud-sky-panel">
        <header className="result-head">
          <div className="result-title-row">
            <h1>{tree.title}</h1>
            {!isExample && onRegenerate && (
              <button
                type="button"
                className="ghost-btn small"
                onClick={onRegenerate}
                title="使用当前模型重新拆解技能云朵"
              >
                <SparkIcon size={13} />
                {agentEnabled ? '重新拆解云海' : '重新生成'}
              </button>
            )}
          </div>
          <p className="result-summary">{tree.summary}</p>
          <div className="result-meta-line">
            <span>基础 → 进阶</span>
            <span aria-hidden="true">·</span>
            <span>{stageGroups.length} 境云梯</span>
            <span aria-hidden="true">·</span>
            <span>{total} 朵技能云</span>
            <span aria-hidden="true">·</span>
            <span>约 {formatHours(tree.totalHours)}</span>
            {isExample && <span className="badge">示例</span>}
            {isAgent && (
              <span className="badge badge-agent">
                Agent · {meta?.model || 'AI'}
              </span>
            )}
            {isAgent && meta?.styleSkillBadge && meta.styleSkill !== 'standard' && (
              <button
                type="button"
                className="badge badge-plugin"
                onClick={onOpenSettings}
                title="点击切换输出精简插件档位"
              >
                {meta.styleSkillBadge}
              </button>
            )}
            {!isExample && !isAgent && (
              <button
                type="button"
                className="badge badge-action"
                onClick={onOpenSettings}
              >
                本地模板 · 接入 Agent
              </button>
            )}
          </div>
        </header>

        <div className="cloud-stages">
          {stageGroups.map(({ stage, stageIndex, nodes, start }) => {
            const tier = resolveStageTier(stage.tier, stageIndex, stageGroups.length);
            const stageDone = nodes.filter((n) => completed.has(n.id)).length;
            return (
              <section className="cloud-stage" key={stage.id}>
                <header
                  className="cloud-stage-head"
                  style={{ animationDelay: `${160 + stageIndex * 55}ms` }}
                >
                  <div className="stage-head-main">
                    <span className="stage-ordinal">
                      {STAGE_ORDINALS[stageIndex] ?? `第 ${stageIndex + 1} 境`}
                    </span>
                    <h2>{stage.name}</h2>
                    <span className={`tier-badge tier-${tier}`}>
                      {TIER_LABELS[tier]}
                    </span>
                    <span className="stage-done-count">
                      {stageDone}/{nodes.length}
                    </span>
                  </div>
                  {stage.goal && <p className="cloud-stage-goal">{stage.goal}</p>}
                </header>

                <div className="cloud-grid">
                  {nodes.map((node, index) => (
                    <SkillBlock
                      key={node.id}
                      node={node}
                      sequence={node.order ?? start + index + 1}
                      delay={200 + (start + index) * 45}
                      completed={completed.has(node.id)}
                      onOpen={() => onOpenNode(node)}
                    />
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      </section>
    </main>
  );
}
