import type { ReactNode } from 'react';
import clsx from 'clsx';

import * as examples from './examples';
import styles from './styles.module.css';

type Hit = { right: boolean; title: string; note: string };
type Statement = { subject: string; relation: string; object: string; source: string };

export type Example = {
  eyebrow: string;
  question: string;
  summary: string;
  search: { subtitle: string; hits: Hit[]; found: string; missed: string };
  why: string[];
  engine: { subtitle: string; statements: Statement[]; answer: string };
};

/** Plain document search vs the context engine for one question, drawn with theme tokens. */
export default function SearchComparison({ example }: { example: keyof typeof examples }): ReactNode {
  const { eyebrow, question, summary, search, why, engine } = examples[example];
  return (
    <figure className={styles.figure} aria-describedby={`${example}-summary`}>
      <p id={`${example}-summary`} className={styles.srOnly}>
        {summary}
      </p>
      <div className={styles.eyebrow}>{eyebrow}</div>
      <div className={styles.question}>{question}</div>

      <section className={clsx(styles.panel, styles.search)}>
        <div className={styles.panelTitle}>Plain document search</div>
        <div className={styles.panelSubtitle}>{search.subtitle}</div>
        <ol className={clsx(styles.rows, styles.hitRows)}>
          {search.hits.map((hit, i) => (
            <li key={hit.title + i} className={clsx(styles.row, styles.hit)}>
              <span className={styles.rank}>{i + 1}</span>
              <span className={clsx(styles.mark, hit.right ? styles.right : styles.wrong)}>
                <span aria-hidden="true">{hit.right ? '✓' : '✕'}</span>
                <span className="visually-hidden">{hit.right ? 'correct:' : 'wrong:'}</span>
              </span>
              <span className={styles.hitTitle}>{hit.title}</span>
              <span className={clsx(styles.note, hit.right ? styles.right : styles.wrong)}>{hit.note}</span>
            </li>
          ))}
        </ol>
        <div className={styles.found}>{search.found}</div>
        <div className={styles.missed}>{search.missed}</div>
      </section>

      <section className={clsx(styles.panel, styles.why)}>
        <div className={styles.whyTitle}>Why it misses</div>
        <ul className={styles.whyList}>
          {why.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      </section>

      <section className={clsx(styles.panel, styles.engine)}>
        <div className={styles.panelTitle}>Context Engine</div>
        <div className={styles.panelSubtitle}>{engine.subtitle}</div>
        <ul className={clsx(styles.rows, styles.statementRows)}>
          {engine.statements.map((st, i) => (
            <li key={i} className={clsx(styles.row, styles.statement)}>
              <span className={styles.subject}>{st.subject}</span>
              <span className={styles.relation}>→ {st.relation} →</span>
              <span className={styles.object}>{st.object}</span>
              <span className={styles.source}>{st.source}</span>
            </li>
          ))}
        </ul>
        <div className={styles.answer}>{engine.answer}</div>
      </section>
    </figure>
  );
}
