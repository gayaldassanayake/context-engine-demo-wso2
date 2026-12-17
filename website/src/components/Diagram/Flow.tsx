import React, {type ReactNode} from 'react';
import clsx from 'clsx';
import styles from './styles.module.css';

export type FlowStep = {
  title: string;
  text?: string;
  terminal?: boolean;
};

type Props = {
  label: string;
  steps: FlowStep[];
  edges?: (string | undefined)[];
  numbered?: boolean;
  tone?: 'accent' | 'neutral';
};

function describe(steps: FlowStep[], edges: (string | undefined)[]): string {
  return steps
    .map((s, i) => {
      const part = s.text ? `${s.title}: ${s.text}` : s.title;
      const edge = edges[i - 1];
      return i === 0 ? part : `then${edge ? `, ${edge},` : ''} ${part}`;
    })
    .join('; ');
}

export default function Flow({
  label,
  steps,
  edges = [],
  numbered = false,
  tone = 'accent',
}: Props): ReactNode {
  let n = 0;
  const lead = steps[0]?.terminal === true;
  const cards = steps.length - (lead ? 1 : 0);
  const cols = `${'minmax(0, 1fr) auto '.repeat(cards - 1)}minmax(0, 1fr)`;
  return (
    <figure
      className={clsx(
        styles.frame,
        tone === 'neutral' && styles.neutral,
        edges.some(Boolean) && styles.hasLabels,
      )}
      role="img"
      aria-label={`${label}. ${describe(steps, edges)}.`}>
      <div
        className={clsx(styles.flow, lead && styles.withLead)}
        style={{'--ce-cols': cols} as React.CSSProperties}>
        {steps.map((step, i) => {
          const number = !step.terminal && numbered ? ++n : undefined;
          const edge = edges[i];
          return (
            <React.Fragment key={step.title}>
              <div
                className={clsx(
                  styles.step,
                  step.terminal && styles.terminal,
                  lead && i === 0 && styles.lead,
                  !step.text && number === undefined && styles.titleOnly,
                )}>
                {number !== undefined && <span className={styles.badge}>{String(number).padStart(2, '0')}</span>}
                <div className={styles.stepBody}>
                  <div className={styles.stepTitle}>{step.title}</div>
                  {step.text && <div className={styles.stepText}>{step.text}</div>}
                </div>
              </div>
              {i < steps.length - 1 && (
                <div
                  className={clsx(
                    styles.connector,
                    edge && styles.labelled,
                    lead && i === 0 && styles.leadConnector,
                  )}>
                  {edge && <span className={styles.connectorLabel}>{edge}</span>}
                  <span className={styles.arrow} />
                </div>
              )}
            </React.Fragment>
          );
        })}
      </div>
    </figure>
  );
}
