import { useId } from 'react';
import {
  resolveGrowthStage,
  type DreamTreeTheme,
  type TreeMotif,
} from '../treeTheme';

interface DreamTreeVisualProps {
  theme: DreamTreeTheme;
  completedCount: number;
  totalCount: number;
  size?: 'stage' | 'mini' | 'forest';
  hideIsland?: boolean;
  pulseKey?: number;
}

function MotifOrnaments({
  motif,
  accent,
  blossom,
  intensity,
}: {
  motif: TreeMotif;
  accent: string;
  blossom: string;
  intensity: number; // 0..1
}) {
  if (intensity <= 0.15) return null;

  const showOuter = intensity >= 0.55;
  const showCrown = intensity >= 0.85;

  if (motif === 'music-note') {
    return (
      <g className="tree-ornaments" opacity={Math.min(1, intensity * 1.15)}>
        <g transform="translate(82 142)" className="tree-float-a">
          <path
            d="M0 10V1l7-2v8"
            fill="none"
            stroke={accent}
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="-1.8" cy="10.5" r="2.2" fill={blossom} />
          <circle cx="5.2" cy="8.5" r="2.2" fill={blossom} />
        </g>
        {showOuter && (
          <g transform="translate(202 126)" className="tree-float-b">
            <path
              d="M0 9V0l5-1.5"
              fill="none"
              stroke={accent}
              strokeWidth="1.6"
              strokeLinecap="round"
            />
            <circle cx="-1.8" cy="9.5" r="2.2" fill={blossom} />
          </g>
        )}
        {showCrown && (
          <g transform="translate(142 66)" className="tree-float-a">
            <path
              d="M0 11V1l8-2.2v9"
              fill="none"
              stroke={blossom}
              strokeWidth="1.7"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <circle cx="-2" cy="11.5" r="2.4" fill={accent} />
            <circle cx="6" cy="9.3" r="2.4" fill={accent} />
          </g>
        )}
      </g>
    );
  }

  if (motif === 'star-code') {
    return (
      <g className="tree-ornaments" opacity={Math.min(1, intensity * 1.15)}>
        {/* 发光星晶 */}
        <g transform="translate(86 146)" className="tree-float-a">
          <polygon points="0,-6 4,0 0,6 -4,0" fill={accent} opacity="0.92" />
          <polygon points="0,-3 2,0 0,3 -2,0" fill="#ffffff" />
        </g>
        {showOuter && (
          <g transform="translate(200 132)" className="tree-float-b">
            <polygon points="0,-7 4.5,0 0,7 -4.5,0" fill={blossom} opacity="0.95" />
          </g>
        )}
        {showOuter && (
          <g transform="translate(110 98)" className="tree-float-b">
            <path
              d="M-5 -2L-8 0L-5 2M5 -2L8 0L5 2"
              fill="none"
              stroke="#ffffff"
              strokeWidth="1.4"
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity="0.9"
            />
          </g>
        )}
        {showCrown && (
          <g transform="translate(146 66)" className="tree-float-a">
            <path
              d="M0 -9L2.4 -2.4L9 0L2.4 2.4L0 9L-2.4 2.4L-9 0L-2.4 -2.4Z"
              fill={blossom}
            />
          </g>
        )}
      </g>
    );
  }

  if (motif === 'sakura-art') {
    return (
      <g className="tree-ornaments" opacity={Math.min(1, intensity * 1.15)}>
        {/* 漂浮樱花瓣与微光泡 */}
        <g transform="translate(84 152) rotate(-18)" className="tree-float-a">
          <path d="M0 0C3 -5 9 -4 8 1C7 5 2 6 0 0Z" fill="#ffd9eb" />
        </g>
        <g transform="translate(198 142) rotate(22)" className="tree-float-b">
          <path d="M0 0C3 -5 9 -4 8 1C7 5 2 6 0 0Z" fill={blossom} />
        </g>
        {showOuter && (
          <>
            <circle cx="106" cy="112" r="4.5" fill="#ffffff" opacity="0.72" className="tree-float-b" />
            <circle cx="182" cy="108" r="3.5" fill={accent} opacity="0.82" className="tree-float-a" />
          </>
        )}
        {showCrown && (
          <g transform="translate(144 74)" className="tree-float-a">
            <circle cx="0" cy="-4.5" r="3.2" fill="#ffe6f2" />
            <circle cx="4.3" cy="-1.2" r="3.2" fill="#ffe6f2" />
            <circle cx="2.7" cy="3.8" r="3.2" fill="#ffe6f2" />
            <circle cx="-2.7" cy="3.8" r="3.2" fill="#ffe6f2" />
            <circle cx="-4.3" cy="-1.2" r="3.2" fill="#ffe6f2" />
            <circle cx="0" cy="0" r="2.2" fill={accent} />
          </g>
        )}
      </g>
    );
  }

  if (motif === 'game-crystal') {
    return (
      <g className="tree-ornaments" opacity={Math.min(1, intensity * 1.15)}>
        <g transform="translate(86 144)" className="tree-float-a">
          <polygon points="0,-7 5,-2 3,6 -3,6 -5,-2" fill={accent} opacity="0.92" />
          <polygon points="0,-4 2.5,-1 0,3 -2.5,-1" fill="#fffdf5" opacity="0.9" />
        </g>
        {showOuter && (
          <g transform="translate(198 134)" className="tree-float-b">
            <rect
              x="-4"
              y="-4"
              width="8"
              height="8"
              rx="1.8"
              transform="rotate(45)"
              fill={blossom}
            />
          </g>
        )}
        {showCrown && (
          <g transform="translate(144 68)" className="tree-float-a">
            <ellipse
              cx="0"
              cy="0"
              rx="14"
              ry="4.5"
              fill="none"
              stroke={accent}
              strokeWidth="1.2"
              opacity="0.7"
              transform="rotate(-14)"
            />
            <circle cx="0" cy="0" r="4.2" fill={blossom} />
          </g>
        )}
      </g>
    );
  }

  if (motif === 'feather-book') {
    return (
      <g className="tree-ornaments" opacity={Math.min(1, intensity * 1.15)}>
        <g transform="translate(84 146) rotate(-12)" className="tree-float-a">
          <path d="M-6 2L7 -3L1 4L-6 2Z" fill="#ffffff" opacity="0.92" />
          <path d="M-2 3L7 -3L2 6L-2 3Z" fill={accent} opacity="0.82" />
        </g>
        {showOuter && (
          <g transform="translate(198 128) rotate(14)" className="tree-float-b">
            <path d="M-5 2L6 -3L1 4L-5 2Z" fill="#ffffff" opacity="0.92" />
          </g>
        )}
        {showCrown && (
          <g transform="translate(144 68)" className="tree-float-a">
            <path
              d="M0 -8L2.2 -2.2L8 0L2.2 2.2L0 8L-2.2 2.2L-8 0L-2.2 -2.2Z"
              fill={blossom}
            />
          </g>
        )}
      </g>
    );
  }

  // 默认 / amber-brew / emerald-wind / gold-beacon / dream-star：星灯与晨露微光
  return (
    <g className="tree-ornaments" opacity={Math.min(1, intensity * 1.15)}>
      <g transform="translate(86 148)" className="tree-float-a">
        <circle cx="0" cy="0" r="5" fill={accent} opacity="0.32" />
        <circle cx="0" cy="0" r="2.4" fill={blossom} />
      </g>
      {showOuter && (
        <g transform="translate(198 136)" className="tree-float-b">
          <circle cx="0" cy="0" r="6" fill={accent} opacity="0.28" />
          <circle cx="0" cy="0" r="2.6" fill={blossom} />
        </g>
      )}
      {showCrown && (
        <g transform="translate(144 66)" className="tree-float-a">
          <path
            d="M0 -9L2.3 -2.3L9 0L2.3 2.3L0 9L-2.3 2.3L-9 0L-2.3 -2.3Z"
            fill={blossom}
          />
        </g>
      )}
    </g>
  );
}

