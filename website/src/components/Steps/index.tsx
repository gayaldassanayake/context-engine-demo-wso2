import { useEffect, useRef, type ReactNode } from 'react';

import clsx from 'clsx';

import styles from './styles.module.css';

/**
 * Numbered step list over a run of real markdown headings, so TOC and
 * anchors keep working. Numbers the direct `h{level}` children (default 2):
 *
 *   <Steps level={3}>
 *
 *   ### Create the project
 *   [content]
 *
 *   </Steps>
 *
 * The rail is measured from the rendered headings because step content
 * varies a lot in height.
 */
export default function Steps({ children, level = 2 }: { children: ReactNode; level?: 2 | 3 }): ReactNode {
  const tag = `h${level}`;
  const containerRef = useRef<HTMLDivElement>(null);
  const lineRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    const line = lineRef.current;
    if (!container || !line) return undefined;

    const update = () => {
      const headings = Array.from(container.querySelectorAll<HTMLElement>(`:scope > .${styles.content} > ${tag}`));
      if (headings.length < 2) {
        line.style.display = 'none';
        return;
      }
      line.style.display = 'block';
      const circleRadius = parseFloat(getComputedStyle(container).getPropertyValue('--steps-circle-size')) / 2;
      const first = headings[0]!.offsetTop + circleRadius;
      const last = headings[headings.length - 1]!.offsetTop + circleRadius;
      line.style.top = `${first}px`;
      line.style.height = `${last - first}px`;
    };

    update();
    const observer = new ResizeObserver(update);
    observer.observe(container);
    container.querySelectorAll('img').forEach((img) => img.addEventListener('load', update));
    return () => {
      observer.disconnect();
      container.querySelectorAll('img').forEach((img) => img.removeEventListener('load', update));
    };
  }, [tag]);

  return (
    <div ref={containerRef} className={clsx(styles.steps, level === 3 && styles.level3)}>
      <span ref={lineRef} className={styles.line} aria-hidden="true" />
      <div className={styles.content}>{children}</div>
    </div>
  );
}
