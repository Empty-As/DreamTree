import type { ReactNode, SVGProps } from 'react';
import type { Category } from '../types';

export const CATEGORY_LABELS: Record<Category, string> = {
  code: '编程',
  design: '设计',
  content: '内容',
  business: '商业',
  language: '语言',
  body: '身体',
  mind: '思维',
  tool: '工具',
  other: '综合',
};

const ICON_PATHS: Record<Category, ReactNode> = {
  code: (
    <>
      <path d="m8.5 8-4 4 4 4" />
      <path d="m15.5 8 4 4-4 4" />
      <path d="m13.5 5-3 14" />
    </>
  ),
  design: (
    <>
      <path d="M4 20l4.5-1.2L20 7.3 16.7 4 5.2 15.5 4 20z" />
      <path d="M14.5 6.2 17.8 9.5" />
    </>
  ),
  content: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="3" />
      <path d="m10 9.5 5 2.5-5 2.5z" />
    </>
  ),
  business: (
    <>
      <path d="M4 20V10" />
      <path d="M10 20V4" />
      <path d="M16 20v-7" />
      <path d="M22 20H2" />
    </>
  ),
  language: (
    <>
      <path d="M4 5h16v11H9l-5 4V5z" />
      <path d="M8 9h8" />
      <path d="M8 12h5" />
    </>
  ),
  body: (
    <>
      <path d="M3 12h4l2-5 4 10 2-5h6" />
    </>
  ),
  mind: (
    <>
      <path d="M12 3v3" />
      <path d="M12 18v3" />
      <path d="m5.5 5.5 2 2" />
      <path d="m16.5 16.5 2 2" />
      <path d="m18.5 5.5-2 2" />
      <path d="m7.5 16.5-2 2" />
      <circle cx="12" cy="12" r="3.5" />
    </>
  ),
  tool: (
    <>
      <path d="M14.5 6.5a4 4 0 0 0-5.4 5.4L4 17l3 3 5.1-5.1a4 4 0 0 0 5.4-5.4L14 13l-3-3z" />
    </>
  ),
  other: (
    <>
      <path d="m12 3 8 4.5v9L12 21l-8-4.5v-9z" />
      <path d="m12 8 3 2v3l-3 2-3-2v-3z" />
    </>
  ),
};

type CategoryIconProps = {
  category: Category;
  size?: number;
} & Omit<SVGProps<SVGSVGElement>, 'width' | 'height'>;

export function CategoryIcon({ category, size = 18, ...props }: CategoryIconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      {ICON_PATHS[category] ?? ICON_PATHS.other}
    </svg>
  );
}

type IconProps = Omit<SVGProps<SVGSVGElement>, 'width' | 'height'> & {
  size?: number;
};

function baseProps({ size = 18, ...props }: IconProps) {
  return {
    viewBox: '0 0 24 24',
    width: size,
    height: size,
    fill: 'none' as const,
    stroke: 'currentColor',
    strokeWidth: 1.7,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    'aria-hidden': true,
    focusable: 'false' as const,
    ...props,
  };
}

export function ArrowRightIcon(props: IconProps) {
  return (
    <svg {...baseProps(props)}>
      <path d="M4 12h15" />
      <path d="m13 6 6 6-6 6" />
    </svg>
  );
}

export function CheckIcon(props: IconProps) {
  return (
    <svg {...baseProps(props)}>
      <path d="m4.5 12.5 5 5 10-11" />
    </svg>
  );
}

export function CloseIcon(props: IconProps) {
  return (
    <svg {...baseProps(props)}>
      <path d="m6 6 12 12" />
      <path d="M18 6 6 18" />
    </svg>
  );
}

export function ClockIcon(props: IconProps) {
  return (
    <svg {...baseProps(props)}>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7v5l3 2" />
    </svg>
  );
}

export function PlayIcon(props: IconProps) {
  return (
    <svg {...baseProps(props)}>
      <path d="M8 5.5v13l11-6.5z" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function SparkIcon(props: IconProps) {
  return (
    <svg {...baseProps(props)}>
      <path d="M12 3v4" />
      <path d="M12 17v4" />
      <path d="M3 12h4" />
      <path d="M17 12h4" />
      <path d="m5.6 5.6 2.8 2.8" />
      <path d="m15.6 15.6 2.8 2.8" />
      <path d="m18.4 5.6-2.8 2.8" />
      <path d="m8.4 15.6-2.8 2.8" />
    </svg>
  );
}