export function DreamTreeVisual({
  theme,
  completedCount,
  totalCount,
  size = 'stage',
  hideIsland = false,
  pulseKey = 0,
}: DreamTreeVisualProps) {
  const uid = useId().replace(/:/g, '');
  const progress =
    totalCount > 0 ? Math.min(1, Math.max(0, completedCount / totalCount)) : 0;
  const growth = resolveGrowthStage(completedCount, totalCount);

  // 平滑成长系数（让小树苗随每一朵点亮的云连续长高与舒展）
  const trunkScaleY = 0.28 + progress * 0.72;
  const trunkScaleX = 0.45 + progress * 0.55;
  const canopyScale = 0.22 + Math.pow(progress, 0.72) * 0.86;
  const showSaplingLeaves = progress < 0.25;
  const branchAlpha = Math.max(0, Math.min(1, (progress - 0.08) / 0.28));
  const midCanopyAlpha = Math.max(0, Math.min(1, (progress - 0.16) / 0.3));
  const fullCanopyAlpha = Math.max(0, Math.min(1, (progress - 0.4) / 0.35));
  const blossomAlpha = Math.max(0, Math.min(1, (progress - 0.52) / 0.35));
  const crownHaloAlpha = Math.max(0.18, Math.min(0.95, 0.2 + progress * 0.75));

  return (
    <div
      className={`dream-tree-visual is-${size}${progress >= 1 ? ' is-bloomed' : ''}`}
      data-stage={growth.stage}
    >
      <svg
        viewBox="0 0 288 320"
        className="dream-tree-svg"
        role="img"
        aria-label={`${theme.species}，${growth.label}，进度 ${completedCount}/${totalCount}`}
      >
        <defs>
          <radialGradient id={`halo-${uid}`} cx="50%" cy="46%" r="50%">
            <stop offset="0%" stopColor={theme.haloColor} />
            <stop offset="65%" stopColor={theme.haloColor} stopOpacity="0.18" />
            <stop offset="100%" stopColor={theme.haloColor} stopOpacity="0" />
          </radialGradient>

          <linearGradient id={`trunk-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor={theme.trunkStart} />
            <stop offset="100%" stopColor={theme.trunkEnd} />
          </linearGradient>

          <radialGradient id={`canopy-a-${uid}`} cx="36%" cy="30%" r="72%">
            <stop offset="0%" stopColor={theme.canopyLight} />
            <stop offset="52%" stopColor={theme.canopyMid} />
            <stop offset="100%" stopColor={theme.canopyDeep} />
          </radialGradient>

          <radialGradient id={`canopy-b-${uid}`} cx="62%" cy="28%" r="70%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
            <stop offset="45%" stopColor={theme.canopyLight} />
            <stop offset="100%" stopColor={theme.canopyMid} />
          </radialGradient>

          <linearGradient id={`ground-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor={theme.groundStart} />
            <stop offset="100%" stopColor={theme.groundEnd} />
          </linearGradient>

          <filter id={`soft-glow-${uid}`} x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="4" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* 梦幻背景光晕 */}
        <circle
          cx="144"
          cy={215 - progress * 75}
          r={58 + progress * 68}
          fill={`url(#halo-${uid})`}
          opacity={crownHaloAlpha}
          className="tree-halo"
        />

        {/* 100% 盛放时的极光光环 */}
        {progress >= 0.85 && (
          <ellipse
            cx="144"
            cy="132"
            rx="98"
            ry="66"
            fill="none"
            stroke={theme.blossomColor}
            strokeWidth="1.2"
            strokeDasharray="4 7"
            opacity={(progress - 0.8) * 3.5}
            className="tree-aurora-ring"
          />
        )}

        {/* 底座：学习页用云丘浮岛；森林山丘里则直接扎根，只留柔和树影 */}
        {hideIsland ? (
          <ellipse
            cx="144"
            cy="262"
            rx={34 + progress * 22}
            ry="8"
            fill={theme.trunkEnd}
            opacity="0.16"
          />
        ) : (
          <g className="tree-island">
            <ellipse cx="144" cy="274" rx="88" ry="18" fill={theme.haloColor} opacity="0.28" />
            <path
              d="M58 264 C66 244, 96 238, 120 246 C132 235, 162 235, 174 246 C198 238, 224 246, 230 264 C224 277, 198 282, 144 282 C90 282, 64 277, 58 264 Z"
              fill={`url(#ground-${uid})`}
            />
            <path
              d="M78 262 C92 252, 122 250, 144 252 C172 250, 198 253, 210 262"
              fill="none"
              stroke="#ffffff"
              strokeWidth="2.2"
              strokeLinecap="round"
              opacity="0.7"
            />
          </g>
        )}

        {/* 树体主体（以底部根基 144,258 为原点平滑生长） */}
        <g className="tree-sway">
          {/* 树干与主分枝 */}
          <g
            style={{
              transformOrigin: '144px 258px',
              transform: `scale(${trunkScaleX}, ${trunkScaleY})`,
              transition: 'transform 0.85s cubic-bezier(0.22, 1, 0.36, 1)',
            }}
          >
            {/* 主树干：优雅微曲的绘本线条 */}
            <path
              d="M137 260 C139 230, 140 202, 141 168 C142 152, 143 138, 144 128 C146 142, 148 164, 150 198 C151 224, 153 246, 156 260 C150 262, 142 262, 137 260 Z"
              fill={`url(#trunk-${uid})`}
            />
            {/* 树根轻轻抓地 */}
            <path
              d="M138 258 C131 261, 125 262, 120 264 M154 258 C161 261, 168 262, 173 264"
              fill="none"
              stroke={theme.trunkEnd}
              strokeWidth="2.6"
              strokeLinecap="round"
              opacity="0.65"
            />
            {/* 左右舒展分枝 */}
            <g opacity={branchAlpha} style={{ transition: 'opacity 0.6s ease' }}>
              <path
                d="M142 198 C126 186, 112 174, 98 160"
                fill="none"
                stroke={`url(#trunk-${uid})`}
                strokeWidth="4.5"
                strokeLinecap="round"
              />
              <path
                d="M147 186 C164 174, 180 162, 194 148"
                fill="none"
                stroke={`url(#trunk-${uid})`}
                strokeWidth="4.2"
                strokeLinecap="round"
              />
              <path
                d="M144 162 C132 146, 122 134, 114 120"
                fill="none"
                stroke={`url(#trunk-${uid})`}
                strokeWidth="3.2"
                strokeLinecap="round"
              />
              <path
                d="M146 156 C158 142, 168 130, 176 116"
                fill="none"
                stroke={`url(#trunk-${uid})`}
                strokeWidth="3"
                strokeLinecap="round"
              />
            </g>
          </g>

          {/* 0% ~ 25% 阶段：发光小嫩芽两片初叶 */}
          <g
            style={{
              transformOrigin: '144px 226px',
              transform: `translateY(${(1 - progress * 2) * 0}px) scale(${showSaplingLeaves ? 1 : 0.4})`,
              opacity: showSaplingLeaves ? 1 : 0,
              transition: 'opacity 0.6s ease, transform 0.7s ease',
            }}
          >
            <path
              d="M144 224 C132 214, 120 212, 117 201 C128 198, 140 206, 144 220 Z"
              fill={`url(#canopy-a-${uid})`}
            />
            <path
              d="M145 221 C157 210, 170 207, 174 195 C162 193, 150 202, 145 217 Z"
              fill={`url(#canopy-b-${uid})`}
            />
            {/* 嫩芽尖的晨露微光 */}
            <circle
              cx="144"
              cy="205"
              r="4"
              fill={theme.blossomColor}
              filter={`url(#soft-glow-${uid})`}
              className="tree-twinkle"
            />
          </g>

          {/* 成长中的梦幻云叶树冠（由多团柔软半透明云叶叠成，随进度层层绽放） */}
          <g
            style={{
              transformOrigin: '144px 168px',
              transform: `translateY(${(1 - progress) * 52}px) scale(${canopyScale})`,
              opacity: progress > 0.02 ? 1 : 0,
              transition:
                'transform 0.9s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.6s ease',
            }}
          >
            {/* 底层深色云叶 */}
            <g opacity={0.92}>
              <circle cx="144" cy="144" r="46" fill={`url(#canopy-a-${uid})`} />
              <circle
                cx="104"
                cy="158"
                r="34"
                fill={`url(#canopy-a-${uid})`}
                opacity={midCanopyAlpha}
              />
              <circle
                cx="186"
                cy="156"
                r="35"
                fill={`url(#canopy-a-${uid})`}
                opacity={midCanopyAlpha}
              />
            </g>

            {/* 中层丰盈树冠 */}
            <g opacity={midCanopyAlpha} style={{ transition: 'opacity 0.6s ease' }}>
              <circle cx="118" cy="126" r="36" fill={`url(#canopy-a-${uid})`} />
              <circle cx="172" cy="126" r="36" fill={`url(#canopy-a-${uid})`} />
              <circle cx="144" cy="108" r="38" fill={`url(#canopy-b-${uid})`} opacity="0.92" />
            </g>

            {/* 高阶外扩繁茂云冠 */}
            <g opacity={fullCanopyAlpha} style={{ transition: 'opacity 0.65s ease' }}>
              <circle cx="84" cy="148" r="26" fill={`url(#canopy-b-${uid})`} opacity="0.86" />
              <circle cx="204" cy="144" r="27" fill={`url(#canopy-b-${uid})`} opacity="0.86" />
              <circle cx="144" cy="88" r="30" fill={`url(#canopy-b-${uid})`} opacity="0.94" />
            </g>

            {/* 顶部柔光高光云团 */}
            <ellipse
              cx="134"
              cy="112"
              rx="28"
              ry="16"
              fill="#ffffff"
              opacity={0.38 + progress * 0.22}
            />

            {/* 含苞与盛放的微光花朵 / 梦境果实 */}
            <g
              opacity={blossomAlpha}
              filter={`url(#soft-glow-${uid})`}
              style={{ transition: 'opacity 0.65s ease' }}
            >
              <circle cx="114" cy="140" r="4.2" fill={theme.blossomColor} className="tree-twinkle" />
              <circle cx="170" cy="134" r="4.6" fill={theme.accentColor} className="tree-twinkle-delay" />
              <circle cx="144" cy="102" r="5" fill={theme.blossomColor} className="tree-twinkle" />
              <circle cx="96" cy="154" r="3.4" fill={theme.blossomColor} className="tree-twinkle-delay" />
              <circle cx="192" cy="150" r="3.8" fill={theme.accentColor} className="tree-twinkle" />
              <circle cx="132" cy="126" r="3.2" fill="#ffffff" className="tree-twinkle-delay" />
              <circle cx="158" cy="116" r="3.6" fill={theme.blossomColor} className="tree-twinkle" />
            </g>
          </g>

          {/* 与当前学习技能相关的梦幻漂浮主题意象 */}
          <MotifOrnaments
            motif={theme.id}
            accent={theme.accentColor}
            blossom={theme.blossomColor}
            intensity={progress}
          />
        </g>

        {/* 点亮云朵时的微光粒子上升反馈 */}
        <g key={pulseKey} className={pulseKey > 0 ? 'tree-spark-burst' : 'tree-ambient-dust'}>
          <circle cx="116" cy="212" r="2.2" fill={theme.blossomColor} opacity="0.75" />
          <circle cx="172" cy="204" r="2" fill={theme.accentColor} opacity="0.72" />
          <circle cx="144" cy="186" r="2.4" fill="#ffffff" opacity="0.82" />
          <circle cx="128" cy="162" r="1.8" fill={theme.accentColor} opacity="0.65" />
          <circle cx="164" cy="156" r="2" fill={theme.blossomColor} opacity="0.7" />
        </g>
      </svg>
    </div>
  );
}
