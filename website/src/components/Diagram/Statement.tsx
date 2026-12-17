import React, {type ReactNode} from 'react';
import styles from './styles.module.css';

type Props = {
  subject: string;
  relation: string;
  object: string;
};

export default function Statement({subject, relation, object}: Props): ReactNode {
  return (
    <figure className={styles.statement} role="img" aria-label={`Statement: ${subject}, ${relation}, ${object}`}>
      <div className={styles.stmtRow}>
        <span className={styles.stmtNode}>{subject}</span>
        <span className={styles.stmtEdge}>
          <span className={styles.stmtLabel}>{relation}</span>
          <span className={styles.stmtArrow} />
        </span>
        <span className={styles.stmtNode}>{object}</span>
      </div>
    </figure>
  );
}
