import type {ReactNode} from 'react';
import Link from '@docusaurus/Link';

import styles from './styles.module.css';

type Card = {title: string; text: string; to: string};

export default function StartHere({items}: {items: Card[]}): ReactNode {
  return (
    <nav className={styles.wrap} aria-label="Where to start">
      <ul className={styles.cards}>
        {items.map((item) => (
          <li key={item.title}>
            <Link className={styles.card} to={item.to}>
              <span className={styles.title}>
                {item.title}
                <svg className={styles.arrow} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                  <path d="M5 12h14M13 6l6 6-6 6" />
                </svg>
              </span>
              <span className={styles.text}>{item.text}</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
