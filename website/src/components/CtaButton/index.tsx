import type { ReactNode } from 'react';
import Link from '@docusaurus/Link';

import styles from './styles.module.css';

function ArrowIcon(): ReactNode {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

/** Primary call to action, styled like the docs-integrator landing hero button. */
export default function CtaButton({ href, children }: { href: string; children: ReactNode }): ReactNode {
  return (
    <Link className={styles.cta} href={href}>
      {children}
      <ArrowIcon />
    </Link>
  );
}
