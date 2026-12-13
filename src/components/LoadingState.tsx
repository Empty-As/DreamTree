import { useEffect, useState, type CSSProperties } from 'react';
import type { AgentStep } from '../types';
import { CheckIcon } from './Icons';

const FALLBACK_MESSAGES = [
  '正在分析你想学习的技能…',
  '规划从基础到进阶的知识阶段…',
  '拆解核心技能块与先修依赖…',
  '匹配对应的学习链接与教程…',
];

interface LoadingStateProps {
  goal: string;
  steps: AgentStep[];
  agentEnabled: boolean;
  modelName?: string;
  onCancel: () => void;
}

export function LoadingState({
  goal,
  steps,
  agentEnabled,
  modelName,
  onCancel,
}: LoadingStateProps) {
  const [messageIndex, setMessageIndex] = useState(0);
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    const messageTimer = window.setInterval(() => {
      setMessageIndex((current) => (current + 1) % FALLBACK_MESSAGES.length);
    }, 2400);
    const secondTimer = window.setInterval(() => {
      setSeconds((current) => current + 1);
    }, 1000);
    return () => {
      window.clearInterval(messageTimer);
      window.clearInterval(secondTimer);
    };
  }, []);

  const runningStep = steps.find((step) => step.status === 'running');

  return (
    <main className="loading-view">
      <div className="loading-copy">
        <p className="eyebrow">
          <span className="eyebrow-dot" aria-hidden="true" />
          {agentEnabled
            ? `MODEL AGENT · ${modelName || 'AI'}`
            : '正在拼装技能树'}
        </p>
        <h2 className="loading-goal">「{goal}」</h2>
        <p className="loading-status" aria-live="polite">
          {runningStep ? `${runningStep.label}…` : FALLBACK_MESSAGES[messageIndex]}
        </p>
        <p className="loading-time">
          {seconds}s · {agentEnabled ? 'Agent 正在深度分析与拆解' : '通常几秒完成'}
        </p>
      </div>

      {steps.length > 0 && (
        <ol className="agent-steps" aria-label="Agent 分析步骤">
          {steps.map((step) => (
            <li
              key={step.id}
              className={`agent-step is-${step.status}`}
            >
              <span className="agent-step-icon" aria-hidden="true">
                {step.status === 'done' ? (
                  <CheckIcon size={12} />
                ) : (
                  <span className="agent-step-dot" />
                )}
              </span>
              <span className="agent-step-label">{step.label}</span>
              {step.detail && (
                <span className="agent-step-detail">{step.detail}</span>
              )}
            </li>
          ))}
        </ol>
      )}

      <div className="loader-clouds" aria-hidden="true">
        {Array.from({ length: 5 }, (_, index) => (
          <svg
            key={index}
            className="loader-cloud"
            viewBox="0 0 180 110"
            style={{ '--i': index } as CSSProperties}
          >
            <path
              d="M36 92 C16 92, 6 78, 10 60 C14 46, 28 38, 42 38 C50 18, 72 8, 96 14 C112 6, 134 12, 144 28 C162 28, 174 44, 172 64 C170 82, 154 92, 134 92 Z"
              fill="rgba(255, 255, 255, 0.78)"
              stroke="rgba(255, 255, 255, 0.95)"
              strokeWidth="2"
            />
          </svg>
        ))}
      </div>

      <button type="button" className="ghost-btn" onClick={onCancel}>
        取消这次生成
      </button>
    </main>
  );
}
