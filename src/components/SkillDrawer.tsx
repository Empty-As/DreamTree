import { useEffect, useMemo, useRef, useState } from 'react';
import type {
  RecommendedResource,
  SkillNode,
  SkillResourcesData,
  SkillStage,
  VideoItem,
} from '../types';
import { getSkillResources, getVideos } from '../api';
import { formatHours } from '../format';
import { buildLearningResources } from '../../shared/learning-resources.js';
import {
  CATEGORY_LABELS,
  ArrowRightIcon,
  CategoryIcon,
  CheckIcon,
  ClockIcon,
  CloseIcon,
  SparkIcon,
} from './Icons';
import { VideoList } from './VideoList';

interface VideoState {
  status: 'loading' | 'ready' | 'error';
  videos: VideoItem[];
  message: string;
  fallbackUrl: string;
}

interface AgentResourceState {
  status: 'idle' | 'loading' | 'ready' | 'unconfigured' | 'error';
  data: SkillResourcesData | null;
  model?: string;
  styleSkillBadge?: string;
  message?: string;
}

interface SkillDrawerProps {
  goal: string;
  motivation?: string;
  node: SkillNode;
  stage?: SkillStage;
  prerequisites: SkillNode[];
  completed: boolean;
  agentEnabled: boolean;
  onToggle: () => void;
  onSelectNode: (nodeId: string) => void;
  onOpenSettings: () => void;
  onClose: () => void;
}

function fallbackSearchUrl(keyword: string): string {
  return `https://search.bilibili.com/all?keyword=${encodeURIComponent(keyword)}`;
}

