import { useId } from 'react';
import type { SkillNode } from '../types';
import { formatHours } from '../format';
import { CategoryIcon, CheckIcon } from './Icons';

interface SkillBlockProps {
  node: SkillNode;
  sequence: number;
  completed: boolean;
  onOpen: () => void;
  delay?: number;
}

/**
 * 3 种蓬松度与弧度各不相同的手绘感云朵轮廓（viewBox 0 0 320 210）
 * 中央留出宽阔饱满的视觉安全区承载技能标题与说明。
 */
const CLOUD_PATHS = [
  // 变体 0：圆润积云
  'M66 178 C32 178, 12 156, 15 128 C17 104, 34 86, 56 82 C62 46, 94 22, 132 26 C150 12, 184 10, 206 28 C236 22, 268 42, 274 74 C296 80, 310 102, 306 128 C302 158, 280 178, 248 178 C222 184, 188 184, 160 180 C130 184, 94 184, 66 178 Z',
  // 变体 1：舒展晴空云
  'M58 176 C26 174, 10 150, 16 122 C20 98, 40 82, 64 80 C74 44, 110 22, 148 30 C168 14, 204 14, 224 34 C252 30, 276 50, 280 78 C300 86, 312 110, 304 138 C296 164, 272 178, 240 178 C206 184, 154 184, 120 180 C94 184, 74 180, 58 176 Z',
  // 变体 2：轻盈晨雾云
  'M68 178 C34 178, 12 154, 14 126 C16 100, 38 78, 62 76 C70 42, 100 18, 138 22 C164 10, 198 16, 214 36 C244 26, 276 46, 278 78 C300 84, 312 106, 306 134 C300 162, 276 178, 244 178 C216 182, 182 186, 152 180 C122 186, 92 182, 68 178 Z',
];

const CLOUD_UNDER_ARCS = [
  'M54 164 C96 176, 220 176, 266 162',
  'M48 162 C98 175, 224 174, 268 160',
  'M56 164 C104 176, 218 175, 262 162',
];

export function SkillBlock({
  node,
  sequence,
  completed,
  onOpen,
  delay,
}: SkillBlockProps) {
  const uid = useId().replace(/:/g, '');
  const variant = (sequence - 1) % CLOUD_PATHS.length;
  const cloudPath = CLOUD_PATHS[variant];
  const underArc = CLOUD_UNDER_ARCS[variant];
  const floatDuration = 5.8 + (sequence % 4) * 0.9;
  const floatDelay = -((sequence % 5) * 1.1);

  return (
    <button
      type="button"
      className={`cloud-skill${completed ? ' is-done' : ''} cloud-variant-${variant}`}
      onClick={onOpen}
      title={node.description}
      style={
        {
          ...(delay === undefined ? {} : { animationDelay: `${delay}ms` }),
          '--float-duration': `${floatDuration}s`,
          '--float-delay': `${floatDelay}s`,
        } as React.CSSProperties
      }
      aria-label={`第 ${sequence} 朵技能云，${node.name}，${completed ? '已点亮' : '未点亮'}，点击查看学习链接`}
    >
      <svg
        className="cloud-bg-svg"
        viewBox="0 0 320 206"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <defs>
          <radialGradient id={`cloud-fill-${uid}`} cx="42%" cy="24%" r="76%">
            {completed ? (
              <>
                <stop offset="0%" stopColor="#fffdf7" />
                <stop offset="56%" stopColor="#fff3d6" />
                <stop offset="100%" stopColor="#dceeff" />
              </>
            ) : (
              <>
                <stop offset="0%" stopColor="#ffffff" />
                <stop offset="62%" stopColor="#f1f8ff" />
                <stop offset="100%" stopColor="#d9ecff" />
              </>
            )}
          </radialGradient>
        </defs>

        {/* 主云体 */}
        <path
          d={cloudPath}
          fill={`url(#cloud-fill-${uid})`}
          stroke={completed ? 'rgba(244, 198, 118, 0.72)' : 'rgba(255, 255, 255, 0.95)'}
          strokeWidth="2.4"
          className="cloud-body-path"
        />

        {/* 云底轻柔立体暗部弧线 */}
        <path
          d={underArc}
          fill="none"
          stroke={completed ? 'rgba(232, 184, 108, 0.28)' : 'rgba(128, 178, 232, 0.24)'}
          strokeWidth="7"
          strokeLinecap="round"
        />

        {/* 点亮云朵时的微光小星点 */}
        {completed && (
          <g className="cloud-sparkles">
            <path
              d="M254 58 L256 63 L261 65 L256 67 L254 72 L252 67 L247 65 L252 63 Z"
              fill="#f0be67"
            />
            <circle cx="72" cy="64" r="2.4" fill="#f3c978" opacity="0.85" />
          </g>
        )}
      </svg>

      <span className="cloud-content">
        <span className="cloud-meta-top">
          <span className="cloud-icon">
            <CategoryIcon category={node.category} size={14} />
          </span>
          <span className="cloud-step-num">
            {String(sequence).padStart(2, '0')}
          </span>
          <span className="cloud-hours">{formatHours(node.hours)}</span>
          {completed && (
            <span className="cloud-done-star" aria-hidden="true">
              <CheckIcon size={11} />
            </span>
          )}
        </span>

        <span className="cloud-title">{node.name}</span>

        <span className="cloud-desc">{node.description}</span>

        <span className="cloud-foot">
          <span className="cloud-link-hint">
            {completed ? '已点亮 · 温习链接' : '轻点查看学习链接'}
          </span>
        </span>
      </span>
    </button>
  );
}
