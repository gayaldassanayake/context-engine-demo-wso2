/**
 * Ejected from @docusaurus/theme-classic to add the sidebar actions (demo
 * site button, GitHub) below the doc links in the mobile drawer.
 *
 * Original: node_modules/@docusaurus/theme-classic/lib/theme/DocSidebar/Mobile/index.js
 */
import React, { type ReactNode } from 'react';
import clsx from 'clsx';
import { NavbarSecondaryMenuFiller, ThemeClassNames } from '@docusaurus/theme-common';
import { useNavbarMobileSidebar } from '@docusaurus/theme-common/internal';
import DocSidebarItems from '@theme/DocSidebarItems';
import type { Props } from '@theme/DocSidebar/Mobile';
import { SidebarActions } from '@site/src/components/SidebarChrome';

function DocSidebarMobileSecondaryMenu({ sidebar, path }: Props): ReactNode {
  const mobileSidebar = useNavbarMobileSidebar();
  return (
    <>
      <ul className={clsx(ThemeClassNames.docs.docSidebarMenu, 'menu__list')}>
        <DocSidebarItems
          items={sidebar}
          activePath={path}
          onItemClick={(item) => {
            if ((item.type === 'category' && item.href) || item.type === 'link') {
              mobileSidebar.toggle();
            }
          }}
          level={1}
        />
      </ul>
      <SidebarActions />
    </>
  );
}

function DocSidebarMobile(props: Props): ReactNode {
  return <NavbarSecondaryMenuFiller component={DocSidebarMobileSecondaryMenu} props={props} />;
}

export default React.memo(DocSidebarMobile);