export function SkillDrawer({
  goal,
  motivation,
  node,
  stage,
  prerequisites,
  completed,
  agentEnabled,
  onToggle,
  onSelectNode,
  onOpenSettings,
  onClose,
}: SkillDrawerProps) {
  const [activeKeyword, setActiveKeyword] = useState<string | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);
  const [agentRefreshKey, setAgentRefreshKey] = useState(0);

  const [videoState, setVideoState] = useState<VideoState>({
    status: 'loading',
    videos: [],
    message: '',
    fallbackUrl: fallbackSearchUrl(node.keywords[0] ?? node.name),
  });

  const [agentState, setAgentState] = useState<AgentResourceState>(() => ({
    status: agentEnabled ? 'loading' : 'unconfigured',
    data:
      node.recommendedResources && node.recommendedResources.length > 0
        ? {
            studyGuide: '',
            keyConcepts: [],
            links: node.recommendedResources,
          }
        : null,
  }));

  const drawerRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  const keywordsToFetch = useMemo(() => {
    const source = activeKeyword ? [activeKeyword] : node.keywords.slice(0, 2);
    return Array.from(new Set(source.filter(Boolean))).slice(0, 2);
  }, [activeKeyword, node.keywords]);

  const searchTerm = activeKeyword ?? node.keywords[0] ?? node.name;
  const learningResources = useMemo(
    () => buildLearningResources(searchTerm, node.category),
    [searchTerm, node.category],
  );

  // 调用 Model Agent 获取该技能块的专属学习链接与学习指南
  useEffect(() => {
    if (!agentEnabled) {
      setAgentState((current) => ({
        status: 'unconfigured',
        data:
          current.data ||
          (node.recommendedResources && node.recommendedResources.length > 0
            ? {
                studyGuide: '',
                keyConcepts: [],
                links: node.recommendedResources,
              }
            : null),
      }));
      return;
    }

    const controller = new AbortController();
    setAgentState((current) => ({
      ...current,
      status: 'loading',
      message: undefined,
    }));

    getSkillResources(
      {
        goal,
        motivation,
        node,
        stage,
        refresh: agentRefreshKey > 0,
      },
      controller.signal,
    ).then((result) => {
      if (controller.signal.aborted) return;
      if (result.ok && result.data) {
        setAgentState({
          status: 'ready',
          data: result.data,
          model: result.model,
          styleSkillBadge: result.styleSkillBadge,
        });
      } else if (result.code === 'AGENT_NOT_CONFIGURED') {
        setAgentState((current) => ({
          ...current,
          status: 'unconfigured',
          message: result.message,
        }));
      } else {
        setAgentState((current) => ({
          ...current,
          status: 'error',
          message: result.message || 'Agent 推荐学习链接暂时不可用',
        }));
      }
    });

    return () => controller.abort();
  }, [agentEnabled, agentRefreshKey, goal, motivation, node, stage]);

  // 搜索 B站课程
  useEffect(() => {
    const controller = new AbortController();
    setVideoState((current) => ({
      ...current,
      status: 'loading',
      message: '',
    }));

    Promise.allSettled(
      keywordsToFetch.map((keyword) => getVideos(keyword, controller.signal)),
    ).then((results) => {
      if (controller.signal.aborted) return;
      const merged: VideoItem[] = [];
      const seen = new Set<string>();
      let fallbackUrl = '';
      let message = '';

      for (const result of results) {
        if (result.status !== 'fulfilled') {
          if (!message) message = '视频资源加载失败';
          continue;
        }
        const value = result.value;
        if (!fallbackUrl) fallbackUrl = value.fallbackUrl;
        if (!value.ok && value.message && !message) message = value.message;
        for (const video of value.items) {
          if (seen.has(video.bvid)) continue;
          seen.add(video.bvid);
          merged.push(video);
        }
      }

      merged.sort((a, b) => b.play - a.play);
      setVideoState({
        status: merged.length > 0 ? 'ready' : 'error',
        videos: merged.slice(0, 8),
        message:
          message ||
          (merged.length > 0 ? '' : '没有搜到相关视频，换个关键词试试'),
        fallbackUrl:
          fallbackUrl || fallbackSearchUrl(keywordsToFetch[0] ?? node.name),
      });
    });

    return () => controller.abort();
  }, [keywordsToFetch, refreshKey, node.name]);

  useEffect(() => {
    const previousFocus =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key !== 'Tab' || !drawerRef.current) return;
      const focusable = Array.from(
        drawerRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input:not([disabled])',
        ),
      ).filter((element) => element.offsetParent !== null);
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = previousOverflow;
      previousFocus?.focus?.();
    };
  }, [onClose]);

  const curatedLinks: RecommendedResource[] = agentState.data?.links ?? [];

  return (
    <div
      className="drawer-layer"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <aside
        className="drawer"
        role="dialog"
        aria-modal="true"
        aria-labelledby="skill-drawer-title"
        ref={drawerRef}
      >
        <header className="drawer-head">
          <div className="drawer-eyebrow">
            {node.order && <span>#{String(node.order).padStart(2, '0')}</span>}
            {node.order && <span aria-hidden="true">·</span>}
            <span>{stage?.name ?? '技能'}</span>
            <span aria-hidden="true">·</span>
            <span>{CATEGORY_LABELS[node.category]}</span>
            <span aria-hidden="true">·</span>
            <span>LV.{node.level}</span>
          </div>
          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            aria-label="关闭技能详情"
            ref={closeRef}
          >
            <CloseIcon size={18} />
          </button>
        </header>

        <div className="drawer-body">
          <h2 id="skill-drawer-title">{node.name}</h2>
          <p className="drawer-desc">{node.description}</p>

          <div className="drawer-stats">
            <span className="drawer-stat">
              <ClockIcon size={14} />
              {formatHours(node.hours)}
            </span>
            <span className="drawer-stat">
              <CategoryIcon category={node.category} size={14} />
              {CATEGORY_LABELS[node.category]}
            </span>
            {prerequisites.length > 0 && (
              <span className="drawer-stat drawer-prereqs">
                <span>先修：</span>
                {prerequisites.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    className="prereq-link"
                    onClick={() => onSelectNode(item.id)}
                  >
                    {item.name}
                  </button>
                ))}
              </span>
            )}
          </div>

          <section className="drawer-section">
            <h3>学完你能</h3>
            <ul className="outcome-list">
              {node.outcomes.map((outcome) => (
                <li key={outcome}>{outcome}</li>
              ))}
            </ul>
          </section>

          <section className="starter-card">
            <h3>30 分钟最小练习</h3>
            <p>{node.starter}</p>
          </section>

          {/* Model Agent 推荐学习链接 */}
          <section className="drawer-section agent-resources">
            <div className="section-head">
              <div className="section-head-title">
                <h3>
                  <SparkIcon size={11} /> Agent 推荐学习链接
                </h3>
                {agentState.model && (
                  <span className="resource-hint">{agentState.model}</span>
                )}
                {agentState.styleSkillBadge &&
                  agentState.styleSkillBadge !== '标准模式' && (
                    <span className="resource-hint">{agentState.styleSkillBadge}</span>
                  )}
              </div>
              {agentEnabled && (
                <button
                  type="button"
                  className="text-btn"
                  disabled={agentState.status === 'loading'}
                  onClick={() => setAgentRefreshKey((current) => current + 1)}
                >
                  {agentState.status === 'loading' ? '检索中…' : '重新推荐'}
                </button>
              )}
            </div>

            {agentState.data?.studyGuide && (
              <p className="agent-study-guide">{agentState.data.studyGuide}</p>
            )}

            {agentState.data?.keyConcepts &&
              agentState.data.keyConcepts.length > 0 && (
                <div className="concept-chips" aria-label="核心知识点">
                  {agentState.data.keyConcepts.map((concept) => (
                    <span key={concept} className="concept-chip">
                      {concept}
                    </span>
                  ))}
                </div>
              )}

            {agentState.status === 'loading' && curatedLinks.length === 0 && (
              <div className="agent-link-skeletons" aria-busy="true">
                <div className="agent-link-skeleton" />
                <div className="agent-link-skeleton" />
                <div className="agent-link-skeleton" />
              </div>
            )}

            {curatedLinks.length > 0 && (
              <div className="agent-links">
                {curatedLinks.map((item) => (
                  <a
                    key={item.id}
                    className="agent-link-card"
                    href={item.url}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <div className="agent-link-top">
                      <span className="agent-link-title">{item.title}</span>
                      <ArrowRightIcon size={13} />
                    </div>
                    {item.reason && (
                      <p className="agent-link-reason">{item.reason}</p>
                    )}
                    <div className="agent-link-meta">
                      <span className="agent-tag">{item.platform}</span>
                      <span className="agent-tag">{item.type}</span>
                      <span className="agent-tag is-kind">
                        {item.verified
                          ? '已验证直达'
                          : item.linkKind === 'direct'
                            ? '官方入口'
                            : '精准搜索'}
                      </span>
                    </div>
                  </a>
                ))}
              </div>
            )}

            {agentState.status === 'error' && curatedLinks.length === 0 && (
              <div className="agent-callout">
                <p>{agentState.message || 'Agent 推荐链接暂时不可用'}</p>
                <button
                  type="button"
                  className="ghost-btn small"
                  onClick={() => setAgentRefreshKey((current) => current + 1)}
                >
                  重试推荐
                </button>
              </div>
            )}

            {agentState.status === 'unconfigured' && (
              <div className="agent-callout">
                <p>
                  配置 Model Agent 后，可为「{node.name}」自动检索官方文档、精品教程和学习指南。
                </p>
                <button
                  type="button"
                  className="ghost-btn small"
                  onClick={onOpenSettings}
                >
                  <SparkIcon size={12} />
                  配置 Model Agent
                </button>
              </div>
            )}
          </section>

          <section className="drawer-section external-resources">
            <div className="section-head">
              <h3>正规学习平台直达</h3>
              <span className="resource-hint">平台搜索页</span>
            </div>
            <div className="resource-links">
              {learningResources.map((resource) => (
                <a
                  className="resource-link"
                  key={resource.id}
                  href={resource.url}
                  target="_blank"
                  rel="noreferrer"
                >
                  <span className="resource-name">{resource.name}</span>
                  <span className="resource-note">{resource.note}</span>
                  <ArrowRightIcon size={13} />
                </a>
              ))}
            </div>
            <p className="video-note">以上链接会打开对应平台的搜索页，免费与付费课程均有。</p>
          </section>

          <section className="drawer-section resources">
            <div className="section-head">
              <div className="section-head-title">
                <h3>B站学习资源</h3>
                <span className="sort-note">课程优先 · 播放量</span>
              </div>
              <button
                type="button"
                className="text-btn"
                onClick={() => setRefreshKey((current) => current + 1)}
              >
                换一批
              </button>
            </div>

            <div className="keyword-chips" aria-label="搜索关键词">
              {node.keywords.map((keyword) => {
                const active = (activeKeyword ?? node.keywords[0]) === keyword;
                return (
                  <button
                    key={keyword}
                    type="button"
                    className={`keyword-chip${active ? ' is-active' : ''}`}
                    aria-pressed={active}
                    onClick={() => setActiveKeyword(keyword)}
                  >
                    {keyword}
                  </button>
                );
              })}
            </div>

            <VideoList
              status={videoState.status}
              videos={videoState.videos}
              message={videoState.message}
              fallbackUrl={videoState.fallbackUrl}
              onRetry={() => setRefreshKey((current) => current + 1)}
            />
            <p className="video-note">优先展示教程/课程，再按播放量排序；来自 B站公开接口。</p>
          </section>
        </div>

        <footer className="drawer-foot">
          <button
            type="button"
            className={`complete-btn${completed ? ' is-done' : ''}`}
            onClick={onToggle}
            aria-pressed={completed}
          >
            {completed ? (
              <>
                <CheckIcon size={16} />
                已掌握
              </>
            ) : (
              '标记为已掌握'
            )}
          </button>
          <a
            className="drawer-search-link"
            href={videoState.fallbackUrl}
            target="_blank"
            rel="noreferrer"
          >
            在 B站搜索
          </a>
        </footer>
      </aside>
    </div>
  );
}
