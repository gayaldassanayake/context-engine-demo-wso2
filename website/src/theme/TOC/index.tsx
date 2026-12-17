import type { ReactNode } from 'react';
import type { Props } from '@theme/TOC';
import TOC from '@theme-original/TOC';
import CopyPageButton from '@site/src/theme/Navbar/CopyPageButton';

import styles from './styles.module.css';

export default function TOCWrapper(props: Props): ReactNode {
  // Outside .tocScroll so the scrolling box doesn't clip the Copy page dropdown.
  return (
    <div className={styles.tocWrapper}>
      <div className={styles.tocActions}>
        <div id="wso2-edit-page-slot" />
        <CopyPageButton />
      </div>
      <div className={styles.tocScroll}>
        <div className={styles.tocTitle}>On this page</div>
        <TOC {...props} />
      </div>
    </div>
  );
}
