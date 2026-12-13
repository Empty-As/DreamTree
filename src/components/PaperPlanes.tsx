import type { CSSProperties } from 'react';

type PlaneTone = 'blue' | 'pearl' | 'ice' | 'gold';

interface PlaneSpec {
  size: number;
  left: string;
  bottom: string;
  dx: string;
  dy: string;
  duration: number;
  delay: number;
  rotate: string;
  opacity: number;
  tone: PlaneTone;
}

const PLANES: PlaneSpec[] = [
  { size: 44, left: '4%', bottom: '-6vh', dx: '58vw', dy: '112vh', duration: 30, delay: -6, rotate: '-7deg', opacity: 0.85, tone: 'pearl' },
  { size: 28, left: '16%', bottom: '4vh', dx: '48vw', dy: '98vh', duration: 24, delay: -18, rotate: '4deg', opacity: 0.7, tone: 'blue' },
  { size: 54, left: '28%', bottom: '-16vh', dx: '64vw', dy: '124vh', duration: 34, delay: -12, rotate: '-12deg', opacity: 0.55, tone: 'ice' },
  { size: 22, left: '38%', bottom: '12vh', dx: '42vw', dy: '92vh', duration: 21, delay: -4, rotate: '8deg', opacity: 0.8, tone: 'gold' },
  { size: 38, left: '48%', bottom: '-8vh', dx: '56vw', dy: '108vh', duration: 27, delay: -22, rotate: '-4deg', opacity: 0.8, tone: 'blue' },
  { size: 32, left: '58%', bottom: '8vh', dx: '46vw', dy: '100vh', duration: 23, delay: -9, rotate: '-9deg', opacity: 0.75, tone: 'pearl' },
  { size: 50, left: '68%', bottom: '-14vh', dx: '62vw', dy: '122vh', duration: 33, delay: -28, rotate: '-6deg', opacity: 0.5, tone: 'ice' },
  { size: 26, left: '78%', bottom: '2vh', dx: '44vw', dy: '96vh', duration: 22, delay: -14, rotate: '6deg', opacity: 0.8, tone: 'gold' },
  { size: 40, left: '86%', bottom: '-4vh', dx: '54vw', dy: '110vh', duration: 29, delay: -2, rotate: '-10deg', opacity: 0.65, tone: 'pearl' },
  { size: 24, left: '10%', bottom: '18vh', dx: '46vw', dy: '88vh', duration: 19, delay: -24, rotate: '3deg', opacity: 0.72, tone: 'ice' },
  { size: 34, left: '34%', bottom: '-20vh', dx: '50vw', dy: '118vh', duration: 31, delay: -16, rotate: '-8deg', opacity: 0.7, tone: 'blue' },
  { size: 30, left: '62%', bottom: '-18vh', dx: '52vw', dy: '116vh', duration: 28, delay: -30, rotate: '5deg', opacity: 0.6, tone: 'pearl' },
  { size: 20, left: '72%', bottom: '16vh', dx: '40vw', dy: '84vh', duration: 18, delay: -8, rotate: '-5deg', opacity: 0.85, tone: 'gold' },
  { size: 36, left: '92%', bottom: '-10vh', dx: '48vw', dy: '104vh', duration: 26, delay: -20, rotate: '-3deg', opacity: 0.65, tone: 'ice' },
];

export function PaperPlanes() {
  return (
    <div className="paper-planes" aria-hidden="true">
      {PLANES.map((plane, index) => (
        <span
          key={index}
          className={`paper-plane paper-plane-${plane.tone}`}
          style={
            {
              '--plane-size': `${plane.size}px`,
              '--plane-left': plane.left,
              '--plane-bottom': plane.bottom,
              '--plane-dx': plane.dx,
              '--plane-dy': plane.dy,
              '--plane-duration': `${plane.duration}s`,
              '--plane-delay': `${plane.delay}s`,
              '--plane-rotate': plane.rotate,
              '--plane-opacity': plane.opacity,
            } as CSSProperties
          }
        >
          <svg viewBox="0 0 64 64" aria-hidden="true">
            <path
              d="M3 28 L61 7 L32 59 L25 36 Z"
              fill="currentColor"
              stroke="rgba(255, 255, 255, 0.55)"
              strokeWidth="1"
              strokeLinejoin="round"
            />
            <path
              d="M61 7 L32 59 L25 36 Z"
              fill="var(--plane-shade)"
              opacity="0.9"
            />
            <path
              d="M3 28 L25 36 L23 46 L31 40 Z"
              fill="var(--plane-shade)"
              opacity="0.55"
            />
          </svg>
        </span>
      ))}
    </div>
  );
}
