/**
 * One icon per top-level sidebar category, for the collapsed icon rail
 * (see index.tsx). Sidebar categories are auto-generated from the docs
 * folder structure, so there's no icon field to read from data -- this is
 * a hand-picked lookup by label, matching the categories that exist today.
 * `RailFallbackIcon` covers any future/renamed category so the rail never
 * renders a blank slot.
 */
import type { ReactNode } from 'react';

const iconProps = {
  width: 17,
  height: 17,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.8,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  'aria-hidden': true,
};

function ConnectorsIcon(): ReactNode {
  return (
    <svg {...iconProps}>
      <path d="M9 2v4M15 2v4" />
      <path d="M7 6h10v3a5 5 0 0 1-5 5 5 5 0 0 1-5-5Z" />
      <path d="M12 14v7M9 21h6" />
    </svg>
  );
}

function ContextEngineGraphIcon(): ReactNode {
  return (
    <svg {...iconProps}>
      <circle cx="6" cy="6" r="2.5" />
      <circle cx="18" cy="8" r="2.5" />
      <circle cx="9" cy="18" r="2.5" />
      <path d="M8.3 7l7.4 .7M7.2 8.2l1.2 7.4M16.8 10.2l-6 6.2" />
    </svg>
  );
}

function DemoIcon(): ReactNode {
  return (
    <svg {...iconProps}>
      <rect x="3" y="7" width="18" height="13" rx="2" />
      <path d="M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
      <path d="M3 13h18" />
    </svg>
  );
}

function FallbackIcon(): ReactNode {
  return (
    <svg {...iconProps}>
      <circle cx="12" cy="12" r="2.5" />
    </svg>
  );
}

const ICONS_BY_LABEL = new Map<string, () => ReactNode>([
  ['choreo context engine', ContextEngineGraphIcon],
  ['the demo: hhm consulting', DemoIcon],
  ['connect your agent', ConnectorsIcon],
]);

export function railIconFor(label: string): ReactNode {
  const Icon = ICONS_BY_LABEL.get(label.trim().toLowerCase()) ?? FallbackIcon;
  return <Icon />;
}
